import type { ScreenId } from "./types";

/** Screens shown before sign-in (no header, no tab bar). */
export const authScreens: ScreenId[] = ["login", "signup", "otp", "forgot"];

// OTP preview: number of digits in the code, and timers (seconds).
export const OTP_CODE_LENGTH = 5;
export const OTP_RESEND_SECONDS = 60;
export const OTP_EXPIRY_SECONDS = 300;

// Client-side input rules. The sign-in/sign-up password rule (6) and the reset
// rule (12) intentionally differ today; see docs/DEFERRED_ISSUES.md (DI-10).
export const MIN_NAME_LENGTH = 2;
export const MIN_PHONE_LENGTH = 7;
export const MIN_PASSWORD_LENGTH = 6;
export const RESET_PASSWORD_MIN_LENGTH = 12;
export const MIN_SUPPORT_TEXT_LENGTH = 8;

export const CHAT_MAX_LENGTH = 1000;

/** Documents the driver application asks for (driving licence and vehicle licence). */
export const REQUIRED_DOCUMENT_COUNT = 2;
