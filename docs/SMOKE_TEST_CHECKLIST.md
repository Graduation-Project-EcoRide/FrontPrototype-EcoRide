# EcoRide Smoke Test Checklist (Phase 0 baseline)

Run this on the **current** app (Phase 1 code, before any Phase 2 change) and record results. Re-run the full list after every Phase 2 sub-phase and compare to this baseline.

- Device / emulator: ______________  OS version: ______  Date: ______
- Start: `npm start`, open on Android (iOS if available). Run **every section twice**: English, then Arabic (switch language from the login screen or Settings → Language).
- Result column: `P` pass, `F` fail, `-` not applicable. Put anything unexpected in Notes. "Expected" is what the code does today, including known quirks. A quirk is not a failure at baseline, but record it.
- **Sign-in is real since integration Phase 1** (docs/INTEGRATION_ROADMAP.md). Run the backend on the test database (`DB_NAME=ecoride_test npm run dev` in `code/backend`; codes appear in its log) and set `EXPO_PUBLIC_API_BASE_URL` (README, Backend). Phones are Jordanian mobiles (`07XXXXXXXX`); a new password is 8-64 characters with a letter and a digit (for example `Passw0rd1`); seed accounts use `Test@1234` (for example `0791000003`). In Jest the backend is the mock route table. The other sections still describe demo screens until their integration phase.

## A. Authentication

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| A1 | Launch the app | Login screen on a green background, EcoRide brand, **language toggle visible at the bottom** | | | |
| A2 | Tap the language toggle on login | Whole screen switches language; text and fields right-aligned in Arabic; toggle label flips | | | |
| A3 | Login with empty fields | Notice: enter your Jordanian mobile number and your password; nothing is sent | | | |
| A4 | Login with a seed account (`0791000003`, `Test@1234`) | Home of the account's last mode; greeting shows the backend's name; the session is kept | | | |
| A5 | Log out (section H), return to login | Password field is empty | | | |
| A6 | Sign up with a 1-character name | Notice: enter your name, a Jordanian mobile and a valid password; nothing is sent | | | |
| A7 | Sign up with a valid name, a new `07` number and `Passw0rd1` | A code is sent (backend log); OTP screen | | | |
| A8 | OTP: type letters | Letters ignored; only digits appear | | | |
| A9 | OTP: Verify with fewer than 5 digits | Notice: enter the 5-digit code | | | |
| A10 | OTP: wait and watch the timers | "Resend available in Ns" counts down from the server's wait (60); "Code expires in 5:00" counts down | | | |
| A11 | OTP: at 0 seconds of resend | "Resend code" appears; tapping asks the server for a new code, restarts both timers and shows "A new code was sent" | | | |
| A12 | OTP: let expiry reach 0:00, then Verify | Notice that the code expired; no navigation | | | |
| A13 | OTP: enter the code from the backend log (sign-up) and Verify | Signed in; Home; the entered name appears in the greeting | | | |
| A13b | Resend while the server says "too soon" | The wait restarts from the server's seconds, with a notice | | | |
| A14 | Forgot password: empty phone, Continue | Notice: enter a valid Jordanian mobile number | | | |
| A15 | Forgot password: valid phone, Continue, a 5-digit code, Verify | A code is sent; "Set a new password" screen (the code is checked with the new password) | | | |
| A16 | New password without a digit, or a mismatched confirmation, Save | Notice about the rule (8-64, a letter and a digit) and matching; stays on screen | | | |
| A17 | New password `Abcdefgh1234!` twice, Save | Password reset on the server; Login with "Your password was changed" | | | |
| A18 | After A17, look at the login password field | Empty (not pre-filled with the new password) | | | |
| A19 | Sign up with a password without a digit (for example `secretpassword`) | Notice; stays on Sign up. The placeholder reads "8+ characters, a letter and a digit" | | | |
| A20 | Login with a wrong password | "Wrong phone number or password" with the attempts left before the lock | | | |
| A21 | Five wrong passwords | Sign-in locked: a code is sent and the OTP screen opens; the code unlocks sign-in and returns to Login | | | |
| A22 | Login to a suspended or banned account | The reason is shown; stays on Login | | | |
| A23 | Sign up with a registered phone | "Already registered. Log in instead"; stays on Sign up | | | |
| A24 | Sign-up OTP with a wrong code | "The code is wrong or has expired"; stays on OTP | | | |
| A25 | Reset with a wrong code | Back to the OTP step with the message, the code field empty | | | |
| A26 | Login with `+962 79 000 0000` | Accepted; sent as `+962790000000` | | | |
| A27 | Login without a connection (backend stopped) | "Cannot reach the EcoRide server"; stays on Login | | | |
| A28 | Log out | The server is told; the stored session is forgotten (reopening the app shows Login) | | | |

## B. Back behavior in auth (in-app arrow and Android hardware Back)

Test each with **both** the on-screen arrow and the Android Back button.

| # | From | Expected destination | Arrow | HW Back | Notes |
|---|---|---|---|---|---|
| B1 | Sign up | Login | | | |
| B2 | OTP (from sign up) | Sign up | | | |
| B3 | Forgot (phone step) | Login | | | |
| B4 | OTP (from forgot) | Forgot | | | |
| B5 | Forgot password **from Login**, new-password step (after OTP) | **Login, never Home** (the Change-password flow from Security returns to Security instead, D11) | | | |
| B6 | Login | Arrow: none. HW Back: leaves the app | | | |

## C. Passenger flow

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| C1 | Home | Greeting, balance card 12.50 JOD, two booked rides (Alex M. Pending, Sam K. Booked), bell icon with dot | | | |
| C2 | Home: Pending ride, "Chat after acceptance" | Disabled | | | |
| C3 | Home: Booked ride, "Message driver" | Opens Messages | | | |
| C4 | Home: Cancel on a ride | Notice "Cancellation preview…" | | | |
| C5 | Home: "Charge account" / "View all" / "View ride history" | Wallet / History / History | | | |
| C6 | Home: "Find a ride" | Rides tab | | | |
| C7 | Rides: Search with one field empty | Notice: add both locations | | | |
| C8 | Rides: Search with both filled | Notice "Showing sample rides"; 3 ride cards appear | | | |
| C9 | Open a ride | Ride details: driver, route, seats, fare | | | |
| C10 | Ride details: switch Wallet / Cash | Selection highlights | | | |
| C11 | Ride details: "Preview join request" | Booking screen **with the notice "Join request preview; no booking was submitted"** | | | |
| C12 | Booking: payment line | Shows the chosen method | | | |
| C13 | Booking: "Open wallet", then Back | Wallet, then Booking | | | |
| C14 | Booking: "Back to rides" | Rides tab | | | |
| C15 | Map tab (passenger) | "Trip map", illustrative canvas, tracking status Unavailable | | | |
| C16 | (replaced by the real notifications: see section U below) | | | | |
| C17 | History | 3 sample entries | | | |

## D. Wallet, profile, support, security, settings

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| D1 | Wallet: "Request withdrawal" | The withdrawal form opens (amount, full legal name, CliQ alias); see section W | | | |
| D2 | Wallet: "Send top-up request" with an empty form | Notice about the amount (1.00 to 500.00 JOD); nothing is sent | | | |
| D3 | Wallet: fill the top-up form (amount, reference, date and time, screenshot) and send | "Top-up request sent. It is waiting for review"; the request is in the activity list as waiting for review | | | |
| D4 | Settings → profile card | Personal information screen | | | |
| D5 | Profile: type a new name (do not Save), go Back, reopen | **The typed name is kept**, and nothing was sent | | | |
| D6 | Profile: type a new name, Save, go Back | "Profile updated"; Settings shows the new name (kept by the server) | | | |
| D7 | Support: description under 8 characters | Notice asks for details | | | |
| D8 | Support: pick a category, valid text, preview | Notice "Support request previewed" | | | |
| D9 | Security: look at the options | Change password, Log out on all devices and Delete account; no two-factor switch and no sessions list | | | |
| D10 | Security: "Log out on all devices", Cancel, then again and confirm | A confirmation first; confirming ends every session and opens Login with the notice | | | |
| D11 | Security: Change password: current, new, confirm, Save | The server changes it; **stays signed in** with the new token; back on **Security** with "Password changed"; role, name and chat survive | | | |
| D12 | Settings → Language row | Language flips; screen stays on Settings | | | |
| D13 | Settings → Location services | Notice | | | |
| D14 | Settings rows: Wallet, History, Notifications, Password & security, Help | Each opens the right screen | | | |

## E. Driver flow

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| E1 | Settings → "Switch role" | Driver home; tab bar becomes Home / Messages / Map / Settings (teal header colors) | | | |
| E2 | Driver home | Wallet reserve 124.50 JOD, sample ride, create-ride button | | | |
| E3 | "Create new ride" | Create a ride screen | | | |
| E4 | Create ride: preview with empty fields | Notice: add start and destination | | | |
| E5 | Create ride: fill start, destination, departure, seats; open Back and return | **Departure and other typed values are kept** | | | |
| E6 | Create ride: preview with both filled | Notice "Ride preview saved locally"; driver home chip changes to "Local preview" | | | |
| E7 | Driver home: "Manage requests" / "Manage" | Passenger requests; **the driver's Home tab is highlighted** (changed in Phase 3-6, was: no tab highlighted) | | | |
| E8 | Requests: Preview accept / Reject | Notices only | | | |
| E9 | Driver home: "Open accepted-ride messages" / Messages tab | Chat; tab bar visible | | | |
| E10 | Driver Map tab | "Active ride" canvas, sample passenger, three buttons with notices | | | |
| E11 | Map: "Message passenger" | Chat | | | |
| E12 | Settings → "Apply to drive" | Application form | | | |
| E13 | Apply: type make and year, leave and return | **Values are kept** | | | |
| E14 | Apply: preview with no docs or terms | Notice asks for both | | | |
| E15 | Apply: tap both document boxes, accept terms, preview | Counter reaches 2/2; notice "not submitted" | | | |
| E16 | Switch role back to passenger | Passenger home | | | |

## F. Chat

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| F1 | Open chat | Two seeded messages; the apostrophe style is the curly `’` | | | |
| F2 | Send an empty message | Nothing happens | | | |
| F3 | Send "hello" | Bubble appears on the "mine" side; counter shows `0/1000 · 1 local messages`; notice "Message added" | | | |
| F4 | Paste more than 1000 characters | Input stops at **1000**; counter never exceeds 1000/1000 | | | |

## G. Notifications, tabs and screen transitions

For each screen, open it and press the on-screen back arrow, then the Android Back button. Fill in where you actually landed.

| # | Screen (how opened) | Expected Back destination | Arrow | HW Back |
|---|---|---|---|---|
| G1 | Ride details (from search) | Rides | | |
| G2 | Booking (from ride details) | Ride details | | |
| G3 | Wallet (from Home) | Home | | |
| G4 | Wallet (from Settings) | Settings | | |
| G5 | Notifications (from bell) | Previous screen | | |
| G6 | History | Previous screen | | |
| G7 | Profile / Security / Support | Settings | | |
| G8 | Driver apply | Settings | | |
| G9 | Create ride | Driver home | | |
| G10 | Chat (passenger) | Previous screen | | |
| G11 | Chat (driver tab) | Driver home (tab screen, no history) | | |
| G12 | Home, Rides, Map, Settings, Driver home, Requests (root screens) | Arrow: none. HW Back: leaves the app | | |
| G13 | Each tab in the bottom bar | Opens that tab and clears history | | |

## H. Logout

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| H1 | Settings → Log out | Confirmation dialog | | | |
| H2 | HW Back while the dialog is open | Dialog closes, still on Settings | | | |
| H3 | Cancel | Dialog closes | | | |
| H4 | Log out → confirm | Login screen; **language is kept** | | | |
| H5 | Log in again as before | Role is passenger; chat has only the 2 seeded messages; search, pickup, drop-off, vehicle, the profile name draft and departure fields are empty; booked-ride and wallet screens show defaults | | | |
| H6 | Log out while in driver mode, log in | Passenger home, not driver | | | |
| H7 | Turn on VoiceOver (iPhone) or TalkBack (Android). Settings → Log out, then swipe through the items | Only the dialog's items can be reached (title, text, Log out, Cancel), **not the Settings rows or the tab bar behind it**. After Cancel everything is reachable again (added in Phase 3-7) | | | |

## I. RTL layout (Arabic) – decides the double-flip question

In Arabic, check each screen and note whether things are mirrored **once** (correct), unmirrored, or mirrored back. Screenshots help.

| # | What to check | Correct RTL looks like | Result | Notes |
|---|---|---|---|---|
| I1 | Header (outside scroll): back arrow position | Arrow on the right, bell on the left | | |
| I2 | Bottom tab bar order | First tab (Home) on the right | | |
| I3 | Home greeting row | Greeting on the right, bell on the left | | |
| I4 | Ride card: avatar and chip positions | Avatar on the right, chip on the left | | |
| I5 | Settings row: icon / text / chevron | Icon on the right, chevron (pointing left) on the left | | |
| I6 | Auth header: title and back arrow alignment | Title right-aligned, back arrow on the right | | |
| I7 | Form fields: text alignment and placeholder | Right-aligned | | |
| I8 | Rows with `row-reverse` inside scroll content (info rows, button rows) | Label on the right, value on the left | | |
| I9 | Arabic text in rows without the `rtl` prop (e.g. Home booking rating line "المقاعد…", driver ride "3 مقاعد…") | Right-aligned (known gap if left-aligned) | | |
| I10 | Chat bubbles | Mine on the left, others on the right in Arabic | | |

**If I3–I8 show scroll-content rows going the wrong direction while the header and tabs look right, the double flip is confirmed.**

## J. Startup and stability

| # | Steps | Expected | Result | Notes |
|---|---|---|---|---|
| J1 | Cold start | No red screen or crash; icons appear (note if they pop in late) | | |
| J2 | Rotate / background and return | State preserved, no crash | | |
| J3 | Keyboard: focus fields in the lower half of each form | Field remains visible (note Android vs iOS) | | |

## Summary of baseline results

- Total checks: ____  Passed: ____  Failed: ____  Quirks recorded: ____
- Failures to triage (ID and short note): 
- RTL double flip confirmed? Yes / No / Partly (describe): 

## UI parity (automated only, section L)

`__tests__/smoke/L_ui_parity.test.tsx` renders 25 screens in English and Arabic and compares a hash of each rendered element tree (styles flattened, accessibility props included) with `__tests__/smoke/L_ui_parity.golden.json`. It runs with the rest of `npm run test:smoke` (or alone with `npm run test:parity`). It proves the same elements, styles and accessibility props are rendered; it does not replace the manual checks above, because it cannot see real layout, fonts or icon drawing.

**The golden file never changes silently.** A normal run only compares, and a changed, missing or stale entry fails the test. To change it on purpose:

1. Run `npm run test:parity:update`. It prints exactly which screens and languages changed, were added or removed.
2. Send that list to Amr. Do not commit the golden file until Amr approves it.
3. To see *what* changed on a screen, set `PARITY_DUMP_DIR` (PowerShell: `$env:PARITY_DUMP_DIR="C:\tmp\after"`) and run `npx jest __tests__/smoke/L_ui_parity` once on the last good commit and once on the change; each screen is written as JSON, and the two folders can be diffed.

## Draft persistence (automated only, section M)

`__tests__/smoke/M_draft_persistence.test.tsx` pins how typed values are kept: they survive leaving a screen and coming back (the name being edited, the ride form, the vehicle make and year, the top-up amount, the support text, the chat draft, pick-up and drop-off, the Sign up name and password), the OTP code and the reset passwords are cleared by design, and logout resets all of them (M11). It runs with the rest of `npm run test:smoke`. Nothing in it needs a device.

## U. Live connection and notifications (integration Phase 2; automated in Jest, and checked on a device)

Needs the backend on the test database (README, Backend). Notifications are caused through the API as the seed admins.

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| U1 | Log in; watch the backend log | The app opens one Socket.io connection with the token; logging out closes it | | | |
| U2 | Submit a top-up as a user (`POST /wallet/topups`) and reject it as `finance` (`POST /admin/finance/topups/{id}/reject` with `AMOUNT_MISMATCH` and a note) while the app is open on Home | The bell gets an orange dot within a second, without any refresh | | | |
| U3 | Open Notifications | The rejection is listed in the language in use with its reason as text (not a code), marked "New"; the list says it shows what arrived since the app opened | | | |
| U4 | Tap the card, then go back to Home | Opens the Wallet; after leaving the list the dot is gone | | | |
| U5 | With no notification yet, open Notifications | "No notifications yet" | | | |
| U6 | Revoke the session (`POST /auth/logout-all` with the user's token) | The app returns to Login with "Your session ended" | | | |
| U7 | Open the app in the morning, afternoon and evening (Jordan time) | "Good morning," / "Good afternoon," / "Good evening," (Arabic: صباح الخير، before noon, مساء الخير، after) | | | |
| U8 | Send a `MAINTENANCE` broadcast as the super admin | A banner on Home and Driver home until "Dismiss"; the notification stays in the list | | | |

## V. Account (integration Phase 3; automated in Jest, and checked on a device)

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| V1 | Settings as an approved driver: Switch role, and back | The backend keeps the mode (it is the same after a restart); a user without an approved driver profile has no role row | | | |
| V2 | Personal information: Add a photo from the library (the crop screen appears), then Remove | The picture shows in Settings and here (private image, loaded with the token); Remove brings back the initials; a GIF or a file over 5 MB is refused on the phone | | | |
| V3 | Personal information: change the name and Save | "Profile updated"; Save stays off until the name differs and has 2 to 100 characters | | | |
| V4 | Change phone number: a new number and the password, then the code sent to the NEW number | The number changes; the session continues; other devices are logged out | | | |
| V5 | Delete account: password, then the code | The account is removed and Login opens; blocked with a message while there are live bookings or rides, a negative balance or money in the wallet (with a link to the Wallet) | | | |
| V6 | Password & security: Change password with a wrong current password | "The password is wrong"; nothing changes | | | |

## W. Wallet (integration Phase 4; automated in Jest, and checked on a device)

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| W1 | Open the Wallet | Available, balance, on hold and "you can withdraw" are the server's numbers (a dash while loading or when the server cannot be reached); Home and Driver home show the same available balance | | | |
| W2 | Fill the top-up form (amount, CliQ reference, date and time from the system dialogs, a screenshot from the gallery) and send | "Waiting for review"; the form empties; the row is in the activity list with its reference | | | |
| W3 | Have Finance approve it (`POST /admin/finance/topups/{id}/approve`) while the Wallet is open | The balance and the row update by themselves; the bell gets a dot | | | |
| W4 | Send with a missing or wrong amount (0.99, 500.01, abc), reference with a space, a time in the future, no screenshot | A message for the first problem; nothing is sent; future days are not selectable in the date dialog | | | |
| W5 | Request a withdrawal that would leave under 1.00 JOD, then the whole available balance | The first is explained (the 1.00 JOD rule, and that emptying the wallet is allowed); the second is held and appears as a waiting withdrawal | | | |
| W6 | Look at the ledger | Titles by type, signed amounts, "Waiting for review" and "Rejected" with the reason as text; Load more when there are more than 20 rows | | | |
