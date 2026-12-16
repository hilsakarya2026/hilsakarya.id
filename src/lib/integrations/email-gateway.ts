// SERVER-ONLY: Transactional Email & Email Marketing Gateway (Resend, Mailchimp).
// All API keys live strictly in server process.env and are NEVER exposed to the frontend.

export function getEmailEnvStatus() {
  return {
    RESEND: Boolean(process.env.RESEND_API_KEY),
    MAILCHIMP: Boolean(
      process.env.MAILCHIMP_API_KEY && process.env.MAILCHIMP_AUDIENCE_ID
    ),
  };
}

export async function sendOrderEmailNotification(params: {
  toEmail: string | null | undefined;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; provider: "RESEND" | "NONE" }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !params.toEmail) {
    return { sent: false, provider: "NONE" };
  }

  const from =
    process.env.EMAIL_FROM_ADDRESS || "Hilsakarya <no-reply@hilsakarya.id>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.toEmail],
        subject: params.subject,
        html: params.html,
      }),
    });
    return { sent: res.ok, provider: res.ok ? "RESEND" : "NONE" };
  } catch (err) {
    console.error("[email-gateway] Resend error:", err);
    return { sent: false, provider: "NONE" };
  }
}

export async function syncCustomerToEmailAudience(params: {
  email: string | null | undefined;
  name: string;
  storeSlug: string;
}): Promise<boolean> {
  const apiKey = process.env.MAILCHIMP_API_KEY;
  const audienceId = process.env.MAILCHIMP_AUDIENCE_ID;
  if (!apiKey || !audienceId || !params.email) return false;

  const dc = apiKey.split("-")[1];
  if (!dc) return false;

  try {
    const auth = Buffer.from(`anystring:${apiKey}`).toString("base64");
    const res = await fetch(
      `https://${dc}.api.mailchimp.com/3.0/lists/${audienceId}/members`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email_address: params.email,
          status: "subscribed",
          merge_fields: { FNAME: params.name },
          tags: [params.storeSlug, "hilsakarya-customer"],
        }),
      }
    );
    return res.ok;
  } catch (err) {
    console.error("[email-gateway] Mailchimp sync error:", err);
    return false;
  }
}

