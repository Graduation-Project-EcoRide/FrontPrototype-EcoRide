# Architecture

EcoRide is a frontend-only Expo / React Native app (TypeScript, strict). It has no backend and no navigation library. This page explains how it is put together. The commands to run it are in the [README](../README.md).

## The shape of the app

```
App.tsx                      19 lines: only composes the providers
  LocaleProvider             language, right-to-left, tr(en, ar)
    SessionProvider          who is signed in: role, name, phone
      AppStateProvider       typed drafts and flags that must survive leaving a screen
        NavigationProvider   current screen, history, notice, navigation actions
          AppShell           header, tab bar, logout dialog, Android Back, logout
            ScreenRouter     picks the screen for the current ScreenId
              <one screen>
```

## State

Four contexts hold everything, each with one job. A screen reads only what it needs through a hook.

| Context | Hook | Holds |
|---|---|---|
| `LocaleContext` (`src/i18n/`) | `useLocale()` | `rtl`, `toggleLanguage`, `tr(en, ar)` |
| `SessionContext` (`src/state/`) | `useSession()`, `useSessionRole()` | `isDriver`, `userName`, `phone`. Only the Settings role switch changes the role: navigating never does |
| `AppStateContext` (`src/state/`) | `useAppState()`, `useAppControl()` | 34 typed values (the email, the ride form, the chat draft, ...) and their setters |
| `NavigationContext` (`src/state/`) | `useNavigation()` | `screen`, `history`, `notice`, and the actions `go`, `replaceWith`, `restoreStack`, `tabTo`, `back`, `showNotice`, `clearNotice`, `previewAction` |

- **Drafts live above the screens**, so a typed value survives leaving a screen and coming back. Only logout clears them. `resetAppState()` is typed against `src/state/initialState.ts`, so TypeScript fails if a value has no setter.
- **Typing must not re-render the shell.** `useAppState()` changes on every keystroke. The shell and the navigation provider therefore read only the small contexts `useAppControl()` and `useSessionRole()`, which change rarely. The budget tests in `perf/budget.perf.tsx` fail if that is broken.

## Navigation

- `src/navigation/routes.ts` is the route table: one entry per screen (kind `auth`, `tab` or `stack`, header title, tab-bar rule). The shell and the navigation provider use its helpers (`isAuthScreen`, `showsBackArrow`, `showsTabBar`, `routeTitle`).
- [NAVIGATION.md](NAVIGATION.md) is the full transition table: every screen, how it is opened, what Back does on iOS and on the Android hardware key.
- **Adding a screen:** extend the `ScreenId` union in `src/types.ts` (TypeScript then fails until the route table has an entry), add the route entry, create the component in `src/screens/<group>/`, add a case in `ScreenRouter.tsx`, and update `NAVIGATION.md`.
- Change password from Security stays signed in: it returns to Security through `resetReturn` and `restoreStack`. Login opens the home screen of the current role (UC-ER-02).

## Screens and shared code

- `src/screens/auth/`: `AuthScreen` draws the header, notice and language button and owns the OTP timers; `LoginView`, `SignupView`, `OtpView` and `ForgotView` own their fields.
- `src/screens/passenger/`, `driver/`, `shared/` (used by both roles: Settings, Wallet, Map, Chat, ...).
- `src/components/`: `primitives.tsx` (`Txt`, `Button`, `Field`, `Card`, `Notice`, `PageScroll`, ...), `shared.tsx`, `RideCard`, `BottomTabs`, `MapPreview`, `sharedStyles.ts` (layout styles used by more than one screen).
- `src/hooks/`: `useAndroidBack` (one hardware-Back subscription that always calls the latest handler), `useOtpTimer`, `useToggleLanguage`.
- `src/validation.ts`: pure validators that return reason codes; the messages stay in the screens. `src/constants.ts`: limits and timers. `src/fixtures.ts`: fictional mock data.

## Bilingual with right-to-left

English and Arabic are both supported. Text goes through `tr(en, ar)`; layout reads `rtl` and flips with a single manual `flexDirection: "row-reverse"`. `Txt` and the text inputs set `textAlign` and `writingDirection: "auto"` in Arabic so data such as phone numbers and amounts keeps its order. Any new UI text needs both languages and an RTL-aware layout.

## Theme

`src/theme.ts` holds `palette` and `radius`. **No color is written inside a screen or component** (test S6 fails on any hex or `rgba` literal outside this file). The one-off shades are named tokens with their original values.

## Demo mode and the backend boundary

`src/services/ecoRideApi.ts` is the only integration point. `integrationStatus.mode` is `"demo"`; `demoOnly(label)` produces the "preview only, nothing was sent" message. No network call exists anywhere. [SECURITY.md](SECURITY.md) lists what a backend integration must do. Nothing is stored on the device and nothing is logged.

## Quality gates

| Gate | What it protects |
|---|---|
| `npm run typecheck` | strict TypeScript with `noUncheckedIndexedAccess`, `noUnusedLocals`, `exactOptionalPropertyTypes` and more (test S5 pins the flags) |
| `npm run lint` | ESLint with the Expo config, plus no `console` |
| `npm run test:smoke` | the real app, driven through its UI only (visible text, labels, roles), in English and Arabic; sections A to T. Tests never import app internals, so files can move without breaking them |
| UI parity golden | a hash of the rendered tree of 25 screens in two languages; it never changes silently |
| `npm run perf` | render counts per keystroke and per screen, and the export size; budgets that fail if a regression returns |
| Repository hygiene (test S) | LF line endings, no BOM, no unused exports, no color literals, lint and strict flags in place, no web script |

## What is deliberately not here

- No backend, no storage, no analytics, no push notifications, no web target.
- No navigation library: the route table and one provider cover every transition (see [DEFENSE_NOTES.md](DEFENSE_NOTES.md)).
- No Prettier: it would rewrite every file for no behavioral gain.
