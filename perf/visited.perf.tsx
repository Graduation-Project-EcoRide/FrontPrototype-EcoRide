/** Diagnostic (PERF_VISITED=1): which fibers React walks on a chat keystroke at 2 and 50 messages. */
import { fireEvent, screen } from "@testing-library/react-native";
import { describe, it } from "@jest/globals";
import { login, makeTr, press, startApp } from "../__tests__/helpers";

declare const __PERF__: { start(): void; stop(): { visited: number; visitedNames: string[] | null }[] };

describe("walked fibers", () => {
  it("diffs the walked fibers at 2 and 50 messages", async () => {
    const t = makeTr("en");
    await startApp("en");
    await login(t);
    await press(t("Message driver", "مراسلة السائق"));
    const input = screen.getByLabelText(t("Message", "الرسالة"));
    const send = screen.getByRole("button", { name: t("Send message preview", "معاينة إرسال الرسالة") });
    const walked = async () => {
      await fireEvent.changeText(input, "a");
      __PERF__.start();
      await fireEvent.changeText(input, "ab");
      const c = __PERF__.stop()[0];
      await fireEvent.changeText(input, "");
      return c.visitedNames ?? [];
    };
    const a = await walked();
    for (let i = 0; i < 48; i++) {
      await fireEvent.changeText(input, `m${i}`);
      await fireEvent.press(send);
    }
    const b = await walked();
    const count = (xs: string[]) => xs.reduce<Record<string, number>>((m, x) => ((m[x] = (m[x] || 0) + 1), m), {});
    const ca = count(a), cb = count(b);
    const keys = new Set([...Object.keys(ca), ...Object.keys(cb)]);
    console.log("walked at 2 messages:", a.length, "| at 50:", b.length, "| differences:", [...keys].filter((k) => ca[k] !== cb[k]).map((k) => `${k}: ${ca[k] || 0} -> ${cb[k] || 0}`).join("; "));
  });
});
