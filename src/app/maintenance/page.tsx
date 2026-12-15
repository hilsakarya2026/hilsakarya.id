import MaintenanceScreen from "@/components/landing/MaintenanceScreen";
import { DEFAULT_LANDING_CONFIG } from "@/lib/defaults";

export default function MaintenancePage() {
  return (
    <MaintenanceScreen
      platformName={DEFAULT_LANDING_CONFIG.platformName}
      message="Tim teknis hilsakarya.id sedang menyetel ulang mesin etalase online, kasir POS offline-first, serta integrasi pembayaran dan pengiriman. Begitu selesai, bisnis Anda siap melaju lebih cepat, lebih rapi, dan tanpa hambatan."
      hotline={DEFAULT_LANDING_CONFIG.hotline}
      whatsappUrl={DEFAULT_LANDING_CONFIG.whatsappUrl}
      showAdminLogin={false}
    />
  );
}
