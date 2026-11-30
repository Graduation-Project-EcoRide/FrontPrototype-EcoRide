# Phase 1 Refactoring Report

Branch: `performance-refactoring` (`main` was not touched). Nothing is committed; the changes are in the working tree.

## Modified files

| File | Change |
|---|---|
| `App.tsx` | Bug fixes 1–8 and 10 (below) |
| `src/components.tsx` | `Field` fix (item 9) |
| `PHASE_1_REFACTORING_REPORT.md` | This report (new) |

No dependency, `package.json`, `app.json`, `ecoRideApi.ts` or fixture changes. `App.tsx` was not split.

## Bugs fixed

### 1. Auth Back navigation
- **Problem:** `back()` fell back to `home` when `history` was empty. After the forgot-password OTP step the history is cleared, so Back on the reset screen opened Home for a user who never logged in.
- **Fix:** with an empty history, an auth screen (`login`, `signup`, `otp`, `forgot`) now goes to `login` and resets the reset-flow state. Popping off `forgot` also clears `resetStage`, `newPassword` and `confirmPassword`. New module constant `authScreens`.

### 2. Disappearing demo notice
- **Problem:** `previewAction()` set the notice and then `go("booking")` cleared it.
- **Fix:** `go(next, nextNotice = "")` takes an optional notice. Ride detail now calls `go("booking", demoOnly(...))`. Callers that pass no notice behave exactly as before.

### 3. Language switch on login
- **Problem:** the toggle was rendered only when `screen !== "login"`.
- **Fix:** it is rendered on every auth screen, with `accessibilityRole="button"` added. It uses the existing `authLanguage` style, so there is no design change.

### 4. Chat character limit
- **Problem:** the input allowed 1001 characters (`slice(0, 1001)`, `maxLength={1001}`), but sending rejected anything over 1000.
- **Fix:** one constant, `CHAT_MAX_LENGTH = 1000`, is used by the input, `maxLength` and `sendChat`. The `x/1000` counter can no longer exceed 1000.

### 5. Logout state reset and credential handling
- Logout now also resets `newPassword`, `otpPurpose`, `resetStage`, `email`, `vehicleMake`, `vehicleYear`, `departure` and `selectedRide`. Language (`rtl`) is still deliberately kept.
- `password` is cleared after a successful login and after a successful signup OTP. `otp` is cleared after signup.
- The reset-password form used the same `password` state as login, so the login field was pre-filled with the new password. It now uses a separate `newPassword`, cleared on save, on Back and on logout.
- The redundant `setNotice("")` immediately before `setNotice(demoOnly(...))` in `login()` was replaced by the password clear.

### 6. Inconsistent chat seed messages
- The initial state used `’` and the logout reset used `'`. Both now use one shared `initialChatMessages` constant (curly apostrophe, the original on-screen text).

### 7. Android hardware Back
- A `BackHandler` listener, registered in a `useEffect` with cleanup:
  1. closes the logout dialog if it is open;
  2. returns `false` on `login`, so the OS default (exit) applies;
  3. otherwise calls the same `back()` for auth sub-screens and any screen that shows the header back arrow;
  4. returns `false` on root screens (home, rides, map, settings, driver home, requests).
- It re-subscribes on every render so it always sees current state. The cost is negligible, though it also re-subscribes once per second on the OTP screen.

### 8. Redundant BottomTabs logic
- Removed `activeTarget = cond ? current : current` and compare `current` directly. No behavior change.

### 9. `Field` style and prop spreading (`src/components.tsx`)
- A caller's `style` prop used to replace the component's entire style array because `{...props}` came last. `style` is now destructured and appended to the array, so it merges. The props spread now comes before `multiline` and `style`, so those two cannot be overridden by accident. Callers can still override `accessibilityLabel`, `placeholderTextColor` and `textAlign`.
- No existing caller passes `style`, so there is no visible change today.

### 10. Uncontrolled inputs
- These were uncontrolled and lost their text on navigation. They are now controlled and reset on logout: profile email, vehicle make/model, vehicle year (driver application) and departure (create ride).

## Tests executed and actual results

| Check | Result |
|---|---|
| `npm run typecheck` (run after the changes and again after the final fix) | Passed, exit 0, no output |
| `npx expo export --platform android` (Metro bundle to a scratch folder, nothing written to the project) | Passed, exit 0; produced one Android Hermes bundle |
| `git diff` review | Done; found and fixed one cosmetic slip (a missing space in `type TabTarget =`), then re-ran typecheck |

**Not tested:** no app was launched on a device, emulator or web, and the project has no unit-test runner (and I was told not to install dependencies). So the behavior changes were verified only by type checking, a successful bundle and reading the diff. Specifically unverified at runtime:
- the Back-navigation flows,
- the Android hardware Back handler,
- the notice appearing on the booking screen,
- the language toggle on login.

## Changes to existing behavior

- Back on auth screens now ends at Login, never Home.
- Booking screen now shows the demo notice that was previously lost.
- Login screen now has a language toggle.
- Chat input stops at 1000 characters (it used to accept 1001).
- After login or signup the password field is empty if the user returns to the login screen.
- After a password reset the login password field is no longer pre-filled.
- Entered email, vehicle and departure text now persists while navigating inside a session.
- Android Back navigates in-app instead of closing the app, except on root screens and login.

## Remaining issues (not touched, per Phase 1 scope)

- RTL double flip: `direction: "rtl"` plus manual `row-reverse` inside `PageScroll` and the auth `ScrollView`. Still unverified on a device (audit bug 11).
- **Change Password from Security** still routes through the forgot flow and ends at Login without a real logout. Its state is no longer polluted, but the flow itself is unchanged.
- No auth guard: "logged in" is still just the screen name.
- Unlocalized fixture strings and 33 `Txt` usages without `rtl`.
- Logout dialog is still an absolute `View`, not a `Modal`.
- The `Back` header on the driver `requests` screen does not highlight a tab.
- Inconsistent password rules (6 characters for signup versus 12 for reset).
- Dependency items: `expo` 58.0.25 versus the expected ~58.1.0, `npm run web` missing dependencies, `expo-font` usage. The Android bundle also includes all vector-icon fonts.
- Architecture items (single-file `App.tsx`, 37 `useState`s, duplicated map and card markup, 61 hardcoded hex colors) are Phase 2 or later.

## Git diff summary

`git diff --stat` (tracked files): 2 files changed, 92 insertions(+), 39 deletions(-).

```
App.tsx            | 127 +++++++++++++++++++++++++++++++++++++----------------
src/components.tsx |   4 +-
```

Git warns that LF will be replaced by CRLF on these two files; that is a line-ending warning, not a content change. The `PHASE_1_REFACTORING_REPORT.md` file is untracked and not in the stat.

Stopped after Phase 1. Waiting for your approval before Phase 2.
