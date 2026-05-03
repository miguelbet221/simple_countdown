import {
  differenceInMonths,
  differenceInDays,
  differenceInHours,
  differenceInMinutes,
  differenceInSeconds,
  addYears,
  parseISO,
  isBefore,
} from "date-fns";
import type { Countdown } from "../types";

export interface TimeLeft {
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
  isPast: boolean;
}

/** Returns the next occurrence of a yearly repeating event. */
export function nextOccurrence(isoDate: string): Date {
  const base = parseISO(isoDate);
  const now = new Date();
  let next = base;
  while (isBefore(next, now)) {
    next = addYears(next, 1);
  }
  return next;
}

/** Computes the live countdown broken into months/days/hours/minutes/seconds. */
export function computeTimeLeft(countdown: Countdown): TimeLeft {
  const now = new Date();
  const target = countdown.repeatsYearly
    ? nextOccurrence(countdown.targetDate)
    : parseISO(countdown.targetDate);

  if (isBefore(target, now)) {
    return { months: 0, days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0, isPast: true };
  }

  const totalSeconds = differenceInSeconds(target, now);
  const months = differenceInMonths(target, now);
  const afterMonths = addYears(now, 0); // placeholder
  // compute remainder after subtracting months
  const monthsDate = new Date(now);
  monthsDate.setMonth(monthsDate.getMonth() + months);
  const days = differenceInDays(target, monthsDate);
  const daysDate = new Date(monthsDate);
  daysDate.setDate(daysDate.getDate() + days);
  const hours = differenceInHours(target, daysDate);
  const hoursDate = new Date(daysDate);
  hoursDate.setHours(hoursDate.getHours() + hours);
  const minutes = differenceInMinutes(target, hoursDate);
  const minutesDate = new Date(hoursDate);
  minutesDate.setMinutes(minutesDate.getMinutes() + minutes);
  const seconds = differenceInSeconds(target, minutesDate);

  void afterMonths; // suppress unused warning

  return { months, days, hours, minutes, seconds, totalSeconds, isPast: false };
}

/** Returns how old someone turns at the next occurrence (birthYear required). */
export function turnsAge(countdown: Countdown): number | null {
  if (!countdown.repeatsYearly || countdown.birthYear === null) return null;
  const next = nextOccurrence(countdown.targetDate);
  return next.getFullYear() - countdown.birthYear;
}

/** Total days until target (for list card display). */
export function daysUntil(countdown: Countdown): number {
  const now = new Date();
  const target = countdown.repeatsYearly
    ? nextOccurrence(countdown.targetDate)
    : parseISO(countdown.targetDate);
  const d = differenceInDays(target, now);
  return Math.max(0, d);
}
