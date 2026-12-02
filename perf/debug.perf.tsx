/**
 * Diagnostic: prints which components re-render, and why, for one keystroke in the Login phone field.
 * It asserts nothing. Use it to see what a change did to the re-render list; the same output for any field
 * comes from the scenarios in measure.perf.tsx. Part of `npm run perf`.
 */
import { describe, it } from "@jest/globals";
import { startApp, typeIntoPlaceholder } from "../__tests__/helpers";
type Render = { name: string; reason: string; self: number; inScreen: boolean };
declare const __PERF__: { start(): void; stop(): { total: number; renders: Render[] }[] };
describe("debug", () => {
  it("lists renders for a Login phone keystroke", async () => {
    await startApp("en");
    __PERF__.start();
    await typeIntoPlaceholder("+962 00 000 0000", "0791112222");
    const c = __PERF__.stop();
    console.log("commits", c.length, "renders:", c[0].renders.map((r) => `${r.inScreen ? "IN" : "OUT"} ${r.name}:${r.reason}`).join(" | "));
  });
});
