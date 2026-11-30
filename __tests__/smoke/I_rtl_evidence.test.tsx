/**
 * Section I: RTL layout.
 *
 * !! EVIDENCE ONLY - NOT A VISUAL CHECK !!
 * Jest has no layout engine, so nothing here can tell how a screen actually
 * LOOKS. The tests below only inspect the style props the app puts on elements
 * in Arabic mode, to record whether the *preconditions* of the suspected
 * "double flip" are present:
 *   - `direction: "rtl"` on a scroll container (mirrors every row inside it), AND
 *   - `flexDirection: "row-reverse"` on a row inside it (mirrors it back).
 * Whether that really renders wrong is for Amr to judge on a device
 * (checklist I1-I10), which is why those items are `todo` here.
 */
import { describe, expect, it } from "@jest/globals";
import { screen } from "@testing-library/react-native";
import { ancestorStyles, login, makeTr, openTab, press, startApp } from "../helpers";

const ar = makeTr("ar");
const en = makeTr("en");

function flags(el: Parameters<typeof ancestorStyles>[0]) {
  const styles = ancestorStyles(el);
  return {
    rowReverse: styles.some((s) => s.flexDirection === "row-reverse"),
    directionRtl: styles.some((s) => s.direction === "rtl"),
    alignFlexEnd: styles.some((s) => s.alignItems === "flex-end"),
  };
}

describe("I. RTL style-prop evidence (evidence only - not a visual check)", () => {
  it("I-evidence-1: app header (outside the scroll area) has row-reverse but NO direction:rtl", async () => {
    await startApp("ar");
    await login(ar);
    const f = flags(screen.getByText("EcoRide"));
    expect(f.rowReverse).toBe(true);
    expect(f.directionRtl).toBe(false);
  });

  it("I-evidence-2: tab bar (outside the scroll area) has row-reverse but NO direction:rtl", async () => {
    await startApp("ar");
    await login(ar);
    const f = flags(screen.getByRole("tab", { name: ar("Home", "الرئيسية") }));
    expect(f.rowReverse).toBe(true);
    expect(f.directionRtl).toBe(false);
  });

  it("I-evidence-3: Home greeting row (inside the scroll area) has BOTH row-reverse and direction:rtl", async () => {
    await startApp("ar");
    await login(ar);
    const f = flags(screen.getByText("صباح الخير،"));
    expect(f.rowReverse).toBe(true);
    expect(f.directionRtl).toBe(true);
  });

  it("I-evidence-4: Settings row (inside the scroll area) has BOTH row-reverse and direction:rtl", async () => {
    await startApp("ar");
    await login(ar);
    await openTab(ar("Settings", "الإعدادات"));
    const f = flags(screen.getByText("اللغة"));
    expect(f.rowReverse).toBe(true);
    expect(f.directionRtl).toBe(true);
  });

  it("I-evidence-5: auth header uses direction:rtl together with alignItems:flex-end", async () => {
    await startApp("ar");
    await press("إنشاء حساب");
    const f = flags(screen.getByText("أنشئ حسابك"));
    expect(f.directionRtl).toBe(true);
    expect(f.alignFlexEnd).toBe(true);
  });

  it("I-evidence-6 (English control): Home greeting row has neither row-reverse nor direction:rtl", async () => {
    await startApp("en");
    await login(en);
    const f = flags(screen.getByText("Good morning,"));
    expect(f.rowReverse).toBe(false);
    expect(f.directionRtl).toBe(false);
  });

  // ---- Manual: needs a real device/emulator and human judgement ------------
  it.todo("I1: header back arrow on the right, bell on the left - manual, Amr checks on device");
  it.todo("I2: tab bar order (Home rightmost) - manual, Amr checks on device");
  it.todo("I3: Home greeting row mirrored once - manual, Amr checks on device");
  it.todo("I4: ride card avatar right / chip left - manual, Amr checks on device");
  it.todo("I5: settings row icon right / chevron left - manual, Amr checks on device");
  it.todo("I6: auth header title and back arrow on the right - manual, Amr checks on device");
  it.todo("I7: form fields right-aligned - manual, Amr checks on device");
  it.todo("I8: info rows and button rows mirrored once - manual, Amr checks on device");
  it.todo("I9: Arabic text in rows without the rtl prop right-aligned - manual, Amr checks on device");
  it.todo("I10: chat bubbles mine-left / other-right in Arabic - manual, Amr checks on device");
});
