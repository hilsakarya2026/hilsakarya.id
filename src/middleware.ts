import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

const MAIN_HOSTS = new Set([
  "localhost",
  "127.0.0.1",
  "hilsakarya.vercel.app",
  "hilsakarya.id",
  "www.hilsakarya.id",
]);

function isCustomDomainHost(hostHeader: string | null): string | null {
  if (!hostHeader) return null;
  const hostname = hostHeader.split(":")[0].toLowerCase();
  if (!hostname || MAIN_HOSTS.has(hostname) || hostname.endsWith(".vercel.app")) {
    return null;
  }
  return hostname;
}

export default auth((req) => {
  const { pathname, search } = req.nextUrl;

  // 1. Custom Domain Routing (PRO merchants -> /sites/[domain])
  const customHost = isCustomDomainHost(req.headers.get("host"));
  if (
    customHost &&
    !pathname.startsWith("/api") &&
    !pathname.startsWith("/_next") &&
    !pathname.startsWith("/sites")
  ) {
    const rewriteUrl = req.nextUrl.clone();
    rewriteUrl.pathname = `/sites/${customHost}${pathname === "/" ? "" : pathname}`;
    return NextResponse.rewrite(rewriteUrl);
  }

  const session = req.auth;
  const userRole = session?.user?.role;
  const workspaceMode = session?.user?.workspaceMode;

  // 2. Protect Admin UI & API (/admin/* and /master-admin/*)
  if (pathname.startsWith("/admin") || pathname.startsWith("/master-admin")) {
    if (!session?.user) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    if (userRole !== "ADMIN") {
      return NextResponse.redirect(
        new URL(userRole === "STAFF" ? "/pos" : "/dashboard", req.url)
      );
    }
  }

  if (
    pathname.startsWith("/api/admin") ||
    pathname.startsWith("/api/master-admin")
  ) {
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  // 3. Protect Merchant Dashboard UI & API (/dashboard/*)
  if (pathname.startsWith("/dashboard")) {
    if (!session?.user) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    if (userRole === "STAFF") {
      return NextResponse.redirect(new URL("/pos", req.url));
    }
  }

  if (pathname.startsWith("/api/dashboard")) {
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (userRole === "STAFF") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  // 4. Protect POS Workspace UI & API (/pos/*)
  if (pathname.startsWith("/pos")) {
    if (!session?.user) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    if (
      userRole === "MERCHANT" &&
      workspaceMode === "STOREFRONT"
    ) {
      return NextResponse.redirect(
        new URL("/dashboard/settings?hint=enable-pos", req.url)
      );
    }
  }

  if (pathname.startsWith("/api/pos")) {
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.png|manifest.json|sw.js|logo-mark.png|logo-hilsakarya.png|qr-whatsapp.png).*)",
  ],
};
