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
 * Known gaps are tracked in docs/DEFERRED_ISSUES.md (DI-10, DI-21); changing a
 * rule here is a business-logic change and needs approval.
 */
import {
  CHAT_MAX_LENGTH,
  MIN_NAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  MIN_PHONE_LENGTH,
  MIN_SUPPORT_TEXT_LENGTH,
  OTP_CODE_LENGTH,
  REQUIRED_DOCUMENT_COUNT,
  NEW_PASSWORD_MIN_LENGTH,
} from "./constants";

export type Valid = { ok: true };
export type Invalid<Reason extends string> = { ok: false; reason: Reason };
export type Result<Reason extends string> = Valid | Invalid<Reason>;

const OK: Valid = { ok: true };
const fail = <Reason extends string>(reason: Reason): Invalid<Reason> => ({ ok: false, reason });

// ---- Authentication --------------------------------------------------------

/** Phone is trimmed; the password is NOT trimmed (spaces count). */
/** The phone is trimmed. The password counts by its full length, but a password of only spaces is rejected. */
export function validateLogin(input: { phone: string; password: string }): Result<"invalid"> {
  if (
    input.phone.trim().length < MIN_PHONE_LENGTH ||
    input.password.length < MIN_PASSWORD_LENGTH ||
    input.password.trim().length === 0
  ) {
    return fail("invalid");
  }
  return OK;
}

/**
 * A NEW password: length, one lowercase, one uppercase, one digit and one symbol. The same rule is used
 * at sign-up and in the reset flow (DI-10). It is not trimmed.
 */
function isStrongNewPassword(password: string): boolean {
  return (
    password.length >= NEW_PASSWORD_MIN_LENGTH &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

/** Name and phone are trimmed; the new password must meet the new-password rule. One reason for all. */
export function validateSignup(input: { fullName: string; phone: string; password: string }): Result<"invalid"> {
  if (
    input.fullName.trim().length < MIN_NAME_LENGTH ||
    input.phone.trim().length < MIN_PHONE_LENGTH ||
    !isStrongNewPassword(input.password)
  ) {
    return fail("invalid");
  }
  return OK;
}

/** Phone step of the forgot-password flow. */
export function validatePhone(phone: string): Result<"invalid"> {
  return phone.trim().length < MIN_PHONE_LENGTH ? fail("invalid") : OK;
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
  return isStrongNewPassword(newPassword) && newPassword === confirmPassword ? OK : fail("invalid");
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
