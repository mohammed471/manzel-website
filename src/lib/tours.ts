import tours from "@/data/tours.json";

// 360° tours: unlisted pages (/tour/<slug>) the owner sends to a client on WhatsApp.
// The slug carries a short random suffix so a tour can't be guessed; tours are noindex
// and stay out of the sitemap, search and menus. Each scene is a 2:1 equirectangular
// image in public/tours/<tour>/ (4096 × 2048 WebP — the widest texture iOS Safari takes).

export interface TourScene {
  id: string;
  name: string;
  image: string;
  yaw: number;
}

export interface Tour {
  slug: string;
  title: string;
  scenes: TourScene[];
}

interface RawTour {
  slug: string;
  title_ar: string;
  title_en: string;
  scenes: { id: string; name_ar: string; name_en: string; image: string; yaw?: number }[];
}

const RAW = tours as RawTour[];

export function tourSlugs(): string[] {
  return RAW.map((tour) => tour.slug);
}

export function getTour(slug: string, locale: string): Tour | null {
  const raw = RAW.find((tour) => tour.slug === slug);
  if (!raw || raw.scenes.length === 0) return null;
  const en = locale === "en";
  return {
    slug: raw.slug,
    title: en && raw.title_en ? raw.title_en : raw.title_ar,
    scenes: raw.scenes.map((scene) => ({
      id: scene.id,
      name: en && scene.name_en ? scene.name_en : scene.name_ar,
      image: scene.image,
      yaw: scene.yaw ?? 0,
    })),
  };
}
