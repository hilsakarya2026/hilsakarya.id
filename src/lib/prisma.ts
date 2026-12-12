import dns from "node:dns";
import net from "node:net";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

try {
  dns.setDefaultResultOrder("ipv4first");
} catch {
  // Ignore if runtime does not support setDefaultResultOrder
}

const DNS_CACHE_TTL_MS = 5 * 60 * 1000;
const ipv4Cache = new Map<string, { address: string; expiresAt: number }>();

const publicResolver = new dns.Resolver();
try {
  publicResolver.setServers(["1.1.1.1", "8.8.8.8"]);
} catch {
  // Fallback to OS resolver only if custom servers cannot be configured
}

/**
 * Fast IPv4 lookup that avoids 10s+ local systemd-resolved / IPv6 DNS stalls
 * by caching resolved IPv4 addresses and racing OS DNS with public DNS (1.1.1.1 / 8.8.8.8).
 */
function fastIpv4Lookup(
  hostname: string,
  options: dns.LookupOptions,
  callback: (
    err: NodeJS.ErrnoException | null,
    address: string | dns.LookupAddress[],
    family?: number
  ) => void
) {
  const wantAll = Boolean((options as { all?: boolean })?.all);
  const respond = (ip: string) => {
    if (wantAll) {
      callback(null, [{ address: ip, family: 4 }]);
    } else {
      callback(null, ip, 4);
    }
  };

  if (net.isIPv4(hostname)) {
    respond(hostname);
    return;
  }

  if (hostname === "localhost") {
    respond("127.0.0.1");
    return;
  }

  const cached = ipv4Cache.get(hostname);
  if (cached && cached.expiresAt > Date.now()) {
    respond(cached.address);
    return;
  }

  let settled = false;
  let pending = 2;
  let lastErr: NodeJS.ErrnoException | null = null;

  const finish = (err: NodeJS.ErrnoException | null, ip?: string) => {
    if (settled) return;
    if (!err && ip) {
      settled = true;
      ipv4Cache.set(hostname, {
        address: ip,
        expiresAt: Date.now() + DNS_CACHE_TTL_MS,
      });
      respond(ip);
      return;
    }
    lastErr = err;
    pending -= 1;
    if (pending <= 0) {
      settled = true;
      callback(lastErr ?? new Error(`DNS lookup failed for ${hostname}`), "");
    }
  };

  dns.lookup(hostname, { family: 4 }, (err, address) => {
    finish(err, address);
  });

  publicResolver.resolve4(hostname, (err, addresses) => {
    finish(err, addresses?.[0]);
  });
}

function createFastIpv4Socket(): net.Socket {
  const socket = new net.Socket();
  const originalConnect = socket.connect.bind(socket);

  socket.connect = ((...args: unknown[]) => {
    if (
      typeof args[0] === "number" &&
      typeof args[1] === "string"
    ) {
      const port = args[0];
      const host = args[1];
      const cb = typeof args[2] === "function" ? (args[2] as () => void) : undefined;
      return originalConnect(
        {
          port,
          host,
          family: 4,
          lookup: fastIpv4Lookup as unknown as net.LookupFunction,
        },
        cb
      );
    }
    return (originalConnect as (...a: unknown[]) => net.Socket)(...args);
  }) as net.Socket["connect"];

  return socket;
}

const globalForPrisma = globalThis as unknown as {
  prismaPg: PrismaClient | undefined;
  pgPoolV2: Pool | undefined;
};

function createPrismaClient(): PrismaClient {
  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) {
    return new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["warn"] : ["error"],
    });
  }

  let connectionString = rawUrl;
  let useSsl = false;

  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    const isLocal =
      host === "localhost" || host === "127.0.0.1" || host === "::1";
    const sslMode = parsed.searchParams.get("sslmode");

    if (!isLocal || (sslMode && sslMode !== "disable")) {
      useSsl = true;
    }

    // Remove sslmode/pgbouncer params so node-postgres uses our explicit ssl config cleanly
    parsed.searchParams.delete("sslmode");
    parsed.searchParams.delete("pgbouncer");
    parsed.searchParams.delete("connection_limit");
    connectionString = parsed.toString();
  } catch {
    useSsl =
      rawUrl.includes("supabase.com") || rawUrl.includes("sslmode=require");
  }

  const pool =
    globalForPrisma.pgPoolV2 ??
    new Pool({
      connectionString,
      max: process.env.NODE_ENV === "production" ? 5 : 10,
      connectionTimeoutMillis: 15000,
      idleTimeoutMillis: process.env.NODE_ENV === "production" ? 30000 : 120000,
      keepAlive: true,
      keepAliveInitialDelayMillis: 10000,
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      stream: () => createFastIpv4Socket(),
    });

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.pgPoolV2 = pool;
  }

  const adapter = new PrismaPg(pool);

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prismaPg ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prismaPg = prisma;
}
