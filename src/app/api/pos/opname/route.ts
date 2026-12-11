import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireMerchantOrStaffContext } from "@/lib/auth-helpers";

const opnameSchema = z.object({
  notes: z.string().trim().max(300).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        physicalStock: z.number().int().min(0),
      })
    )
    .min(1),
});

export async function GET() {
  const ctx = await requireMerchantOrStaffContext();
  if (!ctx?.store) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const opnames = await prisma.stockOpname.findMany({
    where: { storeId: ctx.store.id },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      user: { select: { name: true, email: true } },
      items: {
        include: { product: { select: { name: true, sku: true } } },
      },
    },
  });

  return NextResponse.json({ opnames });
}

export async function POST(req: Request) {
  const ctx = await requireMerchantOrStaffContext();
  if (!ctx?.store) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = opnameSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data opname tidak valid" },
        { status: 400 }
      );
    }

    const storeId = ctx.store.id;
    // Deduplicate productId entries (latest physical count wins)
    const physicalByProduct = new Map<string, number>();
    for (const entry of parsed.data.items) {
      physicalByProduct.set(entry.productId, entry.physicalStock);
    }

    const opname = await prisma.$transaction(async (tx) => {
      const productIds = Array.from(physicalByProduct.keys());
      const products = await tx.product.findMany({
        where: { id: { in: productIds }, storeId },
      });
      const prodMap = new Map(products.map((p) => [p.id, p]));

      const itemRows: {
        productId: string;
        systemStock: number;
        physicalStock: number;
        difference: number;
      }[] = [];

      for (const [productId, physicalStock] of physicalByProduct.entries()) {
        const prod = prodMap.get(productId);
        if (!prod) continue;
        const diff = physicalStock - prod.stock;
        itemRows.push({
          productId: prod.id,
          systemStock: prod.stock,
          physicalStock,
          difference: diff,
        });

        await tx.product.update({
          where: { id: prod.id },
          data: { stock: physicalStock },
        });
      }

      if (itemRows.length === 0) {
        throw new Error("NO_VALID_ITEMS");
      }

      return tx.stockOpname.create({
        data: {
          storeId,
          conductedBy: ctx.session.user.id,
          notes: parsed.data.notes || null,
          items: { create: itemRows },
        },
        include: {
          user: { select: { name: true, email: true } },
          items: {
            include: { product: { select: { name: true, sku: true } } },
          },
        },
      });
    });

    revalidatePath(`/s/${ctx.store.slug}`);
    revalidateTag("showcase", "max");

    return NextResponse.json({ opname }, { status: 201 });
  } catch (err) {
    console.error("Opname POST error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan stok opname" },
      { status: 500 }
    );
  }
}

