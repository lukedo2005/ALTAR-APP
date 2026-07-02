export const CHAPEL_SESSION_TIME = "7:00 PM";
export const CHAPEL_SESSION_LOCATION = "The Chapel";
export const CHAPEL_SESSION_ADDRESS = "3615 Chelmsford Rd NE, St Anthony, MN 55418";

// The real schedule (not weekly — there are gaps, e.g. no session July 16 or 23).
// Update this list as new dates are announced.
const SCHEDULED_SESSIONS: Date[] = [
  new Date(2026, 6, 2), // July 2
  new Date(2026, 6, 9), // July 9
  new Date(2026, 6, 30), // July 30
  new Date(2026, 7, 6), // August 6
];

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Returns scheduled Chapel Sessions today or later, soonest first. Pass `count` to limit. */
export function getUpcomingSessions(count?: number, from: Date = new Date()): Date[] {
  const today = new Date(from);
  today.setHours(0, 0, 0, 0);

  const upcoming = SCHEDULED_SESSIONS.filter((d) => d >= today).sort(
    (a, b) => a.getTime() - b.getTime()
  );
  return count ? upcoming.slice(0, count) : upcoming;
}

export function isSessionToday(date: Date, today: Date = new Date()): boolean {
  return isSameDay(date, today);
}

export function formatSessionDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function formatSessionDateShort(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}
