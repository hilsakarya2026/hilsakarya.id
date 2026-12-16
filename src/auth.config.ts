import type { NextAuthConfig } from "next-auth";
import type { UserRole, WorkspaceMode } from "@prisma/client";

if (process.env.AUTH_URL) {
  const cleaned = process.env.AUTH_URL.trim().replace(/^["']|["']$/g, "");
  const candidate = cleaned.startsWith("http")
    ? cleaned
    : `https://${cleaned}`;
  try {
    new URL(candidate);
    process.env.AUTH_URL = candidate;
  } catch {
    delete process.env.AUTH_URL;
  }
}

export const authConfig: NextAuthConfig = {
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  trustHost: true,
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 hari
    updateAge: 24 * 60 * 60, // Refresh token tiap 24 jam aktif
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user.role as UserRole) ?? "MERCHANT";
        token.storeId = user.storeId ?? null;
        token.storeSlug = user.storeSlug ?? null;
        token.workspaceMode = (user.workspaceMode as WorkspaceMode | null) ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? "";
        session.user.role = (token.role as UserRole) ?? "MERCHANT";
        session.user.storeId = (token.storeId as string | null) ?? null;
        session.user.storeSlug = (token.storeSlug as string | null) ?? null;
        session.user.workspaceMode =
          (token.workspaceMode as WorkspaceMode | null) ?? null;
      }
      return session;
    },
  },
};
