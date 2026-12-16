import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  getServerSigningSecret,
  rateLimitResponse,
} from "@/lib/security";

// SERVER-ONLY: Issues a signed short-lived single-use CAPTCHA challenge token.
// Supports optional Google reCAPTCHA v2 when RECAPTCHA_SECRET_KEY is configured in .env.
export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `captcha-issue:${ip}`,
    limit: 30,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds);
  }

  const secret = getServerSigningSecret();
  const nonce = crypto.randomBytes(16).toString("hex");
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
  const payload = `${nonce}.${expiresAt}`;
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  return NextResponse.json(
    {
      challengeToken: `${payload}.${sig}`,
      recaptchaEnabled: Boolean(
        process.env.RECAPTCHA_SECRET_KEY &&
          process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY
      ),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
