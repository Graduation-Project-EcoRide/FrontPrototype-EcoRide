/**
 * Section A: Authentication. Mirrors docs/SMOKE_TEST_CHECKLIST.md A1-A18.
 * Every test runs in English and in Arabic (switched with the in-app toggle).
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
  pressLast,
  startApp,
  tabs,
  typeInto,
  valueOfLabel,
  valueOfPlaceholder,
  SIGNUP_PASSWORD,
} from "../helpers";

const screen_count = (text: string | RegExp): number => screen.queryAllByText(text).length;

const signupFlowToOtp = async (t: (en: string, ar: string) => string) => {
  await press(t("Sign up", "إنشاء حساب"));
  await typeInto(t("Full name", "الاسم الكامل"), "Lina Haddad");
  await typeInto(t("Phone number", "رقم الهاتف"), "0791112222");
  await typeInto(t("Password", "كلمة المرور"), SIGNUP_PASSWORD);
  await press(t("Continue", "متابعة"));
};

const type5 = async (t: (en: string, ar: string) => string, code = "12345") =>
  typeInto(t("Verification code", "رمز التحقق"), code);

describe("A. Authentication", () => {
  forLangs("A1", "launch shows the login screen with a language toggle", async ({ lang, t }) => {
    await startApp("en");
    expect(hasText("Login")).toBe(true);
    expect(hasText("العربية")).toBe(true);
    if (lang === "ar") {
      await press("العربية");
      expect(hasText("تسجيل الدخول")).toBe(true);
    }
    void t;
  });

  forLangs("A2", "toggle switches the whole screen language and back", async ({ lang, t }) => {
    await startApp(lang);
    expect(hasText(t("Login", "تسجيل الدخول"))).toBe(true);
    expect(hasText(t("Forgot password?", "هل نسيت كلمة المرور؟"))).toBe(true);
    await press(t("العربية", "English"));
    expect(hasText(t("تسجيل الدخول", "Login"))).toBe(true);
    expect(hasText(t("هل نسيت كلمة المرور؟", "Forgot password?"))).toBe(true);
  });

  forLangs("A3", "login with empty fields shows the validation notice", async ({ lang, t }) => {
    await startApp(lang);
    await press(t("Login", "تسجيل الدخول"));
    expect(
      hasText(
        t(
          "Enter a phone number and a password with at least 6 characters.",
          "أدخل رقم هاتف وكلمة مرور من 6 أحرف على الأقل.",
        ),
      ),
    ).toBe(true);
    expect(isAt.home(t)).toBe(false);
  });

  forLangs("A4", "valid login opens Home with the demo notice, name and balance", async ({ lang, t }) => {
    await startApp(lang);
    await login(t);
    expect(isAt.home(t)).toBe(true);
    expect(hasText(/Local demo session opened/)).toBe(true);
    expect(hasText("Maya")).toBe(true);
    expect(hasText("12.50 JOD")).toBe(true);
  });

  forLangs("A5", "after logout the login password field is empty", async ({ lang, t }) => {
    await startApp(lang);
    await login(t);
    await openTab(tabs.settings(t));
    await press(t("Log out", "تسجيل الخروج"));
    await pressLast(t("Log out", "تسجيل الخروج"));
    expect(isAt.login(t)).toBe(true);
    expect(valueOfPlaceholder("••••••••")).toBe("");
  });

  forLangs("A6", "sign up with a 1-character name shows the notice", async ({ lang, t }) => {
    await startApp(lang);
    await press(t("Sign up", "إنشاء حساب"));
    await typeInto(t("Full name", "الاسم الكامل"), "L");
    await typeInto(t("Phone number", "رقم الهاتف"), "0791112222");
    await typeInto(t("Password", "كلمة المرور"), SIGNUP_PASSWORD);
    await press(t("Continue", "متابعة"));
    expect(
      hasText(
        t(
          "Complete all fields; the password needs 12+ characters with uppercase and lowercase letters, a number, and a symbol.",
          "أكمل الحقول؛ تحتاج كلمة المرور إلى 12 حرفاً على الأقل مع أحرف كبيرة وصغيرة ورقم ورمز.",
        ),
      ),
    ).toBe(true);
  });

  forLangs("A7", "sign up with valid data opens the OTP screen", async ({ lang, t }) => {
    await startApp(lang);
    await signupFlowToOtp(t);
    expect(hasText(t("Verify your phone", "تحقق من هاتفك"))).toBe(true);
  });

  forLangs("A8", "OTP ignores letters; only digits are kept", async ({ lang, t }) => {
    await startApp(lang);
    await signupFlowToOtp(t);
    await type5(t, "ab12cd");
    expect(valueOfLabel(t("Verification code", "رمز التحقق"))).toBe("12");
  });

  forLangs("A9", "Verify with fewer than 5 digits shows the notice", async ({ lang, t }) => {
    await startApp(lang);
    await signupFlowToOtp(t);
    await type5(t, "123");
    await press(t("Verify", "تحقق"));
    expect(hasText(t("Enter the 5-digit preview code.", "أدخل الرمز التجريبي المكوّن من 5 أرقام."))).toBe(true);
    expect(hasText(t("Verify your phone", "تحقق من هاتفك"))).toBe(true);
  });

  describe("OTP timers (fake timers)", () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });
    afterEach(() => {
      jest.useRealTimers();
    });

    forLangs("A10", "resend and expiry timers count down", async ({ lang, t }) => {
      await startApp(lang);
      await signupFlowToOtp(t);
      expect(hasText(t("Resend available in 60s", "إعادة الإرسال بعد 60 ث"))).toBe(true);
      expect(hasText(t("Code expires in 5:00", "تنتهي صلاحية الرمز خلال 5:00"))).toBe(true);
      await advance(10_000);
      expect(hasText(t("Resend available in 50s", "إعادة الإرسال بعد 50 ث"))).toBe(true);
      expect(hasText(t("Code expires in 4:50", "تنتهي صلاحية الرمز خلال 4:50"))).toBe(true);
    });

    forLangs("A11", "Resend appears at 0 s, restarts both timers and shows a notice", async ({ lang, t }) => {
      await startApp(lang);
      await signupFlowToOtp(t);
      await advance(60_000);
      // static "Resend code" text plus the pressable one; the pressable is last
      expect(screen_count(t("Resend code", "إعادة إرسال الرمز"))).toBe(2);
      await pressLast(t("Resend code", "إعادة إرسال الرمز"));
      expect(hasText(/OTP resend previewed; no code was sent/)).toBe(true);
      expect(hasText(t("Resend available in 60s", "إعادة الإرسال بعد 60 ث"))).toBe(true);
      expect(hasText(t("Code expires in 5:00", "تنتهي صلاحية الرمز خلال 5:00"))).toBe(true);
    });

    forLangs("A12", "after expiry Verify is blocked with an 'expired' notice", async ({ lang, t }) => {
      await startApp(lang);
      await signupFlowToOtp(t);
      await advance(300_000);
      expect(hasText(t("Code expires in 0:00", "تنتهي صلاحية الرمز خلال 0:00"))).toBe(true);
      await type5(t);
      await press(t("Verify", "تحقق"));
      expect(
        hasText(
          t(
            "This preview code expired. Resend to restart the timer.",
            "انتهت صلاحية الرمز التجريبي. أعد الإرسال لإعادة تشغيل المؤقت.",
          ),
        ),
      ).toBe(true);
      expect(hasText(t("Verify your phone", "تحقق من هاتفك"))).toBe(true);
      expect(isAt.home(t)).toBe(false);
    });
  });

  forLangs("A13", "5 digits after sign up open Home with notice and entered name", async ({ lang, t }) => {
    await startApp(lang);
    await signupFlowToOtp(t);
    await type5(t);
    await press(t("Verify", "تحقق"));
    expect(isAt.home(t)).toBe(true);
    expect(hasText(/Registration flow previewed; account was not created/)).toBe(true);
    expect(hasText("Lina")).toBe(true);
  });

  forLangs("A14", "forgot password with empty phone shows the notice", async ({ lang, t }) => {
    await startApp(lang);
    await press(t("Forgot password?", "هل نسيت كلمة المرور؟"));
    expect(hasText(t("Reset password", "إعادة تعيين كلمة المرور"))).toBe(true);
    await press(t("Continue", "متابعة"));
    expect(hasText(t("Enter a valid phone number.", "أدخل رقم هاتف صحيحاً."))).toBe(true);
  });

  const toNewPasswordStep = async (t: (en: string, ar: string) => string) => {
    await press(t("Forgot password?", "هل نسيت كلمة المرور؟"));
    await typeInto(t("Phone number", "رقم الهاتف"), "0790000000");
    await press(t("Continue", "متابعة"));
    await type5(t);
    await press(t("Verify", "تحقق"));
  };

  forLangs("A15", "forgot flow reaches the 'Set a new password' step", async ({ lang, t }) => {
    await startApp(lang);
    await toNewPasswordStep(t);
    expect(hasText(t("Set a new password", "أنشئ كلمة مرور جديدة"))).toBe(true);
  });

  forLangs("A16", "weak or mismatched new password is rejected", async ({ lang, t }) => {
    await startApp(lang);
    await toNewPasswordStep(t);
    await typeInto(t("New password", "كلمة المرور الجديدة"), "short");
    await typeInto(t("Confirm new password", "تأكيد كلمة المرور الجديدة"), "different");
    await press(t("Save new password", "حفظ كلمة المرور"));
    expect(
      hasText(
        t(
          "Use the required password format and make both fields match.",
          "استخدم تنسيق كلمة المرور المطلوب وتأكد من تطابق الحقلين.",
        ),
      ),
    ).toBe(true);
    expect(hasText(t("Set a new password", "أنشئ كلمة مرور جديدة"))).toBe(true);
  });

  forLangs("A17", "strong matching password returns to Login with a notice", async ({ lang, t }) => {
    await startApp(lang);
    await toNewPasswordStep(t);
    await typeInto(t("New password", "كلمة المرور الجديدة"), "Abcdefgh1234!");
    await typeInto(t("Confirm new password", "تأكيد كلمة المرور الجديدة"), "Abcdefgh1234!");
    await press(t("Save new password", "حفظ كلمة المرور"));
    expect(isAt.login(t)).toBe(true);
    expect(hasText(/Password reset previewed; no account was changed/)).toBe(true);
  });

  forLangs("A18", "login password field is empty after a reset (not pre-filled)", async ({ lang, t }) => {
    await startApp(lang);
    await toNewPasswordStep(t);
    await typeInto(t("New password", "كلمة المرور الجديدة"), "Abcdefgh1234!");
    await typeInto(t("Confirm new password", "تأكيد كلمة المرور الجديدة"), "Abcdefgh1234!");
    await press(t("Save new password", "حفظ كلمة المرور"));
    expect(valueOfPlaceholder("••••••••")).toBe("");
  });

});
