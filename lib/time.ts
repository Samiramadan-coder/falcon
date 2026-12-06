// Every time on the site is on the 24-hour clock ("17:00", never "5:00 PM"),
// in Latin digits in both languages, the same as the raw "HH:mm" the booking
// steps print. Spread it into any dateTime / dateTimeRange call that shows
// the time, with the time zone that call needs.
export const TIME_24 = {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  numberingSystem: "latn",
} as const;
