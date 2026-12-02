/**
 * Section D: Wallet, profile, support, security, settings.
 * Mirrors docs/SMOKE_TEST_CHECKLIST.md D1-D14.
 *
 * D11 pins "Change password" in Security (DI-01, decided 2026-12-02): the user stays signed in, Save
 * returns to Security with the notice, and role, name and chat survive. Before Phase 3 it landed on Login.
 * More cases (Back, history, the Forgot flow from Login) are in section Q.
 */
import { describe, expect } from "@jest/globals";
import { screen } from "@testing-library/react-native";
import {
  arrowBack,
  forLangs,
  hasText,
  isAt,
  login,
  makeTr as makeT,
  openTab,
  press,
  pressRole,
  rows,
  startApp,
  tabs,
  typeInto,
  valueOfLabel,
  type Lang,
  type Tr,
} from "../helpers";

async function atHome(lang: Lang, t: Tr) {
  await startApp(lang);
  await login(t);
}

async function atSettings(lang: Lang, t: Tr) {
  await atHome(lang, t);
  await openTab(tabs.settings(t));
}

describe("D. Wallet, profile, support, security, settings", () => {
  forLangs("D1", "Request withdrawal shows a notice only", async ({ lang, t }) => {
    await atHome(lang, t);
    await press(t("Charge account", "شحن المحفظة"));
    await press(t("Request withdrawal", "طلب سحب"));
    expect(hasText(/Withdrawal preview; no funds were moved/)).toBe(true);
  });

  forLangs("D2", "top-up preview without amount/evidence shows the notice", async ({ lang, t }) => {
    await atHome(lang, t);
    await press(t("Charge account", "شحن المحفظة"));
    await press(t("Preview top-up request", "معاينة طلب الشحن"));
    expect(
      hasText(
        t(
          "Enter an amount and preview the evidence control first.",
          "أدخل المبلغ وعاين إرفاق الإثبات أولاً.",
        ),
      ),
    ).toBe(true);
  });

  forLangs("D3", "top-up with amount and evidence shows the preview notice", async ({ lang, t }) => {
    await atHome(lang, t);
    await press(t("Charge account", "شحن المحفظة"));
    await typeInto(t("Amount (JOD)", "المبلغ (دينار)"), "10");
    await press(t("Add transfer evidence", "إضافة إثبات التحويل"));
    await press(t("Preview top-up request", "معاينة طلب الشحن"));
    expect(hasText(/CliQ top-up request preview; nothing was submitted/)).toBe(true);
  });

  forLangs("D4", "Settings profile card opens Personal information", async ({ lang, t }) => {
    await atSettings(lang, t);
    expect(hasText("MA")).toBe(true); // avatar initials (first two name parts)
    await press("Maya Al-Salem");
    expect(isAt.profile(t)).toBe(true);
    expect(hasText("MA")).toBe(true); // profile avatar
  });

  forLangs("D5", "typed email is kept after leaving and reopening Profile", async ({ lang, t }) => {
    await atSettings(lang, t);
    await press("Maya Al-Salem");
    await typeInto(t("Email (optional)", "البريد الإلكتروني (اختياري)"), "maya@example.com");
    await arrowBack(t);
    await press("Maya Al-Salem");
    expect(valueOfLabel(t("Email (optional)", "البريد الإلكتروني (اختياري)"))).toBe("maya@example.com");
  });

  forLangs("D6", "edited name shows on Settings after going Back", async ({ lang, t }) => {
    await atSettings(lang, t);
    await press("Maya Al-Salem");
    await typeInto(t("Full name", "الاسم الكامل"), "Nora Test");
    await arrowBack(t);
    expect(hasText("Nora Test")).toBe(true);
    expect(hasText("Maya Al-Salem")).toBe(false);
  });

  forLangs("D7", "support request with a short description shows the notice", async ({ lang, t }) => {
    await atSettings(lang, t);
    await press(rows.help(t));
    await typeInto(t("Describe the issue", "صف المشكلة"), "short");
    await press(t("Preview support request", "معاينة طلب الدعم"));
    expect(hasText(t("Add a few details before previewing the request.", "أضف بعض التفاصيل قبل معاينة الطلب."))).toBe(true);
  });

  forLangs("D8", "support request with category and text shows the preview notice", async ({ lang, t }) => {
    await atSettings(lang, t);
    await press(rows.help(t));
    await pressRole("radio", t("Payment", "دفع"));
    expect(screen.getByRole("radio", { name: t("Payment", "دفع"), selected: true })).toBeTruthy();
    await typeInto(t("Describe the issue", "صف المشكلة"), "My top-up is missing");
    await press(t("Preview support request", "معاينة طلب الدعم"));
    expect(hasText(/Support request previewed; no ticket was created/)).toBe(true);
  });

  forLangs("D9", "two-factor switch flips and shows a notice", async ({ lang, t }) => {
    await atSettings(lang, t);
    await press(rows.security(t));
    // name is a regex: the switch's accessible name also contains its description line
    const name = new RegExp(t("Two-factor authentication", "المصادقة الثنائية"));
    expect(screen.getByRole("switch", { name, checked: true })).toBeTruthy();
    await pressRole("switch", name);
    expect(hasText(/Two-factor preference previewed; server setting unchanged/)).toBe(true);
    expect(screen.getByRole("switch", { name, checked: false })).toBeTruthy();
  });

  forLangs("D10", "Active sessions shows the unavailable notice", async ({ lang, t }) => {
    await atSettings(lang, t);
    await press(rows.security(t));
    await press(t("Active sessions", "الجلسات النشطة"));
    expect(hasText(/Session list is unavailable without authentication API/)).toBe(true);
  });

  forLangs("D11", "Change password from Security: stays signed in, Save returns to Security; role, name and chat survive", async ({ lang, t }) => {
    await atSettings(lang, t);

    // Build up session state: edit the name, switch to driver, send a chat message.
    await press("Maya Al-Salem");
    await typeInto(t("Full name", "الاسم الكامل"), "Nora Test");
    await arrowBack(t);
    await press(rows.switchRole(t));
    expect(isAt.driverHome(t)).toBe(true); // role is now driver

    await openTab(tabs.messages(t));
    await typeInto(t("Message", "الرسالة"), "persist me");
    await pressRole("button", t("Send message preview", "معاينة إرسال الرسالة"));
    expect(hasText("persist me")).toBe(true);

    // Security -> Change password runs the reset flow (phone -> OTP -> new password).
    await openTab(tabs.settings(t));
    await press(rows.security(t));
    await press(t("Change password", "تغيير كلمة المرور"));
    expect(hasText(t("Reset password", "إعادة تعيين كلمة المرور"))).toBe(true);
    await press(t("Continue", "متابعة")); // phone is still pre-filled from the session
    await typeInto(t("Verification code", "رمز التحقق"), "12345");
    await press(t("Verify", "تحقق"));
    await typeInto(t("New password", "كلمة المرور الجديدة"), "Abcdefgh1234!");
    await typeInto(t("Confirm new password", "تأكيد كلمة المرور الجديدة"), "Abcdefgh1234!");
    await press(t("Save new password", "حفظ كلمة المرور"));

    // Save returns to Security with the notice. The user stays signed in: no Login screen.
    expect(isAt.security(t)).toBe(true);
    expect(isAt.login(t)).toBe(false);
    expect(hasText(/Password reset previewed; no account was changed/)).toBe(true);

    // Nothing was lost. The history was restored, so Back on Security goes to Settings.
    await arrowBack(t);
    expect(isAt.settings(t)).toBe(true);
    expect(hasText("Nora Test")).toBe(true); // NAME survives
    expect(screen.getByRole("tab", { name: tabs.messages(t) })).toBeTruthy(); // ROLE survives: driver tab bar
    await openTab(tabs.messages(t));
    expect(hasText("persist me")).toBe(true); // CHAT history survives
  });

  forLangs("D12", "Language row flips the language and stays on Settings", async ({ lang, t }) => {
    await atSettings(lang, t);
    expect(hasText(t("English · LTR", "العربية · RTL"))).toBe(true);
    await press(rows.language(t));
    expect(hasText(t("العربية · RTL", "English · LTR"))).toBe(true);
    expect(isAt.settings(makeT(lang === "en" ? "ar" : "en"))).toBe(true);
  });

  forLangs("D13", "Location services shows a notice", async ({ lang, t }) => {
    await atSettings(lang, t);
    await press(rows.location(t));
    expect(hasText(/Location permission has not been requested in this preview/)).toBe(true);
  });

  forLangs("D14", "Settings rows open the right screens", async ({ lang, t }) => {
    await atSettings(lang, t);
    const cases: [string, (t: Tr) => boolean][] = [
      [rows.wallet(t), isAt.wallet],
      [rows.history(t), isAt.history],
      [rows.notifications(t), isAt.alerts],
      [rows.security(t), isAt.security],
      [rows.help(t), isAt.support],
    ];
    for (const [row, check] of cases) {
      await press(row);
      expect(check(t)).toBe(true);
      await arrowBack(t);
      expect(isAt.settings(t)).toBe(true);
    }
  });

});
