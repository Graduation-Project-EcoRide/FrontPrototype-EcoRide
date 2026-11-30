# Deferred Issues

Issues found during the audit and Phases 0–1 that are intentionally **not fixed yet**. Each entry has a target phase and a priority. Update the status here when an issue is fixed or the plan changes.

- Line numbers refer to the code at commit `27895fe` (branch `performance-refactoring`) and will drift as files are split in Phase 2. Test IDs refer to `__tests__/smoke/` and `docs/SMOKE_TEST_CHECKLIST.md`.
- **Priority:** High = wrong behavior users can hit, or a decision other work depends on. Medium = real defect or risk with a workaround or limited reach. Low = tidiness or minor.
- Anything that changes visible UI or business logic needs Amr's explicit approval before it is fixed.

| ID | Title | Target phase | Priority |
|---|---|---|---|
| DI-01 | Change password lands on Login without logout (D11) | Phase 3 | High |
| DI-02 | Auth back arrow has no accessibility label | **Fixed in Phase 2A (first task)** | Medium |
| DI-03 | npm audit: 22 moderate vulnerabilities | Phase 5 | Medium |
| DI-04 | BackHandler effect re-subscribes every render | Phase 2F | Low |
| DI-05 | RTL double flip (**pending Amr's I1–I10 device results**) | Decide after I1–I10; fix in Phase 2D if confirmed | High (pending) |
| DI-06 | 33 `Txt` usages without `rtl` | Phase 2D | Medium |
| DI-07 | Unlocalized fixtures and inline strings | Backlog after Phase 6 | Low |
| DI-08 | Logout overlay is not a `Modal` | Phase 2C | Medium |
| DI-09 | Requests screen highlights no tab | Phase 2F | Low |
| DI-10 | Two password policies (6 vs 12 characters) | Phase 2B (decision), fix in Phase 3 | Medium |
| DI-11 | `login()` driver branch (reachable via D11; fix together with DI-01) | Phase 3, right after DI-01 | Medium |
| DI-12 | `tabTo` sets the role as a hidden side effect | Phase 2F | Medium |
| DI-13 | Static greeting and always-on notification dot | Backlog after Phase 6 | Low |
| DI-14 | `npm run web` is missing its dependencies | Phase 6 | Low |
| DI-15 | `expo` is one minor version behind SDK 58 expectation | Phase 6 (separate step) | Low |
| DI-16 | TypeScript strictness gaps | Phase 5 | Low |
| DI-17 | 26 one-off colors still hardcoded (plus 3 `rgba` values) | Phase 2C | Low |

---

## DI-01: Change password lands on Login without logout (checklist D11)

- **Description:** Security → "Change password" opens the **logged-out** forgot-password flow (phone → OTP → new password). After saving, the app goes to the Login screen **without logging out**. After logging in again, the role and the chat history survive, but the user's name resets to the default ("Maya Al-Salem"), because `login()` re-reads the signup name field, which is empty.
- **Evidence:** `App.tsx:1257` (the row calls `setResetStage(0); go("forgot")`); `App.tsx:339` and `:376` (`setUserName(fullName.trim() || "Maya Al-Salem")`); test `D11` in `__tests__/smoke/D_account.test.tsx`, which pins this behavior (its assertions must be updated when the flow changes).
- **Target phase:** Phase 3 (needs Amr's approval, because the options change the UI flow: explicit logout, or a dedicated "Change password" screen with current/new/confirm that returns to Security). **Fix together with DI-11** (the `login()` driver branch), which this flow makes reachable.
- **Priority:** High.

## DI-02: Auth back arrow has no accessibility label

- **Description:** The back arrow on sign up, OTP and forgot-password screens has `accessibilityRole="button"` but no `accessibilityLabel`, so screen readers announce nothing meaningful and tests have to find it as "the first button in the scroll content".
- **Evidence:** `App.tsx:494`; helper `authArrowBack` in `__tests__/helpers.tsx`, used by the B-section tests (`B_auth_back.test.tsx`).
- **Target phase:** first task of Phase 2A (approved by Amr).
- **Status: FIXED in Phase 2A.** The arrow now has `accessibilityLabel={tr(rtl, "Back", "رجوع")}` (same label as the header arrow; the header is not rendered on auth screens, so it is unique there). `authArrowBack(t)` in `__tests__/helpers.tsx` and the B-section tests use the label, and B6 asserts the Login screen has no back arrow.
- **Priority:** Medium.

## DI-03: npm audit reports 22 moderate vulnerabilities

- **Description:** `npm install` of the test tooling printed "22 moderate severity vulnerabilities". Not investigated: which packages, whether they are dev-only, and whether they affect the shipped app are all unknown.
- **Evidence:** output of the `npx expo install … -- --save-dev` run during test setup. **Do not run `npm audit fix`** (Amr's decision).
- **Target phase:** Phase 5 (security and code quality review).
- **Priority:** Medium (unverified exposure).

## DI-04: BackHandler effect re-subscribes on every render

- **Description:** The hardware-Back `useEffect` has no dependency array, so it removes and re-adds the listener on every render (including once per second on the OTP screen). Functionally correct, small cost.
- **Evidence:** `App.tsx:457`–`:471`.
- **Target phase:** Phase 2F, replaced by a `useAndroidBack` hook with a single subscription. B, G and H2 tests must stay green.
- **Priority:** Low.

## DI-05: RTL double flip: pending Amr's I1–I10 device results

- **Description:** In Arabic, scroll content gets `direction: "rtl"` (which mirrors rows by itself) **and** rows also get a manual `flexDirection: "row-reverse"`, which would mirror them back. Style-prop evidence shows both are present on the Home greeting row, a Settings row, and the auth header, while the header and tab bar have only the manual flip. **Whether it renders wrong is unverified**; only a device can show that.
- **Evidence:** `App.tsx:482` and `src/components.tsx:251` (`direction: "rtl"`); about 45 `row-reverse` expressions in `App.tsx`; tests `I-evidence-1` to `I-evidence-6` in `__tests__/smoke/I_rtl_evidence.test.tsx` (evidence only, not a visual check); manual items I1–I10.
- **Target phase:** decide as soon as Amr sends I1–I10 (before Phase 2C/2D design). If confirmed, fix in Phase 2D together with the language context and a single RTL mechanism; if not, close this entry.
- **Priority:** High (pending the device results).

## DI-06: 33 `Txt` usages without the `rtl` prop

- **Description:** Many `Txt` elements (names, ratings, some Arabic lines) omit `rtl`, so Arabic text can be left-aligned inside a right-to-left layout (for example the Home booking rating line and the driver ride line). This also changes visible alignment when fixed, so it needs approval.
- **Evidence:** `grep -n "<Txt" App.tsx | grep -vc rtl` gives 33; checklist item I9 (manual).
- **Target phase:** Phase 2D. Making `Txt` read language from a context fixes the whole class at once, and avoids touching 33 call sites twice.
- **Priority:** Medium.

## DI-07: Unlocalized fixtures and inline strings

- **Description:** Mock data and some inline arrays are English-only even in the Arabic UI: ride `co2` labels, history status chips (Completed / Cancelled / No-show), notification titles, the `JOD` currency, and the "Good morning," pattern in places. Localization is **not in the current roadmap** (Amr's decision, treated as final for now).
- **Evidence:** `src/fixtures.ts:16`, `:29`, `:42` (`co2`), `:51` (`status`); `App.tsx:1360`–`:1362` (history); alert titles in `renderAlerts`; test `C16` asserts the English alert titles.
- **Target phase:** backlog after Phase 6, because localization is outside the approved roadmap. Phase 2A moves the data to `src/fixtures.ts` but does not translate it.
- **Priority:** Low.

## DI-08: Logout overlay is not a `Modal`

- **Description:** The logout confirmation is an absolutely positioned `View`, so there is no focus trap and assistive technology can still reach content underneath. Android Back already closes it (tested in H2).
- **Evidence:** `App.tsx:1699`–`:1722` (overlay render), `App.tsx:2350` (`logoutOverlay` style); tests `H1`–`H4`.
- **Target phase:** Phase 2C, when a `ConfirmDialog` component is extracted; behavior and appearance must stay the same.
- **Priority:** Medium.

## DI-09: Requests screen highlights no tab

- **Description:** On the driver `requests` screen no bottom tab is highlighted, because the driver tab list has no "requests" entry. Changing it alters visible UI, so it needs approval (for example, highlight "Home").
- **Evidence:** `App.tsx:187` (driver tab list), `App.tsx:476` (`showTabs`); test `E7` pins the current behavior ("no tab selected").
- **Target phase:** Phase 2F, when the screen/tab ownership moves into one route config.
- **Priority:** Low.

## DI-10: Two password policies

- **Description:** Login and sign up accept passwords of 6 or more characters, but the reset flow requires 12 or more with upper and lower case, a number and a symbol. This is a business-logic decision, not a refactoring one.
- **Evidence:** `App.tsx:329`, `:585` (6), `:700` (12); placeholders at `:576` and `:681`; tests `A6`, `A16`, `A17`.
- **Target phase:** Phase 2B surfaces the thresholds as named constants and validators (no behavior change); the policy decision and any fix happen in Phase 3 with Amr's approval.
- **Priority:** Medium.

## DI-11: `login()` driver branch is reachable through the D11 flow

- **Description:** `login()` opens `driverHome` when `isDriver` is true. In a fresh session `isDriver` is false at login (logout resets it), so the branch looks dead, but it is **reachable**: after Security → Change password the role survives (DI-01), so the next login lands on Driver home. Removing or changing the branch now would change the role-after-reset behavior before DI-01 is decided, which is a business-logic change and must not happen during Phase 2.
- **Evidence:** `App.tsx:342` (`setScreen(isDriver ? "driverHome" : "home")`); test `D11` asserts that the role survives and the re-login opens Driver home.
- **Dependency:** depends on DI-01. Decide and fix both together; DI-11 follows DI-01 in the same phase. Until then, leave `login()` unchanged and keep the `D11` test as the pin.
- **Target phase:** Phase 3, right after DI-01 (moved from Phase 2G by Amr's decision), with Amr's approval, since it is a logic change.
- **Priority:** Medium.

## DI-12: `tabTo` sets the role as a hidden side effect

- **Description:** `tabTo("driverHome" | "requests")` calls `setIsDriver(true)`. Navigation silently changes the role, which makes the role hard to reason about once state moves into contexts.
- **Evidence:** `App.tsx:300`.
- **Target phase:** Phase 2F (with the navigation extraction) or Phase 2D (role moves into the session context). Needs a regression check that no passenger path reaches driver screens.
- **Priority:** Medium.

## DI-13: Static greeting and always-on notification dot

- **Description:** The Home greeting always says "Good morning," regardless of the time, and the notification dot is always shown. These are demo placeholders.
- **Evidence:** `App.tsx:737` (greeting), `App.tsx:750` (`notificationDot`); test `A4`/`C1` assert "Good morning,".
- **Target phase:** backlog after Phase 6; revisit when real notifications or data exist.
- **Priority:** Low.

## DI-14: `npm run web` is missing its dependencies

- **Description:** `package.json` has a `web` script, but `react-dom`, `react-native-web` and `@expo/metro-runtime` are not installed, so it probably cannot run. Not verified by running it.
- **Evidence:** `package.json:10`; `npm ls --depth=0` output from the audit.
- **Target phase:** Phase 6 (release preparation): either remove the script or add web support with Amr's approval.
- **Priority:** Low.

## DI-15: `expo` is behind the SDK 58 expectation

- **Description:** `expo-doctor` reports `expo` 58.0.25 installed while ~58.1.0 is expected (minor). Upgrading is a dependency change that needs Amr's approval and should be an isolated step.
- **Evidence:** `npx expo-doctor` output (19 of 20 checks passed, one failed).
- **Target phase:** Phase 6, as its own commit, with the smoke suite as the safety net.
- **Priority:** Low.

## DI-16: TypeScript strictness gaps

- **Description:** `tsconfig.json` sets `"types": ["node"]` in a React Native app; `noUncheckedIndexedAccess` is off (for example `part[0]`, `otp[index]`); `Txt` types `style` as plain `object`; several arrays are typed as `string[]` when comparing screen names. The first two are tolerated today.
- **Evidence:** `tsconfig.json:6`; `App.tsx:785`, `:1139`, `:1234` (`part[0]`); `src/components.tsx` (`Txt` props).
- **Target phase:** Phase 5, together with lint setup (new dev dependencies need approval). Typing of fixtures is handled in Phase 2A.
- **Priority:** Low.

## DI-17: one-off colors still hardcoded

- **Description:** Phase 2A replaced every `#FFFFFF` with `palette.white` and the three exact palette matches (`#F7FAF7`, `#DCE4DC`, `#F1F4F1`). **26 distinct hex values (30 occurrences) remain** in `App.tsx` and `src/components.tsx`, none equal to a palette token, plus 3 `rgba(...)` values. Turning them into tokens, or snapping them to existing ones, changes visible colors, so it is a design decision, left for Phase 2C (when components and their styles move) with Amr's approval.
- **Evidence:** values and counts (App.tsx unless noted): `#E7F5EA`×2, `#CDECE5`×2, `#98A39A`×2 (one in `components.tsx`), `#E6ECE6`×2 (one in `components.tsx`), and once each: `#F9FCF9`, `#F1F7F5`, `#F0C9C4`, `#E8F1E8`, `#E5EAE5`, `#E47A52`, `#E1F5E4`, `#D9E8D7`, `#D4DCD5`, `#BFCFC2`, `#B9EBC2`, `#AFC7B3`, `#A8E2B6`, `#9AB8A8`, `#94A69A`, `#6A9F6E`, `#426349`; in `src/components.tsx` only: `#EEF7EF`, `#D9ECDC`, `#9BB8A2`, `#315B3B`, `#0B3D2E`. `rgba(255,255,255,0.5)`, `rgba(255,255,255,0.65)` and `rgba(0, 0, 0, 0.45)` in `App.tsx`.
- **Target phase:** Phase 2C.
- **Priority:** Low.
