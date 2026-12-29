/** Opening hours, always in Vadodara time whatever the visitor's clock says. */

const DAY = 24 * 60;
const INDIA = 5 * 60 + 30;
const OPENS = 22 * 60;
/** 10 PM to 3 AM. */
export const NIGHT = 5 * 60;

export type Night =
  /** `elapsed` minutes since 10 PM, `left` until 3 AM. */
  | { open: true; elapsed: number; left: number }
  /** Minutes until the next 10 PM. */
  | { open: false; wait: number };

/** `minute` is whole minutes since 1970, as in `Date.now() / 60000`. */
export function nightAt(minute: number, openMinutes = OPENS, closeMinutes = 3 * 60): Night {
  const clock = (((minute + INDIA) % DAY) + DAY) % DAY;
  const span = (closeMinutes - openMinutes + DAY) % DAY || DAY;
  const elapsed = (clock - openMinutes + DAY) % DAY;
  return elapsed < span
    ? { open: true, elapsed, left: span - elapsed }
    : { open: false, wait: DAY - elapsed };
}

export function formatClockLabel(hour: number, minute: number): string {
  const h = ((hour % 24) + 24) % 24;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return minute > 0 ? `${h12}:${String(minute).padStart(2, "0")} ${suffix}` : `${h12} ${suffix}`;
}

/** "2 h 14 min", leaving out the part that is zero. */
export function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ");
}
