import NextAuth, { type NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authConfig } from "./auth.config";
import { provisionDefaultStoreForUser } from "@/lib/store-provisioning";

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

const providers: NextAuthConfig["providers"] = [
  Credentials({
    name: "Email & Password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const email =
        typeof credentials?.email === "string"
          ? credentials.email.trim().toLowerCase()
          : "";
      const password =
        typeof credentials?.password === "string" ? credentials.password : "";

      if (!email || !password) {
        return null;
      }

      const user = await prisma.user.findUnique({
        where: { email },
        include: { store: { select: { id: true, slug: true } } },
      });

      if (!user || !user.passwordHash) {
        return null;
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return null;
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role,
        storeId: user.store?.id ?? null,
        storeSlug: user.store?.slug ?? null,
      };
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.unshift(
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    })
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  providers,
  events: {
    async createUser({ user }) {
      if (!user.id) return;
      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
        select: { id: true, name: true, email: true, image: true, role: true },
      });
      if (dbUser && dbUser.role === UserRole.STORE_OWNER) {
        await provisionDefaultStoreForUser(dbUser);
      }
    },
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user?.id) {
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { id: true, name: true, email: true, image: true, role: true },
        });
        if (dbUser && dbUser.role === UserRole.STORE_OWNER) {
          await provisionDefaultStoreForUser(dbUser);
        }
      }
      return true;
    },
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.role = (user.role as UserRole) ?? UserRole.STORE_OWNER;
        token.storeId = user.storeId ?? null;
        token.storeSlug = user.storeSlug ?? null;
      }

      // Sync latest role and store details from DB on sign-in, session update, or missing storeSlug for STORE_OWNER
      if (
        token.id &&
        (user ||
          trigger === "update" ||
          (token.role === UserRole.STORE_OWNER && !token.storeSlug))
      ) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          include: { store: { select: { id: true, slug: true } } },
        });
        if (dbUser) {
          token.role = dbUser.role;
          if (dbUser.role === UserRole.STORE_OWNER && !dbUser.store) {
            const provisioned = await provisionDefaultStoreForUser(dbUser);
            token.storeId = provisioned?.id ?? null;
            token.storeSlug = provisioned?.slug ?? null;
          } else {
            token.storeId = dbUser.store?.id ?? null;
            token.storeSlug = dbUser.store?.slug ?? null;
          }
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? "";
        session.user.role = (token.role as UserRole) ?? UserRole.STORE_OWNER;
        session.user.storeId = (token.storeId as string | null) ?? null;
        session.user.storeSlug = (token.storeSlug as string | null) ?? null;
      }
      return session;
    },
  },
});

