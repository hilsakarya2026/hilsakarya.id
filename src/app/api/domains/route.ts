import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStoreOwnerContext } from "@/lib/auth-helpers";

const domainSchema = z.object({
  domain: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^(?!https?:\/\/)([a-z0-9-]+\.)+[a-z]{2,}$/,
      "Format domain tidak valid (contoh: tokoanda.com atau shop.tokoanda.com)"
    ),
});

function getVercelConfig() {
  const token = process.env.VERCEL_API_TOKEN;
  const projectId = process.env.VERCEL_PROJECT_ID;
  const teamId = process.env.VERCEL_TEAM_ID;
  return { token, projectId, teamId };
}

function buildDnsGuide(domain: string) {
  const parts = domain.split(".");
  const isApex = parts.length === 2;
  return {
    type: isApex ? "A" : "CNAME",
    name: isApex ? "@" : parts[0],
    value: isApex ? "76.76.21.21" : "cname.vercel-dns.com",
    notes: isApex
      ? "Arahkan A Record apex domain (@) ke 76.76.21.21 di panel DNS Anda."
      : `Arahkan CNAME Record (${parts[0]}) ke cname.vercel-dns.com di panel DNS Anda.`,
  };
}

export async function GET() {
  try {
    const ctx = await requireStoreOwnerContext();
    if (!ctx?.store) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { store } = ctx;
    if (!store.customDomain) {
      return NextResponse.json({
        plan: store.plan,
        customDomain: null,
        verified: false,
        dnsGuide: null,
      });
    }

    const { token, projectId, teamId } = getVercelConfig();
    let verified = false;
    let verificationDetails: unknown = null;

    if (token && projectId) {
      const qs = teamId ? `?teamId=${encodeURIComponent(teamId)}` : "";
      const res = await fetch(
        `https://api.vercel.com/v9/projects/${encodeURIComponent(projectId)}/domains/${encodeURIComponent(store.customDomain)}${qs}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const data = await res.json();
        verified = Boolean(data.verified);
        verificationDetails = data.verification ?? null;
      }
    }

    return NextResponse.json({
      plan: store.plan,
      customDomain: store.customDomain,
      verified,
      verificationDetails,
      dnsGuide: buildDnsGuide(store.customDomain),
      vercelConfigured: Boolean(token && projectId),
    });
  } catch (err) {
    console.error("GET /api/domains error:", err);
    return NextResponse.json(
      { error: "Gagal memeriksa status domain" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await requireStoreOwnerContext();
    if (!ctx?.store) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { store } = ctx;
    if (store.plan !== "PRO") {
      return NextResponse.json(
        { error: "Fitur Custom Domain hanya tersedia untuk paket PRO." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = domainSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Domain tidak valid" },
        { status: 400 }
      );
    }

    const domain = parsed.data.domain;

    // Check uniqueness across stores
    const existing = await prisma.store.findFirst({
      where: { customDomain: domain, NOT: { id: store.id } },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Domain ini sudah terdaftar di toko lain." },
        { status: 409 }
      );
    }

    const { token, projectId, teamId } = getVercelConfig();
    let vercelResult: unknown = null;
    let verified = false;

    if (token && projectId) {
      const qs = teamId ? `?teamId=${encodeURIComponent(teamId)}` : "";
      const res = await fetch(
        `https://api.vercel.com/v10/projects/${encodeURIComponent(projectId)}/domains${qs}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name: domain }),
        }
      );
      const data = await res.json();
      if (!res.ok && data?.error?.code !== "domain_already_in_use") {
        return NextResponse.json(
          {
            error:
              data?.error?.message ||
              "Gagal mendaftarkan domain ke Vercel Domains API.",
          },
          { status: 400 }
        );
      }
      vercelResult = data;
      verified = Boolean(data?.verified);
    }

    await prisma.store.update({
      where: { id: store.id },
      data: { customDomain: domain },
    });

    return NextResponse.json({
      customDomain: domain,
      verified,
      dnsGuide: buildDnsGuide(domain),
      vercelConfigured: Boolean(token && projectId),
      vercelResult,
    });
  } catch (err) {
    console.error("POST /api/domains error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan custom domain" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const ctx = await requireStoreOwnerContext();
    if (!ctx?.store) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { store } = ctx;
    if (!store.customDomain) {
      return NextResponse.json({ ok: true });
    }

    const { token, projectId, teamId } = getVercelConfig();
    if (token && projectId) {
      const qs = teamId ? `?teamId=${encodeURIComponent(teamId)}` : "";
      await fetch(
        `https://api.vercel.com/v9/projects/${encodeURIComponent(projectId)}/domains/${encodeURIComponent(store.customDomain)}${qs}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      ).catch(() => null);
    }

    await prisma.store.update({
      where: { id: store.id },
      data: { customDomain: null },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/domains error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus custom domain" },
      { status: 500 }
    );
  }
}
