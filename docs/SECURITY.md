# Security notes (Phase 5)

EcoRide is a frontend-only demo. It has no backend, no network code and no storage. This file records what was checked, the accepted npm findings, how data is handled today, and what a backend integration must do. Update it when any of that changes.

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

- **Stored:** nothing. There is no `AsyncStorage`, `SecureStore`, file system or other persistence. Everything lives in React state and is gone when the app closes.
- **Logged:** nothing. There are no `console.*`, `alert()` or `debugger` calls in `src`; the lint rule `no-console` and test S8 keep it that way.
- **Sent:** nothing. There is no `fetch`, WebSocket, `http(s)://` URL, analytics, crash reporting, clipboard, share or deep-link use.
- **Passwords:** held in memory only (`AppStateContext`), masked in the four password fields, cleared by the logout reset. The password fields declare `textContentType` and `autoComplete` (`password` / `current-password` at login, `newPassword` / `new-password` at sign-up and reset) so the OS password manager can offer or suggest one; test T pins it. A new password must have 12+ characters with lower case, upper case, a digit and a symbol (sign-up and reset). Login accepts 6+ characters and rejects an all-space password.
- **Phone number and name:** in `SessionContext` (memory only), shown on screen, cleared at logout.
- **Fixtures:** all mock data is fictional (see the header of `src/fixtures.ts`). The tracked files contain no `.env`, key or token.
- **Permissions:** none are requested. Settings only shows "not requested in this preview".

## 3. Backend readiness (`src/services/ecoRideApi.ts`)

The file is the integration boundary. `integrationStatus.mode` is `"demo"`. It reads only `EXPO_PUBLIC_API_BASE_URL`, to report whether it is set, and `demoOnly(label)` produces the "preview only" text. It makes no network call.

When a backend contract exists (do not invent endpoints or auth before then):

1. **HTTPS (NFR03).** Read the base URL from the environment and refuse anything that does not start with `https://`, apart from an explicit development allowlist. Keep it as `process.env.EXPO_PUBLIC_API_BASE_URL` (the dot form: Expo inlines only that form at build time).
2. **JWT.** Keep the token in memory and in `expo-secure-store` (a new dependency, needs approval), never in plain `AsyncStorage`. Attach it in one place, the API client. A 401 response runs the existing logout path (`resetNavigation`, `resetAppState`, `resetSession`).
3. **Secrets.** `EXPO_PUBLIC_*` values are public, since they are compiled into the app. Never put a secret in them.
4. **Logging.** Never log a token, password, phone number or response body.
5. **Passwords.** Send them only over HTTPS, and hash them on the server. The client never stores them.
6. Re-run this audit and update this file.
