/**
 * Section E: Driver flow. Mirrors docs/SMOKE_TEST_CHECKLIST.md E1-E16. E17 is automated only (DI-23).
 */
import { describe, expect } from "@jest/globals";
import { screen } from "@testing-library/react-native";
import {
  arrowBack,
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
  valueOfLabel,
  type Lang,
  type Tr,
} from "../helpers";

async function atDriverHome(lang: Lang, t: Tr) {
  await startApp(lang);
  await login(t);
  await openTab(tabs.settings(t));
  await press(rows.switchRole(t));
}

const createRide = (t: Tr) => press(t("Create new ride", "إنشاء رحلة جديدة"));
const startLabel = (t: Tr) => t("Start location", "موقع الانطلاق");
const destLabel = (t: Tr) => t("Destination", "الوجهة");
const departLabel = (t: Tr) => t("Departure", "المغادرة");
const seatsLabel = (t: Tr) => t("Seats", "المقاعد");

describe("E. Driver flow", () => {
  forLangs("E1", "Switch role opens Driver home with the driver tab bar", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    expect(isAt.driverHome(t)).toBe(true);
    for (const name of [tabs.home(t), tabs.messages(t), tabs.map(t), tabs.settings(t)]) {
      expect(screen.getByRole("tab", { name })).toBeTruthy();
    }
    expect(screen.queryByRole("tab", { name: tabs.rides(t) })).toBeNull();
  });

  forLangs("E2", "Driver home shows the balance, the sample ride and the create button", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    expect(hasText(t("12.50 JOD", "12.50 دينار"))).toBe(true);
    expect(hasText(t("Create new ride", "إنشاء رحلة جديدة"))).toBe(true);
    expect(hasText("Northtown Mall")).toBe(true);
  });

  forLangs("E3", "'Create new ride' opens the create-ride screen", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await createRide(t);
    expect(isAt.offerRide(t)).toBe(true);
    expect(hasText(t("Create a ride", "إنشاء رحلة"))).toBe(true);
  });

  forLangs("E4", "preview with empty fields shows the notice", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await createRide(t);
    await press(t("Preview ride", "معاينة الرحلة"));
    expect(hasText(t("Add a start and destination first.", "أدخل نقطة الانطلاق والوجهة أولاً."))).toBe(true);
  });

  forLangs("E5", "typed ride values are kept after leaving and returning", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await createRide(t);
    await typeInto(startLabel(t), "Downtown");
    await typeInto(destLabel(t), "Northtown");
    await typeInto(departLabel(t), "Today · 4:00 PM");
    await typeInto(seatsLabel(t), "2");
    await arrowBack(t);
    expect(isAt.driverHome(t)).toBe(true);
    await createRide(t);
    expect(valueOfLabel(startLabel(t))).toBe("Downtown");
    expect(valueOfLabel(destLabel(t))).toBe("Northtown");
    expect(valueOfLabel(departLabel(t))).toBe("Today · 4:00 PM");
    expect(valueOfLabel(seatsLabel(t))).toBe("2");
  });

  forLangs("E6", "preview with both locations saves locally and updates the chip", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await createRide(t);
    await typeInto(startLabel(t), "Downtown");
    await typeInto(destLabel(t), "Northtown");
    await press(t("Preview ride", "معاينة الرحلة"));
    expect(hasText(/Ride preview saved locally; it was not published/)).toBe(true);
    await arrowBack(t);
    expect(hasText(t("Local preview", "معاينة محلية"))).toBe(true);
  });

  forLangs("E7", "'Manage requests' opens requests and the driver's Home tab is highlighted (DI-09)", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await press(t("Manage requests", "إدارة الطلبات"));
    expect(isAt.requests(t)).toBe(true);
    const selected = screen
      .getAllByRole("tab")
      .filter((tab) => (tab.props.accessibilityState as { selected?: boolean } | undefined)?.selected);
    expect(selected.length).toBe(1);
    expect(screen.getByRole("tab", { name: tabs.home(t), selected: true })).toBeTruthy();
    // the Home tab still goes to Driver home
    await openTab(tabs.home(t));
    expect(isAt.driverHome(t)).toBe(true);
  });

  forLangs("E8", "accept and reject show notices only", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await press(t("Manage requests", "إدارة الطلبات"));
    await press(t("Preview accept", "معاينة القبول"));
    expect(hasText(/Request acceptance previewed; no seat was reserved/)).toBe(true);
    await press(t("Reject", "رفض"));
    expect(hasText(/Request rejection previewed; no status changed/)).toBe(true);
    expect(isAt.requests(t)).toBe(true);
  });

  forLangs("E9", "accepted-ride messages and Messages tab open chat with tabs visible", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await press(t("Open accepted-ride messages", "فتح رسائل الرحلة المقبولة"));
    expect(isAt.chat(t)).toBe(true);
    expect(screen.getByRole("tab", { name: tabs.messages(t), selected: true })).toBeTruthy();
    await openTab(tabs.home(t));
    await openTab(tabs.messages(t));
    expect(isAt.chat(t)).toBe(true);
  });

  forLangs("E10", "driver Map shows Active ride and its preview buttons", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await openTab(tabs.map(t));
    expect(isAt.mapDriver(t)).toBe(true);
    await press(t("Preview finish", "معاينة الإنهاء"));
    expect(hasText(/Finish-ride previewed; trip state not changed/)).toBe(true);
    await press(t("Preview no-show report", "معاينة بلاغ عدم الحضور"));
    expect(hasText(/No-show evidence flow is not connected/)).toBe(true);
  });

  forLangs("E11", "'Message passenger' opens chat", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await openTab(tabs.map(t));
    await press(t("Message passenger", "مراسلة الراكب"));
    expect(isAt.chat(t)).toBe(true);
  });

  forLangs("E12", "'Apply to drive' opens the application form", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await openTab(tabs.settings(t));
    await press(rows.applyToDrive(t));
    expect(isAt.driverApply(t)).toBe(true);
    expect(hasText(t("Become a driver", "انضم كسائق"))).toBe(true);
  });

  forLangs("E13", "vehicle make and year are kept after leaving and returning", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await openTab(tabs.settings(t));
    await press(rows.applyToDrive(t));
    const make = t("Vehicle make and model", "الشركة والطراز");
    const year = t("Vehicle year", "سنة الصنع");
    await typeInto(make, "Hyundai Ioniq");
    await typeInto(year, "2024");
    await arrowBack(t);
    await press(rows.applyToDrive(t));
    expect(valueOfLabel(make)).toBe("Hyundai Ioniq");
    expect(valueOfLabel(year)).toBe("2024");
  });

  forLangs("E14", "preview application without documents/terms shows the notice", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await openTab(tabs.settings(t));
    await press(rows.applyToDrive(t));
    await press(t("Preview application", "معاينة الطلب"));
    expect(
      hasText(
        t(
          "Preview both document controls and accept the terms first.",
          "عاين حقلي الوثائق ووافق على الشروط أولاً.",
        ),
      ),
    ).toBe(true);
  });

  forLangs("E15", "both documents + terms: counter reaches 2/2 and preview succeeds", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await openTab(tabs.settings(t));
    await press(rows.applyToDrive(t));
    await press(t("Driving licence", "رخصة القيادة"));
    await press(t("Vehicle licence", "رخصة المركبة"));
    expect(hasText(t("2/2 document controls previewed", "تمت معاينة 2/2 من الوثائق"))).toBe(true);
    await pressRole(
      "checkbox",
      new RegExp(t("I agree to the driver and background-check terms.", "أوافق على شروط السائق والتحقق من الخلفية.")),
    );
    await press(t("Preview application", "معاينة الطلب"));
    expect(hasText(/Driver application previewed; it was not submitted/)).toBe(true);
  });

  forLangs("E16", "switching role back opens the passenger Home", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await openTab(tabs.settings(t));
    await press(rows.switchRole(t));
    expect(isAt.home(t)).toBe(true);
    expect(screen.getByRole("tab", { name: tabs.rides(t) })).toBeTruthy();
  });

  forLangs("E17", "vehicle-type pills announce the radio role and the selected type (DI-23)", async ({ lang, t }) => {
    await atDriverHome(lang, t);
    await openTab(tabs.settings(t));
    await press(rows.applyToDrive(t));
    const electric = t("Electric", "كهربائية");
    const hybrid = t("Hybrid", "هجينة");
    // Electric is the default
    expect(screen.getByRole("radio", { name: electric, selected: true })).toBeTruthy();
    expect(screen.getByRole("radio", { name: hybrid, selected: false })).toBeTruthy();
    await pressRole("radio", hybrid);
    expect(screen.getByRole("radio", { name: hybrid, selected: true })).toBeTruthy();
    expect(screen.getByRole("radio", { name: electric, selected: false })).toBeTruthy();
  });
});
