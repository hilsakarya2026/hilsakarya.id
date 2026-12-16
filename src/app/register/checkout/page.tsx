import React from "react";
import { redirect } from "next/navigation";
import { getSafeSession } from "@/lib/auth-helpers";
import { getLandingConfig } from "@/lib/landing";
import { getPlanBySlug } from "@/lib/plans";
import RegisterCheckoutClient from "@/components/auth/RegisterCheckoutClient";

export const dynamic = "force-dynamic";

export default async function RegisterCheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; cycle?: string }>;
}) {
  const [session, config, params] = await Promise.all([
    getSafeSession(),
    getLandingConfig(),
    searchParams,
  ]);

  if (session?.user) {
    if (session.user.role === "ADMIN") redirect("/master-admin");
    if (session.user.role === "STAFF") redirect("/pos");
    redirect("/dashboard");
  }

  const plan = getPlanBySlug(params.plan);
  const initialYearly = params.cycle === "yearly";

  return (
    <RegisterCheckoutClient
      platformName={config.platformName}
      primaryColor={config.primaryColor || "#102850"}
      plan={plan}
      initialYearly={initialYearly}
    />
  );
}

