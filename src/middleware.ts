import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import { isValidHostname } from "@/lib/security";

const { auth } = NextAuth(authConfig);

const MAIN_HOSTS = new Set([
  "localhost",
  "127.0.0.1",
  "hilsakarya.vercel.app",
  "hilsakarya.id",
  "www.hilsakarya.id",
  "hilsakarya.web.id",
  "www.hilsakarya.web.id",
]);

if (process.env.NEXT_PUBLIC_ROOT_DOMAIN) {
  const root = process.env.NEXT_PUBLIC_ROOT_DOMAIN.trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/^www\./, "");
  if (root) {
    MAIN_HOSTS.add(root);
    MAIN_HOSTS.add(`www.${root}`);
  }
}

if (process.env.NEXT_PUBLIC_APP_URL) {
  try {
    const host = new URL(process.env.NEXT_PUBLIC_APP_URL).hostname.toLowerCase();
    if (host) {
      MAIN_HOSTS.add(host);
      MAIN_HOSTS.add(host.startsWith("www.") ? host.slice(4) : `www.${host}`);
    }
  } catch {
    // ignore malformed URL
  }
}

function isCustomDomainHost(hostHeader: string | null): string | null {
  if (!hostHeader) return null;
  const hostname = hostHeader.split(":")[0].trim().toLowerCase();
  if (
    !hostname ||
    !isValidHostname(hostname) ||
    MAIN_HOSTS.has(hostname) ||
    hostname.endsWith(".vercel.app")
  ) {
    return null;
  }
  return hostname;
}

export default auth((req) => {
  const { pathname, search } = req.nextUrl;

  // 0. Production-Only Maintenance Mode:
  // Deployed domains (hilsakarya.id / *.vercel.app) show ONLY /maintenance during active
  // development, while localhost / 127.0.0.1 remains 100% open for local development.
  // To open production when ready to launch, set DISABLE_PRODUCTION_MAINTENANCE=true in Vercel env.
  const reqHost = (req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const isLocalDevHost =
    reqHost === "localhost" ||
    reqHost === "127.0.0.1" ||
    reqHost.endsWith(".local");
  const isProductionMaintenance =
    !isLocalDevHost && process.env.DISABLE_PRODUCTION_MAINTENANCE !== "true";

  if (isProductionMaintenance) {
    if (pathname === "/maintenance" || pathname === "/api/health") {
      return NextResponse.next();
    }
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        {
          error:
            "Platform hilsakarya.id sedang dalam masa pengembangan / pemeliharaan sistem.",
        },
        { status: 503 }
      );
    }
    const maintUrl = req.nextUrl.clone();
    maintUrl.pathname = "/maintenance";
    maintUrl.search = "";
    return NextResponse.rewrite(maintUrl);
  }

  // 1. Custom Domain Routing (PRO merchants -> /sites/[domain])
  const customHost = isCustomDomainHost(req.headers.get("host"));
  if (
    customHost &&
    !pathname.startsWith("/api") &&
    !pathname.startsWith("/_next") &&
    !pathname.startsWith("/sites") &&
    !/\.[a-z0-9]+$/i.test(pathname)
  ) {
    const rewriteUrl = req.nextUrl.clone();
    rewriteUrl.pathname = `/sites/${customHost}${pathname === "/" ? "" : pathname}`;
    return NextResponse.rewrite(rewriteUrl);
  }

  const session = req.auth;
  const userRole = session?.user?.role;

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

  if (
    pathname.startsWith("/api/dashboard") ||
    pathname.startsWith("/api/domains")
  ) {
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (userRole === "STAFF") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  if (pathname.startsWith("/api/account")) {
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  // 4. POS Workspace UI & API (/pos/*)
  // /pos supports BOTH NextAuth sessions (Owner/Staff) AND standalone paired POS devices
  // (Device Pairing + Cashier PIN Lock Screen inside /pos).
  // Pairing & sync APIs validate either NextAuth session or signed hk_pos_device cookie.
  if (
    pathname.startsWith("/api/pos") &&
    !pathname.startsWith("/api/pos/pair") &&
    !pathname.startsWith("/api/pos/sync")
  ) {
    const hasPosDevice = Boolean(req.cookies.get("hk_pos_device")?.value);
    if (!session?.user && !hasPosDevice) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|\\.well-known|favicon.ico|icon.png|manifest.json|sw.js|hero-hilsakarya.jpg|ecosystem-1.jpg|ecosystem-2.jpg|ecosystem-3.jpg|maintenance-engineer.webp|logo-mark.png|logo-mark-dark.png|logo-hilsakarya.png|mascot-ask.png|mascot-hero.png|pwa-icon.png|pwa-icon-192.png|pwa-icon-maskable.png|qr-whatsapp.png).*)",
  ],
};
