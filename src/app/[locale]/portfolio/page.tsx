import type { Metadata } from "next";
import { pageMeta } from "@/lib/pageMeta";
import { getTranslations, setRequestLocale } from "next-intl/server";
import AnimatedSection from "@/components/AnimatedSection";
import PortfolioFilter from "@/components/PortfolioFilter";
import PageHero from "@/components/ui/PageHero";
import SectionHeader from "@/components/ui/SectionHeader";
import ImageTile from "@/components/home/ImageTile";
import { getStats } from "@/components/home/homeData";
import OpenBooksSection from "@/components/home/OpenBooksSection";
import TrustSection from "@/components/home/TrustSection";
import ClosingCTA from "@/components/home/ClosingCTA";
import { getActiveCategories, getProjects, getProjectImageUrl, projectLocation, projectName } from "@/lib/portfolio";
import { cn } from "@/lib/utils";


export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return pageMeta({ locale, path: "/portfolio", title: t("portfolio_title"), description: t("portfolio_description") });
}

export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("portfolio");
  const categories = await getActiveCategories();
  const allProjects = await getProjects();

  const categoryCards = categories.map((c) => {
    const key = c.id.replace(/-/g, "_");
    const projects = allProjects.filter((p) => p.category === c.id);
    const first = projects[0];
    return {
      id: c.id,
      title: t(`cat_${key}`),
      description: t(`cat_${key}_desc`),
      count: t("projects_count", { count: projects.length, n: String(projects.length) }),
      imageUrl: first ? getProjectImageUrl(c.id, first.id, first.images[0] || "cover.jpg") : null,
    };
  });

  // Prepare data for client components
  const categoryData = categoryCards.map((c) => ({ id: c.id, translatedName: c.title }));

  const projectData = allProjects.map((p) => ({
    id: p.id,
    category: p.category,
    name: projectName(p, locale).text,
    nameLang: projectName(p, locale).lang,
    location: projectLocation(p, locale).text,
    locationLang: projectLocation(p, locale).lang,
    kind: p.kind,
    year: p.year,
    coverUrl: getProjectImageUrl(p.category, p.id, p.images[0] || "cover.jpg"),
  }));

  const stats = await getStats("portfolio");

  return (
    <>
      <PageHero badge={t("title")} title={t("hero_title")} description={t("hero_description")} />

      {/* Categories */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection>
            <SectionHeader badge={t("categories_subtitle")} title={t("stats_title")} description={t("stats_subtitle")} />
          </AnimatedSection>
          <div className="grid grid-cols-2 lg:grid-cols-6 auto-rows-[200px] md:auto-rows-[260px] gap-3 md:gap-4">
            {categoryCards.map((c, i) => (
              <AnimatedSection
                key={c.id}
                delay={i * 0.06}
                className={cn(categoryCards.length === 1 ? "lg:col-span-6" : i < 2 ? "lg:col-span-3" : "lg:col-span-2", i === 0 && "col-span-2")}
              >
                <ImageTile
                  href={`/portfolio/${c.id}`}
                  imageUrl={c.imageUrl}
                  eyebrow={c.count}
                  title={c.title}
                  description={c.description}
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  className="h-full"
                />
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      <TrustSection stats={stats} testimonials={[]} />

      {/* All projects with filters */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection>
            <SectionHeader title={t("projects_section_title")} />
          </AnimatedSection>
          <AnimatedSection delay={0.1}>
            <PortfolioFilter categories={categoryData} projects={projectData} />
          </AnimatedSection>
        </div>
      </section>

      {/* Open-book contract — the sample house, same as on the home page */}
      <OpenBooksSection />

      <ClosingCTA title={t("cta_title")} />
    </>
  );
}
