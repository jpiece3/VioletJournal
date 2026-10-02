import { differenceInCalendarDays, differenceInMonths, differenceInYears, format } from "date-fns";

// Violet Mae's birthday.
const BIRTHDAY = new Date(2025, 10, 28);

/** Entry dates arrive as YYYY-MM-DD; read them as a local calendar day. */
export function toDay(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function longDate(date: string) {
  return format(toDay(date), "MMMM d, yyyy");
}

function plural(n: number, unit: string) {
  return `${n} ${unit}${n === 1 ? "" : "s"}`;
}

/** How old she was on that day: "3 days old", "6 weeks old", "8 months old". */
export function ageOn(date: string): string {
  const day = toDay(date);
  const days = differenceInCalendarDays(day, BIRTHDAY);
  if (days < 0) return `${plural(-days, "day")} to go`;
  if (days === 0) return "The day she was born";
  if (days < 14) return `${plural(days, "day")} old`;
  const months = differenceInMonths(day, BIRTHDAY);
  if (months < 2) return `${plural(Math.floor(days / 7), "week")} old`;
  if (months < 24) return `${plural(months, "month")} old`;
  const years = differenceInYears(day, BIRTHDAY);
  const extra = months - years * 12;
  return extra ? `${plural(years, "year")}, ${plural(extra, "month")} old` : `${plural(years, "year")} old`;
}
