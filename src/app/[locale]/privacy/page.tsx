import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Mail, MessageCircle } from "lucide-react";
import { pageMeta } from "@/lib/pageMeta";
import PageHero from "@/components/ui/PageHero";
import { surfaceClasses } from "@/components/ui/Surface";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacy" });
  return pageMeta({ locale, path: "/privacy", title: t("meta_title"), description: t("meta_description") });
}

const SECTIONS = ["s1", "s2", "s3", "s4", "s5", "s6"] as const;

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  const tSite = await getTranslations("site");
  const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);

  return (
    <>
      <PageHero badge={t("badge")} title={t("title")} description={t("intro")} />

      <section className="py-14 md:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-5">
          {SECTIONS.map((s) => {
            const body = lines(t(`${s}_body`));
            return (
              <article key={s} className={cn(surfaceClasses("white"), "p-6 md:p-8")}>
                <h2 className="text-xl md:text-2xl text-primary">{t(`${s}_title`)}</h2>
                {body.length > 1 ? (
                  <ul className="mt-4 space-y-2.5 list-disc ps-5 text-text-secondary leading-relaxed marker:text-accent">
                    {body.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-text-secondary leading-relaxed">{body[0]}</p>
                )}
                {s === "s6" && (
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href={`https://wa.me/${tSite("whatsapp")}?text=${encodeURIComponent(t("whatsapp_msg"))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClasses("primary", "md")}
                    >
                      <MessageCircle className="w-4 h-4" />
                      {t("contact_whatsapp")}
                    </a>
                    {tSite("email").trim() && (
                      <a href={`mailto:${tSite("email")}`} className={buttonClasses("outline", "md")}>
                        <Mail className="w-4 h-4" />
                        {t("contact_email")}
                      </a>
                    )}
                  </div>
                )}
              </article>
            );
          })}
          <p className="text-sm text-text-secondary">{t("updated")}</p>
        </div>
      </section>
    </>
  );
}
