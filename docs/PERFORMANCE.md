# Performance (Phase 4)

How the app was measured, what it measured, and what was changed because of it. Nothing here is a claim about speed on a phone: that needs a device (see [DEVICE_CHECKS.md](DEVICE_CHECKS.md), section D).

## How it is measured

`npm run perf` (config in `perf/`, not part of `test:smoke` or the app bundle) drives the real app through its UI, like the smoke tests, and records every React commit through a small profiling hook: which components re-rendered, why (props from the parent, their own state, or a context change), and each component's own render time. `perf/probe.perf.tsx` checks that the hook works; `perf/measure.perf.tsx` holds the scenarios; `node perf/export-size.cjs <export dir>` gives the exact size of an Android export. Results go to `perf/out/<name>.json` (not committed; `PERF_OUT=<name>`).

Scenarios: mounting each of 25 screens, a keystroke in each of the 17 draft fields plus the phone number (3 fresh runs of 16 keystrokes, the first 3 of each run discarded), back, tab switch, language toggle and logout, the OTP screen ticking for 30 seconds, and typing in the chat with 2, 50, 200 and 500 messages.

## Limits

It runs on V8 with the test renderer, not on Hermes with native views. **Render counts are exact. Durations are only meaningful as ratios** between scenarios, and the first fields measured are slower because the engine is still warming up. The OTP tick has no duration: Jest's fake timers freeze the clock. Layout, native work, startup and frame rates cannot be seen here.

## Gates (set before measuring)

- a: a keystroke causes more than one commit.
- b: more than 30% of a keystroke's render time is outside the typed screen's own content.
- c: a screen mounts in more than 3x the median screen.
- d: chat typing at 200 messages costs more than 2x the 2-message cost.
- size: the export shrinks by at least 5% with no change to what is rendered.

## Baseline (before any Phase 4 change)

### Size (exact)

| | Bytes | MB |
|---|---|---|
| JS bundle (Hermes bytecode) | 2037577 | 1.94 |
| Assets: 19 font files | 4076840 | 3.89 |
| Total | 6114417 | 5.83 |

The app uses one icon family (Ionicons, 381 KB). The other 18 font files in the export are never used.

### A keystroke in each draft field

| Field | Domain | Commits | Component renders | App component renders | Render ms (relative) | Outside the screen |
|---|---|---|---|---|---|---|
| phone (session) | session | 1 | 68 | 24 | 3.61 | 14% |
| fullName | auth | 1 | 58 | 21 | 3.08 | 17% |
| password | auth | 1 | 58 | 21 | 1.16 | 18% |
| otp | auth | 1 | 70 | 23 | 1.04 | 17% |
| newPassword | auth | 1 | 57 | 21 | 1.42 | 19% |
| confirmPassword | auth | 1 | 57 | 21 | 1.40 | 18% |
| pickup | ride | 1 | 91 | 32 | 4.71 | 55% |
| dropoff | ride | 1 | 91 | 32 | 1.02 | 59% |
| chatDraft | chat | 1 | 55 | 17 | 1.37 | 46% |
| email | wallet/support | 1 | 67 | 23 | 1.67 | 36% |
| topUpAmount | wallet/support | 1 | 114 | 45 | 5.25 | 22% |
| supportDescription | wallet/support | 1 | 81 | 25 | 2.01 | 31% |
| vehicleMake | driver | 1 | 103 | 35 | 1.16 | 24% |
| vehicleYear | driver | 1 | 103 | 35 | 4.41 | 24% |
| rideFrom | driver | 1 | 82 | 29 | 0.87 | 32% |
| rideTo | driver | 1 | 82 | 29 | 0.90 | 32% |
| departure | driver | 1 | 82 | 29 | 1.76 | 30% |
| seatCount | driver | 1 | 82 | 29 | 4.70 | 30% |

Every keystroke is one commit. "Outside the screen" is the share of render time spent in the shell (header, tab bar, router) and navigation, which do not show the typed text.

### Mounting a screen

| Screen (the navigation that opens it) | Component renders | App component renders | Render ms (relative) | vs median |
|---|---|---|---|---|
| login (app start) | 77 | 26 | 4.38 | 1.2x |
| signup | 59 | 20 | 3.86 | 1.0x |
| otp | 69 | 22 | 5.55 | 1.5x |
| forgot (phone) | 49 | 16 | 3.53 | 1.0x |
| forgot (new password) | 57 | 21 | 3.29 | 0.9x |
| home | 239 | 77 | 13.23 | 3.6x |
| rides | 98 | 31 | 5.79 | 1.6x |
| rides (searched) | 223 | 83 | 3.95 | 1.1x |
| ride detail | 113 | 39 | 2.36 | 0.6x |
| booking | 85 | 29 | 2.88 | 0.8x |
| map (passenger) | 112 | 33 | 3.34 | 0.9x |
| wallet | 123 | 44 | 11.65 | 3.2x |
| alerts | 94 | 25 | 9.43 | 2.6x |
| settings | 264 | 76 | 20.05 | 5.4x |
| profile | 68 | 22 | 2.15 | 0.6x |
| security | 87 | 24 | 2.77 | 0.8x |
| support | 84 | 24 | 1.39 | 0.4x |
| history | 98 | 39 | 2.68 | 0.7x |
| driver apply | 112 | 34 | 5.98 | 1.6x |
| driver home | 177 | 57 | 8.54 | 2.3x |
| offer ride | 85 | 28 | 1.41 | 0.4x |
| requests | 126 | 46 | 3.25 | 0.9x |
| map (driver) | 139 | 42 | 4.04 | 1.1x |
| chat | 58 | 16 | 1.96 | 0.5x |
| logout dialog | 244 | 84 | 5.91 | 1.6x |

Median of the screens other than the app start: 3.70 ms.

### Chat typing as the chat grows

| Messages | Commits per keystroke | App component renders per keystroke | Render ms (relative) |
|---|---|---|---|
| 2 | 1 | 17 | 1.09 |
| 50 | 1 | 67 | 4.60 |
| 200 | 1 | 217 | 9.61 |
| 500 | 1 | 517 | 120.24 |

### Other interactions

| Interaction | Commits | Component renders | App component renders | Render ms (relative) |
|---|---|---|---|---|
| tab switch (Home -> Rides) | 1 | 98 | 31 | 2.88 |
| tab switch (Rides -> Settings) | 1 | 264 | 76 | 5.20 |
| back (ride detail -> rides) | 1 | 227 | 80 | 6.61 |
| language toggle (Settings, en -> ar) | 1 | 240 | 76 | 3.19 |
| logout (confirm) | 1 | 73 | 25 | 1.28 |

The OTP screen ticking: 1 commit per second and 19 app component renders per second (local state in `AuthScreen`; the shell does not re-render).

### Gate results

- **a: a keystroke causes more than one commit:** not triggered
- **b: more than 30% of a keystroke's render time is outside the typed screen:** TRIGGERED: pickup (55%), dropoff (59%), chatDraft (46%), email (36%), supportDescription (31%), rideFrom (32%), rideTo (32%)
- **c: a screen mounts in more than 3x the median (3.696 ms):** TRIGGERED: home (13.226 ms), wallet (11.651 ms), settings (20.051 ms)
- **d: chat typing at 200 messages costs more than 2x the 2-message cost:** TRIGGERED: ratio 8.802

## After the Phase 4 changes

### Size (exact)

| | Bytes | MB | Change |
|---|---|---|---|
| JS bundle | 1703355 | 1.62 | -16.4% |
| Assets: 1 font files | 389724 | 0.37 | -90.4% |
| Total | 2093079 | 2.00 | -65.8% |

### A keystroke in each draft field

| Field | Domain | Commits | Component renders | App component renders | Render ms (relative) | Outside the screen |
|---|---|---|---|---|---|---|
| phone (session) | session | 1 | 38 | 14 | 0.43 | 4% |
| fullName | auth | 1 | 49 | 18 | 0.91 | 5% |
| password | auth | 1 | 49 | 18 | 0.95 | 6% |
| otp | auth | 1 | 61 | 20 | 0.72 | 4% |
| newPassword | auth | 1 | 48 | 18 | 0.51 | 6% |
| confirmPassword | auth | 1 | 48 | 18 | 0.97 | 5% |
| pickup | ride | 1 | 42 | 18 | 3.63 | 4% |
| dropoff | ride | 1 | 42 | 18 | 3.61 | 5% |
| chatDraft | chat | 1 | 21 | 8 | 0.23 | 10% |
| email | wallet/support | 1 | 44 | 17 | 0.86 | 5% |
| topUpAmount | wallet/support | 1 | 91 | 39 | 4.62 | 2% |
| supportDescription | wallet/support | 1 | 58 | 19 | 1.19 | 4% |
| vehicleMake | driver | 1 | 80 | 29 | 1.54 | 3% |
| vehicleYear | driver | 1 | 80 | 29 | 0.89 | 3% |
| rideFrom | driver | 1 | 59 | 23 | 2.87 | 3% |
| rideTo | driver | 1 | 59 | 23 | 1.21 | 4% |
| departure | driver | 1 | 59 | 23 | 0.61 | 4% |
| seatCount | driver | 1 | 59 | 23 | 0.64 | 4% |

### Mounting a screen

| Screen (the navigation that opens it) | Component renders | App component renders | Render ms (relative) | vs median |
|---|---|---|---|---|
| login (app start) | 77 | 26 | 5.78 | 1.2x |
| signup | 59 | 20 | 4.58 | 0.9x |
| otp | 69 | 22 | 4.17 | 0.8x |
| forgot (phone) | 49 | 16 | 2.64 | 0.5x |
| forgot (new password) | 57 | 21 | 2.57 | 0.5x |
| home | 239 | 77 | 11.69 | 2.3x |
| rides | 98 | 31 | 4.58 | 0.9x |
| rides (searched) | 223 | 83 | 5.42 | 1.1x |
| ride detail | 113 | 39 | 9.32 | 1.9x |
| booking | 85 | 29 | 6.89 | 1.4x |
| map (passenger) | 112 | 33 | 9.03 | 1.8x |
| wallet | 123 | 44 | 3.23 | 0.6x |
| alerts | 94 | 25 | 2.73 | 0.5x |
| settings | 264 | 76 | 6.55 | 1.3x |
| profile | 68 | 22 | 1.87 | 0.4x |
| security | 87 | 24 | 6.01 | 1.2x |
| support | 84 | 24 | 6.30 | 1.3x |
| history | 98 | 39 | 7.07 | 1.4x |
| driver apply | 112 | 34 | 8.41 | 1.7x |
| driver home | 177 | 57 | 4.09 | 0.8x |
| offer ride | 85 | 28 | 2.06 | 0.4x |
| requests | 126 | 46 | 2.87 | 0.6x |
| map (driver) | 139 | 42 | 6.58 | 1.3x |
| chat | 61 | 19 | 3.02 | 0.6x |
| logout dialog | 244 | 84 | 20.22 | 4.0x |

### Chat typing as the chat grows

| Messages | Commits per keystroke | App component renders per keystroke | Render ms (relative) |
|---|---|---|---|
| 2 | 1 | 8 | 0.95 |
| 50 | 1 | 8 | 1.90 |
| 200 | 1 | 8 | 0.22 |
| 500 | 1 | 8 | 0.24 |

### Other interactions

| Interaction | Commits | Component renders | App component renders | Render ms (relative) |
|---|---|---|---|---|
| tab switch (Home -> Rides) | 1 | 98 | 31 | 1.36 |
| tab switch (Rides -> Settings) | 1 | 264 | 76 | 3.28 |
| back (ride detail -> rides) | 1 | 227 | 80 | 2.98 |
| language toggle (Settings, en -> ar) | 1 | 240 | 76 | 2.88 |
| logout (confirm) | 1 | 73 | 25 | 1.68 |

### Gate results

- **a: a keystroke causes more than one commit:** not triggered
- **b: more than 30% of a keystroke's render time is outside the typed screen:** not triggered
- **c: a screen mounts in more than 3x the median (5.002 ms):** TRIGGERED: logout dialog (20.216 ms)
- **d: chat typing at 200 messages costs more than 2x the 2-message cost:** not triggered

## Decisions

Each candidate from the plan, the gate it answers to, the numbers, and what was done. "Before" is the baseline above; "after" is the final measurement.

| # | Candidate | Gate | Result |
|---|---|---|---|
| 1 | Import Ionicons from its own entry (4-1) | size (at least 5%) | **Done.** The export went from 5.83 MB to 2.00 MB (-65.8%): the 19 font files (3.89 MB) became 1 (0.37 MB, -90.4%), and the JS bundle went from 1.94 MB to 1.62 MB (-16.4%). The rendered output is identical (the parity golden did not change). Whether startup is faster is a device question (D1, D2, D7). |
| 2 | Keep the shell and navigation off the keystroke path (4-2) | b | **Done.** The shell and the navigation provider read the app state and the session through two small contexts (`useAppControl`, `useSessionRole`) that change rarely. The share of a keystroke's render time spent outside the typed screen went from 14% to 59% (nine fields over the 30% gate) to 2% to 10%. Components rendered per keystroke: pickup 91 to 42, full name 58 to 49, top-up amount 114 to 91. |
| 3 | Memoize the `NavigationProvider` value | b | **Measured, not justified.** After 4-2 gate b is cleared and the navigation provider only re-renders when the screen, the history, the notice, the role or the Change-password return changes, which are navigations. A memoized value would change nothing a keystroke can reach. |
| 4 | Chat: do not re-render or walk the messages while typing (4-4) | d | **Done in two steps.** Memoizing each bubble made the render count flat; the time still grew because React walked every bubble on each keystroke, so the message list is memoized as well and React skips it. App components rendered per keystroke at 2, 50, 200 and 500 messages: 17, 67, 217, 517 before, 8, 8, 8, 8 after. Render time at 200 messages: 9.61 ms before, 0.22 ms after (500 messages: 120.24 ms before, 0.24 ms after). |
| 5 | `React.memo` on leaf components | b | **Measured, not justified.** After 4-2 a keystroke re-renders the typed screen's own content and almost nothing else (the state-owning provider is the rest). Those components render because the typed screen really re-renders; avoiding them would mean restructuring every screen for about a millisecond (relative) per keystroke. |
| 6 | Reduce the mount cost of the heaviest screens | c | **Gate triggered, nothing safe to do.** The screens with the most components are settings (264), logout dialog (244), home (239), rides (searched) (223) against a median of 98 component renders. There is no hotspot in the app's own code: a screen's own component takes about a tenth of its time and the rest is React Native's `View`, `Text`, `Pressable` and the icon component. The only way to cut it is to render fewer elements, which changes the rendered tree and the parity golden, so it was not done. The screen that crosses the gate changes from run to run (garbage-collection noise at a few milliseconds), so the timing is not reliable at this size. Device measurements D1 and D4 will show whether it matters on a phone. |
| 7 | DI-25: split `AppStateProvider` by domain (4-5) | b | **Not justified, closed.** Only one screen is mounted at a time, so there is no re-render across domains, and a split cannot make the typed screen render less. The measured waste, the shell re-rendering on keystrokes, was removed in 4-2 with two small contexts instead of five providers. |
| 8 | The OTP countdown | none | **No change.** One commit a second and 19 app components per second, in local state of `AuthScreen`; the shell does not re-render. Device check D5. |
| 9 | Lazy loading of screens | none | **Not applicable.** Expo already uses inline requires with Hermes bytecode; whether startup needs more is a device question (D1). |

Guards: `perf/budget.perf.tsx` (run by `npm run perf`) holds one budget per optimization, each written first and failing on the old code: S1 and S2 (icons are imported from the Ionicons entry only), K1 (a keystroke renders none of the shell, the router, the tab bar or the navigation provider, for eight fields in app state and session), and C1 (a chat keystroke renders and walks the same however many messages there are). They count renders and walked fibers, never time. The parity golden did not change at any point in Phase 4.

> Note (integration Phase 3, 2026-12-12): the Profile screen's typed field is now the name being edited (`nameDraft`); the e-mail field of the measurements above no longer exists. `perf/budget.perf.tsx` and `perf/measure.perf.tsx` measure the name field instead, and the session-name entry was dropped because the name draft is app state now.
