import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireMasterAdmin } from "@/lib/auth-helpers";

const patchPayoutSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "PAID", "REJECTED"]),
  notes: z.string().trim().max(300).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireMasterAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = patchPayoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Status pencairan tidak valid" },
        { status: 400 }
      );
    }

    const existing = await prisma.payoutRequest.findUnique({
      where: { id },
      select: { id: true, status: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Permintaan pencairan tidak ditemukan" },
        { status: 404 }
      );
    }

    const nextStatus = parsed.data.status;
    const updated = await prisma.payoutRequest.update({
      where: { id },
      data: {
        status: nextStatus,
        ...(parsed.data.notes !== undefined
          ? { notes: parsed.data.notes || null }
          : {}),
        processedAt:
          nextStatus === "PAID" || nextStatus === "REJECTED"
            ? new Date()
            : nextStatus === "PENDING"
            ? null
            : undefined,
      },
    });

    revalidatePath("/master-admin");
    revalidatePath("/master-admin/payouts");
    revalidatePath("/dashboard/finance");

    return NextResponse.json({ payout: updated });
  } catch (err) {
    console.error("PATCH /api/master-admin/payouts/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status pencairan dana" },
      { status: 500 }
    );
  }
}

