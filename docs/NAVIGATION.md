# Navigation

How screens are opened and left in the app. There is no navigation library: `NavigationProvider` ([src/state/NavigationContext.tsx](../src/state/NavigationContext.tsx)) holds `screen`, `history` and `notice`, and [src/navigation/routes.ts](../src/navigation/routes.ts) describes every screen. This table was generated from those two files and from the navigation calls in `src/`; update it when a screen or a transition changes.

## Screens

| Screen | Kind | Header title (EN / AR) | Back arrow | Tab bar | Hardware Back (Android) | Opened from (code that navigates here) |
|---|---|---|---|---|---|---|
| login | auth | EcoRide (default) | no | no | not handled: the OS leaves the app | app start, logout, back() from sign up or forgot, ForgotView (replaceWith) |
| signup | auth | EcoRide (default) | no | no | back() | LoginView (go) |
| otp | auth | EcoRide (default) | no | no | back() | ForgotView (go), SignupView (go) |
| forgot | auth | EcoRide (default) | no | no | back() | LoginView (go), OtpView (replaceWith), SecurityScreen (go) |
| home | tab (root) | EcoRide (default) | no | yes | not handled: the OS leaves the app | LoginView (replaceWith), OtpView (replaceWith), SettingsScreen (replaceWith), bottom tab bar (passenger tabs) |
| rides | tab (root) | EcoRide (default) | no | yes | not handled: the OS leaves the app | BookingScreen (tabTo), HomeScreen (tabTo), bottom tab bar (passenger tabs) |
| map | tab (root) | EcoRide (default) | no | yes | not handled: the OS leaves the app | bottom tab bar (driver tabs), bottom tab bar (passenger tabs) |
| settings | tab (root) | EcoRide (default) | no | yes | not handled: the OS leaves the app | bottom tab bar (driver tabs), bottom tab bar (passenger tabs) |
| driverHome | tab (root) | EcoRide (default) | no | yes | not handled: the OS leaves the app | LoginView (replaceWith), SettingsScreen (replaceWith), bottom tab bar (driver tabs) |
| requests | tab (root) | Passenger requests / طلبات الركاب | no | yes (highlights driverHome) | not handled: the OS leaves the app | DriverHomeScreen (tabTo) |
| rideDetail | stack | Ride details / تفاصيل الرحلة | yes | no | back() | RidesScreen (go) |
| booking | stack | Booking preview / معاينة الحجز | yes | no | back() | RideDetailScreen (go) |
| wallet | stack | Wallet / المحفظة | yes | no | back() | AlertsScreen cards (go(target)), BookingScreen (go), DriverHomeScreen (go), HomeScreen (go), SettingsScreen (go) |
| alerts | stack | Notifications / الإشعارات | yes | no | back() | AppShell (go), DriverHomeScreen (go), HomeScreen (go), SettingsScreen (go) |
| profile | stack | Personal information / المعلومات الشخصية | yes | no | back() | SettingsScreen (go), ChangePhoneScreen (back after success) |
| security | stack | Password & security / كلمة المرور والأمان | yes | no | back() | SettingsScreen (go) |
| changePassword | stack | Change password / تغيير كلمة المرور | yes | no | back() | SecurityScreen (go) |
| changePhone | stack | Change phone number / تغيير رقم الهاتف | yes | no | back() | ProfileScreen (go) |
| deleteAccount | stack | Delete account / حذف الحساب | yes | no | back() | SecurityScreen (go) |
| support | stack | Help & support / المساعدة والدعم | yes | no | back() | AlertsScreen cards (go(target)), SettingsScreen (go) |
| history | stack | Ride history / سجل الرحلات | yes | no | back() | HomeScreen (go), SettingsScreen (go) |
| driverApply | stack | Become a driver / انضم كسائق | yes | no | back() | AlertsScreen cards (go(target)), SettingsScreen (go) |
| offerRide | stack | Create a ride / إنشاء رحلة | yes | no | back() | DriverHomeScreen (go) |
| chat | stack | Messages / الرسائل | yes | driver role only | back() | AlertsScreen cards (go(target)), DriverHomeScreen (go), HomeScreen (go), MapScreen (go), bottom tab bar (driver tabs) |

- **auth**: shown before sign-in, with no app header and no tab bar. One `AuthScreen` component draws login, sign up, OTP and forgot password.
- **tab (root)**: a root screen with no back arrow. `requests` is a root screen with no tab of its own, so the driver's Home tab is shown as selected (`highlightTab`, DI-09).
- **stack**: opened from another screen; the header has a back arrow. `chat` shows the tab bar only for the driver role.

## Actions

| Action | What it does |
|---|---|
| `go(next, notice?)` | Pushes the current screen onto `history` and opens `next`. The notice is cleared, or set to `notice`. |
| `replaceWith(next, notice?)` | Opens `next` as the new root: `history` is cleared. Used for sign-in, OTP success, the end of the reset flow and the role switch. |
| `tabTo(tab)` | Opens a tab screen as a root: `history` is cleared. |
| `back()` | Goes to the last screen in `history`. With an empty `history`: an auth screen goes to Login and resets the password-reset fields; any other screen goes to the role's home (Driver home or Home). Leaving `forgot` also resets those fields. |
| `showNotice(message)`, `clearNotice()` | Set or clear the message under the header. Every navigation action clears it unless it is given a notice. |

## Android hardware Back

One subscription for the whole app (`useAndroidBack`, see [src/shell/AppShell.tsx](../src/shell/AppShell.tsx)). In this order:

1. The logout dialog is open: close it. Stay on the screen.
2. The screen is Login: not handled, so the OS leaves the app.
3. An auth screen or a stack screen: `back()`.
4. Otherwise (a root screen): not handled, so the OS leaves the app.

Tests: sections B, G, H and N of the smoke suite.

## Change password, change phone, delete account (integration Phase 3)

These are ordinary stack screens opened from Security (`changePassword`, `deleteAccount`) and Personal information (`changePhone`). Each does its server calls itself and returns with `back()` plus a notice. Change password and Change phone keep the user signed in with the new token the server gives; Delete account ends the session. The earlier reset-flow detour (`resetReturn`, `restoreStack`) no longer exists: the logged-out Forgot-password flow always ends on Login.

