# EcoRide Android Checklist (DI-20)

A short run on a **physical Android phone** with Expo Go. The app was checked on an iPhone only; the automated tests are a simulation and cannot judge layout, keyboard or the hardware Back key. This list covers what only an Android device can show. The full list with every step is in [SMOKE_TEST_CHECKLIST.md](SMOKE_TEST_CHECKLIST.md); the IDs below are the same.

## Setup

1. Install **Expo Go** from the Play Store.
2. Put the phone on the same Wi-Fi as the computer that runs the project.
3. On the computer: `npm start`, then scan the QR code with Expo Go.
4. Write down the phone model and the Android version.
5. Run every part **twice**: English, then Arabic (the toggle is on the Login screen and in Settings > Language).

Demo rules: any phone of 7+ characters and any password of 6+ characters logs in. Sign up needs a strong password (12+ characters with upper and lower case, a number and a symbol, for example `Abcdefgh1234!`), the same rule as the password reset. Any 5 digits pass OTP. Nothing is sent anywhere.

Result column: `P` pass, `F` fail, `-` not applicable. Put anything odd in Notes, and take a screenshot of anything that looks wrong.

## Part 1. Hardware Back key (the Android Back button or gesture)

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| 1.1 | On Login, press Back | The app closes (leaves to the home screen) | | | |
| 1.2 | Login > Sign up, press Back | Login | | | |
| 1.3 | Sign up > OTP, press Back | Sign up | | | |
| 1.4 | Login > Forgot password, press Back | Login | | | |
| 1.5 | Forgot > OTP, press Back | Forgot (phone step) | | | |
| 1.6 | Login > Forgot password > OTP > Verify (new-password step), press Back | **Login, never Home** | | | |
| 1.7 | Log in. On Home, Rides, Map and Settings (the root screens), press Back | The app closes | | | |
| 1.8 | Settings > Help & support (or Wallet, History, Profile), press Back | Back to Settings; the app stays open | | | |
| 1.9 | Settings > Log out (dialog open), press Back | The dialog closes; still on Settings | | | |
| 1.10 | Log in. Settings > Password & security > Change password > Continue > OTP > Verify (new-password step), press Back | **Security** (not Login). Press Back again: Settings | | | |
| 1.11 | Same path, but Save a strong new password (for example `Abcdefgh1234!`, twice) | **Security** with a notice "Password reset previewed"; you are still signed in. Back: Settings | | | |

## Part 2. Keyboard in the auth screens

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| 2.1 | Login: tap the phone field, then the password field | Each field stays visible above the keyboard | | | |
| 2.2 | Sign up: tap each of the three fields in turn | Each field stays visible above the keyboard | | | |
| 2.3 | Login: tap a field to open the keyboard, then tap **Sign up** | Sign up opens. **Note whether the keyboard closes or stays open** | | | |
| 2.4 | Sign up: fill the form, **Continue**, then on OTP tap the 5 boxes | The number keyboard opens; typed digits fill the boxes left to right | | | |
| 2.5 | OTP > Back > Sign up > Continue | OTP opens again; the timers restart at 60s and 5:00; the code is empty | | | |
| 2.6 | Forgot password: phone > Continue > OTP > Verify | The two new-password fields stay visible above the keyboard | | | |
| 2.7 | Log in. Wallet > tap the Amount field | The decimal keypad opens. Type `10.5`, tap "Add transfer evidence", then "Preview top-up request": the preview notice appears. **Note which characters the keypad offers** (a comma or other digits would be rejected as an invalid amount). Type `abc` if the keypad allows letters: "Enter a valid amount." | | | |

## Part 3. Logout dialog

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| 3.1 | Settings > Log out | A confirmation dialog appears over the screen | | | |
| 3.2 | Cancel | The dialog closes | | | |
| 3.3 | Log out > confirm | Login; the language is kept | | | |
| 3.4 | Turn **TalkBack** on (Settings > Accessibility). Open the Log out dialog and swipe through the items | Only the dialog's items can be reached (title, text, Log out, Cancel), **not the Settings rows behind it** | | | |

## Part 4. Arabic layout (section I)

Switch to Arabic and check each item. Correct means mirrored **once**.

| # | What to check | Correct RTL looks like | Result | Notes |
|---|---|---|---|---|
| I1 | Header: back arrow position | Arrow on the right, bell on the left | | |
| I2 | Bottom tab bar order | First tab (Home) on the right | | |
| I3 | Home greeting row | Greeting on the right, bell on the left | | |
| I4 | Ride card: avatar and chip | Avatar on the right, chip on the left | | |
| I5 | Settings row: icon, text, chevron | Icon on the right, chevron (pointing left) on the left | | |
| I6 | Auth header: title and back arrow | Title right-aligned, back arrow on the right | | |
| I7 | Form fields: text alignment and placeholder | Right-aligned | | |
| I8 | Info rows and button rows inside scrolling screens | Label on the right, value on the left | | |
| I9 | Arabic text in rows (the Home booking rating line, a driver ride line) | Right-aligned | | |
| I10 | Chat bubbles | Mine on the left, the other person's on the right | | |

Also check that numbers and names keep their order inside Arabic text (for example `12.50 JOD`, `+962 ...`, `Alex M.`).

## Part 5. Startup and stability (section J)

| # | Steps | Expected | Result | Notes |
|---|---|---|---|---|
| J1 | Close Expo Go completely and open the app again (cold start) | No red screen or crash; icons appear (note if they pop in late) | | |
| J2 | Rotate the phone, send the app to the background, return | State is kept; no crash | | |
| J3 | Focus fields in the lower half of each form (Wallet amount, Support description, Create a ride, Driver apply) | The field stays visible above the keyboard | | |

## Results

- Phone and Android version: ______________
- Failures (ID and a short note, with screenshots): 
- Anything surprising that is not on this list: 
