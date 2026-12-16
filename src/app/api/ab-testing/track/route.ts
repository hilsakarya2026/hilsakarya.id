import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { extractAbTests } from "@/lib/ab-testing";
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from "@/lib/security";

const trackSchema = z.object({
  storeSlug: z.string().min(1),
  testId: z.string().min(1),
  variant: z.enum(["A", "B"]),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit({
      key: `ab-track:${ip}`,
      limit: 60,
      windowMs: 10 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSeconds);
    }

    const body = await req.json();
    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const store = await prisma.store.findUnique({
      where: { slug: parsed.data.storeSlug },
      select: { id: true, themeConfig: true },
    });
    if (!store) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }

    const tests = extractAbTests(store.themeConfig);
    let found = false;
    const nextTests = tests.map((t) => {
      if (t.id !== parsed.data.testId) return t;
      found = true;
      if (parsed.data.variant === "A") {
        return {
          ...t,
          variantA: { ...t.variantA, views: t.variantA.views + 1 },
        };
      }
      return {
        ...t,
        variantB: { ...t.variantB, views: t.variantB.views + 1 },
      };
    });

    if (!found) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }

    const existingTheme =
      store.themeConfig && typeof store.themeConfig === "object"
        ? (store.themeConfig as Record<string, unknown>)
        : {};

    await prisma.store.update({
      where: { id: store.id },
      data: {
        themeConfig: JSON.parse(
          JSON.stringify({ ...existingTheme, abTests: nextTests })
        ),
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

