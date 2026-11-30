import { initialChatMessages, sampleRides } from "../fixtures";
import type { OtpPurpose, PaymentMethod, ResetStage, ScreenId, VehicleType } from "../types";

/**
 * Starting values of the app-level state kept in App.tsx. Both `useState` and `logout()` use
 * these, so logging out always returns to exactly the values the app started with.
 * (Language, the session fields and the OTP timers have their own providers or hooks.)
 */
export const INITIAL_APP_STATE = {
  // navigation and shell (move with the navigation work)
  screen: "login" as ScreenId,
  history: [] as ScreenId[],
  notice: "",
  showLogoutConfirm: false,

  // sign-in, sign-up and password reset
  fullName: "",
  password: "",
  newPassword: "",
  confirmPassword: "",
  otp: "",
  otpPurpose: "signup" as OtpPurpose,
  resetStage: 0 as ResetStage,

  // passenger flow
  pickup: "",
  dropoff: "",
  searchDone: false,
  selectedRide: sampleRides[0],
  paymentMethod: "Wallet" as PaymentMethod,

  // chat
  chatDraft: "",
  chatMessages: initialChatMessages,
  messageCount: 0,

  // wallet, support, security, profile
  topUpAmount: "",
  evidenceAdded: false,
  supportCategory: "Ride",
  supportDescription: "",
  supportEvidence: false,
  twoFactorPreview: true,
  email: "",

  // driver flow
  vehicleMake: "",
  vehicleYear: "",
  vehicleType: "Electric" as VehicleType,
  termsAccepted: false,
  documentCount: 0,
  departure: "",
  rideFrom: "",
  rideTo: "",
  seatCount: "3",
  ridePublishedLocally: false,
};
