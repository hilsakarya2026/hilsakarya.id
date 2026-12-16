import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";
import {
  extractAutomationConfig,
  extractAutomationLogs,
  renderAutomationTemplate,
  type AutomationLogItem,
} from "@/lib/automations";
import {
  normalizeIndoPhone,
  sendAutomatedMessage,
} from "@/lib/integrations/messaging-gateway";
import { sendOrderEmailNotification } from "@/lib/integrations/email-gateway";

const sendSchema = z.object({
  orderId: z.string().min(1),
  type: z.enum(["WELCOME", "FOLLOWUP", "UPSELL"]),
});

export async function POST(req: Request) {
  const ctx = await requireStoreOwnerContext();
  if (!ctx?.store || ctx.session.user.role === "STAFF") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = sendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Permintaan tidak valid" }, { status: 400 });
    }

    const order = await prisma.order.findFirst({
      where: { id: parsed.data.orderId, storeId: ctx.store.id },
    });
    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    const cfg = extractAutomationConfig(ctx.store.themeConfig);
    const rawTemplate =
      parsed.data.type === "WELCOME"
        ? cfg.welcomeTemplate
        : parsed.data.type === "UPSELL"
        ? cfg.upsellTemplate
        : cfg.followupTemplate;

    const totalFormatted = `Rp ${order.totalAmount.toLocaleString("id-ID")}`;
    const message = renderAutomationTemplate(rawTemplate, {
      nama: order.customerName,
      orderCode: order.orderCode,
      total: totalFormatted,
      toko: ctx.store.name,
      paymentMethod: order.paymentMethod,
    });

    const waResult = order.customerPhone
      ? await sendAutomatedMessage({ toPhone: order.customerPhone, message })
      : { sent: false, provider: "NONE" as const };

    if (cfg.emailEnabled && order.customerEmail) {
      await sendOrderEmailNotification({
        toEmail: order.customerEmail,
        subject: renderAutomationTemplate(cfg.emailSubject, {
          nama: order.customerName,
          orderCode: order.orderCode,
          total: totalFormatted,
          toko: ctx.store.name,
        }),
        html: `<p>${message.replace(/\n/g, "<br/>")}</p>`,
      });
    }

    const logEntry: AutomationLogItem = {
      id: crypto.randomUUID(),
      orderCode: order.orderCode,
      customerName: order.customerName,
      type: parsed.data.type,
      channel: waResult.sent ? `WA (${waResult.provider})` : "WA Manual Link",
      status: waResult.sent ? "SENT" : "QUEUED_MANUAL",
      sentAt: new Date().toISOString(),
    };

    const existingLogs = extractAutomationLogs(ctx.store.themeConfig);
    const nextLogs = [logEntry, ...existingLogs].slice(0, 50);
    const existingTheme =
      ctx.store.themeConfig && typeof ctx.store.themeConfig === "object"
        ? (ctx.store.themeConfig as Record<string, unknown>)
        : {};

    await prisma.store.update({
      where: { id: ctx.store.id },
      data: {
        themeConfig: JSON.parse(
          JSON.stringify({ ...existingTheme, automationLogs: nextLogs })
        ),
      },
    });

    const cleanPhone = normalizeIndoPhone(order.customerPhone);
    const manualWaUrl = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
      : null;

    return NextResponse.json({
      ok: true,
      sentViaServer: waResult.sent,
      provider: waResult.provider,
      manualWaUrl,
      message,
      log: logEntry,
    });
  } catch (err) {
    console.error("POST /api/dashboard/automations/send error:", err);
    return NextResponse.json(
      { error: "Gagal mengirim pesan otomasi" },
      { status: 500 }
    );
  }
}

