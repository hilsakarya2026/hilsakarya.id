import { NextResponse } from "next/server";

// ============================================================================
// 1. Memory-Bounded Sliding-Window Rate Limiter (Zero External Dependencies)
// ============================================================================
interface RateBucket {
  count: number;
  resetAt: number;
}

const MAX_RATE_ENTRIES = 5000;
const rateBuckets = new Map<string, RateBucket>();

function pruneRateBuckets(now: number) {
  if (rateBuckets.size < MAX_RATE_ENTRIES) return;
  for (const [k, v] of rateBuckets.entries()) {
    if (v.resetAt <= now) {
      rateBuckets.delete(k);
    }
  }
  // Hard cap eviction if still above threshold under flood
  if (rateBuckets.size >= MAX_RATE_ENTRIES) {
    const excess = rateBuckets.size - Math.floor(MAX_RATE_ENTRIES * 0.75);
    let removed = 0;
    for (const k of rateBuckets.keys()) {
      rateBuckets.delete(k);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

export function getClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim().slice(0, 64);

  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim().slice(0, 64);

  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }

  return "unknown";
}

export function checkRateLimit(params: {
  key: string;
  limit: number;
  windowMs: number;
}): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  pruneRateBuckets(now);

  const existing = rateBuckets.get(params.key);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(params.key, {
      count: 1,
      resetAt: now + params.windowMs,
    });
    return {
      allowed: true,
      remaining: Math.max(0, params.limit - 1),
      retryAfterSeconds: Math.ceil(params.windowMs / 1000),
    };
  }

  if (existing.count >= params.limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, params.limit - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export function rateLimitResponse(
  retryAfterSeconds: number,
  message = "Terlalu banyak permintaan. Silakan tunggu beberapa saat lalu coba lagi."
) {
  return NextResponse.json(
    { error: message },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
        "Cache-Control": "no-store",
      },
    }
  );
}

// ============================================================================
// 2. Single-Use CAPTCHA Nonce Replay Prevention
// ============================================================================
const consumedNonces = new Map<string, number>();

export function consumeCaptchaNonce(nonce: string, expiresAt: number): boolean {
  const now = Date.now();
  if (consumedNonces.size > 3000) {
    for (const [k, exp] of consumedNonces.entries()) {
      if (exp <= now) consumedNonces.delete(k);
    }
  }
  if (consumedNonces.has(nonce)) {
    return false;
  }
  consumedNonces.set(nonce, expiresAt);
  return true;
}

// ============================================================================
// 3. Server-Side Signing Secret (Never uses weak hardcoded string in prod)
// ============================================================================
let ephemeralFallbackSecret: string | null = null;

export function getServerSigningSecret(): string {
  const envSecret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (process.env.NODE_ENV === "production") {
    // Generate a process-local cryptographically random key (Web Crypto API — Edge & Node safe)
    if (!ephemeralFallbackSecret) {
      const bytes = new Uint8Array(32);
      globalThis.crypto.getRandomValues(bytes);
      ephemeralFallbackSecret = Array.from(bytes, (b) =>
        b.toString(16).padStart(2, "0")
      ).join("");
      console.error(
        "[security] WARNING: AUTH_SECRET is missing or too short in production! Set AUTH_SECRET in .env."
      );
    }
    return ephemeralFallbackSecret;
  }
  return "dev-only-local-signing-secret-hilsakarya-2026";
}

// ============================================================================
// 4. URL, Hostname & CSV Injection Sanitizers
// ============================================================================
const HOSTNAME_REGEX =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

export function isValidHostname(hostname: string): boolean {
  if (!hostname || hostname.length > 253) return false;
  return HOSTNAME_REGEX.test(hostname);
}

const SAFE_DATA_IMAGE_REGEX =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export function isSafeAssetUrl(raw: string | null | undefined): boolean {
  if (!raw || raw.trim() === "") return true;
  const val = raw.trim();
  if (val.length > 2_000_000) return false; // cap base64 / URL payload at ~2MB
  if (val.startsWith("/")) {
    return !val.startsWith("//") && !val.includes("..");
  }
  if (val.startsWith("data:")) {
    return SAFE_DATA_IMAGE_REGEX.test(val);
  }
  try {
    const parsed = new URL(val);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isSafeExternalUrl(raw: string | null | undefined): boolean {
  if (!raw || raw.trim() === "") return true;
  const val = raw.trim();
  if (val.length > 1000) return false;
  try {
    const parsed = new URL(val);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  const trimmedStart = str.replace(/^[\s]+/, "");
  const neutralized = /^[=+\-@\t\r]/.test(trimmedStart) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

