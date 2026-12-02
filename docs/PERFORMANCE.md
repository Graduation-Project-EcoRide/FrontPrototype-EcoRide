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

## Decisions

_Filled in as each task is done._
