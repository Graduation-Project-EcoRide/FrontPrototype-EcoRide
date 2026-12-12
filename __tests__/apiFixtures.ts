/**
 * Canned backend answers for the smoke tests. Typed from the backend's OpenAPI file, and this file is part of
 * `npm run typecheck` (tsconfig.json "include"), so a canned answer of the wrong shape fails the typecheck.
 * Pure data: no Jest and no React here.
 */
import type { components } from "../src/api/generated/schema";

type User = components["schemas"]["User"];
type AuthSession = components["schemas"]["AuthSessionResponse"]["data"];
type WalletSummary = components["schemas"]["WalletSummary"];
type WalletTransaction = components["schemas"]["WalletTransaction"];

/** An approved driver profile (the user can switch to driver mode). */
export function approvedDriver(): NonNullable<User["driver"]> {
  return {
    status: "approved",
    vehicle: { plateNumber: "12-34567", model: "Hyundai Ioniq", color: "White", type: "electric", seatCapacity: 4 },
    reverificationDate: "2033-12-31",
    pendingVehicleChange: false,
  };
}

/** The default signed-in user: a passenger with 12.50 JOD. */
export function user(overrides: Partial<User> = {}): User {
  return {
    id: 1,
    fullName: "Maya Al-Salem",
    phone: "+962790000000",
    photoUrl: null,
    status: "active",
    lastMode: "passenger",
    // an approved driver, so the role switch is there; a test of a plain passenger passes `driver: null`
    driver: approvedDriver(),
    wallet: { balance: "12.50", held: "0.00", available: "12.50" },
    rating: { asDriver: { average: null, count: 0 }, asPassenger: { average: 4.8, count: 12 } },
    createdAt: "2026-09-01T08:00:00.000Z",
    ...overrides,
  };
}

/** The default wallet: 12.50 JOD, nothing held (matches `user()`), an approved driver. */
export function wallet(overrides: Partial<WalletSummary> = {}): WalletSummary {
  return {
    balance: "12.50",
    held: "0.00",
    available: "12.50",
    withdrawable: "11.50",
    driverMinBalance: "5.00",
    isApprovedDriver: true,
    canOfferRides: true,
    canRequestRides: true,
    ...overrides,
  };
}

/** One ledger row. */
export function transaction(overrides: Partial<WalletTransaction> = {}): WalletTransaction {
  return {
    id: 1,
    type: "topup",
    amount: "20.00",
    status: "completed",
    rideId: null,
    bookingId: null,
    cliqReference: "CQ-100001",
    note: null,
    createdAt: "2026-12-11T12:00:00.000Z",
    ...overrides,
  };
}

/** A login or registration answer for `user`. */
export function session(overrides: Partial<User> = {}): AuthSession {
  return { token: "test-token", expiresAt: "2027-01-11T08:00:00.000Z", user: user(overrides) };
}

/** An error body as the backend sends it. */
export function apiError(code: components["schemas"]["ErrorCode"], details: unknown = null) {
  return { error: { code, message: code, details } };
}
