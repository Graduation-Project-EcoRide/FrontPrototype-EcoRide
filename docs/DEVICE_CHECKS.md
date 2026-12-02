# Device checks (running list)

**The form to fill in for the final run is [FINAL_DEVICE_PASS.md](FINAL_DEVICE_PASS.md)**: it joins this list, [ANDROID_CHECKLIST.md](ANDROID_CHECKLIST.md) and the Phase 5 and 6 additions (password manager, icons after the Expo update). This file stays as the source of the checks and their origins.

**Decision (Amr, 2026-12-02): every manual device check is deferred to ONE final pass in Phase 6.** Jest cannot judge layout, startup, keyboards, hardware Back or screen readers, so this list is the only place those checks are tracked. Add an item here whenever something can only be checked on a device. Tick items off in the Phase 6 pass.

## Phase 3 Definition of Done (as amended)

- Every Phase 3 item is fixed, kept and pinned, or moved with approval (DI-23, DI-21 #1 to #4, DI-09, DI-08, DI-10, DI-01, DI-26 fixed; DI-11 kept and pinned; DI-17 moved to Phase 5; DI-27 to DI-29 recorded as spec gaps).
- Every changed test was listed with its reason, task by task.
- The parity golden changed only for the four approved updates (8 of 50 entries: `driver-apply`, `requests`, `logout-dialog`, `signup`, each in English and Arabic).
- Typecheck, Android export and the smoke suite are green, and each commit passes on its own from a cold cache.
- The docs are current. No new dependencies, no redesign, no new features.
- **Device checks deferred to Phase 6 by decision** (this list).

## A. iPhone (Amr), final pass in Phase 6

Run in English, then Arabic. IDs refer to [SMOKE_TEST_CHECKLIST.md](SMOKE_TEST_CHECKLIST.md).

| # | Check | Origin |
|---|---|---|
| A1 | Sign-up with a weak password (`secret1`): the notice names the 12+ rule and the screen stays; with `Abcdefgh1234!` it reaches OTP; the placeholder reads "12+ characters". Login still accepts 6 characters (A4) and rejects an all-space password. (A7, A19) | DI-10, DI-21 #4 |
| A2 | Change password from Security (D11): Save returns to **Security** with the notice; Back on Security goes to Settings; role, name and chat unchanged; the Back arrow from the new-password step returns to Security | DI-01 |
| A3 | Forgot password from Login still ends on Login (A17, B5). A name typed on Sign up and then logging in does not rename the user; completing sign-up shows the entered name (A13) | DI-26 |
| A4 | Top-up (D2, D3): `10` and `10.5` work; `0`, `-5` or text shows "Enter a valid amount." / "أدخل مبلغاً صحيحاً."; note which characters the decimal keypad offers | DI-21 #1 |
| A5 | Seats (E4 to E6): blank, `0` or `abc` shows "Enter the number of seats (1 or more)." and the Arabic text; `1` and `3` work | DI-21 #2 |
| A6 | Documents (E14, E15): the same document twice shows 1/2; the other one makes 2/2 | DI-21 #3 |
| A7 | Requests tab (E7): the driver's Home tab is highlighted on Passenger requests, and tapping it opens Driver home | DI-09 |
| A8 | VoiceOver on the logout dialog (H7): only the dialog's items are reachable; after Cancel everything is reachable again | DI-08 |
| A9 | VoiceOver on the vehicle pills (Settings > Apply to drive): Electric and Hybrid are announced as radio buttons with the selected one marked (E17) | DI-23 |
| A10 | Regression pass A to H, the Arabic layout I1 to I10 and J1 to J3 | Phase 3 |

## B. Android phone (teammate), final pass in Phase 6

The whole of [ANDROID_CHECKLIST.md](ANDROID_CHECKLIST.md) (DI-20): hardware Back (1.1 to 1.11, including the Change-password path), the auth and Wallet keyboards (2.1 to 2.7), the logout dialog with TalkBack (3.1 to 3.4), the Arabic layout I1 to I10 (Android RTL has never been checked on a device: DI-05, DI-06, DI-18), and J1 to J3.

## C. Open observations that need a device

- The top-up amount accepts `0-9` and `.` only: a keypad that offers a comma or other digits would be rejected as invalid (A4 above, Android 2.7).
- The AuthScreen split recreates the inputs when moving between Login, Sign up, OTP and Forgot. Checked on the iPhone in Phase 2F (keyboard behavior); the Android keyboard behavior is Android 2.3.
- Jest only checks the accessibility props of the logout dialog; it cannot run VoiceOver or TalkBack (A8, Android 3.4).

## D. Phase 4 (approved): measurements only a device can give

Measurements that only a device can give, to be taken in the Phase 6 pass (Hermes, a real phone, ideally one low-end Android phone as well as the iPhone):

| # | What | Why |
|---|---|---|
| D1 | Cold start to the first usable screen, and warm start | startup cost, Hermes parse and run |
| D2 | When the icons appear on the first screen (font load) | the icon font is loaded on first use (only Ionicons is bundled now) |
| D3 | Typing speed and key-to-screen delay in the longest forms (Sign up, Create a ride, Driver apply, Support), on the low-end phone | per-keystroke render cost on real hardware |
| D4 | Jank while navigating between screens and switching tabs (the performance monitor, JS and UI frame rates) | transitions |
| D5 | The OTP screen for a full minute (JS frame rate while the timers tick) | 1 Hz re-render |
| D6 | Chat with 50 and 200 messages: typing and scrolling | the one list that grows |
| D7 | Installed app size and the size of an over-the-air update (needs a build; not possible in Expo Go) | the export is 2.00 MB instead of 5.83 MB after the icon change; confirm on a real build |
| D8 | Every icon on every screen still shows (during the iPhone regression pass and on Android): no empty squares or missing glyphs | the app now imports only the Ionicons font; Jest can only see the glyph characters, not the rendered font |
| D9 | The heaviest screens (Home, Settings, searched Rides, the logout dialog) open without a visible delay on the low-end phone | the mount-cost gate triggered on these in the test renderer and nothing safe could be changed (docs/PERFORMANCE.md) |
