"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { contactMethod, trackFBEvent, trackGA4Event } from "@/lib/analytics";

/**
 * Site-wide measurement that has no single component to live in:
 * - Pixel PageView on client-side navigation (the init script only counts the first page;
 *   GA4's enhanced measurement already counts history changes).
 * - Every tap on a WhatsApp or phone link → GA4 `contact_click` + Pixel `Contact`, wherever
 *   the link is (header, footer, product page, floating button…). Share links (wa.me/?text)
 *   are not a way of reaching Manzel and are left out.
 */
export default function AnalyticsEvents() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    trackFBEvent("PageView");
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      const method = a && contactMethod(a.getAttribute("href") ?? "");
      if (!method) return;
      trackGA4Event("contact_click", { method, page: window.location.pathname });
      trackFBEvent("Contact", { content_name: method });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
