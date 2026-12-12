/**
 * Input rules, as pure functions: no state, no UI text, no side effects.
 *
 * Each validator returns `{ ok: true }` or `{ ok: false, reason }`. The screens
 * decide what to do with the result and pick the English/Arabic message for the
 * reason, so wording stays next to the UI.
 *
 * These mirror the checks that used to sit inline in the handlers in App.tsx,
 * including their quirks (what is trimmed, the order of checks, what is NOT
 * validated). They are pinned by __tests__/smoke/K_validation_boundaries.test.tsx.
 * The sign-in rules match the backend exactly (docs/INTEGRATION_ROADMAP.md, D1 and D2), so the
 * app refuses what the server would refuse; the server still decides and its error is shown.
 * Changing a rule here is a business-logic change and needs approval.
 */
import {
  CHAT_MAX_LENGTH,
  LOGIN_PASSWORD_MAX_LENGTH,
  MAX_NAME_LENGTH,
  MIN_NAME_LENGTH,
  MIN_SUPPORT_TEXT_LENGTH,
  NEW_PASSWORD_MAX_LENGTH,
  NEW_PASSWORD_MIN_LENGTH,
  OTP_CODE_LENGTH,
  REQUIRED_DOCUMENT_COUNT,
} from "./constants";

type Valid = { ok: true };
type Invalid<Reason extends string> = { ok: false; reason: Reason };
type Result<Reason extends string> = Valid | Invalid<Reason>;

const OK: Valid = { ok: true };
const fail = <Reason extends string>(reason: Reason): Invalid<Reason> => ({ ok: false, reason });

// ---- Authentication --------------------------------------------------------

/**
 * A Jordanian mobile number in any form the backend accepts (07XXXXXXXX, 9627XXXXXXXX, 009627XXXXXXXX or
 * +9627XXXXXXXX; spaces, dashes and brackets ignored), returned as +9627XXXXXXXX. null for anything else.
 * The same rule as code/backend/src/lib/phone.js.
 */
export function normalizeJordanMobile(input: string): string | null {
  const s = input.replace(/[\s\-()]/g, "");
  const m = /^07([789]\d{7})$/.exec(s) ?? /^9627([789]\d{7})$/.exec(s) ?? /^009627([789]\d{7})$/.exec(s) ?? /^\+9627([789]\d{7})$/.exec(s);
  return m ? `+9627${m[1]}` : null;
}

/** A NEW password (sign-up and reset): 8-64 characters, at least one letter and one digit. Not trimmed. */
function isValidNewPassword(password: string): boolean {
  return (
    password.length >= NEW_PASSWORD_MIN_LENGTH &&
    password.length <= NEW_PASSWORD_MAX_LENGTH &&
    /[A-Za-z]/.test(password) &&
    /\d/.test(password)
  );
}

/** A Jordanian mobile and a password that was typed (not empty, at most 72 characters). */
export function validateLogin(input: { phone: string; password: string }): Result<"invalid"> {
  if (!normalizeJordanMobile(input.phone) || input.password.length === 0 || input.password.length > LOGIN_PASSWORD_MAX_LENGTH) {
    return fail("invalid");
  }
  return OK;
}

/** The name is trimmed (2-100 characters); a Jordanian mobile; the new-password rule. One reason for all. */
export function validateSignup(input: { fullName: string; phone: string; password: string }): Result<"invalid"> {
  const name = input.fullName.trim();
  if (
    name.length < MIN_NAME_LENGTH ||
    name.length > MAX_NAME_LENGTH ||
    !normalizeJordanMobile(input.phone) ||
    !isValidNewPassword(input.password)
  ) {
    return fail("invalid");
  }
  return OK;
}

/** The name on the profile: trimmed, 2-100 characters (the same rule as sign-up). */
export function validateFullName(name: string): Result<"invalid"> {
  const trimmed = name.trim();
  return trimmed.length >= MIN_NAME_LENGTH && trimmed.length <= MAX_NAME_LENGTH ? OK : fail("invalid");
}

/** Changing the password while signed in: the current one typed (at most 72), a valid new one, and a matching confirmation. */
export function validateChangePassword(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Result<"current" | "new" | "mismatch"> {
  if (input.currentPassword.length === 0 || input.currentPassword.length > LOGIN_PASSWORD_MAX_LENGTH) return fail("current");
  if (!isValidNewPassword(input.newPassword)) return fail("new");
  return input.newPassword === input.confirmPassword ? OK : fail("mismatch");
}

/** Phone step of the forgot-password flow. */
export function validatePhone(phone: string): Result<"invalid"> {
  return normalizeJordanMobile(phone) ? OK : fail("invalid");
}

/** Expiry is checked BEFORE the format, so an expired code reports "expired" even if malformed. */
export function validateOtp(input: { code: string; expirySeconds: number }): Result<"expired" | "format"> {
  if (input.expirySeconds === 0) return fail("expired");
  if (!(input.code.length === OTP_CODE_LENGTH && /^\d+$/.test(input.code))) return fail("format");
  return OK;
}

/** New password (same rule as sign-up) and a matching confirmation. One reason for all. */
export function validateResetPassword(input: { newPassword: string; confirmPassword: string }): Result<"invalid"> {
  const { newPassword, confirmPassword } = input;
  return isValidNewPassword(newPassword) && newPassword === confirmPassword ? OK : fail("invalid");
}

// ---- Rides -----------------------------------------------------------------

export function validateSearch(input: { pickup: string; dropoff: string }): Result<"missing"> {
  return !input.pickup.trim() || !input.dropoff.trim() ? fail("missing") : OK;
}

/**
 * Start and destination are required (checked first, "missing"). Seats must be a whole number of
 * 1 or more ("seats"); there is no maximum yet because the prototype has no vehicle capacity field
 * (the spec rule is 1 to capacity minus 1, see DI-27). The departure is not validated.
 */
export function validateRideOffer(input: { from: string; to: string; seats: string }): Result<"missing" | "seats"> {
  if (!input.from.trim() || !input.to.trim()) return fail("missing");
  const seats = input.seats.trim();
  return /^\d+$/.test(seats) && Number(seats) >= 1 ? OK : fail("seats");
}

// ---- Wallet, support, driver application -----------------------------------

/** A positive number written with digits and an optional decimal point ("10", "10.5", ".5"). It is trimmed first. */
function isPositiveAmount(text: string): boolean {
  const value = text.trim();
  return /^(\d+\.?\d*|\.\d+)$/.test(value) && Number(value) > 0;
}

/**
 * The amount must be a positive number and the evidence control must have been previewed. A blank
 * amount or missing evidence reports "missing"; text that is not a positive number reports "amount".
 */
export function validateTopUp(input: { amount: string; evidenceAdded: boolean }): Result<"missing" | "amount"> {
  if (!input.amount.trim()) return fail("missing");
  if (!isPositiveAmount(input.amount)) return fail("amount");
  return input.evidenceAdded ? OK : fail("missing");
}

export function validateSupportText(description: string): Result<"tooShort"> {
  return description.trim().length < MIN_SUPPORT_TEXT_LENGTH ? fail("tooShort") : OK;
}

export function validateDriverApplication(input: {
  termsAccepted: boolean;
  documentCount: number;
}): Result<"incomplete"> {
  return !input.termsAccepted || input.documentCount < REQUIRED_DOCUMENT_COUNT ? fail("incomplete") : OK;
}

// ---- Chat ------------------------------------------------------------------

/**
 * The message is trimmed. A blank message is "empty" (the screen ignores it
 * silently); a message longer than the limit is "tooLong". On success the
 * trimmed text is returned.
 */
export function validateChatMessage(
  draft: string,
): { ok: true; text: string } | Invalid<"empty" | "tooLong"> {
  const text = draft.trim();
  if (!text) return fail("empty");
  if (text.length > CHAT_MAX_LENGTH) return fail("tooLong");
  return { ok: true, text };
}
