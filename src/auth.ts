import NextAuth, { CredentialsSignin, type NextAuthConfig } from "next-auth";
// [GOOGLE_OAUTH_TEMPORARILY_DISABLED] Aktifkan kembali saat sudah siap rilis publik
// import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { UserRole, WorkspaceMode } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authConfig } from "./auth.config";
import { provisionDefaultStoreForUser } from "@/lib/store-provisioning";
import { checkRateLimit } from "@/lib/security";

class DatabaseUnavailableError extends CredentialsSignin {
  code = "db_unreachable";
}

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

      // Brute-force login protection (max 10 attempts per 15 minutes per email)
      const rl = checkRateLimit({
        key: `login:${email}`,
        limit: 10,
        windowMs: 15 * 60 * 1000,
      });
      if (!rl.allowed) {
        return null;
      }

      let user;
      try {
        user = await prisma.user.findUnique({
          where: { email },
          include: {
            store: { select: { id: true, slug: true, workspaceMode: true } },
            staffStore: { select: { id: true, slug: true, workspaceMode: true } },
          },
        });
      } catch (err) {
        console.error("[auth] Database error during authorize:", err);
        throw new DatabaseUnavailableError();
      }

      if (!user || !user.passwordHash) {
        return null;
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return null;
      }

      const activeStore = user.store ?? user.staffStore;

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role,
        storeId: activeStore?.id ?? null,
        storeSlug: activeStore?.slug ?? null,
        workspaceMode: activeStore?.workspaceMode ?? null,
      };
    },
  }),
];

// [GOOGLE_OAUTH_TEMPORARILY_DISABLED] Aktifkan kembali saat sudah siap rilis publik
// if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
//   providers.unshift(
//     Google({
//       clientId: process.env.GOOGLE_CLIENT_ID,
//       clientSecret: process.env.GOOGLE_CLIENT_SECRET,
//       allowDangerousEmailAccountLinking: true,
//     })
//   );
// }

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
      if (dbUser && dbUser.role === UserRole.MERCHANT) {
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
        if (dbUser && dbUser.role === UserRole.MERCHANT) {
          await provisionDefaultStoreForUser(dbUser);
        }
      }
      return true;
    },
    async jwt({ token, user, trigger, account }) {
      if (user) {
        token.id = user.id;
        token.role = (user.role as UserRole) ?? UserRole.MERCHANT;
        token.storeId = user.storeId ?? null;
        token.storeSlug = user.storeSlug ?? null;
        token.workspaceMode =
          (user.workspaceMode as WorkspaceMode | null) ?? null;
      }

      // Avoid redundant DB roundtrip on Credentials login (authorize already loaded role & store).
      // Only query DB on explicit session update, Google OAuth sign-in, or missing merchant store.
      const needsDbRefresh =
        trigger === "update" ||
        account?.provider === "google" ||
        (token.role === UserRole.MERCHANT && !token.storeSlug);

      if (token.id && needsDbRefresh) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          include: {
            store: { select: { id: true, slug: true, workspaceMode: true } },
            staffStore: { select: { id: true, slug: true, workspaceMode: true } },
          },
        });
        if (dbUser) {
          token.role = dbUser.role;
          token.email = dbUser.email;
          token.name = dbUser.name;
          if (dbUser.role === UserRole.MERCHANT && !dbUser.store) {
            const provisioned = await provisionDefaultStoreForUser(dbUser);
            token.storeId = provisioned?.id ?? null;
            token.storeSlug = provisioned?.slug ?? null;
            token.workspaceMode = provisioned?.workspaceMode ?? null;
          } else {
            const activeStore = dbUser.store ?? dbUser.staffStore;
            token.storeId = activeStore?.id ?? null;
            token.storeSlug = activeStore?.slug ?? null;
            token.workspaceMode = activeStore?.workspaceMode ?? null;
          }
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? "";
        session.user.role = (token.role as UserRole) ?? UserRole.MERCHANT;
        session.user.storeId = (token.storeId as string | null) ?? null;
        session.user.storeSlug = (token.storeSlug as string | null) ?? null;
        session.user.workspaceMode =
          (token.workspaceMode as WorkspaceMode | null) ?? null;
      }
      return session;
    },
  },
});
