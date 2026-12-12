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
| `SessionContext` (`src/state/`) | `useSession()`, `useSessionRole()` | `me` (the backend user), the token, `isDriver`, `userName`, `phone`, and `signIn`, `signOut`, `setUser`, `replaceToken`. Only the Settings role switch changes the role: navigating never does |
| `AppStateContext` (`src/state/`) | `useAppState()`, `useAppControl()` | typed values (the name being edited, the ride form, the chat draft, ...) and their setters |
| `NavigationContext` (`src/state/`) | `useNavigation()` | `screen`, `history`, `notice`, and the actions `go`, `replaceWith`, `tabTo`, `back`, `showNotice`, `clearNotice`, `previewAction` |

- **Drafts live above the screens**, so a typed value survives leaving a screen and coming back. Only logout clears them. `resetAppState()` is typed against `src/state/initialState.ts`, so TypeScript fails if a value has no setter.
- **Typing must not re-render the shell.** `useAppState()` changes on every keystroke. The shell and the navigation provider therefore read only the small contexts `useAppControl()` and `useSessionRole()`, which change rarely. The budget tests in `perf/budget.perf.tsx` fail if that is broken.

## Navigation

- `src/navigation/routes.ts` is the route table: one entry per screen (kind `auth`, `tab` or `stack`, header title, tab-bar rule). The shell and the navigation provider use its helpers (`isAuthScreen`, `showsBackArrow`, `showsTabBar`, `routeTitle`).
- [NAVIGATION.md](NAVIGATION.md) is the full transition table: every screen, how it is opened, what Back does on iOS and on the Android hardware key.
- **Adding a screen:** extend the `ScreenId` union in `src/types.ts` (TypeScript then fails until the route table has an entry), add the route entry, create the component in `src/screens/<group>/`, add a case in `ScreenRouter.tsx`, and update `NAVIGATION.md`.
- Change password and Change phone stay signed in with the new token the server gives, and return with `back()`. Login opens the home screen of the last-used mode (UC-ER-02).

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

## The backend (API layer) and what is left of the demo

The app is being connected to the backend in `code/backend` phase by phase ([INTEGRATION_ROADMAP.md](INTEGRATION_ROADMAP.md)). Sign-in (Phase 1) and the live connection with notifications (Phase 2) are real; the other screens still show sample data until their phase.

- **`src/api/`** is the only place that talks to the server.
  - `client.ts` (`apiRequest`): the base URL is the server's origin from `EXPO_PUBLIC_API_BASE_URL` (the client adds `/api/v1`); it sends the token as `Authorization: Bearer`, has a 15-second timeout, and throws `ApiError { status, code, details }`, with `NETWORK_ERROR` when there was no answer. A 401 on a request that carried the token calls the shell's "session ended" handler.
  - `generated/schema.d.ts` is generated from the backend's OpenAPI file by `npm run api:sync`, so every path, body and answer is typed: a request of the wrong shape fails `npm run typecheck`.
  - `errors.ts` turns an error code into English and Arabic (a raw server message is never shown).
  - One file per domain (`auth.ts` today), and `tokenStore.ts` (the token in `expo-secure-store`).
- **`src/realtime/`** is the live connection. `socket.ts` (plain TypeScript) opens one Socket.io connection with the session's token and closes it at sign-out; a `connect_error` of `UNAUTHENTICATED` ends the session like a 401, and a socket the server closed (revoked token) is opened again, which then fails the same way. **Token rotation:** a password or phone change runs inside `withTokenRotation` (`src/api/client.ts`), because the server revokes the old token and closes this device's socket just before it answers with the new token; a refusal of the old token (socket or 401) is ignored during the change, and a socket already replaced never reconnects. `RealtimeConnection` (rendered once in `App.tsx`) keeps it open exactly while signed in; `useSocketEvent(event, handler)` lets a screen or provider listen.
- **`src/notifications/`** turns the server's `notification` events into the Notifications screen. `generated/catalog.ts` is the backend's English and Arabic text for every type (generated by `npm run api:sync`; the one non-bilingual type, `CHAT_MESSAGE`, is shown as sent); `describe.ts` renders a text (rejection reason codes become text in the language in use), picks the icon and the screen a card opens (a screen built in a later phase opens Home for now); `NotificationsContext` keeps this session's notifications in memory (newest first, at most 100, per user); `UnreadDot` is the bell dot; `MaintenanceBanner` shows a maintenance announcement on the home screens until it is dismissed. The server stores no notifications, so the list is empty after a restart.
- **Session.** `SessionContext` keeps `me` (the backend's user) and the token, and signs in and out. `userName`, `phone` and `isDriver` come from `me`. At startup the shell shows a loading view, checks the stored token with `GET /me` and opens the home of `lastMode`.
- **What is left of the demo.** `src/services/ecoRideApi.ts` (`demoOnly`, `integrationStatus`) and `src/fixtures.ts` serve the screens that are not connected yet; each phase removes them from its screens, and Phase 12 deletes them.
- **Account** (Phase 3): `src/api/me.ts` (name, photo, mode, password, phone, deletion, log out everywhere). A person's photo is private, so `UserPhoto` loads it with `expo-image` and the `Authorization` header (React Native's own `Image` does not send it in Expo Go); an upload sends a `File` from `expo-file-system`, because Expo's fetch cannot send the old `{ uri, name, type }` object. Passwords and codes typed for Change password, Change phone and Delete account stay in those screens (local state), never in the app state.
- **Wallet** (Phase 4): `src/api/wallet.ts` (balances, ledger pages, top-up as a multipart form with a `File`, withdrawal), `src/wallet/` (`useWallet` and `useLedger` load when the screen opens and again when a money notification arrives, the list in `moneyEvents.ts`; `transactionText.ts` titles and icons), `src/api/format.ts` (money as `12.50 JOD` / `12.50 دينار`, Jordan date and time; no float arithmetic: `amountToCents` reads the digits as text), `src/api/reasons.ts` (rejection reason codes as text, shared with the notifications), `DateTimeField` (the system date, then time dialog) and `pickImage` (the system photo picker, JPEG or PNG up to 5 MB, shared with the profile photo). The top-up and withdrawal forms are drafts in the app state, so they survive leaving the screen and are cleared at logout.
- Nothing is logged. Security details: [SECURITY.md](SECURITY.md).

## Quality gates

| Gate | What it protects |
|---|---|
| `npm run typecheck` | strict TypeScript with `noUncheckedIndexedAccess`, `noUnusedLocals`, `exactOptionalPropertyTypes` and more (test S5 pins the flags) |
| `npm run lint` | ESLint with the Expo config, plus no `console` |
| `npm run test:smoke` | the real app, driven through its UI only (visible text, labels, roles), in English and Arabic; sections A to U. Tests never import app internals, so files can move without breaking them. The backend is `__tests__/mockApi.ts`, a table of canned answers typed from the OpenAPI file (`__tests__/apiFixtures.ts` is part of the typecheck); the live connection is the fake `socket.io-client` of `__tests__/mockSocket.ts`; the date dialogs are `__tests__/mockDatePicker.ts`; the clock is fixed at 10:00 in Jordan (`__tests__/setup.ts`) |
| `npm run test:live` | the app's API layer and socket connection against the real backend (the backend's end-to-end stack on `ecoride_test`, with a fake clock and captured codes; `live/`). Needs MySQL and `code/backend` |
| UI parity golden | a hash of the rendered tree of 25 screens in two languages; it never changes silently |
| `npm run perf` | render counts per keystroke and per screen, and the export size; budgets that fail if a regression returns |
| Repository hygiene (test S) | LF line endings, no BOM, no unused exports, no color literals, lint and strict flags in place, no web script |

## What is deliberately not here

- No analytics and no web target. Push notifications and the rest of the backend come in the later integration phases.
- No navigation library: the route table and one provider cover every transition (see [DEFENSE_NOTES.md](DEFENSE_NOTES.md)).
- No Prettier: it would rewrite every file for no behavioral gain.
