/**
 * How the app shows the backend's values: money is a 2-decimal string in JOD (never parsed into a float for
 * arithmetic), times arrive in UTC and are shown in Jordan time. Latin digits in both languages, like the rest of the app.
 */
type Tr = (en: string, ar: string) => string;

/** "12.50" -> "12.50 JOD" / "12.50 دينار". */
export function formatMoney(amount: string, tr: Tr): string {
  return tr(`${amount} JOD`, `${amount} دينار`);
}

/** A ledger amount with its sign: "10.00" -> "+10.00 JOD", "-4.00" -> "−4.00 JOD" (a real minus sign). */
export function formatSignedMoney(amount: string, tr: Tr): string {
  const negative = amount.startsWith("-");
  const digits = negative ? amount.slice(1) : amount;
  return `${negative ? "−" : "+"}${formatMoney(digits, tr)}`;
}

/** A UTC time as a Jordan date and time, for example "12 Dec 2026, 10:05" / "12 ديسمبر 2026، 10:05". */
export function formatDateTime(iso: string, rtl: boolean): string {
  const date = new Date(iso);
  try {
    return new Intl.DateTimeFormat(rtl ? "ar-JO-u-nu-latn" : "en-GB", {
      timeZone: "Asia/Amman",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace("T", " ");
  }
}
