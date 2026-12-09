import { NextResponse } from "next/server";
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
    const opname = await prisma.$transaction(async (tx) => {
      const productIds = parsed.data.items.map((i) => i.productId);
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

      for (const entry of parsed.data.items) {
        const prod = prodMap.get(entry.productId);
        if (!prod) continue;
        const diff = entry.physicalStock - prod.stock;
        itemRows.push({
          productId: prod.id,
          systemStock: prod.stock,
          physicalStock: entry.physicalStock,
          difference: diff,
        });

        await tx.product.update({
          where: { id: prod.id },
          data: { stock: entry.physicalStock },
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

    return NextResponse.json({ opname }, { status: 201 });
  } catch (err) {
    console.error("Opname POST error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan stok opname" },
      { status: 500 }
    );
  }
}

