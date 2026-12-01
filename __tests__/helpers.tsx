/**
 * Shared helpers for the smoke tests.
 *
 * Tests drive the REAL App through its UI only (visible text, labels, roles).
 * They never import or call App internals, so they keep working while App.tsx
 * is split up in the Phase 2 refactoring.
 *
 * The suite runs under the jest-expo ANDROID preset (see package.json "jest").
 */
import React from "react";
import { BackHandler, DeviceEventEmitter, StyleSheet } from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { it, jest } from "@jest/globals";
import App from "../App";

export type Lang = "en" | "ar";
export type Tr = (en: string, ar: string) => string;

export const makeTr =
  (lang: Lang): Tr =>
  (en, ar) =>
    lang === "ar" ? ar : en;

type Ctx = { lang: Lang; t: Tr };

/** Registers one test per language; the test name starts with the checklist ID. */
export function forLangs(id: string, title: string, fn: (ctx: Ctx) => Promise<void>) {
  for (const lang of ["en", "ar"] as const) {
    it(`${id} [${lang}]: ${title}`, async () => {
      await fn({ lang, t: makeTr(lang) });
    });
  }
}

// ---- Rendering and basic interaction ---------------------------------------

export async function renderApp() {
  await render(<App />);
}

/** Render and, for Arabic, switch with the in-app toggle on the login screen. */
export async function startApp(lang: Lang) {
  await renderApp();
  if (lang === "ar") await press("العربية");
}

export function hasText(text: string | RegExp): boolean {
  return screen.queryAllByText(text).length > 0;
}

export function hasLabel(label: string | RegExp): boolean {
  return screen.queryAllByLabelText(label).length > 0;
}

/** Press the element whose visible text matches (exact string or regex). */
export async function press(text: string | RegExp, index = 0) {
  const all = screen.getAllByText(text);
  await fireEvent.press(all[index]);
}

/** Press the LAST match (e.g. a button that repeats a static text above it). */
export async function pressLast(text: string | RegExp) {
  const all = screen.getAllByText(text);
  await fireEvent.press(all[all.length - 1]);
}

export async function pressLabel(label: string | RegExp, index = 0) {
  const all = screen.getAllByLabelText(label);
  await fireEvent.press(all[index]);
}

export async function pressRole(role: "button" | "tab" | "radio" | "switch" | "checkbox", name: string | RegExp) {
  await fireEvent.press(screen.getByRole(role, { name }));
}

/** Type into a field found by accessibility label (= visible field label). */
export async function typeInto(label: string | RegExp, value: string) {
  await fireEvent.changeText(screen.getByLabelText(label), value);
}

export async function typeIntoPlaceholder(placeholder: string | RegExp, value: string) {
  await fireEvent.changeText(screen.getByPlaceholderText(placeholder), value);
}

export function valueOfLabel(label: string | RegExp): string {
  return String(screen.getByLabelText(label).props.value ?? "");
}

export function valueOfPlaceholder(placeholder: string | RegExp): string {
  return String(screen.getByPlaceholderText(placeholder).props.value ?? "");
}

// ---- Android hardware Back --------------------------------------------------

/**
 * Simulates the Android hardware Back key.
 *
 * Under the Android preset React Native's real BackHandler.android is used:
 * the key is the "hardwareBackPress" device event, handlers run
 * last-registered-first, and if none returns true RN calls BackHandler.exitApp().
 *
 * Returns true if the press would have LEFT the app (no handler consumed it).
 */
export async function hardwareBack(): Promise<boolean> {
  const exitApp = jest.spyOn(BackHandler, "exitApp").mockImplementation(() => {});
  try {
    await act(async () => {
      DeviceEventEmitter.emit("hardwareBackPress");
    });
    return exitApp.mock.calls.length > 0;
  } finally {
    exitApp.mockRestore();
  }
}

/** On-screen back arrow in the app header. */
export async function arrowBack(t: Tr) {
  await pressLabel(t("Back", "رجوع"));
}

/**
 * The back arrow on auth sub-screens (sign up, OTP, forgot password). It has the
 * same accessibility label as the header arrow on the rest of the app; the
 * header is not rendered on auth screens, so the label is unique there.
 */
export async function authArrowBack(t: Tr) {
  await pressLabel(t("Back", "رجوع"));
}

export async function advance(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

// ---- Common flows -----------------------------------------------------------

export const PHONE = "0790000000";
export const PASSWORD = "abc123";
/** A NEW password (sign-up and reset) must be 12+ characters with upper and lower case, a digit and a symbol (DI-10). */
export const SIGNUP_PASSWORD = "Abcdefgh1234!";

export async function login(t: Tr) {
  await typeIntoPlaceholder("+962 00 000 0000", PHONE);
  await typeIntoPlaceholder("••••••••", PASSWORD);
  await press(t("Login", "تسجيل الدخول"));
}

export async function openTab(name: string) {
  await pressRole("tab", name);
}

export const tabs = {
  home: (t: Tr) => t("Home", "الرئيسية"),
  rides: (t: Tr) => t("Rides", "الرحلات"),
  map: (t: Tr) => t("Map", "الخريطة"),
  settings: (t: Tr) => t("Settings", "الإعدادات"),
  messages: (t: Tr) => t("Messages", "الرسائل"),
};

/** Settings tab -> row titles. */
export const rows = {
  switchRole: (t: Tr) => t("Switch role", "تبديل الدور"),
  applyToDrive: (t: Tr) => t("Apply to drive", "التقديم كسائق"),
  wallet: (t: Tr) => t("Wallet", "المحفظة"),
  history: (t: Tr) => t("Ride history", "سجل الرحلات"),
  notifications: (t: Tr) => t("Notifications", "الإشعارات"),
  location: (t: Tr) => t("Location services", "خدمات الموقع"),
  security: (t: Tr) => t("Password & security", "كلمة المرور والأمان"),
  help: (t: Tr) => t("Help & support", "المساعدة والدعم"),
  language: (t: Tr) => t("Language", "اللغة"),
};

/** "Is the user currently on screen X?" via text that exists only there. */
export const isAt = {
  login: (t: Tr) => hasText(t("Login", "تسجيل الدخول")) && hasText(t("Forgot password?", "هل نسيت كلمة المرور؟")),
  home: (t: Tr) => hasText(t("Good morning,", "صباح الخير،")),
  rides: (t: Tr) => hasLabel(t("Pick-up location", "موقع الانطلاق")),
  rideDetail: (t: Tr) => hasText(t("Available seats", "المقاعد المتاحة")),
  booking: (t: Tr) => hasText(t("Booking preview", "معاينة الحجز")),
  settings: (t: Tr) => hasText(t("Preferences", "التفضيلات")),
  wallet: (t: Tr) => hasText(t("Request a CliQ top-up", "طلب شحن عبر كليك")),
  alerts: (t: Tr) => hasText(t("Your ride request is pending", "Your ride request is pending")),
  history: (t: Tr) => hasText(t("Recent rides", "الرحلات الأخيرة")),
  profile: (t: Tr) => hasText(t("Profile photo", "الصورة الشخصية")),
  security: (t: Tr) => hasText(t("Two-factor authentication", "المصادقة الثنائية")),
  support: (t: Tr) => hasText(t("What can we help with?", "بماذا يمكننا مساعدتك؟")),
  driverApply: (t: Tr) => hasText(t("Vehicle details", "بيانات المركبة")),
  driverHome: (t: Tr) => hasText(t("Your rides", "رحلاتك")),
  offerRide: (t: Tr) => hasText(t("Route preview", "معاينة المسار")),
  requests: (t: Tr) => hasText("Nour A."),
  chat: (t: Tr) => hasText(t("Accepted ride · sample conversation", "رحلة مقبولة · محادثة تجريبية")),
  mapPassenger: (t: Tr) => hasText(t("Trip map", "خريطة الرحلة")),
  mapDriver: (t: Tr) => hasText(t("Active ride", "الرحلة النشطة")),
};

// ---- Style inspection (RTL evidence only) ----------------------------------

/** Flattened styles of an element and all its ancestors, nearest first. */
export function ancestorStyles(start: { props: Record<string, unknown>; parent: unknown }): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  let node = start as { props: Record<string, unknown>; parent: unknown } | null;
  while (node) {
    const flat = StyleSheet.flatten(node.props?.style as never) as Record<string, unknown> | undefined;
    if (flat) out.push(flat);
    // ScrollView applies its content container style via this prop
    const content = StyleSheet.flatten(node.props?.contentContainerStyle as never) as Record<string, unknown> | undefined;
    if (content) out.push(content);
    node = (node.parent as typeof node) ?? null;
  }
  return out;
}
