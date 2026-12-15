import { describe, it, expect } from "vitest";
import { baghdadTodayKey, isBookableDay, weekdayOfKey } from "@/lib/bookingDate";

describe("booking dates (Asia/Baghdad)", () => {
  it("today is the Baghdad date, not the device's", () => {
    // 22:30 UTC on 14 Dec = 01:30 on 15 Dec in Baghdad (UTC+3)
    expect(baghdadTodayKey(new Date("2026-12-14T22:30:00Z"))).toBe("2026-12-15");
    expect(baghdadTodayKey(new Date("2026-12-15T20:59:00Z"))).toBe("2026-12-15");
  });

  it("on 15 Dec 2026: yesterday and Friday are closed, today and Saturday open", () => {
    const today = "2026-12-15"; // Tuesday
    expect(weekdayOfKey(today)).toBe(2);
    expect(isBookableDay("2026-12-14", today)).toBe(false);
    expect(isBookableDay("2026-12-15", today)).toBe(true);
    expect(isBookableDay("2026-12-18", today)).toBe(false); // Friday
    expect(isBookableDay("2026-12-19", today)).toBe(true);
    expect(isBookableDay("2026-12-18", today, false)).toBe(true);
  });

  it("rejects garbage", () => {
    expect(isBookableDay("", "2026-12-15")).toBe(false);
    expect(isBookableDay("15/12/2026", "2026-12-15")).toBe(false);
  });
});
