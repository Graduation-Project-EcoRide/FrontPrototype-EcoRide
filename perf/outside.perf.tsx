/** What renders outside the typed screen on a keystroke? (diagnostic; prints the components and their self time) */
import { describe, it } from "@jest/globals";
import { login, makeTr, openTab, startApp, tabs, typeInto } from "../__tests__/helpers";

type Render = { name: string; reason: string; self: number; inScreen: boolean };
declare const __PERF__: { start(): void; stop(): { total: number; renders: Render[] }[] };

describe("outside the screen", () => {
  it("lists the components outside the typed screen on a pickup keystroke", async () => {
    const t = makeTr("en");
    await startApp("en");
    await login(t);
    await openTab(tabs.rides(t));
    const label = t("Pick-up location", "موقع الانطلاق");
    for (let i = 1; i <= 6; i++) await typeInto(label, "x".repeat(i)); // warm up
    const agg: Record<string, { n: number; self: number; inScreen: boolean }> = {};
    for (let i = 7; i <= 26; i++) {
      __PERF__.start();
      await typeInto(label, "x".repeat(i));
      for (const c of __PERF__.stop()) for (const r of c.renders) {
        const k = `${r.inScreen ? "IN " : "OUT"} ${r.name} (${r.reason})`;
        agg[k] ||= { n: 0, self: 0, inScreen: r.inScreen };
        agg[k].n += 1;
        agg[k].self += r.self;
      }
    }
    const rows = Object.entries(agg).sort((a, b) => b[1].self - a[1].self);
    const total = rows.reduce((s, [, v]) => s + v.self, 0);
    const out = rows.filter(([, v]) => !v.inScreen);
    const outSelf = out.reduce((s, [, v]) => s + v.self, 0);
    console.log(["", `20 keystrokes: total self ${total.toFixed(2)} ms, outside the screen ${outSelf.toFixed(2)} ms (${Math.round((outSelf / total) * 100)}%)`, "OUTSIDE components (renders over 20 keystrokes, self ms):", ...out.slice(0, 12).map(([k, v]) => `  ${k.padEnd(48)} ${String(v.n).padStart(3)}  ${v.self.toFixed(3)}`), "TOP inside:", ...rows.filter(([, v]) => v.inScreen).slice(0, 6).map(([k, v]) => `  ${k.padEnd(48)} ${String(v.n).padStart(3)}  ${v.self.toFixed(3)}`)].join("\n"));
  });
});
