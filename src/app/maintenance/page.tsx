import MaintenanceScreen from "@/components/landing/MaintenanceScreen";
import { DEFAULT_LANDING_CONFIG } from "@/lib/defaults";

export default function MaintenancePage() {
  return (
    <MaintenanceScreen
      platformName={DEFAULT_LANDING_CONFIG.platformName}
      message="Platform hilsakarya.id sedang dalam tahap pengembangan dan peningkatan sistem menyeluruh untuk pengalaman berjualan online & kasir POS terbaik. Kami akan segera hadir kembali!"
      hotline={DEFAULT_LANDING_CONFIG.hotline}
      whatsappUrl={DEFAULT_LANDING_CONFIG.whatsappUrl}
      showAdminLogin={false}
    />
  );
}

