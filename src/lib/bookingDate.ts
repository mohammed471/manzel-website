/**
 * Booking days are counted in Kirkuk time (Asia/Baghdad), whatever the
 * visitor's device is set to: a day is bookable from today on, never on Friday.
 * Dates are "YYYY-MM-DD" keys, so comparing them as strings orders them.
 */
export const BOOKING_TIME_ZONE = "Asia/Baghdad";

const keyFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: BOOKING_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Today's date in Baghdad as "YYYY-MM-DD". */
export function baghdadTodayKey(now: Date = new Date()): string {
  return keyFormat.format(now);
}

/** Day of the week of a date key (0 = Sunday … 5 = Friday). */
export function weekdayOfKey(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function isBookableDay(key: string, todayKey: string, disableFridays = true): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  if (key < todayKey) return false;
  return !(disableFridays && weekdayOfKey(key) === 5);
}
