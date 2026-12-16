import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  consumeCaptchaNonce,
  getClientIp,
  getServerSigningSecret,
  rateLimitResponse,
} from "@/lib/security";

const verifySchema = z.object({
  challengeToken: z.string().min(10).max(256).optional(),
  recaptchaToken: z.string().min(10).max(4096).optional(),
});

// SERVER-ONLY CAPTCHA verification endpoint.
// Never trusts client boolean alone — enforces Google reCAPTCHA when configured,
// otherwise validates single-use HMAC-signed server challenge token.
export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit({
      key: `captcha-verify:${ip}`,
      limit: 20,
      windowMs: 10 * 60 * 1000,
    });
    if (!rl.allowed) {
      return rateLimitResponse(rl.retryAfterSeconds);
    }

    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Verifikasi CAPTCHA tidak valid" },
        { status: 400 }
      );
    }

    const recaptchaRequired = Boolean(
      process.env.RECAPTCHA_SECRET_KEY &&
        process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY
    );

    // 1. Live Google reCAPTCHA v2 verification (no fallback bypass when enabled!)
    if (recaptchaRequired) {
      if (!parsed.data.recaptchaToken) {
        return NextResponse.json(
          { ok: false, error: "Silakan selesaikan verifikasi reCAPTCHA." },
          { status: 400 }
        );
      }

      const form = new URLSearchParams();
      form.set("secret", process.env.RECAPTCHA_SECRET_KEY!);
      form.set("response", parsed.data.recaptchaToken);

      const res = await fetch(
        "https://www.google.com/recaptcha/api/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: form.toString(),
        }
      );
      const data = await res.json();
      if (data?.success) {
        return NextResponse.json({ ok: true, provider: "RECAPTCHA" });
      }
      return NextResponse.json(
        { ok: false, error: "Verifikasi reCAPTCHA gagal. Silakan ulangi." },
        { status: 400 }
      );
    }

    // 2. Built-in single-use HMAC-signed server challenge token verification
    const token = parsed.data.challengeToken;
    if (!token) {
      return NextResponse.json(
        { ok: false, error: "Silakan centang 'Saya bukan robot' terlebih dahulu." },
        { status: 400 }
      );
    }

    const parts = token.split(".");
    if (parts.length !== 3) {
      return NextResponse.json(
        { ok: false, error: "Token verifikasi tidak valid." },
        { status: 400 }
      );
    }

    const [nonce, expiresStr, sig] = parts;
    const expiresAt = Number(expiresStr);
    if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
      return NextResponse.json(
        { ok: false, error: "Verifikasi kedaluwarsa. Silakan centang ulang." },
        { status: 400 }
      );
    }

    const secret = getServerSigningSecret();
    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${nonce}.${expiresStr}`)
      .digest("hex");

    const isValid =
      sig.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(sig, "utf8"), Buffer.from(expected, "utf8"));

    if (!isValid) {
      return NextResponse.json(
        { ok: false, error: "Signature CAPTCHA tidak sah." },
        { status: 400 }
      );
    }

    // Prevent challenge replay attacks
    if (!consumeCaptchaNonce(nonce, expiresAt)) {
      return NextResponse.json(
        { ok: false, error: "Token verifikasi sudah digunakan. Silakan centang ulang." },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, provider: "SERVER_CHALLENGE" });
  } catch (err) {
    console.error("POST /api/auth/verify-captcha error:", err);
    return NextResponse.json(
      { ok: false, error: "Gagal memverifikasi CAPTCHA." },
      { status: 500 }
    );
  }
}
