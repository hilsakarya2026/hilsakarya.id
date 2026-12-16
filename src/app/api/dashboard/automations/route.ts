import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import {
  extractAutomationConfig,
  extractAutomationLogs,
} from "@/lib/automations";

const updateAutomationSchema = z.object({
  welcomeEnabled: z.boolean(),
  welcomeTemplate: z.string().trim().min(5).max(1000),
  followupEnabled: z.boolean(),
  followupTemplate: z.string().trim().min(5).max(1000),
  upsellEnabled: z.boolean(),
  upsellTemplate: z.string().trim().min(5).max(1000),
  emailEnabled: z.boolean(),
  emailSubject: z.string().trim().min(3).max(160),
});

export async function GET() {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    config: extractAutomationConfig(ctx.store.themeConfig),
    logs: extractAutomationLogs(ctx.store.themeConfig),
  });
}

export async function PATCH(req: Request) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = updateAutomationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Konfigurasi tidak valid" },
        { status: 400 }
      );
    }

    const existingTheme =
      ctx.store.themeConfig && typeof ctx.store.themeConfig === "object"
        ? (ctx.store.themeConfig as Record<string, unknown>)
        : {};

    await prisma.store.update({
      where: { id: ctx.store.id },
      data: {
        themeConfig: JSON.parse(
          JSON.stringify({
            ...existingTheme,
            automationConfig: parsed.data,
          })
        ),
      },
    });

    return NextResponse.json({ ok: true, config: parsed.data });
  } catch (err) {
    console.error("PATCH /api/dashboard/automations error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan template otomasi" },
      { status: 500 }
    );
  }
}

