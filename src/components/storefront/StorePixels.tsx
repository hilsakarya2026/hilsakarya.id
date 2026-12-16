"use client";

import Script from "next/script";

export function trackStorePixelEvent(
  eventName: "ViewContent" | "InitiateCheckout" | "Purchase",
  payload: { value?: number; currency?: string; contentName?: string }
) {
  if (typeof window === "undefined") return;
  const w = window as unknown as {
    fbq?: (...args: unknown[]) => void;
    ttq?: { track?: (...args: unknown[]) => void };
    dataLayer?: Record<string, unknown>[];
  };

  try {
    w.fbq?.("track", eventName, {
      value: payload.value ?? 0,
      currency: payload.currency ?? "IDR",
      content_name: payload.contentName,
    });
    w.ttq?.track?.(eventName, {
      value: payload.value ?? 0,
      currency: payload.currency ?? "IDR",
      content_name: payload.contentName,
    });
    w.dataLayer?.push({
      event: eventName,
      value: payload.value ?? 0,
      currency: payload.currency ?? "IDR",
      content_name: payload.contentName,
    });
  } catch {
    // ignore ad-blocker errors
  }
}

export default function StorePixels({
  metaPixelId,
  tiktokPixelId,
  gtmId,
}: {
  metaPixelId?: string | null;
  tiktokPixelId?: string | null;
  gtmId?: string | null;
}) {
  const rawMeta = metaPixelId?.replace(/[^0-9]/g, "") || "";
  const safeMeta = rawMeta.length >= 8 && rawMeta.length <= 22 ? rawMeta : "";
  const rawTiktok = tiktokPixelId?.replace(/[^A-Za-z0-9_-]/g, "") || "";
  const safeTiktok =
    rawTiktok.length >= 8 && rawTiktok.length <= 32 ? rawTiktok : "";
  const rawGtm = gtmId?.trim().toUpperCase() || "";
  const safeGtm = /^GTM-[A-Z0-9]{4,16}$/.test(rawGtm) ? rawGtm : "";

  return (
    <>
      {safeMeta && (
        <Script id={`meta-pixel-${safeMeta}`} strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${safeMeta}');fbq('track','PageView');`}
        </Script>
      )}

      {safeTiktok && (
        <Script id={`tiktok-pixel-${safeTiktok}`} strategy="afterInteractive">
          {`!function (w, d, t) {w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var n="https://analytics.tiktok.com/i18n/pixel/events.js";var s=d.createElement("script");s.type="text/javascript";s.async=!0;s.src=n+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(s,a)};ttq.load('${safeTiktok}');ttq.page();}(window, document, 'ttq');`}
        </Script>
      )}

      {safeGtm && (
        <Script id={`gtm-${safeGtm}`} strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${safeGtm}');`}
        </Script>
      )}
    </>
  );
}

