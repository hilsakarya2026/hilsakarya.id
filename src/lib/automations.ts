export interface StoreAutomationConfig {
  welcomeEnabled: boolean;
  welcomeTemplate: string;
  followupEnabled: boolean;
  followupTemplate: string;
  upsellEnabled: boolean;
  upsellTemplate: string;
  emailEnabled: boolean;
  emailSubject: string;
}

export interface AutomationLogItem {
  id: string;
  orderCode: string;
  customerName: string;
  type: "WELCOME" | "FOLLOWUP" | "UPSELL";
  channel: string;
  status: "SENT" | "QUEUED_MANUAL";
  sentAt: string;
}

export const DEFAULT_AUTOMATION_CONFIG: StoreAutomationConfig = {
  welcomeEnabled: true,
  welcomeTemplate:
    "Halo {{nama}}, pesanan Anda *{{orderCode}}* di *{{toko}}* sebesar *{{total}}* telah kami terima. Terima kasih sudah berbelanja!",
  followupEnabled: true,
  followupTemplate:
    "Halo {{nama}}, pesanan *{{orderCode}}* di *{{toko}}* sebesar *{{total}}* masih menunggu pembayaran. Yuk selesaikan agar segera kami kirim hari ini!",
  upsellEnabled: false,
  upsellTemplate:
    "Halo {{nama}}, terima kasih sudah berbelanja di *{{toko}}*! Khusus pelanggan setia, gunakan kode kupon spesial untuk pembelian berikutnya.",
  emailEnabled: true,
  emailSubject: "Konfirmasi Pesanan {{orderCode}} — {{toko}}",
};

export function extractAutomationConfig(
  themeConfig: unknown
): StoreAutomationConfig {
  if (!themeConfig || typeof themeConfig !== "object") {
    return DEFAULT_AUTOMATION_CONFIG;
  }
  const raw = (themeConfig as Record<string, unknown>).automationConfig;
  if (!raw || typeof raw !== "object") {
    return DEFAULT_AUTOMATION_CONFIG;
  }
  const r = raw as Partial<StoreAutomationConfig>;
  return {
    welcomeEnabled:
      typeof r.welcomeEnabled === "boolean"
        ? r.welcomeEnabled
        : DEFAULT_AUTOMATION_CONFIG.welcomeEnabled,
    welcomeTemplate:
      typeof r.welcomeTemplate === "string" && r.welcomeTemplate.trim()
        ? r.welcomeTemplate
        : DEFAULT_AUTOMATION_CONFIG.welcomeTemplate,
    followupEnabled:
      typeof r.followupEnabled === "boolean"
        ? r.followupEnabled
        : DEFAULT_AUTOMATION_CONFIG.followupEnabled,
    followupTemplate:
      typeof r.followupTemplate === "string" && r.followupTemplate.trim()
        ? r.followupTemplate
        : DEFAULT_AUTOMATION_CONFIG.followupTemplate,
    upsellEnabled:
      typeof r.upsellEnabled === "boolean"
        ? r.upsellEnabled
        : DEFAULT_AUTOMATION_CONFIG.upsellEnabled,
    upsellTemplate:
      typeof r.upsellTemplate === "string" && r.upsellTemplate.trim()
        ? r.upsellTemplate
        : DEFAULT_AUTOMATION_CONFIG.upsellTemplate,
    emailEnabled:
      typeof r.emailEnabled === "boolean"
        ? r.emailEnabled
        : DEFAULT_AUTOMATION_CONFIG.emailEnabled,
    emailSubject:
      typeof r.emailSubject === "string" && r.emailSubject.trim()
        ? r.emailSubject
        : DEFAULT_AUTOMATION_CONFIG.emailSubject,
  };
}

export function extractAutomationLogs(themeConfig: unknown): AutomationLogItem[] {
  if (!themeConfig || typeof themeConfig !== "object") return [];
  const raw = (themeConfig as Record<string, unknown>).automationLogs;
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 50) as AutomationLogItem[];
}

export function renderAutomationTemplate(
  template: string,
  vars: {
    nama: string;
    orderCode: string;
    total: string;
    toko: string;
    paymentMethod?: string;
  }
): string {
  return template
    .replace(/\{\{nama\}\}/gi, vars.nama)
    .replace(/\{\{orderCode\}\}/gi, vars.orderCode)
    .replace(/\{\{total\}\}/gi, vars.total)
    .replace(/\{\{toko\}\}/gi, vars.toko)
    .replace(/\{\{metode\}\}/gi, vars.paymentMethod || "");
}

