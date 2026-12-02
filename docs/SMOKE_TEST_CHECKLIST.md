# EcoRide Smoke Test Checklist (Phase 0 baseline)

Run this on the **current** app (Phase 1 code, before any Phase 2 change) and record results. Re-run the full list after every Phase 2 sub-phase and compare to this baseline.

- Device / emulator: ______________  OS version: ______  Date: ______
- Start: `npm start`, open on Android (iOS if available). Run **every section twice**: English, then Arabic (switch language from the login screen or Settings → Language).
- Result column: `P` pass, `F` fail, `-` not applicable. Put anything unexpected in Notes. "Expected" is what the code does today, including known quirks. A quirk is not a failure at baseline, but record it.
- Demo rules: any phone of 7+ characters and any password of 6+ characters logs in. Sign up needs a **strong password** (12+ characters with upper and lower case, a number and a symbol, for example `Abcdefgh1234!`), the same rule as the password reset. Any 5 digits pass OTP. Nothing is sent anywhere.

## A. Authentication

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| A1 | Launch the app | Login screen on a green background, EcoRide brand, **language toggle visible at the bottom** | | | |
| A2 | Tap the language toggle on login | Whole screen switches language; text and fields right-aligned in Arabic; toggle label flips | | | |
| A3 | Login with empty fields | Notice: enter phone and a 6+ character password | | | |
| A4 | Login with phone `0790000000`, password `abc123` | Home screen; notice "Local demo session opened"; greeting shows "Maya" | | | |
| A5 | Log out (section H), return to login | Password field is empty | | | |
| A6 | Sign up with a 1-character name | Notice: complete all fields | | | |
| A7 | Sign up with valid name, phone and a strong password (for example `Abcdefgh1234!`) | OTP screen | | | |
| A8 | OTP: type letters | Letters ignored; only digits appear | | | |
| A9 | OTP: Verify with fewer than 5 digits | Notice: enter the 5-digit code | | | |
| A10 | OTP: wait and watch the timers | "Resend available in Ns" counts down from 60; "Code expires in 5:00" counts down | | | |
| A11 | OTP: at 0 seconds of resend | "Resend code" button appears; tapping restarts both timers and shows a notice | | | |
| A12 | OTP: let expiry reach 0:00, then Verify | Notice that the code expired; no navigation | | | |
| A13 | OTP: enter 5 digits (signup) and Verify | Home; notice "Registration flow previewed"; entered name appears in greeting | | | |
| A14 | Forgot password: empty phone, Continue | Notice: enter a valid phone | | | |
| A15 | Forgot password: valid phone, Continue, OTP 5 digits, Verify | "Set a new password" screen | | | |
| A16 | New password `short` / mismatched confirm, Save | Notice about required format; stays on screen | | | |
| A17 | New password `Abcdefgh1234!` twice, Save | Login screen with notice "Password reset previewed" | | | |
| A18 | After A17, look at the login password field | Empty (not pre-filled with the new password) | | | |
| A19 | Sign up with a password that is too weak (for example `secret1`) | Notice: complete all fields; the password needs 12+ characters with uppercase and lowercase letters, a number, and a symbol. Stays on Sign up. The password field's placeholder reads "12+ characters" (added in Phase 3-8) | | | |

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
| C16 | Notifications (bell): tap each of 3 items | Booking / Wallet / Messages | | | |
| C17 | History | 3 sample entries | | | |

## D. Wallet, profile, support, security, settings

| # | Steps | Expected | EN | AR | Notes |
|---|---|---|---|---|---|
| D1 | Wallet: "Request withdrawal" | Notice, no change | | | |
| D2 | Wallet: top-up preview with no amount or evidence | Notice asks for both | | | |
| D3 | Wallet: amount `10`, tap evidence box, then preview | Notice "CliQ top-up request preview" | | | |
| D4 | Settings → profile card | Personal information screen | | | |
| D5 | Profile: edit email, go Back, reopen | **Email text is kept** | | | |
| D6 | Profile: edit name, go Back | Settings shows the new name | | | |
| D7 | Support: description under 8 characters | Notice asks for details | | | |
| D8 | Support: pick a category, valid text, preview | Notice "Support request previewed" | | | |
| D9 | Security: toggle two-factor | Switch flips and notice appears | | | |
| D10 | Security: "Active sessions" | Notice "Session list is unavailable…" | | | |
| D11 | Security: "Change password": phone → Continue → OTP → Verify → new password → Save | **Stays signed in.** Save returns to **Security** with the notice "Password reset previewed" (changed in Phase 3, was: Login). Back on Security goes to Settings. Role, name and chat are unchanged. Also try Back from the new-password step: it returns to Security | | | DI-01 resolved |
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
| H5 | Log in again as before | Role is passenger; chat has only the 2 seeded messages; search, pickup, drop-off, vehicle, email and departure fields are empty; booked-ride and wallet screens show defaults | | | |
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

`__tests__/smoke/M_draft_persistence.test.tsx` pins how typed values are kept: they survive leaving a screen and coming back (the email, the ride form, the vehicle make and year, the top-up amount, the support text, the chat draft, pick-up and drop-off, the Sign up name and password), the OTP code and the reset passwords are cleared by design, and logout resets all of them (M11). It runs with the rest of `npm run test:smoke`. Nothing in it needs a device.
