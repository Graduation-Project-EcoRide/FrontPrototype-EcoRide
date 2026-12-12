/**
 * A `fetch` replacement for the smoke tests: a table of canned answers per route, no business logic
 * (docs/INTEGRATION_ROADMAP.md, Part D). The app's real API client runs against it.
 *
 *   mockApi.on("POST /auth/login", 401, apiError("INVALID_CREDENTIALS", { attemptsLeft: 4 }));
 *   mockApi.on("POST /auth/register/verify", (req) => ({ status: 201, body: { data: session() } }));
 *   expect(mockApi.calls("POST /auth/login")[0]?.body).toEqual({ phone: "+962790000000", password: "abc123" });
 *
 * Routes are "METHOD /path" without the /api/v1 prefix; `{id}`-style parts match any segment. A call with no
 * route answers 500 and is recorded in `unexpected`, which the shared setup turns into a test failure.
 */
import * as fixtures from "./apiFixtures";

export type MockRequest = {
  method: string;
  path: string;
  query: Record<string, string>;
  body: unknown;
  headers: Record<string, string>;
};
type Answer = { status: number; body?: unknown };
type Handler = (request: MockRequest) => Answer;

const routes = new Map<string, Handler>();
const log: { route: string; request: MockRequest }[] = [];
const unexpected: string[] = [];

function defaults() {
  // What the answers remember, like the backend: the name and photo the user changed, the mode, the phone.
  let registeredName = "Maya Al-Salem";
  const changed: Partial<Parameters<typeof fixtures.user>[0]> = {};
  const me = () => fixtures.user(changed);
  // the ledger remembers what a test submits, like the backend
  const ledger = [
    fixtures.transaction({ id: 2, type: "fare", amount: "-8.50", cliqReference: null, createdAt: "2026-12-11T15:00:00.000Z" }),
    fixtures.transaction({ id: 1 }),
  ];
  return {
    "POST /auth/login": () => ({ status: 200, body: { data: fixtures.session() } }),
    "GET /me": () => ({ status: 200, body: { data: me() } }),
    "PATCH /me": (req: MockRequest) => {
      changed.fullName = String((req.body as { fullName?: string }).fullName ?? "");
      return { status: 200, body: { data: me() } };
    },
    "PUT /me/photo": () => {
      changed.photoUrl = "/api/v1/users/1/photo";
      return { status: 200, body: { data: { photoUrl: changed.photoUrl } } };
    },
    "DELETE /me/photo": () => {
      changed.photoUrl = null;
      return { status: 204 };
    },
    "PATCH /me/mode": (req: MockRequest) => {
      changed.lastMode = (req.body as { mode: "passenger" | "driver" }).mode;
      return { status: 200, body: { data: me() } };
    },
    "POST /me/password": () => ({ status: 200, body: { data: { token: "new-token", expiresAt: "2027-01-11T08:00:00.000Z" } } }),
    "POST /me/phone/otp": () => ({ status: 202, body: { data: { resendAfterSec: 60 } } }),
    "POST /me/phone": (req: MockRequest) => ({
      status: 200,
      body: { data: { ...fixtures.session({ phone: String((req.body as { newPhone?: string }).newPhone ?? "") }), token: "phone-token" } },
    }),
    "POST /me/deletion/otp": () => ({ status: 202, body: { data: { resendAfterSec: 60 } } }),
    "DELETE /me": () => ({ status: 204 }),
    "POST /auth/logout-all": () => ({ status: 204 }),
    "GET /wallet": () => ({ status: 200, body: { data: fixtures.wallet() } }),
    "GET /wallet/transactions": () => ({ status: 200, body: { data: ledger, meta: { page: 1, pageSize: 20, hasMore: false } } }),
    "POST /wallet/topups": (req: MockRequest) => {
      const parts = Object.fromEntries((req.body as { _parts: [string, unknown][] })._parts);
      const row = fixtures.transaction({
        id: ledger.length + 100,
        amount: String(parts.amount),
        status: "pending",
        cliqReference: String(parts.cliqReference),
        createdAt: "2026-12-12T07:00:00.000Z",
      });
      ledger.unshift(row);
      return { status: 201, body: { data: row } };
    },
    "POST /wallet/withdrawals": (req: MockRequest) => {
      const body = req.body as { amount: string };
      const row = fixtures.transaction({ id: ledger.length + 100, type: "withdrawal", amount: "-" + body.amount, status: "pending", cliqReference: null, createdAt: "2026-12-12T07:00:00.000Z" });
      ledger.unshift(row);
      return { status: 201, body: { data: { ...row, warning: null } } };
    },
    "POST /auth/register": (req: MockRequest) => {
      registeredName = String((req.body as { fullName?: string }).fullName ?? registeredName);
      return { status: 202, body: { data: { phone: "+962791112222", otpSent: true, resendAfterSec: 60 } } };
    },
    "POST /auth/register/verify": () => ({ status: 201, body: { data: fixtures.session({ fullName: registeredName, phone: "+962791112222" }) } }),
    "POST /auth/otp/resend": () => ({ status: 202, body: { data: { resendAfterSec: 60 } } }),
    "POST /auth/login/unlock": () => ({ status: 204 }),
    "POST /auth/password/forgot": () => ({ status: 202, body: { data: { resendAfterSec: 60 } } }),
    "POST /auth/password/reset": () => ({ status: 204 }),
    "POST /auth/logout": () => ({ status: 204 }),
  } satisfies Record<string, Handler>;
}

function matches(pattern: string, route: string): boolean {
  const re = new RegExp("^" + pattern.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\\?\{\w+\\?\}/g, "[^/]+") + "$");
  return re.test(route);
}

async function fakeFetch(input: string, init: { method?: string; headers?: Record<string, string>; body?: unknown } = {}) {
  const url = new URL(input);
  const path = url.pathname.replace(/^\/api\/v1/, "");
  const method = (init.method ?? "GET").toUpperCase();
  const route = `${method} ${path}`;
  const body = typeof init.body === "string" ? JSON.parse(init.body) : init.body;
  const request: MockRequest = { method, path, query: Object.fromEntries(url.searchParams), body, headers: init.headers ?? {} };
  log.push({ route, request });
  const handler = routes.get(route) ?? [...routes.entries()].find(([pattern]) => matches(pattern, route))?.[1];
  let answer: Answer;
  if (handler) answer = handler(request);
  else {
    unexpected.push(route);
    answer = { status: 500, body: fixtures.apiError("INTERNAL_ERROR") };
  }
  const text = answer.body === undefined ? "" : JSON.stringify(answer.body);
  return { ok: answer.status >= 200 && answer.status < 300, status: answer.status, text: async () => text };
}

export const mockApi = {
  /** Answer `route` with a status and body, or with a function of the request. Replaces any earlier answer. */
  on(route: string, statusOrHandler: number | Handler, body?: unknown) {
    routes.set(route, typeof statusOrHandler === "function" ? statusOrHandler : () => ({ status: statusOrHandler, body }));
  },
  /** Make the network itself fail (no answer at all) for `route`. */
  offline(route: string) {
    routes.set(route, () => {
      throw new TypeError("Network request failed");
    });
  },
  /** The requests made to `route` (a pattern as in `on`), oldest first. */
  calls(route: string): MockRequest[] {
    return log.filter((entry) => matches(route, entry.route) || entry.route === route).map((entry) => entry.request);
  },
  /** Routes called without an answer set up (should stay empty). */
  unexpected(): string[] {
    return [...unexpected];
  },
  /** Back to the default answers, with no calls recorded. Run before every test by the shared setup. */
  reset() {
    routes.clear();
    log.length = 0;
    unexpected.length = 0;
    for (const [route, handler] of Object.entries(defaults())) routes.set(route, handler as Handler);
  },
  fetch: fakeFetch,
};
