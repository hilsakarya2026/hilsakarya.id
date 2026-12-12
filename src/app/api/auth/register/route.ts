import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { UserRole, WorkspaceMode } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { provisionDefaultStoreForUser } from "@/lib/store-provisioning";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama pemilik minimal 2 karakter").max(80),
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(6, "Kata sandi minimal 6 karakter").max(100),
  whatsappNumber: z
    .string()
    .trim()
    .max(24)
    .optional()
    .transform((v) => (v && v.length >= 8 ? v.replace(/[^\d+]/g, "") : undefined)),
  category: z
    .string()
    .trim()
    .max(40)
    .optional()
    .transform((v) => (v && v.length >= 2 ? v : "Umum")),
  storeName: z
    .string()
    .trim()
    .max(60)
    .optional()
    .transform((v) => (v && v.length >= 2 ? v : undefined)),
  workspaceMode: z.enum(["STOREFRONT", "POS", "HYBRID"]).default("HYBRID"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan masuk." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        passwordHash,
        role: UserRole.MERCHANT,
      },
    });

    const store = await provisionDefaultStoreForUser({
      id: user.id,
      name: parsed.data.storeName || user.name,
      email: user.email,
      role: user.role,
      workspaceMode: parsed.data.workspaceMode as WorkspaceMode,
      whatsappNumber: parsed.data.whatsappNumber,
      category: parsed.data.category,
    });

    revalidateTag("showcase", "max");

    return NextResponse.json(
      {
        message: "Akun dan workspace berhasil dibuat",
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        store: store
          ? {
              id: store.id,
              slug: store.slug,
              name: store.name,
              workspaceMode: store.workspaceMode,
            }
          : null,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
