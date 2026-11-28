// Every clinic using this app is in India, but the production server's own
// process timezone is not guaranteed to be IST (Hostinger's Node process
// defaults to UTC, which showed a 7:16 PM IST entry as "1:46 PM" with no
// conversion at all). Every date display and "today" boundary must be
// computed against Asia/Kolkata explicitly rather than relying on the
// runtime's default timezone.
const IST_TIME_ZONE = "Asia/Kolkata";

export function formatDateTime(date: Date): string {
  return date.toLocaleString("en-IN", { timeZone: IST_TIME_ZONE });
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-IN", { timeZone: IST_TIME_ZONE });
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-IN", { timeZone: IST_TIME_ZONE });
}

/**
 * The UTC instants bounding the IST calendar day containing `date` (today,
 * by default). date-fns' startOfDay/endOfDay operate in the *server's own*
 * timezone, which silently computes UTC day boundaries instead of IST ones
 * when the server isn't configured for IST — cutting off the last ~5.5
 * hours of each IST day and shifting early-morning entries into "yesterday".
 */
export function getISTDayRange(date: Date = new Date()): { gte: Date; lte: Date } {
  const istDateStr = date.toLocaleDateString("en-CA", { timeZone: IST_TIME_ZONE });
  return {
    gte: new Date(`${istDateStr}T00:00:00.000+05:30`),
    lte: new Date(`${istDateStr}T23:59:59.999+05:30`),
  };
}

/**
 * Bounds for a user-picked "from"/"to" date range (YYYY-MM-DD from a date
 * input), read as whole IST days. Either side may be omitted.
 */
export function getISTDateRange(from?: string, to?: string): { gte?: Date; lte?: Date } {
  return {
    gte: from ? new Date(`${from}T00:00:00.000+05:30`) : undefined,
    lte: to ? new Date(`${to}T23:59:59.999+05:30`) : undefined,
  };
}
