const IST = "Asia/Kolkata";

const shortDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: IST,
});

const dateTime = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: IST,
});

const weekdayDate = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: IST,
});

/** "15 Nov 2026" */
export const formatDate = (d: Date) => shortDate.format(d);
/** "17 Dec 2026, 5:42 pm" */
export const formatDateTime = (d: Date) => dateTime.format(d);
/** "Sat, 20 Dec" */
export const formatWeekday = (d: Date) => weekdayDate.format(d);

/** End of the given ISO day in IST, so a coupon "valid till 31 Jan" works all of 31 Jan. */
export function endOfDayIST(isoDate: string): Date {
  return new Date(`${isoDate}T23:59:59.999+05:30`);
}

export function addDays(d: Date, days: number): Date {
  return new Date(d.getTime() + days * 24 * 60 * 60 * 1000);
}
