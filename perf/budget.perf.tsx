/**
 * Phase 4 budgets (`npm run perf`, not part of test:smoke). Each block guards one optimization with a
 * deterministic number (an import, a render count), never a timing, so it can fail or pass reliably:
 *
 *  - size: the app imports icons from the Ionicons entry only (docs/PERFORMANCE.md, 4-1)
 *
 * Later blocks are added next to the optimization they guard.
 */
import fs from "fs";
import path from "path";
import { describe, expect, it } from "@jest/globals";

const srcRoot = path.resolve(__dirname, "..", "src");
const files: string[] = [];
(function scan(dir: string) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) scan(p);
    else if (/\.(ts|tsx)$/.test(p)) files.push(p);
  }
})(srcRoot);
files.push(path.resolve(__dirname, "..", "App.tsx"));

describe("size budget", () => {
  it("S1: icons are imported from the Ionicons entry, never from the whole icon package", () => {
    // `@expo/vector-icons` (the package index) pulls in all 19 icon families and their fonts: 3.89 MB of
    // fonts and 1.46 MB of glyph maps, while the app uses one family (Ionicons, 381 KB).
    const offenders = files
      .filter((f) => /from\s+["']@expo\/vector-icons["']/.test(fs.readFileSync(f, "utf8")))
      .map((f) => path.relative(path.resolve(__dirname, ".."), f));
    expect(offenders).toEqual([]);
  });

  it("S2: the only icon family the app imports is Ionicons", () => {
    const families = new Set<string>();
    for (const f of files) {
      for (const m of fs.readFileSync(f, "utf8").matchAll(/from\s+["']@expo\/vector-icons\/([A-Za-z0-9_]+)["']/g)) families.add(m[1]);
    }
    expect([...families].sort()).toEqual(["Ionicons"]);
  });
});
