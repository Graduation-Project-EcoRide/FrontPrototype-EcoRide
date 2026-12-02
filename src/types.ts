import type { ComponentProps } from "react";
import type Ionicons from "@expo/vector-icons/Ionicons";

export type ScreenId =
  | "login"
  | "signup"
  | "otp"
  | "forgot"
  | "home"
  | "rides"
  | "rideDetail"
  | "booking"
  | "map"
  | "wallet"
  | "alerts"
  | "settings"
  | "profile"
  | "security"
  | "support"
  | "history"
  | "driverApply"
  | "driverHome"
  | "offerRide"
  | "requests"
  | "chat";

export type Ride = {
  id: string;
  driver: string;
  initials: string;
  rating: string;
  trips: number;
  from: string;
  to: string;
  time: string;
  price: string;
  seats: string;
  co2: string;
};

export type BookingStatus = "Pending" | "Booked";

/** A ride the passenger has requested or booked (shown on Home). */
export type Booking = {
  driver: string;
  rating: string;
  seats: string;
  status: BookingStatus;
  from: string;
  to: string;
  time: string;
  co2: string;
};

/** One line in the wallet's recent activity. `amount` is a pre-formatted display string. */
export type Transaction = {
  title: string;
  date: string;
  amount: string;
};

export type ChatMessage = {
  by: string;
  text: string;
  mine: boolean;
};

export type IconName = ComponentProps<typeof Ionicons>["name"];

/** A notification card; `target` is the screen it opens. */
export type AlertItem = {
  icon: IconName;
  title: string;
  desc: string;
  target: ScreenId;
};

export type HistoryStatus = "Completed" | "Cancelled" | "No-show";

/** One past ride in the history list. `amount` is a pre-formatted display string. */
export type HistoryItem = {
  driver: string;
  route: string;
  date: string;
  status: HistoryStatus;
  amount: string;
};

/** A passenger's pending request, shown to the driver. */
export type RideRequest = {
  name: string;
  initials: string;
  rating: string;
  trips: string;
  route: string;
};

/** Screens the bottom tab bar can open. */
export type TabTarget = "home" | "rides" | "map" | "settings" | "driverHome" | "requests" | "chat";

/** Why the OTP screen was opened. */
export type OtpPurpose = "signup" | "forgot";

/** 0 = enter the phone number, 2 = choose a new password (the middle step is the OTP screen). */
export type ResetStage = 0 | 2;

export type VehicleType = "Electric" | "Hybrid";

export type PaymentMethod = "Wallet" | "Cash";
