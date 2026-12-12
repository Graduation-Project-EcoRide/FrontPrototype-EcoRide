# Final device pass (Phase 6)

> **Closed on 2026-12-12 with the Android emulator results below.** The demo screens this pass tests are being replaced by the backend integration ([INTEGRATION_ROADMAP.md](INTEGRATION_ROADMAP.md), decision D9). The rows still empty here are run on the real app in Phase 12 of that roadmap.

One combined checklist for the manual run that Jest cannot do: layout, keyboards, hardware Back, screen readers, startup and speed. It joins the iPhone list in [DEVICE_CHECKS.md](DEVICE_CHECKS.md), the Android list in [ANDROID_CHECKLIST.md](ANDROID_CHECKLIST.md) and the Phase 4 measurements D1 to D9. Those two files stay as the sources; this one is the form to fill in. It is run **once, on the final commit**, after `expo@~58.1.0` was installed, so it covers the final dependencies.

- **iPhone (Amr):** Part 0, Part A, Part R, Part I, Part J, Part D.
- **Android phone (teammate):** Part 0, Part B, Part R, Part I, Part J, Part D, ideally on a low-end phone.

Result symbols: `P` pass, `F` fail, `-` not applicable. Put anything odd in Notes and take a screenshot of anything that looks wrong. Every `F` becomes a fix task: a test first where one is possible, one commit, and the UI parity golden stays unchanged unless the change is approved.

**Android columns filled from: Android emulator (Pixel 8, sdk_gphone64_x86_64, Android 17, API 37), Expo Go 58.0.6, commit cccec11. This is not a physical phone.** Part A results for Android are in its Notes column.

## Part 0. Setup (both phones)

1. Check out the same commit as the computer. Record it: commit `__________` (`git log -1 --oneline`).
2. Install **Expo Go** from the App Store or Google Play and update it to the latest version (the app is on Expo SDK 58).
3. On the computer: `npm install`, then `npm start`. Phone and computer on the same Wi-Fi. iPhone: scan the QR code with the Camera app. Android: scan it inside Expo Go.
4. Record the phone model and the OS version: ______________________ . The Expo Go version: ______ .
5. Run every part **twice: English, then Arabic**. The language toggle is on the Login screen and in Settings > Language.
6. Demo rules: any phone number of 7+ characters and any password of 6+ characters logs in. Sign-up and password reset need a strong password (12+ characters with upper and lower case, a number and a symbol, for example `Abcdefgh1234!`). Any 5 digits pass the OTP. Nothing is sent anywhere.
7. To see the performance monitor (Part D): open the Expo Go developer menu (iPhone: shake; Android: shake or the notification shortcut) and choose **Show Performance Monitor**.

## Part A. iPhone only (Amr)

Run in English, then Arabic. IDs in brackets refer to [SMOKE_TEST_CHECKLIST.md](SMOKE_TEST_CHECKLIST.md).

| # | Check | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| A1 | Sign-up with a weak password (`secret1`), then with `Abcdefgh1234!`. Then Login with a 6-character password and with an all-space password (A4, A7, A19) | The weak one shows the notice that names the 12+ rule and the screen stays; the strong one reaches OTP; the placeholder reads "12+ characters". Login accepts 6 characters and rejects the all-space password |  |  | Android emulator: EN P, AR P. Weak sign-up password shows the 12+ notice; strong one reaches OTP; Login takes 6 characters and rejects all spaces |
| A2 | Change password from Settings > Password & security (D11) | Save returns to **Security** with the notice; Back on Security goes to Settings; role, name and chat are unchanged; the Back arrow from the new-password step returns to Security |  |  | Android emulator: EN P, AR P. On-screen Back on the new-password step and Save both return to Security; role, name and chat unchanged |
| A3 | Forgot password from Login (A17, B5). Type a name on Sign up, go back, then log in (A13) | Forgot password ends on Login. Logging in does not rename the user; completing sign-up shows the entered name |  |  | Android emulator: EN P, AR P. Forgot password ends on Login; logging in does not rename; sign-up shows the typed name |
| A4 | Wallet top-up (D2, D3): `10` and `10.5`, then `0`, `-5` and text | `10` and `10.5` work; the others show "Enter a valid amount." / "أدخل مبلغاً صحيحاً." **Note which characters the decimal keypad offers** |  |  | Android emulator: EN P, AR P. 10 and 10.5 accepted; 0, -5, abc rejected. Keypad offers 0-9 , . - space (comma not typed) |
| A5 | Driver: Create a ride, seats (E4 to E6): blank, `0`, `abc`, then `1` and `3` | The first three show "Enter the number of seats (1 or more)." and the Arabic text; `1` and `3` work |  |  | Android emulator: EN P, AR P. blank, 0, abc rejected; 1 and 3 accepted |
| A6 | Driver application documents (E14, E15): add the same document twice, then the other one | The counter shows 1/2 after the same document twice, and 2/2 after the other |  |  | Android emulator: EN P, AR P. 1/2 after the same document twice, 2/2 after the other |
| A7 | Driver: Requests (E7) | The driver's Home tab is highlighted on Passenger requests; tapping it opens Driver home |  |  | Android emulator: EN P, AR P. Home tab highlighted on Requests; tapping it opens Driver home |
| A8 | **VoiceOver** on the logout dialog (H7): Settings > Log out, swipe through the items, then Cancel | Only the dialog's items are reachable; after Cancel everything is reachable again | | | |
| A9 | **VoiceOver** on the vehicle pills (Settings > Apply to drive) (E17) | Electric and Hybrid are announced as radio buttons with the selected one marked | | | |
| A10 | **Password manager (new in Phase 5).** Tap the password field on Sign up, and the two new-password fields on the reset step. Then the password field on Login | On Sign up and reset, iOS may offer **Strong Password** for the new-password fields. On Login it may offer a saved password; Expo Go has no associated domain, so absence at Login is not a failure. **Record what iOS offers on each field** | | | |
| A11 | Icons after the Phase 4 change and the Expo update (D8): look at every screen reachable from the tab bar and from Settings | No empty squares or missing icons anywhere |  |  | Android emulator: EN P, AR P. No missing icons on any screen visited |
| A12 | Language kept across logout (H): switch to Arabic, log out | Login opens in Arabic |  |  | Android emulator: EN -, AR P. Login opens in Arabic after logging out in Arabic |

## Part B. Android only (teammate)

The steps are the same as in [ANDROID_CHECKLIST.md](ANDROID_CHECKLIST.md) (DI-20), repeated here so there is one form. Run every row in English, then Arabic.

### B1. Hardware Back key (the Back button or gesture)

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| 1.1 | On Login, press Back | The app closes (leaves to the home screen) | P | P |  |
| 1.2 | Login > Sign up, press Back | Login | P | P |  |
| 1.3 | Sign up > OTP, press Back | Sign up | P | P |  |
| 1.4 | Login > Forgot password, press Back | Login | P | P |  |
| 1.5 | Forgot > OTP, press Back | Forgot (phone step) | P | P |  |
| 1.6 | Login > Forgot password > OTP > Verify (new-password step), press Back | **Login, never Home** | P | P | Goes to Login |
| 1.7 | Log in. On Home, Rides, Map and Settings (the root screens), press Back | The app closes | P | P | Home, Rides, Map, Settings all close the app |
| 1.8 | Settings > Help & support (or Wallet, History, Profile), press Back | Back to Settings; the app stays open | P | P | Wallet, History, Profile, Support |
| 1.9 | Settings > Log out (dialog open), press Back | The dialog closes; still on Settings | P | P |  |
| 1.10 | Log in. Settings > Password & security > Change password > Continue > OTP > Verify (new-password step), press Back | **Security** (not Login). Press Back again: Settings | P | P |  |
| 1.11 | Same path, but Save a strong new password (twice) | **Security** with a notice "Password reset previewed"; you are still signed in. Back: Settings | P | P | The preview notice is in English in the Arabic UI |

### B2. Keyboard in the auth screens and the Wallet

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| 2.1 | Login: tap the phone field, then the password field | Each field stays visible above the keyboard | P | P |  |
| 2.2 | Sign up: tap each of the three fields in turn | Each field stays visible above the keyboard | P | P |  |
| 2.3 | Login: tap a field to open the keyboard, then tap **Sign up** | Sign up opens. **Note whether the keyboard closes or stays open** | P | P | Sign up is under the keyboard until the screen is scrolled; scrolling works; tapping it closes the keyboard |
| 2.4 | Sign up: fill the form, **Continue**, then on OTP tap the 5 boxes | The number keyboard opens; typed digits fill the boxes left to right | P | P | Number keypad; digits fill left to right |
| 2.5 | OTP > Back > Sign up > Continue | OTP opens again; the timers restart at 60s and 5:00; the code is empty | P | P | Timers restart, code empty |
| 2.6 | Forgot password: phone > Continue > OTP > Verify | The two new-password fields stay visible above the keyboard | P | P |  |
| 2.7 | Log in. Wallet > tap the Amount field | The decimal keypad opens. Type `10.5`, tap "Add transfer evidence", then "Preview top-up request": the preview notice appears. **Note which characters the keypad offers** (a comma or other digits would be rejected as an invalid amount). Type `abc` if the keypad allows letters: "Enter a valid amount." | P | P | Decimal keypad: 0-9 , . - space |

### B3. Logout dialog and TalkBack

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| 3.1 | Settings > Log out | A confirmation dialog appears over the screen | P | P |  |
| 3.2 | Cancel | The dialog closes | P | P |  |
| 3.3 | Log out > confirm | Login; the language is kept | P | P |  |
| 3.4 | Turn **TalkBack** on (Settings > Accessibility). Open the Log out dialog and swipe through the items | Only the dialog's items can be reached (title, text, Log out, Cancel), **not the Settings rows behind it** | - | - | Needs a physical device: TalkBack starts on the emulator but its focus could not be driven with adb. With the dialog open the UI tree held only dialog items |
| 3.5 | TalkBack on: Settings > Apply to drive, move over the vehicle pills | Electric and Hybrid are announced as radio buttons with the selected one marked | - | - | Needs a physical device for speech. The pills are exposed as RadioButton with the selected one marked (EN and AR) |

### B4. Password autofill (new in Phase 5)

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| 4.1 | Tap the password field on Sign up, and the two new-password fields on the reset step | Android may offer to suggest a password (Google or the phone's password manager) for the new-password fields. **Record what is offered** | - | - | Recorded: nothing offered (no saved passwords or account on the emulator) |
| 4.2 | Tap the password field on Login | It may offer a saved password. **Record what is offered**; absence is not a failure | - | - | Recorded: nothing offered |

## Part R. Regression walk (both phones)

A fast walk through the main flows, in English and in Arabic. It is a sample of sections A to H of [SMOKE_TEST_CHECKLIST.md](SMOKE_TEST_CHECKLIST.md); the automated suite already covers the exact steps, so here you are looking for what only a phone shows (layout, taps, keyboards, animation).

| # | Walk | Expected | iPhone EN | iPhone AR | Android EN | Android AR | Notes |
|---|---|---|---|---|---|---|---|
| R1 | Sign up > OTP > Home (A) | Reaches Home with the name you typed |  |  | P | P |  |
| R2 | Log in > Home > search a ride > ride details > Booking preview (C) | Every screen opens; the preview notice shows |  |  | P | P |  |
| R3 | Open the four tabs (Home, Rides, Map, Settings), then Alerts (the bell) and History (from Settings) (G) | Each screen opens; the tab bar highlights the right tab |  |  | P | P |  |
| R4 | Wallet > top-up preview; Profile > edit; Support > send; Security (D) | Notices appear; nothing is sent |  |  | P | P |  |
| R5 | Settings > switch to Driver > Driver home > Create a ride > Requests (E) | Driver screens open; the driver's tab bar shows |  |  | P | P |  |
| R6 | Chat: send a message, type a long one (F) | The bubble appears on the correct side; the character limit holds |  |  | P | P | Limit holds at 1000/1000 |
| R7 | Log out and log in again (H) | Everything typed before is cleared; the language is kept |  |  | P | P | Typed text cleared, language kept |

## Part I. Arabic layout (both phones)

Switch to Arabic and check each item. Correct means mirrored **once**. Android right-to-left has never been checked on a device.

| # | What to check | Correct RTL looks like | iPhone | Android | Notes |
|---|---|---|---|---|---|
| I1 | Header: back arrow position | Arrow on the right, bell on the left |  | P |  |
| I2 | Bottom tab bar order | First tab (Home) on the right |  | P |  |
| I3 | Home greeting row | Greeting on the right, bell on the left |  | P |  |
| I4 | Ride card: avatar and chip | Avatar on the right, chip on the left |  | P |  |
| I5 | Settings row: icon, text, chevron | Icon on the right, chevron (pointing left) on the left |  | P |  |
| I6 | Auth header: title and back arrow | Title right-aligned, back arrow on the right |  | P |  |
| I7 | Form fields: text alignment and placeholder | Right-aligned |  | P |  |
| I8 | Info rows and button rows inside scrolling screens | Label on the right, value on the left |  | P |  |
| I9 | Arabic text in rows (the Home booking rating line, a driver ride line) | Right-aligned |  | P |  |
| I10 | Chat bubbles | Mine on the left, the other person's on the right |  | P | The send arrow icon is not mirrored |

Also check that numbers and names keep their order inside Arabic text (for example `12.50 JOD`, `+962 ...`, `Alex M.`).

## Part J. Startup and stability (both phones)

| # | Steps | Expected | iPhone | Android | Notes |
|---|---|---|---|---|---|
| J1 | Close Expo Go completely and open the app again (cold start) | No red screen or crash; icons appear (note if they pop in late) |  | P | 3 timed cold starts: no red screen, icons present |
| J2 | Rotate the phone, send the app to the background, return | State is kept; no crash |  | P | Orientation is locked to portrait; text kept after background and return |
| J3 | Focus fields in the lower half of each form (Wallet amount, Support description, Create a ride, Driver apply) | The field stays visible above the keyboard |  | P | Wallet, Support, Create a ride, Driver apply, Chat (EN and AR) |

## Part D. Measurements only a device can give (both phones)

Ideally one low-end Android phone as well as the iPhone. The method is described in [PERFORMANCE.md](PERFORMANCE.md). Numbers on a phone running Expo Go (development mode) are slower than a release build: compare screens with each other, not with a store app.

| # | What to do | What to record | iPhone | Android | Notes |
|---|---|---|---|---|---|
| D1 | Cold start: close Expo Go, open the app, and time (stopwatch) from the first tap to a usable Login screen. Then a warm start: switch away and back. Three runs each | Seconds, cold and warm |  | cold 16.6 / 29.0 / 19.4 s; warm 1.7 / 4.9 / 2.9 s | emulator, relative only; Expo Go development mode, about 1 s timing resolution |
| D2 | Cold start: watch when the icons appear on the first screen | Appear with the screen / pop in late |  | with the screen | emulator, relative only |
| D3 | Type fast in the longest forms: Sign up (full name), Create a ride, Driver apply, Support description | Smooth / slight lag / clearly laggy; the longest form |  | not judged | emulator, relative only; injected typing lost the tail of some strings, also once in a native Android field, so check by hand on a phone |
| D4 | With the performance monitor on, switch tabs and open screens back and forth for 30 seconds | Lowest JS and UI frame rate seen |  | lowest seen: JS 32 fps, UI 58 fps | emulator, relative only; 68 tab switches in 32 s, 4 samples |
| D5 | Open the OTP screen and leave it for one full minute with the monitor on | JS frame rate while the timers tick |  | JS 54-60 fps, UI 54-59 fps | emulator, relative only; 3 samples |
| D6 | Chat: send messages to reach 50 (and 200 if you have the patience); type and scroll | Smooth / slight lag / clearly laggy, at 50 and at 200 |  | 50 of 50 messages added; smoothness not judged | emulator, relative only; 200 not run |
| D7 | Installed app size and over-the-air update size | **Not measured on a build** (decided: no EAS). The Android export is 2.00 MB and is the proxy | - | - | |
| D8 | Look at every screen: tabs, Settings, Wallet, Chat, ride details, driver screens | Every icon shows; no empty squares or missing glyphs |  | all icons show | emulator |
| D9 | Open the heaviest screens: Home, Settings, searched Rides, the logout dialog | Open without a visible delay (note the screen and the phone if there is one) |  | searched Rides, Settings, Home, logout dialog all drawn within 0.9 s | emulator, relative only |

## Results

- iPhone model and iOS version: ______________  Expo Go: ______
- Android model and version: Android emulator (Pixel 8, sdk_gphone64_x86_64, Android 17, API 37)  Expo Go: 58.0.6
- Failures (ID, a short note, screenshots): Android emulator: no checklist row failed. One bug outside these rows (smoke checklist A11): on the OTP screen "Resend code" shows twice once the resend timer reaches 0 (EN `OTP-resend_EN.png`, AR `OTP-resend_AR.png`).
- Anything surprising that is not on this list: Android emulator: preview notices stay in English in the Arabic UI; the chat send arrow is not mirrored; "1 local messages".
- Date of the run and the commit tested: Android emulator, 2026-12-02 to 2026-12-03, cccec11
