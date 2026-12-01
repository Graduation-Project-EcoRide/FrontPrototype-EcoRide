/**
 * Section K: input-validation boundaries (CHARACTERIZATION tests, automated only).
 *
 * These pin the exact behavior of every input rule at its boundary (6 vs 7
 * characters, 11 vs 12, trimmed whitespace, order of checks, ...) BEFORE the
 * rules are moved out of the handlers in Phase 2B. They describe what the app
 * does today, including quirks; they are not a statement that every rule is
 * right (see docs/DEFERRED_ISSUES.md, e.g. DI-10). Messages are asserted in
 * English and Arabic. They drive the UI only.
 */
import { afterEach, beforeEach, describe, expect, jest } from "@jest/globals";
import { screen } from "@testing-library/react-native";
import {
  advance,
  forLangs,
  hasText,
  isAt,
  login,
  openTab,
  press,
  pressRole,
  rows,
  startApp,
  tabs,
  typeInto,
  typeIntoPlaceholder,
  valueOfLabel,
  type Lang,
  type Tr,
  SIGNUP_PASSWORD,
} from "../helpers";

// ---- messages (exactly as the app shows them) ------------------------------
const M = {
  loginBad: (t: Tr) =>
    t("Enter a phone number and a password with at least 6 characters.", "أدخل رقم هاتف وكلمة مرور من 6 أحرف على الأقل."),
  signupBad: (t: Tr) =>
    t(
      "Complete all fields; the password needs 12+ characters with uppercase and lowercase letters, a number, and a symbol.",
      "أكمل الحقول؛ تحتاج كلمة المرور إلى 12 حرفاً على الأقل مع أحرف كبيرة وصغيرة ورقم ورمز.",
    ),
  phoneBad: (t: Tr) => t("Enter a valid phone number.", "أدخل رقم هاتف صحيحاً."),
  otpFormat: (t: Tr) => t("Enter the 5-digit preview code.", "أدخل الرمز التجريبي المكوّن من 5 أرقام."),
  otpExpired: (t: Tr) =>
    t("This preview code expired. Resend to restart the timer.", "انتهت صلاحية الرمز التجريبي. أعد الإرسال لإعادة تشغيل المؤقت."),
  resetBad: (t: Tr) =>
    t("Use the required password format and make both fields match.", "استخدم تنسيق كلمة المرور المطلوب وتأكد من تطابق الحقلين."),
  searchBad: (t: Tr) => t("Add both pickup and drop-off locations first.", "أضف موقع الانطلاق والوجهة أولاً."),
  supportBad: (t: Tr) => t("Add a few details before previewing the request.", "أضف بعض التفاصيل قبل معاينة الطلب."),
  topUpBad: (t: Tr) =>
    t("Enter an amount and preview the evidence control first.", "أدخل المبلغ وعاين إرفاق الإثبات أولاً."),
  amountBad: (t: Tr) => t("Enter a valid amount.", "أدخل مبلغاً صحيحاً."),
  seatsBad: (t: Tr) => t("Enter the number of seats (1 or more).", "أدخل عدد المقاعد (1 أو أكثر)."),
  rideBad: (t: Tr) => t("Add a start and destination first.", "أدخل نقطة الانطلاق والوجهة أولاً."),
  applyBad: (t: Tr) =>
    t("Preview both document controls and accept the terms first.", "عاين حقلي الوثائق ووافق على الشروط أولاً."),
};

const code = (t: Tr, v: string) => typeInto(t("Verification code", "رمز التحقق"), v);

async function tryLogin(t: Tr, phone: string, password: string) {
  await typeIntoPlaceholder("+962 00 000 0000", phone);
  await typeIntoPlaceholder("••••••••", password);
  await press(t("Login", "تسجيل الدخول"));
}

async function trySignup(t: Tr, name: string, phone: string, password: string) {
  await press(t("Sign up", "إنشاء حساب"));
  await typeInto(t("Full name", "الاسم الكامل"), name);
  await typeInto(t("Phone number", "رقم الهاتف"), phone);
  await typeInto(t("Password", "كلمة المرور"), password);
  await press(t("Continue", "متابعة"));
}

const onOtp = (t: Tr) => hasText(t("Verify your phone", "تحقق من هاتفك"));

async function toNewPasswordStep(t: Tr) {
  await press(t("Forgot password?", "هل نسيت كلمة المرور؟"));
  await typeInto(t("Phone number", "رقم الهاتف"), "0790000000");
  await press(t("Continue", "متابعة"));
  await code(t, "12345");
  await press(t("Verify", "تحقق"));
}

async function tryReset(t: Tr, pw: string, confirm: string) {
  await toNewPasswordStep(t);
  await typeInto(t("New password", "كلمة المرور الجديدة"), pw);
  await typeInto(t("Confirm new password", "تأكيد كلمة المرور الجديدة"), confirm);
  await press(t("Save new password", "حفظ كلمة المرور"));
}

async function atHome(lang: Lang, t: Tr) {
  await startApp(lang);
  await login(t);
}

describe("K. Validation boundaries (characterization)", () => {
  // ---- login ---------------------------------------------------------------
  forLangs("K1a", "login: phone of 6 characters is rejected", async ({ lang, t }) => {
    await startApp(lang);
    await tryLogin(t, "123456", "abc123");
    expect(hasText(M.loginBad(t))).toBe(true);
    expect(isAt.home(t)).toBe(false);
  });

  forLangs("K1b", "login: phone of 7 characters is accepted", async ({ lang, t }) => {
    await startApp(lang);
    await tryLogin(t, "1234567", "abc123");
    expect(isAt.home(t)).toBe(true);
  });

  forLangs("K1c", "login: password of 5 characters is rejected, 6 accepted", async ({ lang, t }) => {
    await startApp(lang);
    await tryLogin(t, "0790000000", "abc12");
    expect(hasText(M.loginBad(t))).toBe(true);
    expect(isAt.home(t)).toBe(false);
    await typeIntoPlaceholder("••••••••", "abc123");
    await press(t("Login", "تسجيل الدخول"));
    expect(isAt.home(t)).toBe(true);
  });

  forLangs("K1d", "login: a phone of only spaces is trimmed and rejected", async ({ lang, t }) => {
    await startApp(lang);
    await tryLogin(t, "         ", "abc123");
    expect(hasText(M.loginBad(t))).toBe(true);
    expect(isAt.home(t)).toBe(false);
  });

  forLangs("K1e", "login: a password of only spaces is rejected (DI-21 #4); spaces with a real character still count by full length", async ({ lang, t }) => {
    await startApp(lang);
    await tryLogin(t, "0790000000", "      ");
    expect(hasText(M.loginBad(t))).toBe(true);
    expect(isAt.home(t)).toBe(false);
    // only an all-space password is rejected; a 6-character password with one real character is accepted
    await typeIntoPlaceholder("••••••••", "a     ");
    await press(t("Login", "تسجيل الدخول"));
    expect(isAt.home(t)).toBe(true);
  });

  // ---- signup --------------------------------------------------------------
  forLangs("K2a", "signup: 1-character name rejected, trimmed (' L ' is 1), 2 accepted", async ({ lang, t }) => {
    await startApp(lang);
    await trySignup(t, " L ", "0791112222", SIGNUP_PASSWORD);
    expect(hasText(M.signupBad(t))).toBe(true);
    expect(onOtp(t)).toBe(false);
    await typeInto(t("Full name", "الاسم الكامل"), "Li");
    await press(t("Continue", "متابعة"));
    expect(onOtp(t)).toBe(true);
  });

  forLangs("K2b", "signup: phone of 6 characters rejected", async ({ lang, t }) => {
    await startApp(lang);
    await trySignup(t, "Lina", "123456", SIGNUP_PASSWORD);
    expect(hasText(M.signupBad(t))).toBe(true);
    expect(onOtp(t)).toBe(false);
  });

  // A NEW password at sign-up follows the same policy as the reset flow (DI-10); login only checks an
  // existing password (6+), see K1.
  const signupRejects: [string, string, string][] = [
    ["K2c1", "11 characters (one short of the minimum)", "Abcdefgh12!"],
    ["K2c2", "no lowercase letter", "ABCDEFGH1234!"],
    ["K2c3", "no uppercase letter", "abcdefgh1234!"],
    ["K2c4", "no digit", "Abcdefghijkl!"],
    ["K2c5", "no symbol", "Abcdefgh12345"],
    ["K2c6", "only the old 6-character rule met ('abc123')", "abc123"],
  ];
  for (const [id, why, pw] of signupRejects) {
    forLangs(id, `signup: password with ${why} is rejected`, async ({ lang, t }) => {
      await startApp(lang);
      await trySignup(t, "Lina", "0791112222", pw);
      expect(hasText(M.signupBad(t))).toBe(true);
      expect(onOtp(t)).toBe(false);
    });
  }

  forLangs("K2d", "signup: 12+ characters with upper and lower case, a digit and a symbol is accepted", async ({ lang, t }) => {
    await startApp(lang);
    await trySignup(t, "Lina", "0791112222", SIGNUP_PASSWORD);
    expect(onOtp(t)).toBe(true);
  });

  // ---- forgot: phone step --------------------------------------------------
  forLangs("K3", "forgot: phone of 6 characters rejected, 7 accepted", async ({ lang, t }) => {
    await startApp(lang);
    await press(t("Forgot password?", "هل نسيت كلمة المرور؟"));
    await typeInto(t("Phone number", "رقم الهاتف"), "123456");
    await press(t("Continue", "متابعة"));
    expect(hasText(M.phoneBad(t))).toBe(true);
    expect(onOtp(t)).toBe(false);
    await typeInto(t("Phone number", "رقم الهاتف"), "1234567");
    await press(t("Continue", "متابعة"));
    expect(onOtp(t)).toBe(true);
  });

  // ---- OTP -----------------------------------------------------------------
  forLangs("K4a", "otp: 4 digits rejected with the format message, 5 digits accepted", async ({ lang, t }) => {
    await startApp(lang);
    await trySignup(t, "Lina", "0791112222", SIGNUP_PASSWORD);
    await code(t, "1234");
    await press(t("Verify", "تحقق"));
    expect(hasText(M.otpFormat(t))).toBe(true);
    expect(onOtp(t)).toBe(true);
    await code(t, "12345");
    await press(t("Verify", "تحقق"));
    expect(isAt.home(t)).toBe(true);
  });

  forLangs("K4b", "otp: the field keeps at most 5 digits (maxLength 5, extra digits dropped)", async ({ lang, t }) => {
    await startApp(lang);
    await trySignup(t, "Lina", "0791112222", SIGNUP_PASSWORD);
    await code(t, "1234567");
    expect(valueOfLabel(t("Verification code", "رمز التحقق"))).toBe("12345");
    expect(screen.getByLabelText(t("Verification code", "رمز التحقق")).props.maxLength).toBe(5);
  });

  describe("OTP expiry order (fake timers)", () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });
    afterEach(() => {
      jest.useRealTimers();
    });

    forLangs("K4c", "otp: when expired, the 'expired' message wins over a bad format", async ({ lang, t }) => {
      await startApp(lang);
      await trySignup(t, "Lina", "0791112222", SIGNUP_PASSWORD);
      await advance(300_000);
      await code(t, "123"); // would also fail the format check
      await press(t("Verify", "تحقق"));
      expect(hasText(M.otpExpired(t))).toBe(true);
      expect(hasText(M.otpFormat(t))).toBe(false);
    });
  });

  // ---- reset password ------------------------------------------------------
  const resetRejects: [string, string, string][] = [
    ["K5a", "11 characters (one short of the minimum)", "Abcdefgh12!"],
    ["K5b", "no lowercase letter", "ABCDEFGH1234!"],
    ["K5c", "no uppercase letter", "abcdefgh1234!"],
    ["K5d", "no digit", "Abcdefghijkl!"],
    ["K5e", "no symbol", "Abcdefgh12345"],
  ];
  for (const [id, why, pw] of resetRejects) {
    forLangs(id, `reset: password with ${why} is rejected`, async ({ lang, t }) => {
      await startApp(lang);
      await tryReset(t, pw, pw);
      expect(hasText(M.resetBad(t))).toBe(true);
      expect(hasText(t("Set a new password", "أنشئ كلمة مرور جديدة"))).toBe(true);
    });
  }

  forLangs("K5f", "reset: valid password with a mismatched confirmation is rejected", async ({ lang, t }) => {
    await startApp(lang);
    await tryReset(t, "Abcdefgh1234!", "Abcdefgh1234?");
    expect(hasText(M.resetBad(t))).toBe(true);
    expect(isAt.login(t)).toBe(false);
  });

  forLangs("K5g", "reset: exactly 12 characters with all four classes is accepted", async ({ lang, t }) => {
    await startApp(lang);
    await tryReset(t, "Abcdefgh123!", "Abcdefgh123!"); // 12 characters
    expect(isAt.login(t)).toBe(true);
    expect(hasText(/Password reset previewed; no account was changed/)).toBe(true);
  });

  // ---- support -------------------------------------------------------------
  forLangs("K6", "support: 7 characters rejected, 8 accepted, spaces are trimmed", async ({ lang, t }) => {
    await atHome(lang, t);
    await openTab(tabs.settings(t));
    await press(rows.help(t));
    const label = t("Describe the issue", "صف المشكلة");
    const send = t("Preview support request", "معاينة طلب الدعم");
    await typeInto(label, "1234567");
    await press(send);
    expect(hasText(M.supportBad(t))).toBe(true);
    await typeInto(label, "        "); // 8 spaces trim to nothing
    await press(send);
    expect(hasText(M.supportBad(t))).toBe(true);
    await typeInto(label, "12345678");
    await press(send);
    expect(hasText(/Support request previewed; no ticket was created/)).toBe(true);
  });

  // ---- chat ----------------------------------------------------------------
  forLangs("K7a", "chat: whitespace-only message is silently ignored (no bubble, no notice)", async ({ lang, t }) => {
    await atHome(lang, t);
    await press(t("Message driver", "مراسلة السائق"));
    await typeInto(t("Message", "الرسالة"), "     ");
    await pressRole("button", t("Send message preview", "معاينة إرسال الرسالة"));
    expect(hasText(/Message added to this local preview/)).toBe(false);
    expect(hasText(t("5/1000 · 0 local messages", "5/1000 · 0 رسائل محلية"))).toBe(true);
  });

  forLangs("K7b", "chat: a message of exactly 1000 characters is sent; surrounding spaces are trimmed", async ({ lang, t }) => {
    await atHome(lang, t);
    await press(t("Message driver", "مراسلة السائق"));
    await typeInto(t("Message", "الرسالة"), "  hi  ");
    await pressRole("button", t("Send message preview", "معاينة إرسال الرسالة"));
    expect(hasText("hi")).toBe(true);
    await typeInto(t("Message", "الرسالة"), "y".repeat(1000));
    await pressRole("button", t("Send message preview", "معاينة إرسال الرسالة"));
    expect(hasText("y".repeat(1000))).toBe(true);
    expect(hasText(t("0/1000 · 2 local messages", "0/1000 · 2 رسائل محلية"))).toBe(true);
  });

  // ---- ride search ---------------------------------------------------------
  forLangs("K8", "search: whitespace-only or a single empty field is rejected", async ({ lang, t }) => {
    await atHome(lang, t);
    await openTab(tabs.rides(t));
    const from = t("Pick-up location", "موقع الانطلاق");
    const to = t("Drop-off location", "الوجهة");
    await typeInto(from, "   ");
    await typeInto(to, "Airport");
    await press(t("Search rides", "ابحث عن رحلات"));
    expect(hasText(M.searchBad(t))).toBe(true);
    expect(hasText("Alex Johnson")).toBe(false);
    await typeInto(from, "Downtown");
    await typeInto(to, "   ");
    await press(t("Search rides", "ابحث عن رحلات"));
    expect(hasText(M.searchBad(t))).toBe(true);
  });

  // ---- wallet top-up -------------------------------------------------------
  forLangs("K9", "top-up: needs a positive-number amount AND evidence (DI-21 #1)", async ({ lang, t }) => {
    await atHome(lang, t);
    await press(t("Charge account", "شحن المحفظة"));
    const amount = t("Amount (JOD)", "المبلغ (دينار)");
    const preview = t("Preview top-up request", "معاينة طلب الشحن");
    const evidence = t("Add transfer evidence", "إضافة إثبات التحويل");
    const previewed = /CliQ top-up request preview; nothing was submitted/;
    await typeInto(amount, "10"); // amount only
    await press(preview);
    expect(hasText(M.topUpBad(t))).toBe(true);
    await typeInto(amount, "   "); // blank amount + evidence
    await press(evidence);
    await press(preview);
    expect(hasText(M.topUpBad(t))).toBe(true);
    // text that is not a positive number is rejected with its own notice
    for (const bad of ["abc", "0", "0.00", "-5", "1e3", "1.2.3", "."]) {
      await typeInto(amount, bad);
      await press(preview);
      expect(hasText(M.amountBad(t))).toBe(true);
      expect(hasText(previewed)).toBe(false);
    }
    // positive numbers pass (trimmed; a leading or trailing decimal point is allowed)
    for (const good of ["10", "10.5", "0.5", ".5", "10.", "  12  "]) {
      await typeInto(amount, "abc"); // put the invalid notice back so each pass is seen on its own
      await press(preview);
      expect(hasText(M.amountBad(t))).toBe(true);
      await typeInto(amount, good);
      await press(preview);
      expect(hasText(previewed)).toBe(true);
    }
  });

  forLangs("K9b", "top-up: an invalid amount is reported as invalid even before evidence is added", async ({ lang, t }) => {
    await atHome(lang, t);
    await press(t("Charge account", "شحن المحفظة"));
    await typeInto(t("Amount (JOD)", "المبلغ (دينار)"), "abc");
    await press(t("Preview top-up request", "معاينة طلب الشحن"));
    expect(hasText(M.amountBad(t))).toBe(true);
    expect(hasText(M.topUpBad(t))).toBe(false);
  });

  // ---- driver: create ride and apply ---------------------------------------
  async function atDriverHome(lang: Lang, t: Tr) {
    await atHome(lang, t);
    await openTab(tabs.settings(t));
    await press(rows.switchRole(t));
  }

  forLangs("K10", "create ride: blank start or destination rejected; seats must be a whole number, 1 or more (DI-21 #2)", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await press(t("Create new ride", "إنشاء رحلة جديدة"));
    const start = t("Start location", "موقع الانطلاق");
    const dest = t("Destination", "الوجهة");
    const seats = t("Seats", "المقاعد");
    const preview = t("Preview ride", "معاينة الرحلة");
    const saved = /Ride preview saved locally; it was not published/;
    await typeInto(start, "   ");
    await typeInto(dest, "Northtown");
    await press(preview);
    expect(hasText(M.rideBad(t))).toBe(true);
    await typeInto(start, "Downtown");
    await typeInto(dest, "   ");
    await press(preview);
    expect(hasText(M.rideBad(t))).toBe(true);
    // the start and destination are checked first, so invalid seats do not hide that notice
    await typeInto(seats, "abc");
    await press(preview);
    expect(hasText(M.rideBad(t))).toBe(true);
    expect(hasText(M.seatsBad(t))).toBe(false);
    await typeInto(dest, "Northtown");
    // seats that are not a whole number of 1 or more are rejected with their own notice
    for (const bad of ["abc", "0", "00", "-1", "2.5", "", "   ", "1e1"]) {
      await typeInto(seats, bad);
      await press(preview);
      expect(hasText(M.seatsBad(t))).toBe(true);
      expect(hasText(saved)).toBe(false);
    }
    // whole numbers of 1 or more pass (trimmed; no maximum for now)
    for (const good of ["1", "3", "03", "10", "  4  ", "250"]) {
      await typeInto(seats, "abc"); // put the invalid notice back so each pass is seen on its own
      await press(preview);
      expect(hasText(M.seatsBad(t))).toBe(true);
      await typeInto(seats, good);
      await press(preview);
      expect(hasText(saved)).toBe(true);
    }
  });

  forLangs("K11", "driver apply: needs 2 document taps AND the terms; a repeated tap counts", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await openTab(tabs.settings(t));
    await press(rows.applyToDrive(t));
    const preview = t("Preview application", "معاينة الطلب");
    const terms = new RegExp(t("I agree to the driver and background-check terms.", "أوافق على شروط السائق والتحقق من الخلفية."));
    await press(t("Driving licence", "رخصة القيادة")); // 1 document
    await pressRole("checkbox", terms);
    await press(preview);
    expect(hasText(M.applyBad(t))).toBe(true);
    await pressRole("checkbox", terms); // un-accept; 2 documents but no terms
    await press(t("Vehicle licence", "رخصة المركبة"));
    expect(hasText(t("2/2 document controls previewed", "تمت معاينة 2/2 من الوثائق"))).toBe(true);
    await press(preview);
    expect(hasText(M.applyBad(t))).toBe(true);
    await pressRole("checkbox", terms);
    await press(preview);
    expect(hasText(/Driver application previewed; it was not submitted/)).toBe(true);
  });

  forLangs("K12", "driver apply: the SAME document tapped twice counts once; both documents are needed (DI-21 #3)", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await openTab(tabs.settings(t));
    await press(rows.applyToDrive(t));
    const counter = (n: number) => t(`${n}/2 document controls previewed`, `تمت معاينة ${n}/2 من الوثائق`);
    await press(t("Driving licence", "رخصة القيادة"));
    await press(t("Driving licence", "رخصة القيادة"));
    expect(hasText(counter(1))).toBe(true);
    expect(hasText(counter(2))).toBe(false);
    // with the terms accepted, one document is still not enough
    await pressRole(
      "checkbox",
      new RegExp(t("I agree to the driver and background-check terms.", "أوافق على شروط السائق والتحقق من الخلفية.")),
    );
    await press(t("Preview application", "معاينة الطلب"));
    expect(hasText(M.applyBad(t))).toBe(true);
    expect(hasText(/Driver application previewed; it was not submitted/)).toBe(false);
    // the second, different document completes the set; tapping either again changes nothing
    await press(t("Vehicle licence", "رخصة المركبة"));
    expect(hasText(counter(2))).toBe(true);
    await press(t("Driving licence", "رخصة القيادة"));
    await press(t("Vehicle licence", "رخصة المركبة"));
    expect(hasText(counter(2))).toBe(true);
    await press(t("Preview application", "معاينة الطلب"));
    expect(hasText(/Driver application previewed; it was not submitted/)).toBe(true);
  });
});
