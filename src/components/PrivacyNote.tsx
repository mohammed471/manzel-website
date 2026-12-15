"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** One line under a form that collects a name and phone, linking to /privacy. */
export default function PrivacyNote({ className }: { className?: string }) {
  const t = useTranslations("common");
  return (
    <p className={cn("text-xs text-text-secondary", className)}>
      {t.rich("privacy_note", {
        link: (chunks) => (
          <Link href="/privacy" className="underline underline-offset-2 hover:text-primary">
            {chunks}
          </Link>
        ),
      })}
    </p>
  );
}
