/**
 * Calendar maths on ISO dates ("2026-12-13"), done in UTC so a time-zone or daylight-saving
 * change can never add or lose a day. Used by the age, date-difference and byaj calculators.
 */

const DAY_MS = 86_400_000;

export interface Ymd {
  years: number;
  months: number;
  days: number;
}

const parse = (iso: string): [number, number, number] =>
  iso.split("-").map(Number) as [number, number, number];

/** Is this a real calendar date in "YYYY-MM-DD" form? */
export function isIsoDate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = parse(iso);
  return m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m);
}

/** Days since 1970-01-01. */
export function dayNumber(iso: string): number {
  const [y, m, d] = parse(iso);
  return Date.UTC(y, m - 1, d) / DAY_MS;
}

export function fromDayNumber(n: number): string {
  return new Date(n * DAY_MS).toISOString().slice(0, 10);
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** 0 = Sunday … 6 = Saturday. */
export function weekday(iso: string): number {
  return new Date(dayNumber(iso) * DAY_MS).getUTCDay();
}

/** Adds whole months; the day is kept, or set to the month's last day (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(iso: string, months: number): string {
  const [y, m, d] = parse(iso);
  const index = y * 12 + (m - 1) + months;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  const day = Math.min(d, daysInMonth(year, month));
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Date plus (or minus) years, months and days, in that order. */
export function shiftDate(iso: string, by: Ymd, sign: 1 | -1 = 1): string {
  const moved = addMonths(iso, sign * (by.years * 12 + by.months));
  return fromDayNumber(dayNumber(moved) + sign * by.days);
}

/** Days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  return dayNumber(to) - dayNumber(from);
}

/** Whole years, months and days from `from` to `to` (to ≥ from; swapped otherwise). */
export function diffYmd(from: string, to: string): Ymd {
  if (dayNumber(to) < dayNumber(from)) [from, to] = [to, from];
  const [fy, fm, fd] = parse(from);
  const [ty, tm, td] = parse(to);
  let total = (ty - fy) * 12 + (tm - fm);
  if (td < fd) total--;
  // When `to` is the last day of a short month, the clamped anchor may still pass it.
  while (total > 0 && dayNumber(addMonths(from, total)) > dayNumber(to)) total--;
  const days = daysBetween(addMonths(from, total), to);
  return { years: Math.floor(total / 12), months: total % 12, days };
}

export interface DateSpan extends Ymd {
  totalDays: number;
  weeks: number;
  /** Days left after whole weeks. */
  weekDays: number;
  /** Days that are not Sunday (shops open six days a week). */
  withoutSundays: number;
}

/** From `from` to `to`; `includeEnd` counts the last day too (a stay of 1–3 March = 3 days). */
export function dateSpan(from: string, to: string, includeEnd = false): DateSpan {
  const start = Math.min(dayNumber(from), dayNumber(to));
  const end = Math.max(dayNumber(from), dayNumber(to)) + (includeEnd ? 1 : 0);
  const totalDays = end - start;
  const full = Math.floor(totalDays / 7);
  let sundays = full;
  for (let n = start + full * 7; n < end; n++) if (weekday(fromDayNumber(n)) === 0) sundays++;
  const ymd = diffYmd(fromDayNumber(start), fromDayNumber(end));
  return {
    ...ymd,
    totalDays,
    weeks: full,
    weekDays: totalDays % 7,
    withoutSundays: totalDays - sundays,
  };
}

export interface Age extends Ymd {
  totalDays: number;
  /** Day of the week they were born, 0 = Sunday. */
  bornOn: number;
  /** Next birthday and days until it (0 = today). */
  nextBirthday: string;
  daysToBirthday: number;
  /** Age they turn on the next birthday. */
  turning: number;
}

/** Age on a date. Someone born on 29 February has birthdays on 28 February in other years. */
export function ageOn(birth: string, on: string): Age | null {
  if (dayNumber(on) < dayNumber(birth)) return null;
  const ymd = diffYmd(birth, on);
  const [by] = parse(birth);
  const [oy] = parse(on);
  const birthdayIn = (year: number) => addMonths(birth, (year - by) * 12);
  let next = birthdayIn(oy);
  if (dayNumber(next) < dayNumber(on)) next = birthdayIn(oy + 1);
  return {
    ...ymd,
    totalDays: daysBetween(birth, on),
    bornOn: weekday(birth),
    nextBirthday: next,
    daysToBirthday: daysBetween(on, next),
    turning: parse(next)[0] - by,
  };
}
