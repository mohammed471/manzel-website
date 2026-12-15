"use client";

import { useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { toDateKey } from "@/lib/dateKey";
import { baghdadTodayKey, isBookableDay } from "@/lib/bookingDate";

interface CalendarPickerProps {
  value: string | null;
  onChange: (date: string) => void;
  disableFridays?: boolean;
  label?: string;
  error?: string;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

const noSubscribe = () => () => {};

/** "YYYY-MM-DD" → first of that month. */
function monthOf(key: string): Date {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1);
}

export default function CalendarPicker({
  value,
  onChange,
  disableFridays = true,
  label,
  error,
}: CalendarPickerProps) {
  const locale = useLocale();
  const t = useTranslations("booking");
  const isArabic = locale === "ar";

  // Today in Baghdad, read in the browser only: the page is prerendered, so a
  // date taken at build time would leave past days open. Until hydration
  // (null) every day renders disabled.
  const todayKey = useSyncExternalStore(noSubscribe, () => baghdadTodayKey(), () => null);

  const [viewMonth, setViewMonth] = useState<Date | null>(null);
  const currentMonth =
    viewMonth ?? (value ? monthOf(value) : todayKey ? monthOf(todayKey) : monthOf(toDateKey(new Date())));

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = getDaysInMonth(year, month);

  // Week starts Saturday (6) for Arabic, Sunday (0) for English
  const weekStartDay = isArabic ? 6 : 0;

  // Generate weekday headers
  const weekdays: string[] = [];
  for (let i = 0; i < 7; i++) {
    const dayIndex = (weekStartDay + i) % 7;
    // Use a known date to get the weekday name
    // Jan 4, 2026 is a Sunday (0)
    const refDate = new Date(2026, 0, 4 + dayIndex);
    const name = new Intl.DateTimeFormat(locale, { weekday: "short" }).format(refDate);
    weekdays.push(name);
  }

  // Calculate the offset for the first day of the month
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const offset = (firstDayOfMonth - weekStartDay + 7) % 7;

  // Month/year header
  const monthYearLabel = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  }).format(currentMonth);

  // Can't navigate to past months
  const todayMonth = todayKey ? monthOf(todayKey) : null;
  const canGoPrev = !!todayMonth && currentMonth > todayMonth;

  function goToPrevMonth() {
    if (!canGoPrev) return;
    setViewMonth(new Date(year, month - 1, 1));
  }

  function goToNextMonth() {
    setViewMonth(new Date(year, month + 1, 1));
  }

  function isDisabled(key: string): boolean {
    return !todayKey || !isBookableDay(key, todayKey, disableFridays);
  }

  function handleDayClick(day: number) {
    const key = toDateKey(new Date(year, month, day));
    if (isDisabled(key)) return;
    onChange(key);
  }

  return (
    <div>
      {label && (
        <label className="font-medium text-text-primary mb-2 block">
          {label}
        </label>
      )}
      <div className="bg-white rounded-xl border border-secondary-dark/60 p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={goToPrevMonth}
            disabled={!canGoPrev}
            className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
              canGoPrev
                ? "hover:bg-surface text-text-primary"
                : "text-gray-300 cursor-not-allowed"
            )}
            aria-label={t("prev_month")}
          >
            <svg
              className="w-5 h-5 rtl:rotate-180"
              aria-hidden="true"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <span className="font-bold text-text-primary text-sm">
            {monthYearLabel}
          </span>

          <button
            type="button"
            onClick={goToNextMonth}
            className="w-8 h-8 rounded-lg hover:bg-surface flex items-center justify-center transition-colors text-text-primary"
            aria-label={t("next_month")}
          >
            <svg
              className="w-5 h-5 rtl:rotate-180"
              aria-hidden="true"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {weekdays.map((day, i) => (
            <div
              key={i}
              className="w-10 h-10 flex items-center justify-center text-xs font-medium text-text-secondary"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Day grid */}
        <div className="grid grid-cols-7 gap-1">
          {/* Empty offset cells */}
          {Array.from({ length: offset }).map((_, i) => (
            <div key={`empty-${i}`} className="w-10 h-10" />
          ))}

          {/* Day cells */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const key = toDateKey(new Date(year, month, day));
            const disabled = isDisabled(key);
            const today = key === todayKey;
            const selected = key === value;

            return (
              <button
                key={day}
                type="button"
                onClick={() => handleDayClick(day)}
                disabled={disabled}
                className={cn(
                  "w-10 h-10 flex items-center justify-center rounded-lg text-sm transition-colors",
                  disabled && "text-gray-300 cursor-not-allowed",
                  !disabled && !selected && "hover:bg-primary/10 cursor-pointer text-text-primary",
                  today && !selected && "ring-2 ring-primary/30",
                  selected && "bg-primary text-white font-bold"
                )}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
      {error && <p className="mt-1.5 text-sm text-red-500">{error}</p>}
    </div>
  );
}
