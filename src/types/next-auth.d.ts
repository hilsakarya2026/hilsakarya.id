import type { DefaultSession } from "next-auth";
import type { UserRole } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      storeId: string | null;
      storeSlug: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role?: UserRole;
    storeId?: string | null;
    storeSlug?: string | null;
  }
}

