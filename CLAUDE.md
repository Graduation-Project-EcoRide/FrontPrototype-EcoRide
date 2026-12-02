# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

EcoRide is an Expo / React Native (TypeScript, strict) **frontend-only demo prototype** of a carpooling app (passenger and driver flows). The README is just a title. There is no backend. Code is linted with ESLint (`npm run lint`) and tested with an automated Jest suite (see Tests).

`d:\Desktop\EcoRide-Project` holds two sibling folders. `FrontPrototype-EcoRide-git` is the current project (this one, a git repo). `FrontPrototype-EcoRide-main/FrontPrototype-EcoRide-main` is an older, non-git snapshot of the same app. It has no logout feature and a single-file `App.tsx`. Do not edit it unless asked.

The refactoring work runs on the branch `performance-refactoring` in phases. Open issues that were found but deliberately not fixed are tracked in [docs/DEFERRED_ISSUES.md](docs/DEFERRED_ISSUES.md). Read it before changing behavior. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains how the app is built, and [docs/REFACTORING_SUMMARY.md](docs/REFACTORING_SUMMARY.md) records what the phases changed.

## Commands

Run these from this directory:

- `npm start` runs `expo start`. `npm run android` and `npm run ios` start a specific target. **Web is not supported** (the app is for iOS and Android; there is no `web` script and no web dependencies, test S9).
- `npm run typecheck` runs `tsc --noEmit`. `tsconfig.json` includes only `App.tsx` and `src/**`, and turns on the strict flags (`noUncheckedIndexedAccess`, `noUnusedLocals`, `exactOptionalPropertyTypes`, ...; test S5 pins them). `noPropertyAccessFromIndexSignature` stays off on purpose: Expo inlines only `process.env.NAME`.
- `npm run lint` runs ESLint on `App.tsx` and `src` with the shared config in `eslint.config.js` (Expo's rules, plus no `console`). It must exit 0. There is no Prettier.
- `npm test` runs all Jest tests. `npm run test:smoke` runs `__tests__/smoke`. `npm run test:parity` runs only the UI parity test.
- `npm run test:parity:update` rewrites the UI parity golden (see Tests). Never run it without a reason.
- `npm run perf` runs the performance measurements and budget tests in `perf/` (not part of `test:smoke`, not in the app bundle). The baseline, the decisions and the numbers are in [docs/PERFORMANCE.md](docs/PERFORMANCE.md); `node perf/export-size.cjs <export dir>` gives the exact size of an Android export.
- Check a change with `npm run typecheck` and `npm run test:smoke`. For a cold-cache run use `npx jest --clearCache` first. On a low-memory machine keep the worker count at 2 (it is set in the `jest` block of `package.json`).

## Architecture

- **App.tsx only composes the providers.** `LocaleProvider` > `SessionProvider` > `AppStateProvider` > `NavigationProvider` > `AppShell`. There is no navigation library.
- **State lives in `src/state/`, above the screens:**
  - [src/state/AppStateContext.tsx](src/state/AppStateContext.tsx): `AppStateProvider` and `useAppState()` hold the typed values (drafts such as the email, the ride form, the chat draft) and their setters. They are kept when a screen unmounts, so a typed value survives leaving a screen and coming back, and only logout clears them. Do not move a draft into a screen's own `useState`: it would be lost on navigation (tests M1-M12 pin this). `resetAppState()` is the logout reset and is typed against [src/state/initialState.ts](src/state/initialState.ts), so TypeScript fails if a key has no setter.
  - [src/state/NavigationContext.tsx](src/state/NavigationContext.tsx): `NavigationProvider` and `useNavigation()` own `screen` (a `ScreenId`), `history` and `notice`, with these actions: `go(next)` (push a screen), `replaceWith(next, notice?)` (new root screen, history cleared), `restoreStack(stack, notice?)` (return to a saved stack; used to end the Change-password flow, which stays signed in and returns to Security: see [docs/NAVIGATION.md](docs/NAVIGATION.md)), `tabTo(tab)`, `back()`, `showNotice(message)`, `clearNotice()` and `previewAction(label)`. The raw setters are not exposed: use an action.
  - [src/state/SessionContext.tsx](src/state/SessionContext.tsx): `isDriver`, `userName` and `phone` (`useSession()`). Only the Settings role switch changes `isDriver`; navigating never does.
  - [src/i18n/LocaleContext.tsx](src/i18n/LocaleContext.tsx): `rtl`, `toggleLanguage` and `tr(en, ar)` (`useLocale()`).
- **Typing must not re-render the shell.** The shell and the navigation provider read the app state and the session only through the small contexts `useAppControl()` and `useSessionRole()` (the logout dialog, the Change-password return, the resets, the role), which change rarely. Screens use `useAppState()` and `useSession()`, which change on every keystroke. Do not use the big hooks in the shell or in navigation: the budget tests in `perf/budget.perf.tsx` (`npm run perf`) catch it.
- **Screens** live in `src/screens/`, one component per screen, grouped by who uses them: `auth/` (`AuthScreen` is the container for login, sign up, OTP and forgot password: it draws the header, the notice and the language button and owns the OTP timers; `LoginView`, `SignupView`, `OtpView` and `ForgotView` own their fields and handlers), `passenger/`, `driver/` and `shared/` (used by both roles, such as Settings, Wallet, Map and Chat). [src/screens/ScreenRouter.tsx](src/screens/ScreenRouter.tsx) picks the screen for the current `screen`. Each screen reads what it needs through the hooks above and owns the styles only it uses.
- **Shell.** [src/shell/AppShell.tsx](src/shell/AppShell.tsx) renders the header, the bottom tab bar, the logout dialog and the Android hardware Back handler (through `useAndroidBack`), using the route table, and runs logout (`resetNavigation()`, `resetAppState()`, `resetSession()`; the language is kept on purpose).
- **Route table.** [src/navigation/routes.ts](src/navigation/routes.ts) has one entry per screen (kind auth, tab or stack, header title, tab bar rule) and the helpers `isAuthScreen`, `showsBackArrow`, `showsTabBar` and `routeTitle`. The shell and the navigation provider use them. [docs/NAVIGATION.md](docs/NAVIGATION.md) is the full transition table.
- **Add a screen:** extend the `ScreenId` union in [src/types.ts](src/types.ts) (TypeScript then fails until the screen has an entry in `routes.ts`), add the route entry, create the component in `src/screens/<group>/`, and add a case in `ScreenRouter.tsx`. Update `docs/NAVIGATION.md`.
- **Shared code** lives in `src/`:
  - `src/components/`: `primitives.tsx` (`Txt`, `Button`, `Field`, `Card`, `Chip`, `SectionTitle`, `RouteLine`, `Notice`, `PageScroll`), `shared.tsx` (`AppIcon`, `Avatar`, `PersonRow`, `InfoRow`, `UploadBox`, `ChoiceChips`, `WalletCard`, ...), `RideCard.tsx`, `BottomTabs.tsx`, `MapPreview.tsx`, and `sharedStyles.ts` (layout styles used by more than one screen).
  - `src/hooks/`: `useAndroidBack` (one hardware-Back subscription that always calls the latest handler), `useOtpTimer` (OTP resend and expiry countdowns) and `useToggleLanguage`.
  - [src/theme.ts](src/theme.ts): `palette` and `radius` tokens. Use these instead of hardcoded colors: test S6 fails on any hex or `rgba` literal outside this file.
  - [src/constants.ts](src/constants.ts) (limits and timers), [src/validation.ts](src/validation.ts) (pure validators that return reason codes; the messages stay in the screens), [src/types.ts](src/types.ts), [src/utils.ts](src/utils.ts).
  - [src/fixtures.ts](src/fixtures.ts): fictional mock data (`sampleRides`, `sampleBookings`, `sampleTransactions`, ...). See its header comment.
- **Bilingual with RTL.** English and Arabic are both supported. Read the language with `useLocale()`: `tr(en, ar)` for text and `rtl` for layout. Components read it from the context, so no component takes an `rtl` prop. Layouts flip with a single manual `flexDirection: "row-reverse"` (the containers have no `direction: "rtl"`). `Txt` and the text inputs use `textAlign: "right"` and `writingDirection: "auto"` in Arabic, so data such as `12.50 JOD` or `+962 ...` keeps its order. Any new UI text needs both an English and an Arabic string, and RTL-aware layout.
- **Demo mode and backend boundary.** [src/services/ecoRideApi.ts](src/services/ecoRideApi.ts) is the integration boundary, and `integrationStatus.mode` is `"demo"`. No backend contract exists. Do not invent endpoints or auth. Actions stay local, and `demoOnly(label)` produces the "preview only" message. Only `EXPO_PUBLIC_API_BASE_URL` is read, to report whether it is configured.
- **Design reference.** `design/stitch-mockups/<screen>/` holds exported design mockups (`code.html` and `screen.png`) for each screen, such as `ecoride_login_phone` and `ride_normal`. Consult them when matching the intended UI.

## Tests

- The tests run under the `jest-expo/android` preset with React Native Testing Library and drive the real `App` through its UI only (visible text, labels, roles). They never import app internals, so they keep working when files move. Helpers are in `__tests__/helpers.tsx`.
- `__tests__/smoke/` has one file per section of [docs/SMOKE_TEST_CHECKLIST.md](docs/SMOKE_TEST_CHECKLIST.md): A to H and K to T are automated (A auth, B auth back, C passenger, D account, E driver, F chat, G back destinations, H logout, K validation boundaries, L UI parity, M draft persistence, N hardware Back subscription, O role not changed by navigating, P OTP timers on re-entry, Q Change password, R login last mode, S repository hygiene: line endings, unused exports, strict flags, color tokens, lint setup, no web script, valid doc links, T password field hints). I (RTL on a device) and J (startup and stability on a device) also have tests, but their manual device items are not covered by Jest. A Jest run is not a device run.
- **UI parity golden.** `__tests__/smoke/L_ui_parity.golden.json` holds a hash of the rendered element tree of 25 screens in English and Arabic. **It never changes silently.** To change it on purpose, run `npm run test:parity:update`, list exactly which screens and languages changed, and get the owner's approval before committing it.
