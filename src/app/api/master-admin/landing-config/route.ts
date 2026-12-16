import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireMasterAdmin } from "@/lib/auth-helpers";
import { isSafeAssetUrl, isSafeExternalUrl } from "@/lib/security";

const safeCmsAsset = z
  .string()
  .trim()
  .nullable()
  .optional()
  .refine((v) => isSafeAssetUrl(v), "URL gambar tidak valid atau tidak aman");

const safeCmsExternalUrl = z
  .string()
  .trim()
  .nullable()
  .optional()
  .refine((v) => isSafeExternalUrl(v), "URL eksternal harus berawalan https:// atau http://");

const landingConfigSchema = z.object({
  platformName: z.string().trim().min(1).max(80),
  logoUrl: safeCmsAsset,
  primaryColor: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/, "Warna utama harus format hex (#RRGGBB)"),
  secondaryColor: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/, "Warna sekunder harus format hex (#RRGGBB)"),
  heroTitle: z.string().trim().min(3).max(200),
  heroSubtitle: z.string().trim().min(5).max(500),
  heroImageUrl: safeCmsAsset,
  heroCtaText: z.string().trim().min(1).max(60),
  heroSecondaryCtaText: z.string().trim().min(1).max(60),
  statsJson: z.array(
    z.object({
      label: z.string().trim().min(1).max(60),
      value: z.string().trim().min(1).max(40),
    })
  ).min(1).max(8),
  promoCardsJson: z.array(
    z.object({
      badge: z.string().trim().min(1).max(40),
      title: z.string().trim().min(1).max(80),
      description: z.string().trim().min(1).max(250),
    })
  ).max(6).optional(),
  aboutTitle: z.string().trim().min(3).max(160),
  aboutDescription: z.string().trim().min(10).max(1500),
  aboutImageUrl: safeCmsAsset,
  howItWorksJson: z.array(
    z.object({
      step: z.string().trim().min(1).max(10),
      title: z.string().trim().min(1).max(80),
      description: z.string().trim().min(1).max(250),
    })
  ).max(6).optional(),
  hotline: z.string().trim().min(3).max(100),
  operationalHours: z.string().trim().min(3).max(120),
  headOfficeAddress: z.string().trim().min(5).max(300),
  officialStatementTitle: z.string().trim().min(3).max(160),
  officialStatementBody: z.string().trim().min(10).max(1500),
  whatsappUrl: safeCmsExternalUrl,
  instagramUrl: safeCmsExternalUrl,
  tiktokUrl: safeCmsExternalUrl,
  footerDescription: z.string().trim().min(5).max(400),
  copyrightText: z.string().trim().min(3).max(160),
});

export async function PATCH(req: Request) {
  const session = await requireMasterAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = landingConfigSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data CMS tidak valid" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.landingConfig.upsert({
      where: { id: "main" },
      update: {
        platformName: d.platformName,
        logoUrl: d.logoUrl || null,
        primaryColor: d.primaryColor,
        secondaryColor: d.secondaryColor,
        heroTitle: d.heroTitle,
        heroSubtitle: d.heroSubtitle,
        heroImageUrl: d.heroImageUrl || null,
        heroCtaText: d.heroCtaText,
        heroSecondaryCtaText: d.heroSecondaryCtaText,
        statsJson: d.statsJson as unknown as object,
        promoCardsJson: (d.promoCardsJson ?? []) as unknown as object,
        aboutTitle: d.aboutTitle,
        aboutDescription: d.aboutDescription,
        aboutImageUrl: d.aboutImageUrl || null,
        howItWorksJson: (d.howItWorksJson ?? []) as unknown as object,
        hotline: d.hotline,
        operationalHours: d.operationalHours,
        headOfficeAddress: d.headOfficeAddress,
        officialStatementTitle: d.officialStatementTitle,
        officialStatementBody: d.officialStatementBody,
        whatsappUrl: d.whatsappUrl || null,
        instagramUrl: d.instagramUrl || null,
        tiktokUrl: d.tiktokUrl || null,
        footerDescription: d.footerDescription,
        copyrightText: d.copyrightText,
      },
      create: {
        id: "main",
        platformName: d.platformName,
        logoUrl: d.logoUrl || null,
        primaryColor: d.primaryColor,
        secondaryColor: d.secondaryColor,
        heroTitle: d.heroTitle,
        heroSubtitle: d.heroSubtitle,
        heroImageUrl: d.heroImageUrl || null,
        heroCtaText: d.heroCtaText,
        heroSecondaryCtaText: d.heroSecondaryCtaText,
        statsJson: d.statsJson as unknown as object,
        promoCardsJson: (d.promoCardsJson ?? []) as unknown as object,
        aboutTitle: d.aboutTitle,
        aboutDescription: d.aboutDescription,
        aboutImageUrl: d.aboutImageUrl || null,
        howItWorksJson: (d.howItWorksJson ?? []) as unknown as object,
        hotline: d.hotline,
        operationalHours: d.operationalHours,
        headOfficeAddress: d.headOfficeAddress,
        officialStatementTitle: d.officialStatementTitle,
        officialStatementBody: d.officialStatementBody,
        whatsappUrl: d.whatsappUrl || null,
        instagramUrl: d.instagramUrl || null,
        tiktokUrl: d.tiktokUrl || null,
        footerDescription: d.footerDescription,
        copyrightText: d.copyrightText,
      },
    });

    revalidateTag("landing-config", "max");
    revalidatePath("/", "layout");
    revalidatePath("/login");

    return NextResponse.json({ config: updated });
  } catch (err) {
    console.error("LandingConfig PATCH error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan konfigurasi landing page" },
      { status: 500 }
    );
  }
}

