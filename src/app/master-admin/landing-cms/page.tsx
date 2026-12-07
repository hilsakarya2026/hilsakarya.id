import { getLandingConfig } from "@/lib/landing";
import LandingCmsClient from "@/components/admin/LandingCmsClient";

export const dynamic = "force-dynamic";

export default async function MasterAdminLandingCmsPage() {
  const config = await getLandingConfig();
  return <LandingCmsClient initialConfig={config} />;
}

