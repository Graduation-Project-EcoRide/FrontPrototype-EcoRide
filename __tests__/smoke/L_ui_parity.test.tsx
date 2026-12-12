/**
 * Section L: UI parity (automated only).
 *
 * Renders 25 screens in English and in Arabic, normalizes the rendered element
 * tree (every host element, its text, its accessibility props and its FLATTENED
 * styles) and compares a hash of it with the golden file next to this test
 * (L_ui_parity.golden.json). Refactors that must not change the UI (the Phase 2C
 * component extraction) have to keep every hash identical.
 *
 * What this proves: the same elements with the same styles and the same
 * accessibility props are rendered. What it cannot see: how it looks on a
 * device (fonts, icon glyph drawing, real layout). Section I stays manual.
 *
 * THE GOLDEN FILE NEVER CHANGES SILENTLY
 *   - A normal run only compares. A changed, missing or stale entry FAILS.
 *   - To change it on purpose: `npm run test:parity:update`. That prints exactly
 *     which screens/languages changed. Show that list to Amr and get approval
 *     BEFORE committing the golden file (see docs/SMOKE_TEST_CHECKLIST.md).
 *
 * DEBUGGING A FAILURE: set PARITY_DUMP_DIR to a folder (PowerShell:
 *   $env:PARITY_DUMP_DIR="C:\tmp\after"; npx jest __tests__/smoke/L_ui_parity)
 * to write the full normalized tree of every screen as JSON. Dump once on the
 * last good commit and once on your change, then diff the two folders.
 */
import { afterAll, describe, expect, it } from "@jest/globals";
import { StyleSheet } from "react-native";
import { screen } from "@testing-library/react-native";
import {
  login,
  makeTr,
  openTab,
  press,
  pressLabel,
  rows,
  startApp,
  tabs,
  typeInto,
  type Lang,
  type Tr,
  SIGNUP_PASSWORD,
} from "../helpers";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const fs = require("fs") as typeof import("fs");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const path = require("path") as typeof import("path");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const crypto = require("crypto") as typeof import("crypto");

const GOLDEN_PATH = path.join(__dirname, "L_ui_parity.golden.json");
const UPDATE = process.env.PARITY_UPDATE === "1";
const DUMP_DIR = process.env.PARITY_DUMP_DIR;

// ---- normalization and hashing ----------------------------------------------
type Json = null | string | number | boolean | Json[] | { [key: string]: Json };

function normalize(node: unknown): Json {
  if (node === null || node === undefined) return null;
  if (typeof node === "string") return node;
  const n = node as { type?: string; props?: Record<string, unknown>; children?: unknown[] };
  const props: Record<string, Json> = {};
  for (const [k, v] of Object.entries(n.props ?? {})) {
    if (typeof v === "function") continue;
    if (k === "style" || k === "contentContainerStyle") {
      props[k] = (StyleSheet.flatten(v as never) as unknown as Json) ?? null;
    } else if (v !== null && typeof v === "object" && "$$typeof" in v) {
      // A React element passed as a prop (the scroll view's refreshControl) links back to its fiber: circular.
      props[k] = "[react element]";
    } else {
      props[k] = v as Json;
    }
  }
  return { type: n.type ?? null, props, children: (n.children ?? []).map(normalize) };
}

function stable(v: unknown): string {
  if (v === undefined) return "null";
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(stable).join(",") + "]";
  const o = v as Record<string, unknown>;
  return (
    "{" +
    Object.keys(o)
      .filter((k) => o[k] !== undefined)
      .sort()
      .map((k) => JSON.stringify(k) + ":" + stable(o[k]))
      .join(",") +
    "}"
  );
}

const hashOf = (tree: Json) => crypto.createHash("sha256").update(stable(tree)).digest("hex").slice(0, 16);

// ---- golden handling ---------------------------------------------------------
const golden: Record<string, string> = fs.existsSync(GOLDEN_PATH)
  ? (JSON.parse(fs.readFileSync(GOLDEN_PATH, "utf8")) as Record<string, string>)
  : {};
const computed: Record<string, string> = {};

// ---- how to reach each screen (UI only) --------------------------------------
type Nav = (lang: Lang, t: Tr) => Promise<void>;
const atHome: Nav = async (l, t) => {
  await startApp(l);
  await login(t);
};
const atSettings: Nav = async (l, t) => {
  await atHome(l, t);
  await openTab(tabs.settings(t));
};
const atDriver: Nav = async (l, t) => {
  await atSettings(l, t);
  await press(rows.switchRole(t));
};
const searched: Nav = async (l, t) => {
  await atHome(l, t);
  await openTab(tabs.rides(t));
  await typeInto(t("Pick-up location", "موقع الانطلاق"), "Downtown");
  await typeInto(t("Drop-off location", "الوجهة"), "Airport");
  await press(t("Search rides", "ابحث عن رحلات"));
};

const SCREENS: [string, Nav][] = [
  ["login", async (l) => startApp(l)],
  ["signup", async (l, t) => { await startApp(l); await press(t("Sign up", "إنشاء حساب")); }],
  ["otp", async (l, t) => {
    await startApp(l);
    await press(t("Sign up", "إنشاء حساب"));
    await typeInto(t("Full name", "الاسم الكامل"), "Lina Haddad");
    await typeInto(t("Phone number", "رقم الهاتف"), "0791112222");
    await typeInto(t("Password", "كلمة المرور"), SIGNUP_PASSWORD);
    await press(t("Continue", "متابعة"));
  }],
  ["forgot-phone", async (l, t) => { await startApp(l); await press(t("Forgot password?", "هل نسيت كلمة المرور؟")); }],
  ["forgot-reset", async (l, t) => {
    await startApp(l);
    await press(t("Forgot password?", "هل نسيت كلمة المرور؟"));
    await typeInto(t("Phone number", "رقم الهاتف"), "0790000000");
    await press(t("Continue", "متابعة"));
    await typeInto(t("Verification code", "رمز التحقق"), "12345");
    await press(t("Verify", "تحقق"));
  }],
  ["home", atHome],
  ["rides", async (l, t) => { await atHome(l, t); await openTab(tabs.rides(t)); }],
  ["rides-searched", searched],
  ["ride-detail", async (l, t) => { await searched(l, t); await press(t("View ride", "عرض الرحلة")); }],
  ["booking", async (l, t) => {
    await searched(l, t);
    await press(t("View ride", "عرض الرحلة"));
    await press(t("Preview join request", "معاينة طلب الانضمام"));
  }],
  ["map-passenger", async (l, t) => { await atHome(l, t); await openTab(tabs.map(t)); }],
  ["wallet", async (l, t) => { await atHome(l, t); await press(t("Charge account", "شحن المحفظة")); }],
  ["alerts", async (l, t) => { await atHome(l, t); await pressLabel(t("Notifications", "الإشعارات")); }],
  ["settings", atSettings],
  ["profile", async (l, t) => { await atSettings(l, t); await press("Maya Al-Salem"); }],
  ["security", async (l, t) => { await atSettings(l, t); await press(rows.security(t)); }],
  ["support", async (l, t) => { await atSettings(l, t); await press(rows.help(t)); }],
  ["history", async (l, t) => { await atHome(l, t); await press(t("View ride history", "عرض سجل الرحلات")); }],
  ["driver-apply", async (l, t) => { await atSettings(l, t); await press(rows.applyToDrive(t)); }],
  ["driver-home", atDriver],
  ["offer-ride", async (l, t) => { await atDriver(l, t); await press(t("Create new ride", "إنشاء رحلة جديدة")); }],
  ["requests", async (l, t) => { await atDriver(l, t); await press(t("Manage requests", "إدارة الطلبات")); }],
  ["map-driver", async (l, t) => { await atDriver(l, t); await openTab(tabs.map(t)); }],
  ["chat", async (l, t) => { await atHome(l, t); await press(t("Message driver", "مراسلة السائق")); }],
  ["logout-dialog", async (l, t) => { await atSettings(l, t); await press(t("Log out", "تسجيل الخروج")); }],
];

describe("L. UI parity (golden)", () => {
  for (const [name, nav] of SCREENS) {
    for (const lang of ["en", "ar"] as const) {
      const key = `${name}|${lang}`;
      it(`L-parity ${name} [${lang}]: rendered tree matches the golden`, async () => {
        await nav(lang, makeTr(lang));
        const tree = normalize(screen.toJSON());
        const hash = hashOf(tree);
        computed[key] = hash;
        if (DUMP_DIR) {
          fs.mkdirSync(DUMP_DIR, { recursive: true });
          fs.writeFileSync(path.join(DUMP_DIR, key.replace("|", "_") + ".json"), JSON.stringify(tree, null, 1));
        }
        if (UPDATE) return;
        if (golden[key] === undefined) {
          throw new Error(
            `UI parity: "${name}" [${lang}] has no golden entry. If this screen is new and approved, run: npm run test:parity:update`,
          );
        }
        if (golden[key] !== hash) {
          throw new Error(
            `UI parity CHANGED for "${name}" [${lang}] (golden ${golden[key]}, now ${hash}). ` +
              `If this is intended and approved, run: npm run test:parity:update and list the changed screens for Amr.`,
          );
        }
        expect(hash).toBe(golden[key]);
      });
    }
  }

  it("L-golden-complete: the golden file has no stale or missing entries", () => {
    if (UPDATE) return;
    const expected = Object.keys(computed).sort();
    const have = Object.keys(golden).sort();
    expect({ stale: have.filter((k) => !(k in computed)), missing: expected.filter((k) => !(k in golden)) }).toEqual({
      stale: [],
      missing: [],
    });
  });

  afterAll(() => {
    if (!UPDATE) return;
    const sorted: Record<string, string> = {};
    for (const k of Object.keys(computed).sort()) sorted[k] = computed[k];
    fs.writeFileSync(GOLDEN_PATH, JSON.stringify(sorted, null, 2) + "\n");
  });
});
