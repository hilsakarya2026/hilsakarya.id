import type { DefaultSession } from "next-auth";
import type { UserRole, WorkspaceMode } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      storeId: string | null;
      storeSlug: string | null;
      workspaceMode: WorkspaceMode | null;
    } & DefaultSession["user"];
  }

  interface User {
    role?: UserRole;
    storeId?: string | null;
    storeSlug?: string | null;
    workspaceMode?: WorkspaceMode | null;
  }
}
