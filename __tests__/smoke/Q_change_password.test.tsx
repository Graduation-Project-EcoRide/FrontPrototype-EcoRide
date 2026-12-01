/**
 * Section Q: Change password from Security, and the display name (Phase 3, group A: DI-01, DI-26).
 *
 * Decisions (Amr, 2026-12-02):
 *  - Security > Change password stays signed in: Save returns to Security with the notice, and Back
 *    (arrow or hardware) from the new-password step also returns to Security. The history is restored,
 *    so Back on Security goes to Settings as before.
 *  - The logged-out "Forgot password?" flow from Login is unchanged: it still returns to Login (A17, B5).
 *  - Login never sets the display name; sign-up completion does (A13, spec UC-ER-01).
 *
 * The main flow (Save, role, name and chat survive) is D11. Q4 and Q7 PIN behavior that must not change;
 * the others describe the new behavior.
 */
import { describe, expect } from "@jest/globals";
import {
  arrowBack,
  authArrowBack,
  forLangs,
  hardwareBack,
  hasText,
  isAt,
  login,
  openTab,
  press,
  pressLast,
  rows,
  SIGNUP_PASSWORD,
  startApp,
  tabs,
  typeInto,
  valueOfLabel,
  type Tr,
} from "../helpers";

const NOTICE = /Password reset previewed; no account was changed/;
const changePasswordRow = (t: Tr) => t("Change password", "تغيير كلمة المرور");
const newPassword = (t: Tr) => t("New password", "كلمة المرور الجديدة");
const confirmPassword = (t: Tr) => t("Confirm new password", "تأكيد كلمة المرور الجديدة");
const resetTitle = (t: Tr) => t("Reset password", "إعادة تعيين كلمة المرور");
const code = (t: Tr) => t("Verification code", "رمز التحقق");

/** Signed in, Settings > Password & security > Change password (the phone step of the reset flow). */
async function openChangePassword(t: Tr) {
  await openTab(tabs.settings(t));
  await press(rows.security(t));
  await press(changePasswordRow(t));
  expect(hasText(resetTitle(t))).toBe(true);
}

/** From the phone step (phone is pre-filled from the session) to the new-password step. */
async function toNewPasswordStep(t: Tr) {
  await press(t("Continue", "متابعة"));
  await typeInto(code(t), "12345");
  await press(t("Verify", "تحقق"));
  expect(hasText(t("Set a new password", "أنشئ كلمة مرور جديدة"))).toBe(true);
}

async function savePassword(t: Tr) {
  await typeInto(newPassword(t), SIGNUP_PASSWORD);
  await typeInto(confirmPassword(t), SIGNUP_PASSWORD);
  await press(t("Save new password", "حفظ كلمة المرور"));
}

describe("Q. Change password from Security, and the display name", () => {
  forLangs("Q2", "Back (arrow) from the new-password step returns to Security", async ({ lang, t }) => {
    await startApp(lang);
    await login(t);
    await openChangePassword(t);
    await toNewPasswordStep(t);
    await authArrowBack(t);
    expect(isAt.security(t)).toBe(true);
    expect(isAt.login(t)).toBe(false);
  });

  forLangs("Q2b", "hardware Back from the new-password step returns to Security", async ({ lang, t }) => {
    await startApp(lang);
    await login(t);
    await openChangePassword(t);
    await toNewPasswordStep(t);
    expect(await hardwareBack()).toBe(false); // handled by the app
    expect(isAt.security(t)).toBe(true);
    expect(isAt.login(t)).toBe(false);
  });

  forLangs("Q3", "after Save and Security, Back goes to Settings (the history is restored)", async ({ lang, t }) => {
    await startApp(lang);
    await login(t);
    await openChangePassword(t);
    await toNewPasswordStep(t);
    await savePassword(t);
    expect(isAt.security(t)).toBe(true);
    await arrowBack(t);
    expect(isAt.settings(t)).toBe(true);
  });

  forLangs("Q4", "PIN: Back from the phone step and from OTP follows the history to Security", async ({ lang, t }) => {
    await startApp(lang);
    await login(t);
    await openChangePassword(t);
    await authArrowBack(t); // phone step -> Security
    expect(isAt.security(t)).toBe(true);
    await press(changePasswordRow(t));
    await press(t("Continue", "متابعة")); // OTP
    expect(hasText(t("Verify your phone", "تحقق من هاتفك"))).toBe(true);
    await authArrowBack(t); // OTP -> phone step
    expect(hasText(resetTitle(t))).toBe(true);
    await authArrowBack(t); // phone step -> Security
    expect(isAt.security(t)).toBe(true);
  });

  forLangs("Q5", "login does not set the name: a name typed on Sign up does not rename the user (DI-26)", async ({ lang, t }) => {
    await startApp(lang);
    await press(t("Sign up", "إنشاء حساب"));
    await typeInto(t("Full name", "الاسم الكامل"), "Lina Haddad");
    await authArrowBack(t); // back to Login, with the name still typed on Sign up
    await login(t);
    expect(isAt.home(t)).toBe(true);
    expect(hasText("Maya")).toBe(true); // the default name in the greeting
    expect(hasText("Lina")).toBe(false);
    await openTab(tabs.settings(t));
    expect(hasText("Maya Al-Salem")).toBe(true);
    expect(hasText("Lina Haddad")).toBe(false);
  });

  forLangs("Q6", "after Save, reopening Change password starts again with empty fields", async ({ lang, t }) => {
    await startApp(lang);
    await login(t);
    await openChangePassword(t);
    await toNewPasswordStep(t);
    await savePassword(t);
    expect(isAt.security(t)).toBe(true);
    await press(changePasswordRow(t));
    expect(hasText(resetTitle(t))).toBe(true); // the phone step again
    await toNewPasswordStep(t);
    expect(valueOfLabel(newPassword(t))).toBe("");
    expect(valueOfLabel(confirmPassword(t))).toBe("");
  });

  forLangs("Q7", "PIN: the Forgot flow from Login still returns to Login, even after a Security visit", async ({ lang, t }) => {
    await startApp(lang);
    await login(t);
    // visit the Security flow and leave it by Back, so no Security return is pending
    await openChangePassword(t);
    await authArrowBack(t);
    expect(isAt.security(t)).toBe(true);
    // log out, then use Forgot password from Login
    await arrowBack(t); // Security -> Settings
    await press(t("Log out", "تسجيل الخروج"));
    await pressLast(t("Log out", "تسجيل الخروج"));
    expect(isAt.login(t)).toBe(true);
    await press(t("Forgot password?", "هل نسيت كلمة المرور؟"));
    await typeInto(t("Phone number", "رقم الهاتف"), "0790000000");
    await press(t("Continue", "متابعة"));
    await typeInto(code(t), "12345");
    await press(t("Verify", "تحقق"));
    // Back from the new-password step goes to Login (B5)
    await authArrowBack(t);
    expect(isAt.login(t)).toBe(true);
    // and Save goes to Login with the notice (A17)
    await press(t("Forgot password?", "هل نسيت كلمة المرور؟"));
    await press(t("Continue", "متابعة"));
    await typeInto(code(t), "12345");
    await press(t("Verify", "تحقق"));
    await savePassword(t);
    expect(isAt.login(t)).toBe(true);
    expect(hasText(NOTICE)).toBe(true);
  });
});
