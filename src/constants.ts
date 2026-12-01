// OTP preview: number of digits in the code, and timers (seconds).
export const OTP_CODE_LENGTH = 5;
export const OTP_RESEND_SECONDS = 60;
export const OTP_EXPIRY_SECONDS = 300;

// Client-side input rules. Login only checks an existing password (6+). A NEW password, at sign-up
// and in the reset flow, must meet the stronger rule (12+ with upper and lower case, a digit and a
// symbol). See docs/DEFERRED_ISSUES.md (DI-10).
export const MIN_NAME_LENGTH = 2;
export const MIN_PHONE_LENGTH = 7;
export const MIN_PASSWORD_LENGTH = 6;
export const NEW_PASSWORD_MIN_LENGTH = 12;
export const MIN_SUPPORT_TEXT_LENGTH = 8;

export const CHAT_MAX_LENGTH = 1000;

/** Documents the driver application asks for (driving licence and vehicle licence). */
export const REQUIRED_DOCUMENT_COUNT = 2;
