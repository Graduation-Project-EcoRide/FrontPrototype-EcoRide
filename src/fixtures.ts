/**
 * MOCK DATA ONLY.
 *
 * Everything in this file is stable, fictional demo data. Nothing here
 * represents a live ride, booking, payment, message or account, and no backend
 * contract exists yet (see src/services/ecoRideApi.ts).
 *
 * Entries to be replaced by service calls in Phase 2B (the service boundary
 * is defined there; real data arrives only once a backend contract exists):
 *   - sampleRides               ride search results
 *   - sampleBookings            the passenger's booked and pending rides
 *   - sampleTransactions        wallet activity
 *   - sampleAlerts              notifications
 *   - sampleHistory             past rides
 *   - sampleRideRequests        passenger requests shown to a driver
 *   - initialChatMessages       conversation seed (also the post-logout reset)
 *
 * Display strings (fares such as "8.50 JOD", "5.2 kg CO₂ saved") are
 * pre-formatted and English-only; localization is outside the current roadmap.
 */
import type {
  AlertItem,
  Booking,
  ChatMessage,
  HistoryItem,
  Ride,
  RideRequest,
  Transaction,
} from "./types";

export const sampleRides: Ride[] = [
  {
    id: "ride-1",
    driver: "Alex Johnson",
    initials: "AJ",
    rating: "4.9",
    trips: 120,
    from: "Downtown Station",
    to: "Green Valley Office Park",
    time: "08:00 AM · Today",
    price: "12.50",
    seats: "2 / 3",
    co2: "5.2 kg CO₂ saved",
  },
  {
    id: "ride-2",
    driver: "David Miller",
    initials: "DM",
    rating: "4.7",
    trips: 85,
    from: "West End Mall",
    to: "Innovation Hub",
    time: "08:45 AM · Today",
    price: "10.00",
    seats: "1 / 4",
    co2: "4.8 kg CO₂ saved",
  },
  {
    id: "ride-3",
    driver: "Sarah Chen",
    initials: "SC",
    rating: "5.0",
    trips: 42,
    from: "Eco Library",
    to: "Central Square",
    time: "09:15 AM · Today",
    price: "15.20",
    seats: "3 / 4",
    co2: "6.1 kg CO₂ saved",
  },
];

export const sampleBookings: Booking[] = [
  {
    driver: "Alex M.",
    rating: "4.9",
    seats: "2/3",
    status: "Pending",
    from: "Downtown Transit Center",
    to: "Tech Park North",
    time: "08:00 AM · Today",
    co2: "2.5 kg CO₂ saved",
  },
  {
    driver: "Sam K.",
    rating: "4.8",
    seats: "1/4",
    status: "Booked",
    from: "Central Station",
    to: "City Library",
    time: "10:30 AM · Today",
    co2: "1.8 kg CO₂ saved",
  },
];

export const sampleTransactions: Transaction[] = [
  { title: "Ride with Sam K.", date: "Today · 10:30 AM", amount: "− 8.50 JOD" },
  { title: "Wallet top-up", date: "Yesterday · 04:15 PM", amount: "+ 20.00 JOD" },
  { title: "Ride with Alex M.", date: "Nov 12 · 08:00 AM", amount: "− 6.00 JOD" },
];

export const sampleAlerts: AlertItem[] = [
  { icon: "car-outline", title: "Your ride request is pending", desc: "Alex M. · Today, 08:00 AM", target: "booking" },
  { icon: "wallet-outline", title: "Wallet activity updated", desc: "Sample top-up · Yesterday", target: "wallet" },
  { icon: "chatbubble-outline", title: "New message from Sam K.", desc: "I’ll be at the north entrance.", target: "chat" },
];

export const sampleHistory: HistoryItem[] = [
  { driver: "Sam K.", route: "Central Station → City Library", date: "Nov 12 · 10:30 AM", status: "Completed", amount: "8.50 JOD" },
  { driver: "Alex M.", route: "Downtown → Tech Park", date: "Nov 10 · 08:00 AM", status: "Cancelled", amount: "0.00 JOD" },
  { driver: "Sarah C.", route: "Eco Library → Central Square", date: "Nov 08 · 09:15 AM", status: "No-show", amount: "1.00 JOD" },
];

export const sampleRideRequests: RideRequest[] = [
  { name: "Nour A.", initials: "NA", rating: "4.9", trips: "18 rides", route: "West End Mall → Innovation Hub" },
  { name: "Omar R.", initials: "OR", rating: "4.7", trips: "9 rides", route: "Central Station → City Library" },
];

export const initialChatMessages: ChatMessage[] = [
  { by: "Sam K.", text: "I’ll be at the north entrance.", mine: false },
  { by: "You", text: "Thanks, I’ll look for you there.", mine: true },
];
