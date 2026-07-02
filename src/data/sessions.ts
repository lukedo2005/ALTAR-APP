export const CHAPEL_SESSION_TIME = "7:00 PM";
export const CHAPEL_SESSION_LOCATION = "The Chapel";
export const CHAPEL_SESSION_ADDRESS = "3615 Chelmsford Rd NE, St Anthony, MN 55418";

/** Chapel Sessions run weekly on Thursday nights. Returns the next `count` Thursdays from today. */
export function getUpcomingThursdays(count: number, from: Date = new Date()): Date[] {
  const dates: Date[] = [];
  const cursor = new Date(from);
  cursor.setHours(0, 0, 0, 0);

  const daysUntilThursday = (4 - cursor.getDay() + 7) % 7;
  cursor.setDate(cursor.getDate() + daysUntilThursday);

  for (let i = 0; i < count; i++) {
    dates.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 7);
  }
  return dates;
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
