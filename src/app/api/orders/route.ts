import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { PaymentMethod } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateOrderCode } from "@/lib/format";
import { createGatewayPayment } from "@/lib/integrations/payment-gateway";

const checkoutSchema = z.object({
  storeSlug: z.string().trim().min(1),
  customerName: z.string().trim().min(2, "Nama pembeli wajib diisi").max(100),
  customerEmail: z
    .string()
    .trim()
    .email("Email tidak valid")
    .optional()
    .or(z.literal("")),
  customerPhone: z
    .string()
    .trim()
    .min(7, "Nomor HP/WhatsApp wajib diisi")
    .max(30),
  destinationCity: z.string().trim().max(80).optional(),
  shippingAddress: z
    .string()
    .trim()
    .min(5, "Alamat pengiriman wajib diisi")
    .max(500),
  notes: z.string().trim().max(300).optional(),
  courier: z.string().trim().max(60).optional(),
  shippingService: z.string().trim().max(40).optional(),
  shippingCost: z.number().int().min(0).max(5000000).optional().default(0),
  codFee: z.number().int().min(0).max(1000000).optional().default(0),
  paymentMethod: z.enum(["QRIS", "TRANSFER", "COD"]),
  bumpFromProductId: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(100),
      })
    )
    .min(1, "Keranjang belanja kosong"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse({
      ...body,
      shippingCost: Number(body.shippingCost ?? 0),
      codFee: Number(body.codFee ?? 0),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data checkout tidak valid" },
        { status: 400 }
      );
    }

    const input = parsed.data;

    // Deduplicate item quantities by productId
    const qtyByProduct = new Map<string, number>();
    for (const item of input.items) {
      qtyByProduct.set(
        item.productId,
        (qtyByProduct.get(item.productId) ?? 0) + item.quantity
      );
    }

    const txResult = await prisma.$transaction(async (tx) => {
      const store = await tx.store.findUnique({
        where: { slug: input.storeSlug },
        select: {
          id: true,
          name: true,
          slug: true,
          whatsappNumber: true,
          paymentGatewayConfig: true,
          isActive: true,
          isPublished: true,
          isStorefrontPublic: true,
        },
      });

      if (!store) {
        throw new Error("STORE_NOT_FOUND");
      }
      if (!store.isActive || !store.isPublished || !store.isStorefrontPublic) {
        throw new Error("STORE_INACTIVE");
      }

      const productIds = Array.from(qtyByProduct.keys());
      const products = await tx.product.findMany({
        where: {
          id: { in: productIds },
          storeId: store.id,
          isActive: true,
        },
      });

      if (products.length !== productIds.length) {
        throw new Error("PRODUCT_UNAVAILABLE");
      }

      // Optional Order Bump special discount validation (server-side authoritative)
      let bumpTargetId: string | null = null;
      let bumpSpecialPrice: number | null = null;
      if (input.bumpFromProductId) {
        const mainProd = products.find((p) => p.id === input.bumpFromProductId);
        if (mainProd?.bumpProductId && mainProd.bumpDiscountPrice) {
          bumpTargetId = mainProd.bumpProductId;
          bumpSpecialPrice = mainProd.bumpDiscountPrice;
        }
      }

      let subtotalAmount = 0;
      const orderItemsData: {
        productId: string;
        quantity: number;
        priceAtPurchase: number;
      }[] = [];

      for (const product of products) {
        const qty = qtyByProduct.get(product.id) ?? 0;
        const decremented = await tx.product.updateMany({
          where: {
            id: product.id,
            stock: { gte: qty },
          },
          data: {
            stock: { decrement: qty },
          },
        });

        if (decremented.count === 0) {
          throw new Error(`OUT_OF_STOCK:${product.name}`);
        }

        const unitPrice =
          bumpTargetId === product.id &&
          bumpSpecialPrice !== null &&
          bumpSpecialPrice < product.price
            ? bumpSpecialPrice
            : product.price;

        subtotalAmount += unitPrice * qty;
        orderItemsData.push({
          productId: product.id,
          quantity: qty,
          priceAtPurchase: unitPrice,
        });
      }

      const shippingCost = Math.max(0, input.shippingCost);
      const codFee = input.paymentMethod === "COD" ? Math.max(0, input.codFee) : 0;
      const totalAmount = subtotalAmount + shippingCost + codFee;

      // CS Rotator: select active CS agent with lowest load ratio (assignedCount / weight)
      let assignedCs: { id: string; name: string; whatsappNumber: string } | null =
        null;
      const activeAgents = await tx.csAgent.findMany({
        where: { storeId: store.id, isActive: true },
        orderBy: [{ assignedCount: "asc" }, { createdAt: "asc" }],
      });

      if (activeAgents.length > 0) {
        activeAgents.sort(
          (a, b) =>
            a.assignedCount / Math.max(1, a.weight) -
            b.assignedCount / Math.max(1, b.weight)
        );
        const picked = activeAgents[0];
        await tx.csAgent.update({
          where: { id: picked.id },
          data: { assignedCount: { increment: 1 } },
        });
        assignedCs = {
          id: picked.id,
          name: picked.name,
          whatsappNumber: picked.whatsappNumber,
        };
      }

      const order = await tx.order.create({
        data: {
          orderCode: generateOrderCode(),
          storeId: store.id,
          channel: "ONLINE",
          customerName: input.customerName,
          customerEmail: input.customerEmail
            ? input.customerEmail.toLowerCase()
            : null,
          customerPhone: input.customerPhone,
          destinationCity: input.destinationCity || null,
          shippingAddress: input.shippingAddress,
          notes: input.notes || null,
          courier: input.courier || null,
          shippingService: input.shippingService || null,
          subtotalAmount,
          shippingCost,
          codFee,
          totalAmount,
          csAgentId: assignedCs?.id ?? null,
          paymentMethod: input.paymentMethod as PaymentMethod,
          paymentStatus: "UNPAID",
          status: "PENDING_PAYMENT",
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: {
            include: {
              product: {
                select: { name: true },
              },
            },
          },
        },
      });

      return { store, order, assignedCs };
    });

    // Server-controlled Third-Party Payment Gateway Invoice (all API keys & provider strictly in server .env)
    let finalOrder = txResult.order;
    const serverProvider = (
      process.env.PAYMENT_GATEWAY_PROVIDER || ""
    ).toUpperCase();
    const isServerSandbox = process.env.PAYMENT_GATEWAY_SANDBOX !== "false";

    if (
      input.paymentMethod !== "COD" &&
      (serverProvider === "MIDTRANS" || serverProvider === "XENDIT")
    ) {
      const gwRes = await createGatewayPayment({
        provider: serverProvider,
        isSandbox: isServerSandbox,
        orderCode: txResult.order.orderCode,
        amount: txResult.order.totalAmount,
        customerName: txResult.order.customerName,
        customerEmail: txResult.order.customerEmail,
        customerPhone: txResult.order.customerPhone,
      });

      if (gwRes.paymentUrl || gwRes.paymentReference) {
        finalOrder = await prisma.order.update({
          where: { id: txResult.order.id },
          data: {
            paymentProvider: gwRes.provider,
            paymentReference: gwRes.paymentReference,
            paymentUrl: gwRes.paymentUrl,
          },
          include: {
            items: {
              include: {
                product: { select: { name: true } },
              },
            },
          },
        });
      }
    }

    revalidatePath(`/s/${input.storeSlug}`);
    revalidateTag("showcase", "max");

    return NextResponse.json(
      {
        order: finalOrder,
        assignedCs: txResult.assignedCs,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message === "STORE_NOT_FOUND") {
      return NextResponse.json(
        { error: "Toko tidak ditemukan" },
        { status: 404 }
      );
    }
    if (message === "STORE_INACTIVE") {
      return NextResponse.json(
        { error: "Toko sedang tidak menerima pesanan" },
        { status: 400 }
      );
    }
    if (message === "PRODUCT_UNAVAILABLE") {
      return NextResponse.json(
        { error: "Sebagian produk sudah tidak tersedia" },
        { status: 400 }
      );
    }
    if (message.startsWith("OUT_OF_STOCK:")) {
      const prodName = message.split(":")[1] || "produk";
      return NextResponse.json(
        { error: `Stok tidak mencukupi untuk ${prodName}` },
        { status: 400 }
      );
    }

    console.error("Order create error:", err);
    return NextResponse.json(
      { error: "Gagal memproses pesanan" },
      { status: 500 }
    );
  }
}
