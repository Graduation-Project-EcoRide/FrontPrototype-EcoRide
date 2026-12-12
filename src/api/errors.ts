/**
 * English and Arabic text for the backend's error codes (code/backend/src/lib/errorCodes.js). The app shows these,
 * never the server's own message. Each integration phase adds the codes its screens can receive; anything not listed
 * falls back to a generic message (docs/INTEGRATION_ROADMAP.md, Part A).
 */
import { ApiError, type ErrorCode } from "./client";

type Tr = (en: string, ar: string) => string;

const MESSAGES: Partial<Record<ErrorCode, readonly [string, string]>> = {
  NETWORK_ERROR: ["Cannot reach the EcoRide server. Check your connection and try again.", "تعذّر الوصول إلى خادم EcoRide. تحقق من اتصالك وحاول مجدداً."],
  INTERNAL_ERROR: ["Something went wrong on the server. Try again.", "حدث خطأ في الخادم. حاول مجدداً."],
  SERVICE_UNAVAILABLE: ["The service is unavailable right now. Try again later.", "الخدمة غير متاحة حالياً. حاول لاحقاً."],
  RATE_LIMITED: ["Too many attempts. Wait a few minutes and try again.", "محاولات كثيرة. انتظر بضع دقائق وحاول مجدداً."],
  VALIDATION_FAILED: ["Some fields are missing or invalid.", "بعض الحقول ناقصة أو غير صحيحة."],
  UNAUTHENTICATED: ["Your session ended. Log in again.", "انتهت جلستك. سجّل الدخول مجدداً."],
  INVALID_CREDENTIALS: ["Wrong phone number or password.", "رقم الهاتف أو كلمة المرور غير صحيحة."],
  LOGIN_LOCKED: ["Too many failed attempts. Verify the code we send to your phone to unlock sign-in.", "محاولات فاشلة كثيرة. تحقق من الرمز الذي نرسله إلى هاتفك لفتح تسجيل الدخول."],
  ACCOUNT_NOT_VERIFIED: ["This phone number is not verified yet. Sign up again with it to get a new code.", "لم يتم التحقق من رقم الهاتف بعد. أنشئ الحساب مجدداً بالرقم نفسه ليصلك رمز جديد."],
  ACCOUNT_SUSPENDED: ["This account is suspended. Contact EcoRide support.", "هذا الحساب موقوف. تواصل مع دعم EcoRide."],
  ACCOUNT_BANNED: ["This account has been banned.", "تم حظر هذا الحساب."],
  PHONE_ALREADY_REGISTERED: ["This phone number is already registered. Log in instead.", "رقم الهاتف مسجّل مسبقاً. سجّل الدخول بدلاً من ذلك."],
  NOTHING_TO_VERIFY: ["There is no pending sign-up for this number. Start again.", "لا يوجد تسجيل قيد الانتظار لهذا الرقم. ابدأ من جديد."],
  OTP_INVALID_OR_EXPIRED: ["The code is wrong or has expired.", "الرمز غير صحيح أو انتهت صلاحيته."],
  OTP_TOO_MANY_ATTEMPTS: ["Too many wrong codes. Ask for a new code.", "رموز خاطئة كثيرة. اطلب رمزاً جديداً."],
  OTP_RESEND_TOO_SOON: ["Wait a moment before asking for another code.", "انتظر قليلاً قبل طلب رمز آخر."],
  OTP_LIMIT_15MIN: ["Too many codes requested. Try again in a few minutes.", "طلبت رموزاً كثيرة. حاول بعد بضع دقائق."],
  OTP_LIMIT_DAY: ["Daily limit of codes reached. Try again tomorrow.", "وصلت إلى الحد اليومي للرموز. حاول غداً."],
  INVALID_PASSWORD: ["The password is wrong.", "كلمة المرور غير صحيحة."],
  SAME_PHONE: ["This is already your phone number.", "هذا هو رقم هاتفك الحالي."],
  DRIVER_NOT_APPROVED: ["Your driver application is not approved yet.", "لم تتم الموافقة على طلبك لتصبح سائقاً بعد."],
  FILE_REQUIRED: ["Choose a file first.", "اختر ملفاً أولاً."],
  FILE_TOO_LARGE: ["The file is too large (5 MB at most).", "حجم الملف كبير جداً (الحد الأقصى 5 ميغابايت)."],
  UNSUPPORTED_FILE_TYPE: ["This file type is not supported. Use a JPEG or PNG image.", "نوع الملف غير مدعوم. استخدم صورة JPEG أو PNG."],
  ACCOUNT_HAS_ACTIVE_ITEMS: ["You still have active bookings or rides. Finish or cancel them first.", "لديك حجوزات أو رحلات نشطة. أنهِها أو ألغِها أولاً."],
  WALLET_NOT_EMPTY: ["There is money in your wallet. Withdraw it first.", "يوجد رصيد في محفظتك. اسحبه أولاً."],
  NEGATIVE_BALANCE: ["Your wallet balance is negative. Top up to settle it first.", "رصيد محفظتك سالب. اشحن المحفظة لتسويته أولاً."],
  CLIQ_REFERENCE_USED: ["This CliQ reference was already used for another top-up.", "مرجع كليك هذا مستخدم في طلب شحن آخر."],
  TRANSFER_TIME_IN_FUTURE: ["The transfer time cannot be in the future.", "لا يمكن أن يكون وقت التحويل في المستقبل."],
  MIN_BALANCE_MUST_REMAIN: ["At least 1.00 JOD must stay in your wallet. To empty it, withdraw your whole available balance.", "يجب أن يبقى 1.00 دينار على الأقل في محفظتك. لتفريغها اسحب كامل رصيدك المتاح."],
  AMOUNT_EXCEEDS_WITHDRAWABLE: ["The amount is more than you can withdraw.", "المبلغ أكبر مما يمكنك سحبه."],
  OTP_SEND_FAILED: ["The code could not be sent. Try again.", "تعذّر إرسال الرمز. حاول مجدداً."],
};

const FALLBACK = ["Something went wrong. Try again.", "حدث خطأ ما. حاول مجدداً."] as const;

/** The message to show for a failed request (an ApiError, or anything else that was thrown). */
export function errorMessage(error: unknown, tr: Tr): string {
  const text = (error instanceof ApiError && MESSAGES[error.code]) || FALLBACK;
  return tr(text[0], text[1]);
}
