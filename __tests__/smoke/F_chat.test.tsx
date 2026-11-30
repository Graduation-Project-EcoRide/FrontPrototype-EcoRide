/**
 * Section F: Chat. Mirrors docs/SMOKE_TEST_CHECKLIST.md F1-F4.
 */
import { describe, expect } from "@jest/globals";
import { screen } from "@testing-library/react-native";
import {
  forLangs,
  hasText,
  login,
  press,
  pressRole,
  startApp,
  typeInto,
  valueOfLabel,
  type Lang,
  type Tr,
} from "../helpers";

async function atChat(lang: Lang, t: Tr) {
  await startApp(lang);
  await login(t);
  await press(t("Message driver", "مراسلة السائق"));
}

const messageLabel = (t: Tr) => t("Message", "الرسالة");
const sendName = (t: Tr) => t("Send message preview", "معاينة إرسال الرسالة");
const counter = (t: Tr, draft: number, sent: number) =>
  t(`${draft}/1000 · ${sent} local messages`, `${draft}/1000 · ${sent} رسائل محلية`);

describe("F. Chat", () => {
  forLangs("F1", "two seeded messages with curly apostrophes", async ({ lang, t }) => {
    await atChat(lang, t);
    expect(hasText("I’ll be at the north entrance.")).toBe(true);
    expect(hasText("Thanks, I’ll look for you there.")).toBe(true);
  });

  forLangs("F2", "sending an empty message does nothing", async ({ lang, t }) => {
    await atChat(lang, t);
    await pressRole("button", sendName(t));
    expect(hasText(counter(t, 0, 0))).toBe(true);
    expect(hasText(/Message added to this local preview/)).toBe(false);
  });

  forLangs("F3", "sending 'hello' adds a bubble, updates the counter and notice", async ({ lang, t }) => {
    await atChat(lang, t);
    await typeInto(messageLabel(t), "hello");
    await pressRole("button", sendName(t));
    expect(hasText("hello")).toBe(true);
    expect(hasText(counter(t, 0, 1))).toBe(true);
    expect(hasText(/Message added to this local preview/)).toBe(true);
  });

  forLangs("F4", "input stops at 1000 characters and the counter never exceeds it", async ({ lang, t }) => {
    await atChat(lang, t);
    await typeInto(messageLabel(t), "x".repeat(1500));
    expect(valueOfLabel(messageLabel(t)).length).toBe(1000);
    expect(screen.getByLabelText(messageLabel(t)).props.maxLength).toBe(1000);
    expect(hasText(counter(t, 1000, 0))).toBe(true);
  });
});
