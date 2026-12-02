# Defense notes

One page of the questions most likely to be asked, with the short answer and where the evidence is. Numbers are measured; see [REFACTORING_SUMMARY.md](REFACTORING_SUMMARY.md).

## What was the problem, and what was done?

The app worked but lived in one 2,332-line `App.tsx` with no tests, 74 hard-coded colors, a 5.83 MB Android export, and a list of runtime bugs. The refactoring made it safe to change (structure, typed state, tests), then fixed the bugs, measured and improved performance, hardened quality and security, and prepared the release. It changed no screen's look except where a change was approved one by one.

## How do you know nothing broke?

- A **UI parity golden**: a hash of the rendered element tree of 25 screens in English and Arabic. It was written before the screens were moved and compared after every move. When a change had to alter the UI, the exact screens and languages were listed with an element-level diff and approved first (Phase 3: 4 screens; Phase 5: login, sign-up and reset, only two input props).
- A **smoke suite** that drives the real app through its UI (visible text, labels, roles) in both languages, so it survives file moves: 440 tests passing.
- Every commit was verified alone from a cleared cache before it was made.

## Why no navigation library?

The app has 25 screens, one stack and one tab bar. A route table plus one 153-line provider covers every transition, and [NAVIGATION.md](NAVIGATION.md) documents all of them. A library would add a dependency and a new way for the golden and the Back behavior to change, for no feature the app uses.

## Why contexts and not a state library?

State is a set of drafts that must survive leaving a screen. Four small contexts are enough. The one real cost (typing re-rendering everything) was **measured first** and fixed with two small contexts for the shell and navigation: components re-rendered per keystroke fell from 78 to 55 on average, and the share outside the typed screen from 14-59% to 2-10%. Splitting `AppStateProvider` further was measured and judged not justified (DI-25).

## What was the biggest performance win, and how was it measured?

Importing the icons from their own entry: the Android export fell from 5.83 MB to 2.00 MB (19 font files to 1). It is an exact byte count. Render counts are exact too (a React DevTools hook over the real app). Durations are only relative, because the test renderer is not Hermes on a phone, so the on-device measurements (D1 to D9) are a separate, documented checklist.

## What did you decide not to do, and why?

- **Merge the near-duplicate colors**: it would change pixels. The 31 one-off colors became tokens with their exact values; merging is a design decision.
- **Run `npm audit fix --force`**: it proposes an Expo SDK downgrade. The one critical finding was fixed inside its version range instead; the remaining 20 are test and build tooling, not in the bundle.
- **Build the backend integration**: no contract exists. `ecoRideApi.ts` is the boundary, and [SECURITY.md](SECURITY.md) lists what it must do (HTTPS, JWT in secure storage).
- **Support web**: the spec is a mobile app; the admin dashboard is a separate project.
- **Reduce the mount cost of the heaviest screens**: it needs fewer elements, which changes the golden; kept as a device check (D9).

## What are the known gaps against the spec?

Recorded, not built: the driver application is smaller than the spec (DI-27), top-up has no CliQ reference or transfer time (DI-28, FR03), and login does not remember the last-used mode across sessions (DI-29, UC-ER-02: it needs storage or a backend). Each has a target in [DEFERRED_ISSUES.md](DEFERRED_ISSUES.md).

## What about security?

Nothing is stored, logged or sent: no storage API, no `console`, no network call. Passwords live in memory only, are masked, and are cleared at logout; new passwords must be 12+ characters with four character classes. The password fields tell the OS password manager what they are. All of this is in [SECURITY.md](SECURITY.md), with the backend checklist (NFR03: HTTPS).

## What is left?

The manual device pass on an iPhone and a teammate's Android phone ([FINAL_DEVICE_PASS.md](FINAL_DEVICE_PASS.md)), then the merge with `main` ([MERGE_WITH_MAIN.md](MERGE_WITH_MAIN.md)). Jest cannot judge layout, keyboards, hardware Back, screen readers or startup time, which is why those checks are manual.
