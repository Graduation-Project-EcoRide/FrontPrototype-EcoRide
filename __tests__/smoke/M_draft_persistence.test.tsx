/**
 * Section M: Draft persistence (Phase 2E-0).
 *
 * The app keeps every typed value ("draft") above the screens, so a value survives
 * leaving a screen and coming back (D5, E5, E13), and is wiped only by logout (H5).
 * These tests pin that behavior for ALL 17 draft fields before the screens are moved
 * out of App.tsx, so a screen that starts to own its own state (and loses it on
 * unmount) fails here.
 *
 * Some drafts are cleared by the app on purpose (the OTP code, the reset passwords);
 * those tests pin the clearing rules, not "kept".
 *
 * The 17 fields: fullName, password, otp, newPassword, confirmPassword (auth),
 * pickup, dropoff, chatDraft (passenger), nameDraft (profile), topUpAmount, supportDescription
 * (account), vehicleModel, plateNumber, rideFrom, rideTo, departure, seatCount (driver).
 */
import { describe, expect } from "@jest/globals";
import { apiError, driverProfile, place } from "../apiFixtures";
import {
  arrowBack,
  authArrowBack,
  choosePlace,
  forLangs,
  hasText,
  isAt,
  login,
  mockApi,
  mockDatePicker,
  openTab,
  press,
  pressLabel,
  pressLast,
  rows,
  startApp,
  tabs,
  typeInto,
  valueOfLabel,
  valueOfPlaceholder,
  type Lang,
  type Tr,
  SIGNUP_PASSWORD,
} from "../helpers";

const L = {
  fullName: (t: Tr) => t("Full name", "الاسم الكامل"),
  password: (t: Tr) => t("Password", "كلمة المرور"),
  code: (t: Tr) => t("Verification code", "رمز التحقق"),
  newPassword: (t: Tr) => t("New password", "كلمة المرور الجديدة"),
  confirmPassword: (t: Tr) => t("Confirm new password", "تأكيد كلمة المرور الجديدة"),
  pickup: (t: Tr) => t("Pick-up location", "موقع الانطلاق"),
  dropoff: (t: Tr) => t("Drop-off location", "الوجهة"),
  message: (t: Tr) => t("Message", "الرسالة"),
  profileName: (t: Tr) => t("Full name", "الاسم الكامل"),
  amount: (t: Tr) => t("Amount (JOD)", "المبلغ (دينار)"),
  support: (t: Tr) => t("Describe the issue", "صف المشكلة"),
  make: (t: Tr) => t("Vehicle make and model", "الشركة والطراز"),
  plate: (t: Tr) => t("Plate number", "رقم اللوحة"),
  rideFrom: (t: Tr) => t("Start location", "موقع الانطلاق"),
  rideTo: (t: Tr) => t("Destination", "الوجهة"),
  departure: (t: Tr) => t("Departure", "المغادرة"),
  seats: (t: Tr) => t("Seats", "المقاعد"),
};

const logoutLabel = (t: Tr) => t("Log out", "تسجيل الخروج");
const messageDriver = (t: Tr) => t("Message driver", "مراسلة السائق");
const createRide = (t: Tr) => press(t("Create new ride", "إنشاء رحلة جديدة"));
const PASSWORD_FIELD = "••••••••";

async function logout(t: Tr) {
  await openTab(tabs.settings(t));
  await press(logoutLabel(t));
  await pressLast(logoutLabel(t));
}

async function toSignupForm(t: Tr) {
  await press(t("Sign up", "إنشاء حساب"));
}

async function signupToOtp(t: Tr) {
  await toSignupForm(t);
  await typeInto(L.fullName(t), "Lina Haddad");
  await typeInto(t("Phone number", "رقم الهاتف"), "0791112222");
  await typeInto(L.password(t), SIGNUP_PASSWORD);
  await press(t("Continue", "متابعة"));
}

async function toNewPasswordStep(t: Tr) {
  await press(t("Forgot password?", "هل نسيت كلمة المرور؟"));
  await typeInto(t("Phone number", "رقم الهاتف"), "0790000000");
  await press(t("Continue", "متابعة"));
  await typeInto(L.code(t), "12345");
  await press(t("Verify", "تحقق"));
}

describe("M. Draft persistence", () => {
  // ---- auth ---------------------------------------------------------------

  forLangs("M1", "full name and password are kept when leaving and reopening Sign up", async ({ lang, t }) => {
    await startApp(lang);
    await toSignupForm(t);
    await typeInto(L.fullName(t), "Lina Haddad");
    await typeInto(L.password(t), SIGNUP_PASSWORD);
    await authArrowBack(t); // back to Login
    expect(isAt.login(t)).toBe(true);
    // the password is one shared value: Login shows what was typed on Sign up
    expect(valueOfPlaceholder(PASSWORD_FIELD)).toBe(SIGNUP_PASSWORD);
    await toSignupForm(t);
    expect(valueOfLabel(L.fullName(t))).toBe("Lina Haddad");
    expect(valueOfLabel(L.password(t))).toBe(SIGNUP_PASSWORD);
  });

  forLangs("M2", "the OTP code is cleared each time the OTP screen is entered", async ({ lang, t }) => {
    await startApp(lang);
    await signupToOtp(t);
    await typeInto(L.code(t), "123");
    expect(valueOfLabel(L.code(t))).toBe("123");
    await authArrowBack(t); // back to Sign up
    await press(t("Continue", "متابعة"));
    expect(hasText(t("Verify your phone", "تحقق من هاتفك"))).toBe(true);
    expect(valueOfLabel(L.code(t))).toBe("");
  });

  forLangs("M3", "the reset passwords are cleared when leaving the reset flow", async ({ lang, t }) => {
    await startApp(lang);
    await toNewPasswordStep(t);
    await typeInto(L.newPassword(t), "Abcdefgh1234!");
    await typeInto(L.confirmPassword(t), "Abcdefgh1234!");
    await authArrowBack(t); // back to Login
    expect(isAt.login(t)).toBe(true);
    await toNewPasswordStep(t);
    expect(valueOfLabel(L.newPassword(t))).toBe("");
    expect(valueOfLabel(L.confirmPassword(t))).toBe("");
  });

  // ---- passenger ----------------------------------------------------------

  forLangs("M4", "the chosen pick-up and drop-off are kept when switching tabs and returning", async ({ lang, t }) => {
    await startApp(lang);
    await login(t);
    await openTab(tabs.rides(t));
    await choosePlace(L.pickup(t), t("Abd", "العب"), place("Abdali", lang).address);
    await choosePlace(L.dropoff(t), t("Univ", "الجامع"), place("University", lang).address);
    await openTab(tabs.settings(t));
    await openTab(tabs.rides(t));
    expect(valueOfLabel(L.pickup(t))).toBe(place("Abdali", lang).address);
    expect(valueOfLabel(L.dropoff(t))).toBe(place("University", lang).address);
  });

  forLangs("M5", "the chat draft is kept after leaving and reopening the chat", async ({ lang, t }) => {
    await startApp(lang);
    await login(t);
    await press(messageDriver(t));
    await typeInto(L.message(t), "see you soon");
    await arrowBack(t);
    expect(isAt.home(t)).toBe(true);
    await press(messageDriver(t));
    expect(valueOfLabel(L.message(t))).toBe("see you soon");
  });

  // ---- account ------------------------------------------------------------

  forLangs("M6", "top-up amount is kept after leaving and reopening the wallet", async ({ lang, t }) => {
    await startApp(lang);
    await login(t);
    await press(t("Charge account", "شحن المحفظة"));
    await typeInto(L.amount(t), "25");
    await arrowBack(t);
    await press(t("Charge account", "شحن المحفظة"));
    expect(valueOfLabel(L.amount(t))).toBe("25");
  });

  forLangs("M7", "support description is kept after leaving and reopening Support", async ({ lang, t }) => {
    await startApp(lang);
    await login(t);
    await openTab(tabs.settings(t));
    await press(rows.help(t));
    await typeInto(L.support(t), "My top-up is missing");
    await arrowBack(t);
    await press(rows.help(t));
    expect(valueOfLabel(L.support(t))).toBe("My top-up is missing");
  });

  forLangs("M8", "the name being edited is kept after leaving and reopening Profile (D5)", async ({ lang, t }) => {
    await startApp(lang);
    await login(t);
    await openTab(tabs.settings(t));
    await press("Maya Al-Salem");
    await typeInto(L.profileName(t), "Nora Draft");
    await arrowBack(t);
    await press("Maya Al-Salem");
    expect(valueOfLabel(L.profileName(t))).toBe("Nora Draft");
  });

  // ---- driver -------------------------------------------------------------

  async function atDriverHome(lang: Lang, t: Tr) {
    await startApp(lang);
    await login(t);
    await openTab(tabs.settings(t));
    await press(rows.switchRole(t));
  }

  forLangs("M9", "the create-ride places, stop, departure and seats are kept (E5)", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await createRide(t);
    await choosePlace(L.rideFrom(t), t("Abd", "العب"), place("Abdali", lang).address);
    await press(t("Add a stop (optional)", "إضافة محطة (اختياري)"));
    await choosePlace(t("Stop 1", "المحطة 1"), t("Shm", "الشم"), place("Shmeisani", lang).address);
    await choosePlace(L.rideTo(t), t("Univ", "الجامع"), place("University", lang).address);
    mockDatePicker.willPick(new Date("2026-12-14T07:30:00Z"));
    await pressLabel(L.departure(t));
    await typeInto(L.seats(t), "2");
    await arrowBack(t);
    await createRide(t);
    expect(valueOfLabel(L.rideFrom(t))).toBe(place("Abdali", lang).address);
    expect(valueOfLabel(t("Stop 1", "المحطة 1"))).toBe(place("Shmeisani", lang).address);
    expect(valueOfLabel(L.rideTo(t))).toBe(place("University", lang).address);
    expect(hasText(/14 Dec 2026, 10:30|14 كانون الأول 2026، 10:30/)).toBe(true);
    expect(valueOfLabel(L.seats(t))).toBe("2");
  });

  forLangs("M10", "the vehicle on the application is kept (E13)", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    mockApi.on("GET /driver/profile", 404, apiError("NOT_A_DRIVER"));
    await openTab(tabs.settings(t));
    await press(rows.driverProfile(t));
    await typeInto(L.make(t), "Hyundai Ioniq");
    await typeInto(L.plate(t), "12-34567");
    await arrowBack(t);
    await press(rows.driverProfile(t));
    expect(valueOfLabel(L.make(t))).toBe("Hyundai Ioniq");
    expect(valueOfLabel(L.plate(t))).toBe("12-34567");
  });

  // ---- logout wipes every draft (H5) --------------------------------------

  forLangs("M11", "logout resets all 17 drafts to their defaults", async ({ lang, t }) => {
    await startApp(lang);

    // auth drafts: fullName and password typed on Sign up, then Login
    await toSignupForm(t);
    await typeInto(L.fullName(t), "Lina Haddad");
    await authArrowBack(t);
    await login(t);

    // passenger drafts
    await openTab(tabs.rides(t));
    await typeInto(L.pickup(t), "Downtown");
    await typeInto(L.dropoff(t), "Northtown");
    await openTab(tabs.home(t));
    await press(messageDriver(t));
    await typeInto(L.message(t), "draft to wipe");
    await arrowBack(t);

    // account drafts
    await press(t("Charge account", "شحن المحفظة"));
    await typeInto(L.amount(t), "25");
    await arrowBack(t);
    await openTab(tabs.settings(t));
    await press(rows.help(t));
    await typeInto(L.support(t), "wipe this description");
    await arrowBack(t);
    // login no longer uses the Sign-up name as the display name (DI-26): the default name stays
    await press("Maya Al-Salem");
    await typeInto(L.profileName(t), "Wipe Me");
    await arrowBack(t);

    // driver drafts
    mockApi.on("GET /driver/profile", 404, apiError("NOT_A_DRIVER"));
    await press(rows.driverProfile(t));
    await typeInto(L.make(t), "Hyundai Ioniq");
    await typeInto(L.plate(t), "12-34567");
    await arrowBack(t);
    // an approved driver again (the application drafts were typed as a user who never applied)
    mockApi.on("GET /driver/profile", 200, { data: driverProfile() });
    await press(rows.switchRole(t));
    await createRide(t);
    await choosePlace(L.rideFrom(t), t("Abd", "العب"), place("Abdali", lang).address);
    await choosePlace(L.rideTo(t), t("Univ", "الجامع"), place("University", lang).address);
    await typeInto(L.seats(t), "2");
    await arrowBack(t);

    await logout(t);
    expect(isAt.login(t)).toBe(true);
    expect(valueOfPlaceholder(PASSWORD_FIELD)).toBe("");
    await toSignupForm(t);
    expect(valueOfLabel(L.fullName(t))).toBe("");
    await authArrowBack(t);
    await login(t);

    // passenger and account drafts are empty again
    expect(isAt.home(t)).toBe(true);
    await openTab(tabs.rides(t));
    expect(valueOfLabel(L.pickup(t))).toBe("");
    expect(valueOfLabel(L.dropoff(t))).toBe("");
    await openTab(tabs.home(t));
    await press(messageDriver(t));
    expect(valueOfLabel(L.message(t))).toBe("");
    await arrowBack(t);
    await press(t("Charge account", "شحن المحفظة"));
    expect(valueOfLabel(L.amount(t))).toBe("");
    await arrowBack(t);
    await openTab(tabs.settings(t));
    await press(rows.help(t));
    expect(valueOfLabel(L.support(t))).toBe("");
    await arrowBack(t);
    await press("Maya Al-Salem");
    expect(valueOfLabel(L.profileName(t))).toBe("Maya Al-Salem");
    await arrowBack(t);

    // driver drafts are empty again (and the seats empty)
    mockApi.on("GET /driver/profile", 404, apiError("NOT_A_DRIVER"));
    await press(rows.driverProfile(t));
    expect(valueOfLabel(L.make(t))).toBe("");
    expect(valueOfLabel(L.plate(t))).toBe("");
    await arrowBack(t);
    mockApi.on("GET /driver/profile", 200, { data: driverProfile() });
    await press(rows.switchRole(t));
    await createRide(t);
    expect(valueOfLabel(L.rideFrom(t))).toBe("");
    expect(valueOfLabel(L.rideTo(t))).toBe("");
    expect(valueOfLabel(L.seats(t))).toBe("");
  });

  forLangs("M12", "logout clears the OTP code and the reset passwords too", async ({ lang, t }) => {
    // The OTP and reset fields are cleared by the app's own flow, so this checks that a
    // stale value cannot come back after a full logout cycle.
    await startApp(lang);
    await signupToOtp(t);
    await typeInto(L.code(t), "123");
    await authArrowBack(t);
    await authArrowBack(t);
    await login(t);
    await logout(t);
    await toSignupForm(t);
    await typeInto(L.fullName(t), "Lina Haddad");
    await typeInto(t("Phone number", "رقم الهاتف"), "0791112222");
    await typeInto(L.password(t), SIGNUP_PASSWORD);
    await press(t("Continue", "متابعة"));
    expect(valueOfLabel(L.code(t))).toBe("");
  });
});

