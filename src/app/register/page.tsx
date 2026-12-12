import { redirect } from "next/navigation";
import { getSafeSession } from "@/lib/auth-helpers";
import { getLandingConfig } from "@/lib/landing";
import RegisterClient from "@/components/auth/RegisterClient";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const [session, config] = await Promise.all([
    getSafeSession(),
    getLandingConfig(),
  ]);

  if (session?.user) {
    if (session.user.role === "ADMIN") redirect("/master-admin");
    if (session.user.role === "STAFF") redirect("/pos");
    redirect("/dashboard");
  }

  return (
    <RegisterClient
      platformName={config.platformName}
      primaryColor={config.primaryColor}
    />
  );
}

