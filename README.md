# EcoRide (frontend prototype)

Expo / React Native demo of the EcoRide carpooling app: a passenger flow (search, book, wallet, chat, history) and a driver flow (offer a ride, requests, apply to drive). Everything runs on the device with fictional data. **There is no backend**: actions are previews and nothing is sent or stored.

**Platforms: iOS and Android only. Web is not supported** (the spec is a mobile app; the admin dashboard is a separate project). English and Arabic (right to left) are both supported.

## Run it

Requirements: Node.js and npm. To see the app on a phone, install **Expo Go** (App Store or Google Play) and be on the same network as the computer.

```
npm install
npm start          # shows a QR code: scan it with Expo Go (iOS: the Camera app)
npm run android    # or: npm run ios   (needs an emulator or simulator)
```

## Check it

| Command | What it does |
|---|---|
| `npm run typecheck` | TypeScript, strict (`tsc --noEmit`) |
| `npm run lint` | ESLint (Expo's rules, plus no `console`) on `App.tsx` and `src`. Must exit 0 |
| `npm run test:smoke` | The Jest suite: drives the real app through its UI, in English and Arabic. 440 tests, plus 13 manual items listed as `todo` |
| `npm run test:parity` | Only the UI parity test (see below) |
| `npm run perf` | Performance measurements and budget tests (`perf/`) |
| `npx expo export --platform android --output-dir <dir>` | Builds the Android bundle; `node perf/export-size.cjs <dir>` prints its exact size |

Before a change is considered done: `npm run typecheck`, `npm run lint` and `npm run test:smoke` all pass. For a cold run use `npx jest --clearCache` first. On a low-memory machine keep Jest at 2 workers (already set in `package.json`).

**The UI parity golden** (`__tests__/smoke/L_ui_parity.golden.json`) holds a hash of the rendered element tree of 25 screens in both languages. It never changes silently: a refactor that must not change the UI fails this test. To change it on purpose, run `npm run test:parity:update`, list exactly which screens changed, and get the owner's approval first.

## Where things are

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the app is built (providers, state, navigation, bilingual layout, theme, tests, the demo boundary).
- [docs/REFACTORING_SUMMARY.md](docs/REFACTORING_SUMMARY.md): what the refactoring changed, Phases 1 to 6, with measured numbers.
- [docs/DEFENSE_NOTES.md](docs/DEFENSE_NOTES.md): the main decisions and the reason for each.
- [docs/DEFERRED_ISSUES.md](docs/DEFERRED_ISSUES.md): every issue found and not fixed, with a target.
- [docs/NAVIGATION.md](docs/NAVIGATION.md), [docs/PERFORMANCE.md](docs/PERFORMANCE.md), [docs/SECURITY.md](docs/SECURITY.md): the details behind each topic.
- [docs/FINAL_DEVICE_PASS.md](docs/FINAL_DEVICE_PASS.md): the checklist for the device run (iPhone and Android).
- [docs/MERGE_WITH_MAIN.md](docs/MERGE_WITH_MAIN.md): how this branch joins `main`.
- [CLAUDE.md](CLAUDE.md): working rules for the code assistant (also a compact map of the code).

## Backend

None yet. `src/services/ecoRideApi.ts` is the single boundary where a backend would plug in; [docs/SECURITY.md](docs/SECURITY.md) lists what an integration must do (HTTPS, JWT in secure storage, no secrets in `EXPO_PUBLIC_*`).
