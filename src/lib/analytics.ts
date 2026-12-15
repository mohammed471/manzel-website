declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
    fbq: (...args: unknown[]) => void;
    dataLayer: unknown[];
  }
}

export function trackGA4Event(
  event: string,
  params?: Record<string, string | number>
) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", event, params);
  }
}

/** A Meta Pixel standard event (Lead, Contact, PageView…). */
export function trackFBEvent(event: string, params?: Record<string, string | number>) {
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    window.fbq("track", event, params);
  }
}

/** A Meta Pixel custom event (for custom conversions). */
export function trackFBCustom(event: string, params?: Record<string, string | number>) {
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    window.fbq("trackCustom", event, params);
  }
}

/** A sent contact / booking / quote request: GA4 `generate_lead` + Pixel `Lead`. */
export function trackLead(form: "contact" | "booking" | "calculator_offer" | "area_offer") {
  trackGA4Event("generate_lead", { form });
  trackFBEvent("Lead", { content_name: form });
}

/** What a tapped link opens, if it is a way of reaching Manzel. */
export function contactMethod(href: string): "whatsapp" | "phone" | null {
  if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\/\d/.test(href)) return "whatsapp";
  if (href.startsWith("tel:")) return "phone";
  return null;
}
