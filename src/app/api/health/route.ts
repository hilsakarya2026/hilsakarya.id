import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  let dbConnected = false;
  let dbError: string | null = null;

  try {
    await prisma.$queryRaw`SELECT 1`;
    dbConnected = true;
  } catch (err) {
    console.error("Health check DB error:", err);
    dbError = "Database connection failed";
  }

  let authUrlValid = false;
  if (process.env.AUTH_URL) {
    try {
      new URL(process.env.AUTH_URL);
      authUrlValid = true;
    } catch {
      authUrlValid = false;
    }
  }

  return NextResponse.json({
    ok: dbConnected && Boolean(process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET),
    dbConnected,
    dbError,
    env: {
      hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
      hasDirectUrl: Boolean(process.env.DIRECT_URL),
      hasAuthSecret: Boolean(process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET),
      hasAuthTrustHost: Boolean(process.env.AUTH_TRUST_HOST),
      hasAuthUrl: Boolean(process.env.AUTH_URL),
      authUrlValid,
      hasGoogleOAuth: Boolean(
        process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ),
    },
  });
}

