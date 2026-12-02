# Refactoring summary (Phases 1 to 6)

The work ran on the branch `performance-refactoring` in strict phases: analyze and plan, wait for approval, implement, run the checks, report. Rules that held throughout: no UI or behavior change unless approved, no business-logic change, no new dependency without approval, tests first (a new test must fail on the old code), and **the UI parity golden never changes silently**. Every commit passes on its own from a cold Jest cache.

## Before and after (measured)

Compared from the repository: `main` (`3d3f36f`) against this branch. Counts come from `git show` on each side, not from memory.

| | `main` | This branch |
|---|---|---|
| Source files (`App.tsx` and `src/`) | 6 | 48 |
| `App.tsx` | 2,332 lines | 19 lines (it only composes the providers) |
| Largest source file | `App.tsx`, 2,332 lines | `src/components/primitives.tsx`, 381 lines |
| Source lines in total | 2,859 | 4,375 (more lines: the code is split into files, typed and commented) |
| Hard-coded color literals outside the theme | 74 hex and 3 `rgba` | 0 (named tokens in `src/theme.ts`, enforced by a test) |
| Automated tests | none | 20 suites, 440 tests passing, 13 manual items listed as `todo` |
| UI parity golden | none | 25 screens in 2 languages (50 entries) |
| TypeScript | `strict` only | `strict` plus `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, `exactOptionalPropertyTypes`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noImplicitOverride`, `allowUnreachableCode: false` |
| Linting | none | ESLint with the shared Expo config, exit 0 |
| Android export | 5.83 MB (baseline measured at the start of Phase 4) | 2.00 MB |
| `npm audit` | 23 findings, 1 critical | 20 findings, 0 critical, none shipped in the app |
| Recorded issues | n/a | 31 (`docs/DEFERRED_ISSUES.md`): 23 closed, 8 open with a target |
| Commits ahead of `main` | n/a | 65 |

Commits by phase (from the commit titles): Phase 1: 1, Phase 2: 32, Phase 3: 12, Phase 4: 5, Phase 5: 8, plus 7 for setup, test harness and instructions.

## Phase 1: bugs found by reading the code

Ten defects fixed in the single-file app (details in [PHASE_1_REFACTORING_REPORT.md](PHASE_1_REFACTORING_REPORT.md)): Back from the reset flow opened the Home screen, the demo notice vanished on navigation, the language toggle was missing on Login, the chat limit was off by one, logout did not reset state, the chat seed messages were inconsistent, the Android hardware Back was not handled, the tab-bar logic was redundant, `Field` spread props badly, and some inputs were uncontrolled.

## Phase 2: structure (no visible change)

`App.tsx` was split without changing what is drawn. The check was the **UI parity golden**: a hash of the rendered tree of 25 screens in English and Arabic, written before the components and screens were moved out of `App.tsx` (Phase 2C) and compared after every move.

- State moved above the screens into typed contexts (`LocaleContext`, `SessionContext`, `AppStateContext`, `NavigationContext`), so typed drafts survive navigation and logout resets them (the logout reset is typed so TypeScript fails if a value has no setter).
- A route table (`src/navigation/routes.ts`) replaced scattered navigation rules; [NAVIGATION.md](NAVIGATION.md) is generated from it and from the navigation calls.
- Screens became one component per file, grouped by who uses them; the auth flow became a container with four views; shared components, hooks, validators, constants and fixtures were separated.
- The Android hardware Back handler subscribes once (it used to re-subscribe on every render).
- Right-to-left layout bugs were found, fixed and checked on an iPhone.
- Tests: a Jest suite that drives the real app through its UI only (sections A to P at this stage).

## Phase 3: runtime bugs and validation

Twelve commits. Behavior changes were each approved and each updated the golden only for the screens named in advance.

- New passwords (sign-up and reset) follow one strong rule (12+ characters with lower case, upper case, a digit and a symbol); login stays at 6+ and rejects an all-space password.
- Top-up needs a valid positive amount; seats must be a whole number of 1 or more; the documents counter counts distinct documents.
- Vehicle-type pills carry radio roles and states; the logout dialog hides the screen behind it from screen readers; the driver's Home tab is highlighted on Requests.
- Change password from Security now keeps the user signed in and returns to Security; Login no longer takes its display name from the Sign-up draft; the Login driver branch is kept and pinned by tests (spec UC-ER-02).
- Spec gaps found along the way (driver application fields, CliQ top-up reference, last-used mode) were recorded as deferred items for the backend integration, not built.

## Phase 4: performance (measured first)

A measurement harness (`perf/`, `npm run perf`) counts renders exactly (a minimal React DevTools hook over the real app) and measures sizes exactly; durations are relative (V8 and the test renderer, not Hermes). Details and the corrected method are in [PERFORMANCE.md](PERFORMANCE.md).

- **Icons:** importing `Ionicons` from its own entry instead of the package index dropped 18 unused icon font files: the Android export went from 5.83 MB to 2.00 MB (fonts 19 files and 3.89 MB down to 1 file and 0.37 MB; the JS bundle 1.94 MB to 1.62 MB).
- **Typing no longer re-renders the shell:** two small contexts for the shell and navigation. Components re-rendered per keystroke fell on average from 78 to 55 (the pickup field from 91 to 42), and the share of render time outside the typed screen from 14-59% to 2-10%.
- **Chat:** memoized bubbles and list; renders per keystroke stay at 8 whatever the message count, and the render time at 200 messages fell from 9.6 ms to 0.22 ms.
- **Measured and not done:** memoizing the navigation value and leaf components (not justified), reducing the mount cost of the heaviest screens (needs fewer elements, which changes the golden; kept as a device check), and splitting `AppStateProvider` (DI-25, closed as not justified).

## Phase 5: security and code quality

- `npm audit`: the one critical finding (`cross-spawn`) and two smaller ones fixed inside their declared version ranges; the 20 that remain are `minimatch`, `glob` and Jest tooling whose fix is a major version their parents don't accept. **None is in the app bundle** (checked from a source map). See [SECURITY.md](SECURITY.md).
- Data handling reviewed: nothing is stored, logged or sent; a backend-readiness checklist (HTTPS, JWT in secure storage) is written down.
- Strict TypeScript flags on (19 index-access fixes, 25 unused `import React` removed), `Txt` style typed.
- 34 color literals became theme tokens with the same values; the golden stayed byte-identical.
- ESLint with the Expo config (dev dependencies only), LF line endings pinned (`.gitattributes`, `.editorconfig`), 8 internal symbols un-exported, password fields tell the OS what they are (the one approved golden update: 6 entries).

## Phase 6: release preparation

- `expo` updated to `~58.1.0` (`expo-doctor` 20 of 20; the same 20 audit findings; the export grew by 287 bytes).
- Web is not supported: the script was removed and the README says so.
- These documents, a merge plan with `main` ([MERGE_WITH_MAIN.md](MERGE_WITH_MAIN.md)) and the combined device checklist ([FINAL_DEVICE_PASS.md](FINAL_DEVICE_PASS.md)).
- The manual device pass (iPhone, and a teammate's Android phone) is the last open step. D7 (installed size on a build) is recorded as "not measured on a build"; the export size is the proxy.

## What stays open

Eight items, each with a target in [DEFERRED_ISSUES.md](DEFERRED_ISSUES.md): the Android device run (DI-20, closes with the device pass); three spec gaps for the backend integration (driver application fields DI-27, CliQ top-up reference DI-28, last-used mode DI-29); `"types": ["node"]` (DI-30, backend integration); the two `eslint-disable` lines (DI-31); unlocalized fixtures (DI-07) and the static greeting (DI-13), both backlog.

## How it was verified

- Every task: typecheck, lint (from Phase 5), Android export and size, the full Jest suite, the golden hash and the perf budgets.
- Every commit alone from a cleared Jest cache with 2 workers, before it was made.
- Every golden change listed the exact screens and languages, with an element-level before and after diff, and was approved before it was written.
