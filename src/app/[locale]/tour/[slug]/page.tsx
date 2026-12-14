import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { ButtonLink } from "@/components/ui/Button";
import PanoViewer from "@/components/tour/PanoViewer";
import { getTour, tourSlugs } from "@/lib/tours";

// 360° tour of a client's design (src/data/tours.json). Unlisted: the owner sends the
// link to the client, so it is noindex and kept out of the sitemap, search and menus.

interface TourPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => tourSlugs().map((slug) => ({ locale, slug })));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: TourPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const tour = getTour(slug, locale);
  const t = await getTranslations({ locale, namespace: "tour" });
  if (!tour) return { title: t("meta_title_plain"), robots: { index: false, follow: false } };
  return {
    title: t("meta_title", { name: tour.title }),
    description: t("meta_description", { name: tour.title }),
    robots: { index: false, follow: false },
  };
}

export default async function TourPage({ params }: TourPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const tour = getTour(slug, locale);
  if (!tour) notFound();
  const t = await getTranslations("tour");

  return (
    <section className="px-4 pb-16 pt-24 sm:px-6 md:pb-24 md:pt-28 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-5 flex flex-wrap items-end justify-between gap-4 md:mb-6">
          <div>
            <p className="text-sm font-bold text-accent">{t("badge")}</p>
            <h1 dir="auto" className="mt-1 text-3xl text-primary md:text-4xl">
              {tour.title}
            </h1>
          </div>
          <ButtonLink href="/booking" variant="accent">
            {t("cta")}
          </ButtonLink>
        </header>
        <PanoViewer scenes={tour.scenes} />
        <p className="mt-4 text-sm text-text-secondary">{t("note")}</p>
      </div>
    </section>
  );
}
