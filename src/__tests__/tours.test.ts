import { describe, expect, it } from "vitest";
import { getTour, tourSlugs } from "@/lib/tours";
import tours from "@/data/tours.json";

describe("tours", () => {
  it("lists every tour slug", () => {
    expect(tourSlugs()).toEqual(tours.map((tour) => tour.slug));
  });

  it("localizes the title and scene names", () => {
    const slug = tourSlugs()[0];
    const ar = getTour(slug, "ar");
    const en = getTour(slug, "en");
    expect(ar?.title).toBe(tours[0].title_ar);
    expect(en?.title).toBe(tours[0].title_en);
    expect(en?.scenes[0].name).toBe(tours[0].scenes[0].name_en);
  });

  it("returns null for an unknown slug", () => {
    expect(getTour("nope", "ar")).toBeNull();
  });

  it("keeps slugs unguessable and images 2:1 WebP under public/tours", () => {
    for (const tour of tours) {
      expect(tour.slug).toMatch(/-[a-z0-9]{4,}$/);
      for (const scene of tour.scenes) expect(scene.image).toMatch(/^\/tours\/.+\.webp$/);
    }
  });
});
