/**
 * MOCK DATA ONLY.
 *
 * Everything in this file is stable, fictional demo data. Nothing here
 * represents a live ride, booking, payment, message or account, and no backend
 * contract exists yet (see src/services/ecoRideApi.ts).
 *
 * Entries to be replaced by service calls in Phase 2B (the service boundary
 * is defined there; real data arrives only once a backend contract exists):
 *   - sampleHistory             past rides
 *
 * Display strings (fares such as "8.50 JOD", "5.2 kg CO₂ saved") are
 * pre-formatted and English-only; localization is outside the current roadmap.
 */
import type { HistoryItem } from "./types";

export const sampleHistory: HistoryItem[] = [
  { driver: "Sam K.", route: "Central Station → City Library", date: "Nov 12 · 10:30 AM", status: "Completed", amount: "8.50 JOD" },
  { driver: "Alex M.", route: "Downtown → Tech Park", date: "Nov 10 · 08:00 AM", status: "Cancelled", amount: "0.00 JOD" },
  { driver: "Sarah C.", route: "Eco Library → Central Square", date: "Nov 08 · 09:15 AM", status: "No-show", amount: "1.00 JOD" },
];
