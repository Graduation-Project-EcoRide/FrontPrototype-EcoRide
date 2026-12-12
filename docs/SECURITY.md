# Security notes (Phase 5)

EcoRide talks to the backend in `code/backend` through `src/api/` (since integration Phase 1, sign-in is real; see [INTEGRATION_ROADMAP.md](INTEGRATION_ROADMAP.md)). This file records what was checked, the accepted npm findings, how data is handled today, and what a backend integration must do. Update it when any of that changes.

## 1. npm audit (DI-03)

Found at the start of Phase 5: **23 findings: 1 critical, 21 moderate, 1 low** (the earlier note of "22 moderate" was stale).

**None of them is shipped in the app.** An Android export with a source map lists 27 bundled `node_modules` packages. None of `cross-spawn`, `minimatch`, `glob`, `terser`, `node-forge` or `jest` is among them. The only trace is `@expo/cli/build/metro-require/require.js`, the small module loader, not the vulnerable code. Every finding is in build or test tooling reached through `expo` (CLI, Metro minifier, fingerprint) or `jest` / `jest-expo`.

### Fixed (Phase 5-2)

Updated inside the version range the parents already declare (`package-lock.json` only, `package.json` unchanged, no Expo-pinned version touched):

| Package | Before | After | Advisory |
|---|---|---|---|
| `cross-spawn` | 7.0.6 | 7.1.2 | GHSA-ghv9-86vm-4v8m, command injection when spawning batch files on Windows (**critical**) |
| `terser` | 5.51.2 | 5.51.4 | GHSA-6jpm-p5cq-9q44, source map `sourcesContent` leak (moderate) |
| `node-forge` | 1.4.3 | 1.4.4 | GHSA-w73w-hhm4-q25p (low) |

After this: **20 findings, 0 critical, 0 high, 20 moderate.**

### Accepted (dev tooling, not shipped)

| Package | Advisories | Reached through | Why it is accepted |
|---|---|---|---|
| `minimatch` (3.x, 9.x, 10.x) | GHSA-g3hv-75wg-m249 (DoS), GHSA-c859-jr93-m5j4 | `@expo/fingerprint`, `babel-plugin-istanbul > test-exclude` | Patterns come from this repository, never from untrusted input. The fix is minimatch 11, a major version the parent packages do not accept. |
| `glob` (7.x, 10.x, 13.x) | GHSA-3g3m-2fjr-6pw4 (AbortSignal), GHSA-qxr8-q827-836c (ignore patterns) | the `jest` and `test-exclude` chains | Same reason. The fix is glob 14, a major version. |
| `@expo/fingerprint`, `expo` | via `minimatch` | `expo` | Inherited. Clears when Expo updates its own dependency. |
| 17 `jest` / `@jest/*` / `babel-*` / `test-exclude` entries | via `glob` and `babel-plugin-istanbul` | `jest`, `jest-expo` | Inherited. Clears when Jest updates. |

Do not run `npm audit fix --force`. It proposes `expo@52.0.49` (an SDK downgrade) and `jest@30.4.2`. An `overrides` entry forcing a newer `minimatch` or `glob` would risk breaking Expo and Jest, and the risk it removes is nil for this app. Re-check the audit when Expo or Jest releases move.

`expo@58.1.0` (DI-15) is a separate step in Phase 6, before the final device pass.

### Lint tooling (Phase 5-7)

`eslint` 9 and `eslint-config-expo` (Expo's own config, matched to SDK 58) were added as **dev dependencies only**: 224 packages in `node_modules`, none in the app bundle, no existing package changed version. `npm audit` before and after the install: **20 findings, the same 20 packages**, no new finding. `eslint` 10 was not used because `eslint-plugin-react` and `eslint-plugin-import` (inside the Expo config) do not declare support for it.

## 2. Data handling in the app

- **Stored:** only the login token, in `expo-secure-store` (encrypted by the operating system; `src/api/tokenStore.ts`). It is deleted at logout and when the backend refuses it. Everything else lives in React state and is gone when the app closes.
- **Logged:** nothing. There are no `console.*`, `alert()` or `debugger` calls in `src`; the lint rule `no-console` and test S8 keep it that way.
- **Sent:** only to the EcoRide backend, through `src/api/client.ts` (the one `fetch` call). No analytics, crash reporting, clipboard, share or deep-link use.
- **Passwords:** held in memory only, masked in every password field, cleared at logout (sign-in and sign-up in `AppStateContext`; the Change password, Change phone and Delete account screens keep theirs in the screen's own state and clear it on success). Typing a password never reaches the app-wide state of those three screens. The password fields declare `textContentType` and `autoComplete` (`password` / `current-password` at login, `newPassword` / `new-password` at sign-up and reset) so the OS password manager can offer or suggest one; test T pins it. A new password follows the backend rule (integration decision D1): 8-64 characters with at least one letter and one digit (sign-up and reset). Login only requires a typed password of at most 72 characters; the server decides. Passwords go only to the backend and are never stored on the device.
- **Phone number and name:** from the backend user (`SessionContext`, memory only), shown on screen, cleared at logout. Phone numbers must be Jordanian mobiles (the backend rule) and are never logged.
- **Fixtures:** all mock data is fictional (see the header of `src/fixtures.ts`). The tracked files contain no `.env`, key or token.
- **Permissions:** none are requested by the app itself. The profile photo is chosen in the system photo picker, which gives the app only the picture the user selects. Location, notifications and the camera come with the phases that need them.

## 3. The backend connection (`src/api/`)

What the integration does, and what is still open:

1. **One client.** `src/api/client.ts` is the only `fetch` call. It reads the server origin from `process.env.EXPO_PUBLIC_API_BASE_URL` (the dot form: Expo inlines only that form at build time) and attaches the token in one place.
2. **Token (JWT).** Kept in memory (the client) and in `expo-secure-store`, never in plain storage. The same token authenticates the Socket.io connection (`auth: { token }`), which is closed at sign-out; a refusal on that connection ends the session like a 401, except a refusal of a token that was just replaced (`withTokenRotation`). Logout ignores a 401 (the session is ending anyway). Uploads have a 60-second timeout, other requests 15 seconds. A 401 on a request that carried it ends the session (the shell's handler: sign out, reset the navigation and the app state, show "Your session ended"). Logout also tells the server (`POST /auth/logout`).
3. **Secrets.** `EXPO_PUBLIC_*` values are public, since they are compiled into the app. Only the server origin is there; never put a secret in them.
4. **Logging.** Nothing is logged: no token, password, code, phone number or response body (lint `no-console`, test S8).
5. **Errors.** The app shows its own English and Arabic text for each error code (`src/api/errors.ts`), never the server's message.
6. **HTTPS (NFR03): open.** Development uses `http://` on the local network (Expo Go). A release build must use an `https://` origin; the deployment roadmap (backend F17) puts HTTPS in front of the server. Refusing `http://` outside development is a task for that roadmap's app build.
