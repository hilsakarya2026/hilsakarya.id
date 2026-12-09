import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

const maintenanceSchema = z.object({
  maintenanceMode: z.boolean(),
  maintenanceMessage: z.string().trim().max(500).optional(),
});

export async function PATCH(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = maintenanceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Data maintenance tidak valid" },
        { status: 400 }
      );
    }

    const updated = await prisma.landingConfig.update({
      where: { id: "main" },
      data: {
        maintenanceMode: parsed.data.maintenanceMode,
        ...(parsed.data.maintenanceMessage !== undefined
          ? { maintenanceMessage: parsed.data.maintenanceMessage || null }
          : {}),
      },
      select: {
        maintenanceMode: true,
        maintenanceMessage: true,
      },
    });

    revalidateTag("landing-config", "max");
    revalidatePath("/", "layout");

    return NextResponse.json({ config: updated });
  } catch (err) {
    console.error("PATCH /api/master-admin/maintenance error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status maintenance" },
      { status: 500 }
    );
  }
}

