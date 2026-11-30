/**
 * Section C: Passenger flow. Mirrors docs/SMOKE_TEST_CHECKLIST.md C1-C17.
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
  pressLabel,
  pressRole,
  startApp,
  tabs,
  typeInto,
  type Lang,
  type Tr,
} from "../helpers";

async function atHome(lang: Lang, t: Tr) {
  await startApp(lang);
  await login(t);
}

async function searchRides(t: Tr) {
  await openTab(tabs.rides(t));
  await typeInto(t("Pick-up location", "موقع الانطلاق"), "Downtown");
  await typeInto(t("Drop-off location", "الوجهة"), "Airport");
  await press(t("Search rides", "ابحث عن رحلات"));
}

describe("C. Passenger flow", () => {
  forLangs("C1", "Home shows balance, two booked rides and the bell", async ({ lang, t }) => {
    await atHome(lang, t);
    expect(hasText("12.50 JOD")).toBe(true);
    expect(hasText("Alex M.")).toBe(true);
    expect(hasText("Sam K.")).toBe(true);
    // avatar initials (all name parts)
    expect(hasText("AM")).toBe(true);
    expect(hasText("SK")).toBe(true);
    expect(hasText(t("Pending", "قيد الانتظار"))).toBe(true);
    expect(hasText(t("Booked", "محجوزة"))).toBe(true);
    expect(screen.queryAllByLabelText(t("Notifications", "الإشعارات")).length).toBeGreaterThan(0);
  });

  forLangs("C2", "Pending ride: 'Chat after acceptance' is disabled", async ({ lang, t }) => {
    await atHome(lang, t);
    // name is a regex: the button's accessible name also contains the icon glyph
    const disabled = screen.getByRole("button", {
      name: new RegExp(t("Chat after acceptance", "المراسلة بعد القبول")),
      disabled: true,
    });
    expect(disabled).toBeTruthy();
    await press(t("Chat after acceptance", "المراسلة بعد القبول"));
    expect(isAt.home(t)).toBe(true);
    expect(isAt.chat(t)).toBe(false);
  });

  forLangs("C3", "Booked ride: 'Message driver' opens Messages", async ({ lang, t }) => {
    await atHome(lang, t);
    await press(t("Message driver", "مراسلة السائق"));
    expect(isAt.chat(t)).toBe(true);
  });

  forLangs("C4", "Cancel shows the cancellation preview notice", async ({ lang, t }) => {
    await atHome(lang, t);
    await press(t("Cancel", "إلغاء"));
    expect(hasText(/Cancellation preview; backend outcome not available/)).toBe(true);
  });

  forLangs("C5", "Charge account / View all / View ride history navigate", async ({ lang, t }) => {
    await atHome(lang, t);
    await press(t("Charge account", "شحن المحفظة"));
    expect(isAt.wallet(t)).toBe(true);
    await arrowBack(t);
    await press(t("View all", "عرض الكل"));
    expect(isAt.history(t)).toBe(true);
    await arrowBack(t);
    await press(t("View ride history", "عرض سجل الرحلات"));
    expect(isAt.history(t)).toBe(true);
  });

  forLangs("C6", "'Find a ride' opens the Rides tab", async ({ lang, t }) => {
    await atHome(lang, t);
    await press(t("Find a ride", "ابحث عن رحلة"));
    expect(isAt.rides(t)).toBe(true);
  });

  forLangs("C7", "search with an empty field shows the notice", async ({ lang, t }) => {
    await atHome(lang, t);
    await openTab(tabs.rides(t));
    await typeInto(t("Pick-up location", "موقع الانطلاق"), "Downtown");
    await press(t("Search rides", "ابحث عن رحلات"));
    expect(
      hasText(t("Add both pickup and drop-off locations first.", "أضف موقع الانطلاق والوجهة أولاً.")),
    ).toBe(true);
    expect(hasText("Alex Johnson")).toBe(false);
  });

  forLangs("C8", "search with both fields shows the notice and 3 sample rides", async ({ lang, t }) => {
    await atHome(lang, t);
    await searchRides(t);
    expect(hasText(t("Showing sample rides for this preview.", "تُعرض رحلات تجريبية في هذه المعاينة."))).toBe(true);
    expect(hasText(t("Matching rides", "الرحلات المطابقة"))).toBe(true);
    expect(hasText("Alex Johnson")).toBe(true);
    expect(hasText("David Miller")).toBe(true);
    expect(hasText("Sarah Chen")).toBe(true);
  });

  forLangs("C9", "opening a ride shows its details", async ({ lang, t }) => {
    await atHome(lang, t);
    await searchRides(t);
    await press(t("View ride", "عرض الرحلة"));
    expect(isAt.rideDetail(t)).toBe(true);
    expect(hasText("Alex Johnson")).toBe(true);
  });

  forLangs("C10", "payment choice switches between Wallet and Cash", async ({ lang, t }) => {
    await atHome(lang, t);
    await searchRides(t);
    await press(t("View ride", "عرض الرحلة"));
    expect(screen.getByRole("radio", { name: t("Wallet", "المحفظة"), selected: true })).toBeTruthy();
    await pressRole("radio", t("Cash", "نقداً"));
    expect(screen.getByRole("radio", { name: t("Cash", "نقداً"), selected: true })).toBeTruthy();
  });

  forLangs("C11", "'Preview join request' opens Booking WITH the demo notice", async ({ lang, t }) => {
    await atHome(lang, t);
    await searchRides(t);
    await press(t("View ride", "عرض الرحلة"));
    await press(t("Preview join request", "معاينة طلب الانضمام"));
    expect(isAt.booking(t)).toBe(true);
    expect(hasText(/Join request preview; no booking was submitted/)).toBe(true);
  });

  forLangs("C12", "Booking shows the chosen payment method", async ({ lang, t }) => {
    await atHome(lang, t);
    await searchRides(t);
    await press(t("View ride", "عرض الرحلة"));
    await pressRole("radio", t("Cash", "نقداً"));
    await press(t("Preview join request", "معاينة طلب الانضمام"));
    expect(hasText(t("Cash · preview", "نقداً · معاينة"))).toBe(true);
  });

  forLangs("C13", "Booking: 'Open wallet' then Back returns to Booking", async ({ lang, t }) => {
    await atHome(lang, t);
    await searchRides(t);
    await press(t("View ride", "عرض الرحلة"));
    await press(t("Preview join request", "معاينة طلب الانضمام"));
    await press(t("Open wallet", "فتح المحفظة"));
    expect(isAt.wallet(t)).toBe(true);
    await arrowBack(t);
    expect(isAt.booking(t)).toBe(true);
  });

  forLangs("C14", "Booking: 'Back to rides' opens the Rides tab", async ({ lang, t }) => {
    await atHome(lang, t);
    await searchRides(t);
    await press(t("View ride", "عرض الرحلة"));
    await press(t("Preview join request", "معاينة طلب الانضمام"));
    await press(t("Back to rides", "العودة للرحلات"));
    expect(isAt.rides(t)).toBe(true);
  });

  forLangs("C15", "passenger Map tab shows the trip map with tracking unavailable", async ({ lang, t }) => {
    await atHome(lang, t);
    await openTab(tabs.map(t));
    expect(isAt.mapPassenger(t)).toBe(true);
    expect(hasText(t("Unavailable", "غير متاح"))).toBe(true);
  });

  forLangs("C16", "the 3 notifications open Booking, Wallet and Messages", async ({ lang, t }) => {
    await atHome(lang, t);
    await pressLabel(t("Notifications", "الإشعارات"));
    expect(isAt.alerts(t)).toBe(true);
    await press("Your ride request is pending");
    expect(isAt.booking(t)).toBe(true);
    await arrowBack(t);
    await press("Wallet activity updated");
    expect(isAt.wallet(t)).toBe(true);
    await arrowBack(t);
    await press("New message from Sam K.");
    expect(isAt.chat(t)).toBe(true);
  });

  forLangs("C17", "History shows the 3 sample entries", async ({ lang, t }) => {
    await atHome(lang, t);
    await press(t("View ride history", "عرض سجل الرحلات"));
    expect(isAt.history(t)).toBe(true);
    expect(hasText("Central Station → City Library")).toBe(true);
    expect(hasText("Downtown → Tech Park")).toBe(true);
    expect(hasText("Eco Library → Central Square")).toBe(true);
  });
});
