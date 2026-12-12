/**
 * What the app shows for a notification: its text (from the backend's own catalogue, in the language in use), an icon,
 * and the screen it opens. The text is generated (`generated/catalog.ts`, `npm run api:sync`); the icon and the screen are
 * the app's.
 */
import type { IconName, ScreenId } from "../types";
import { NOTIFICATION_TEXTS, type NotificationParams } from "./generated/catalog";

type Tr = (en: string, ar: string) => string;

export type AppNotification = {
  id: number;
  type: string;
  params: NotificationParams;
  /** ISO time the server sent it. */
  at: string;
  read: boolean;
};

/** The backend's rejection reason codes (Finance and Verification), with their text. The server stores a reason as `CODE` or `CODE: note`. */
const REASONS: Record<string, readonly [en: string, ar: string]> = {
  REFERENCE_NOT_FOUND: ["The reference was not found in the bank records", "لم يُعثر على المرجع في سجلات البنك"],
  AMOUNT_MISMATCH: ["The amount does not match", "المبلغ غير مطابق"],
  PROOF_UNCLEAR: ["The proof is unclear", "الإثبات غير واضح"],
  DOCUMENT_UNREADABLE: ["A document is unreadable", "إحدى الوثائق غير مقروءة"],
  DOCUMENT_EXPIRED: ["A document has expired", "إحدى الوثائق منتهية الصلاحية"],
  DETAILS_MISMATCH: ["The details do not match the documents", "البيانات لا تطابق الوثائق"],
  NOT_ELECTRIC_OR_HYBRID: ["The vehicle is not electric or hybrid", "المركبة ليست كهربائية أو هجينة"],
  INSURANCE_INVALID: ["The insurance is not valid", "التأمين غير صالح"],
};

/** A known reason code becomes its text in the language in use, followed by the admin's note; `OTHER: note` is just the note. Free text stays as written. */
function reasonText(reason: string, tr: Tr): string {
  const match = /^([A-Z][A-Z_]+)(?::\s*(.*))?$/.exec(reason);
  const code = match?.[1];
  if (!code) return reason;
  const note = match[2] ?? "";
  if (code === "OTHER") return note || tr("Other reason", "سبب آخر");
  const label = REASONS[code];
  if (!label) return reason;
  return note ? `${tr(label[0], label[1])}: ${note}` : tr(label[0], label[1]);
}

/** The text of a notification. `CHAT_MESSAGE` is the sender's own words and is shown as sent. A type this app version does not know still shows. */
export function notificationText(item: Pick<AppNotification, "type" | "params">, tr: Tr): string {
  const text = NOTIFICATION_TEXTS[item.type];
  if (!text) return tr("New notification", "إشعار جديد");
  const params = item.params.reason === undefined ? item.params : { ...item.params, reason: reasonText(item.params.reason, tr) };
  return text.single ? text.en(params) : tr(text.en(params), text.ar(params));
}

const groups: [prefixes: string[], icon: IconName][] = [
  [["TOPUP_", "WITHDRAWAL_", "DEBT_", "FARE_", "TOP_UP_", "CASH_", "DEPOSIT_", "DROPPED_OFF"], "wallet-outline"],
  [["DRIVER_", "RENEWAL_", "VEHICLE_", "REVERIFY_"], "document-text-outline"],
  [["CHAT_"], "chatbubble-outline"],
  [["TICKET_", "PAYMENT_", "NO_SHOW_"], "help-circle-outline"],
  [["ACCOUNT_"], "person-circle-outline"],
  [["MAINTENANCE"], "construct-outline"],
  [["BOOKING_", "RIDE_", "PASSENGER_", "DEPARTURE_", "END_RIDE", "MARKED_", "RATE_"], "car-outline"],
];

export function notificationIcon(type: string): IconName {
  return groups.find(([prefixes]) => prefixes.some((prefix) => type.startsWith(prefix)))?.[1] ?? "notifications-outline";
}

/**
 * The screen a notification opens. Screens that do not exist yet are completed in their integration phase
 * (docs/INTEGRATION_ROADMAP.md); until then they open the user's home (null).
 */
export function notificationTarget(type: string): ScreenId | null {
  if (/^(TOPUP_|WITHDRAWAL_|DEBT_|TOP_UP_)/.test(type)) return "wallet";
  if (/^(DRIVER_|RENEWAL_|VEHICLE_CHANGE_|REVERIFY_|DRIVER_ROLE_)/.test(type)) return "driverApply";
  if (type === "CHAT_MESSAGE") return "chat";
  if (/^TICKET_/.test(type)) return "support";
  return null;
}
