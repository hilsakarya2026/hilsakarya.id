import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth-helpers";

const updateAccountSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(80).optional(),
  email: z.string().trim().email("Format email tidak valid").optional(),
  phone: z.string().trim().max(25).nullable().optional(),
  language: z.enum(["id", "en"]).optional(),
  twoFactorEnabled: z.boolean().optional(),
  currentPassword: z.string().optional(),
  newPassword: z
    .string()
    .min(8, "Kata sandi baru minimal 8 karakter")
    .max(100)
    .optional(),
});

export async function GET() {
  const session = await requireSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      language: true,
      twoFactorEnabled: true,
      role: true,
      passwordHash: true,
    },
  });

  if (!user) {
    return NextResponse.json({ error: "Akun tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name ?? "",
      email: user.email,
      phone: user.phone ?? "",
      language: user.language,
      twoFactorEnabled: user.twoFactorEnabled,
      role: user.role,
      hasPassword: Boolean(user.passwordHash),
    },
  });
}

export async function PATCH(req: Request) {
  const session = await requireSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = updateAccountSchema.safeParse({
      ...body,
      ...(body.newPassword === "" ? { newPassword: undefined } : {}),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data akun tidak valid" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, name: true, email: true, passwordHash: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Akun tidak ditemukan" },
        { status: 404 }
      );
    }

    const d = parsed.data;
    const normalizedEmail = d.email ? d.email.toLowerCase() : user.email;
    const isChangingEmail = normalizedEmail !== user.email;
    const isChangingPassword = Boolean(d.newPassword);

    if ((isChangingEmail || isChangingPassword) && user.passwordHash) {
      if (!d.currentPassword) {
        return NextResponse.json(
          {
            error:
              "Masukkan kata sandi saat ini untuk mengubah email atau kata sandi.",
          },
          { status: 400 }
        );
      }
      const valid = await bcrypt.compare(d.currentPassword, user.passwordHash);
      if (!valid) {
        return NextResponse.json(
          { error: "Kata sandi saat ini tidak sesuai." },
          { status: 400 }
        );
      }
    }

    if (isChangingEmail) {
      const existing = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: { id: true },
      });
      if (existing && existing.id !== user.id) {
        return NextResponse.json(
          { error: "Email tersebut sudah digunakan akun lain." },
          { status: 409 }
        );
      }
    }

    const nextPasswordHash = d.newPassword
      ? await bcrypt.hash(d.newPassword, 10)
      : undefined;

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(d.name !== undefined ? { name: d.name } : {}),
        ...(d.phone !== undefined ? { phone: d.phone || null } : {}),
        ...(d.language !== undefined ? { language: d.language } : {}),
        ...(d.twoFactorEnabled !== undefined
          ? { twoFactorEnabled: d.twoFactorEnabled }
          : {}),
        ...(isChangingEmail ? { email: normalizedEmail } : {}),
        ...(nextPasswordHash ? { passwordHash: nextPasswordHash } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        language: true,
        twoFactorEnabled: true,
        role: true,
        passwordHash: true,
      },
    });

    return NextResponse.json({
      user: {
        id: updated.id,
        name: updated.name ?? "",
        email: updated.email,
        phone: updated.phone ?? "",
        language: updated.language,
        twoFactorEnabled: updated.twoFactorEnabled,
        role: updated.role,
        hasPassword: Boolean(updated.passwordHash),
      },
    });
  } catch (err) {
    console.error("PATCH /api/account/security error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui pengaturan akun." },
      { status: 500 }
    );
  }
}
