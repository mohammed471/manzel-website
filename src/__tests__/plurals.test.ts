import { describe, it, expect } from "vitest";
import { createTranslator } from "next-intl";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";

const tAr = createTranslator({ locale: "ar", messages: ar });
const tEn = createTranslator({ locale: "en", messages: en });
const c = (count: number) => ({ count, n: String(count) });

describe("Arabic counts agree with the number", () => {
  it("projects", () => {
    const f = (n: number) => tAr("portfolio.projects_count", c(n));
    expect(f(1)).toBe("مشروع واحد");
    expect(f(2)).toBe("مشروعان");
    expect(f(3)).toBe("3 مشاريع");
    expect(f(7)).toBe("7 مشاريع");
    expect(f(10)).toBe("10 مشاريع");
    expect(f(11)).toBe("11 مشروعاً");
    expect(f(100)).toBe("100 مشروع");
  });
  it("photos", () => {
    const f = (n: number) => tAr("portfolio.images_count", c(n));
    expect(f(1)).toBe("صورة واحدة");
    expect(f(2)).toBe("صورتان");
    expect(f(6)).toBe("6 صور");
    expect(f(11)).toBe("11 صورة");
  });
  it("catalogue size", () => {
    expect(tAr("home.materials_count", { count: 402, n: "402" })).toBe("402 منتج في الكتالوج");
    expect(tAr("home.materials_count", { count: 1500, n: "1,500" })).toBe("1,500 منتج في الكتالوج");
  });
  it("digits stay Western", () => {
    expect(tAr("portfolio.projects_count", c(7))).not.toMatch(/[٠-٩]/);
  });
});

describe("English counts", () => {
  it("singular and plural", () => {
    expect(tEn("portfolio.projects_count", c(1))).toBe("1 project");
    expect(tEn("portfolio.projects_count", c(10))).toBe("10 projects");
    expect(tEn("portfolio.images_count", c(6))).toBe("6 photos");
    expect(tEn("home.materials_count", { count: 1500, n: "1,500" })).toBe("1,500 products in the catalogue");
  });
});
