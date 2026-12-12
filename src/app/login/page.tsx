import { redirect } from "next/navigation";
import { getSafeSession } from "@/lib/auth-helpers";
import { getLandingConfig } from "@/lib/landing";
import LoginClient from "@/components/auth/LoginClient";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const session = await getSafeSession();
  const params = await searchParams;

  if (session?.user) {
    if (session.user.role === "ADMIN") {
      redirect("/master-admin");
    }
    if (
      session.user.role === "STAFF" ||
      session.user.workspaceMode === "POS"
    ) {
      redirect("/pos");
    }
    redirect("/dashboard");
  }

  const landingConfig = await getLandingConfig();
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  return (
    <LoginClient
      platformName={landingConfig.platformName}
      primaryColor={landingConfig.primaryColor}
      googleEnabled={googleEnabled}
      callbackUrl={params.callbackUrl}
    />
  );
}
