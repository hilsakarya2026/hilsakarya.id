import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { PaymentMethod } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateOrderCode } from "@/lib/format";

const checkoutSchema = z.object({
  storeSlug: z.string().trim().min(1),
  customerName: z.string().trim().min(2, "Nama pembeli wajib diisi").max(100),
  customerEmail: z.string().trim().email("Email tidak valid"),
  customerPhone: z.string().trim().min(7, "Nomor HP/WhatsApp wajib diisi").max(30),
  shippingAddress: z.string().trim().min(5, "Alamat pengiriman wajib diisi").max(500),
  notes: z.string().trim().max(300).optional(),
  paymentMethod: z.enum(["QRIS", "TRANSFER", "COD"]),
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
    const parsed = checkoutSchema.safeParse(body);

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

    const orderResult = await prisma.$transaction(async (tx) => {
      const store = await tx.store.findUnique({
        where: { slug: input.storeSlug },
        select: { id: true, name: true, isActive: true, isPublished: true, isStorefrontPublic: true },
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

      let totalAmount = 0;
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

        totalAmount += product.price * qty;
        orderItemsData.push({
          productId: product.id,
          quantity: qty,
          priceAtPurchase: product.price,
        });
      }

      const order = await tx.order.create({
        data: {
          orderCode: generateOrderCode(),
          storeId: store.id,
          channel: "ONLINE",
          customerName: input.customerName,
          customerEmail: input.customerEmail.toLowerCase(),
          customerPhone: input.customerPhone,
          shippingAddress: input.shippingAddress,
          notes: input.notes || null,
          totalAmount,
          paymentMethod: input.paymentMethod as PaymentMethod,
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

      return order;
    });

    revalidatePath(`/s/${input.storeSlug}`);
    revalidateTag("showcase", "max");

    return NextResponse.json({ order: orderResult }, { status: 201 });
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

