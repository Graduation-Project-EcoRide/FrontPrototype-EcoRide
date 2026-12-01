# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

EcoRide is an Expo / React Native (TypeScript, strict) **frontend-only demo prototype** of a carpooling app (passenger and driver flows). The README is just a title. There is no backend, and no tests or linter are configured.

`d:\Desktop\EcoRide-Project` holds two sibling folders. `FrontPrototype-EcoRide-git` is the current project (this one, a git repo). `FrontPrototype-EcoRide-main/FrontPrototype-EcoRide-main` is an older, non-git snapshot of the same app. It has no logout feature and its `App.tsx` is shorter (2198 lines). Do not edit it unless asked.

## Commands

Run these from this directory:

- `npm start` runs `expo start`. `npm run android`, `npm run ios` and `npm run web` start a specific target.
- `npm run typecheck` runs `tsc --noEmit`. It is the only automated check, so run it after changes. `tsconfig.json` includes only `App.tsx` and `src/**`.

## Architecture

- **Single-file app.** [App.tsx](App.tsx) (~2300 lines) holds the whole `App` component and every screen. There is no navigation library.
  - Navigation is a hand-rolled state machine: `screen` (a `ScreenId`) and a `history` stack in `App`, with `go(next)` to navigate.
  - Add a screen by extending the `ScreenId` union in [src/types.ts](src/types.ts), then adding its render branch in `App.tsx`.
- **Shared code** lives in `src/`:
  - [src/components.tsx](src/components.tsx): UI primitives (`Txt`, `Button`, `Field`, `Card`, `Chip`, `RouteLine`, `PageScroll`, etc.). Some larger widgets, such as `RideCard`, `BottomTabs`, `Avatar` and `DemoBadge`, are defined locally in `App.tsx`.
  - [src/theme.ts](src/theme.ts): `palette` and `radius` tokens. Use these instead of hardcoded colors.
  - [src/fixtures.ts](src/fixtures.ts): fictional `sampleRides`, `sampleBookings` and `sampleTransactions`.
- **Bilingual with RTL.** English and Arabic are both supported. The `rtl` boolean state in `App` is passed down to components. Strings use the helper `tr(rtl, en, ar)`, and layouts flip with `flexDirection: "row-reverse"`. Any new UI text needs both an English and an Arabic string, and RTL-aware layout.
- **Demo mode and backend boundary.** [src/services/ecoRideApi.ts](src/services/ecoRideApi.ts) is the integration boundary, and `integrationStatus.mode` is `"demo"`. No backend contract exists. Do not invent endpoints or auth. Actions stay local, and `demoOnly(label)` produces the "preview only" message. Only `EXPO_PUBLIC_API_BASE_URL` is read, to report whether it is configured.
- **Design reference.** `design/stitch-mockups/<screen>/` holds exported design mockups (`code.html` and `screen.png`) for each screen, such as `ecoride_login_phone` and `ride_normal`. Consult them when matching the intended UI.
