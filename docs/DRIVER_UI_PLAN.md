# Driver UI rework (owner request, 2026-12-15)

The owner asked for a cleaner driver experience and left the design decisions to Claude. This file is the plan and its rules.

## What the owner asked

1. Driver Home: remove the greeting header ("Good afternoon / Your rides") and the "Rate your trips" card.
2. Rating is not a page of its own: it is offered when a trip ends, and from the new Activity tab.
3. Driver Home order: Available balance, then a "Create ride" button that is not a plain rectangle, then My rides (unchanged).
4. Driver tab bar: Home, Messages, **Activity** (replaces Map), Settings. Ride history moves out of Settings into Activity.

## Decisions (Claude, as asked)

- **Driver only.** The passenger's screens, tab bar (with its Map tab) and Settings row stay as they are.
- **Create ride button:** a pill-shaped "extended FAB" style button (Material 3): a large stadium shape in the driver's teal, a white circle with a "+" on the leading side, a title and a one-line hint, and a soft shadow. Inline under the balance, not floating over the tab bar (Material advises against a FAB above a bottom bar).
- **Activity tab** (name from the common ride-app pattern, e.g. Uber's "Activity"): a header, "Waiting for your rating" (the trips not rated yet, rated inline), then the rides you drove (the old driver history). A past ride opens My ride, which already shows each passenger's rating.
- **The active ride gets its own screen.** The Map tab was where an in-progress ride lived (GPS, passenger steps, End ride). It moves to a stack screen `activeRide`, opened from Start ride, from My ride ("Open the active ride"), and from a banner at the top of Driver home while a ride is in progress. The driver's "next ride" map preview is dropped: My ride already shows the ride's map.
- **Rating after the trip:** when a ride has ended, the active-ride screen offers a rating for every passenger whose fare is paid (the backend allows a rating only after payment). Cash fares are rated later from Activity or My ride.
- **Trip notifications** (departure soon, end-ride prompt, ...) open My ride for the driver instead of the Map tab.

## Round 2 (owner request, same day)

- **Date and time:** the Android clock dialog is replaced by EcoRide's own bottom sheet (`src/components/DateTimeField.tsx`) for every date-and-time field (ride departure, CliQ transfer time): the choice in large type at the top, day chips (Today, Tomorrow, ...; "Other date" opens the system calendar), a 12-hour grid, the minute (quarter chips and ±1 steps), a large AM / PM switch with the chosen half filled, then Cancel / Confirm. The field shows the time in 12 hours with AM or PM. A time outside the allowed window is flagged in the sheet; the screen's own checks still decide. Date-only fields keep the system calendar; iOS keeps its compact picker.
- **Driver home:** the "Open accepted-ride messages" button is removed (Messages is a tab).
- **Driver Messages:** two sections in a pill switch: **Passengers** (the conversations with accepted passengers, the default) and **Requests** (the pending requests with Accept / Reject, and a badge with how many are waiting). Passenger requests (from "Manage requests" and the notifications) is the same list.

## Rules for this work

- No backend changes, no new packages, no new endpoints.
- Every new text has English and Arabic; layouts flip in RTL; colours only from `theme.ts`.
- `npm run typecheck`, `npm run lint` and `npm run test:smoke` must pass. Tests that pinned the old driver UI are updated to the new one.
- The UI parity golden changes on purpose: the changed screens are listed in the report, and the owner approves before any commit.
- No commits without the owner's yes.
