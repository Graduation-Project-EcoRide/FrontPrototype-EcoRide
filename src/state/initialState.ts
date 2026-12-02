import { initialChatMessages, sampleRides } from "../fixtures";
import type { OtpPurpose, PaymentMethod, ResetStage, ScreenId, VehicleType } from "../types";

/**
 * Starting values of the navigation state (see NavigationContext). The navigation provider
 * uses these for its `useState` calls and for `resetNavigation()` on logout.
 */
export const INITIAL_NAVIGATION_STATE = {
  screen: "login" as ScreenId,
  history: [] as ScreenId[],
  notice: "",
};

/**
 * Starting values of the app-level state held by AppStateProvider. Both its `useState` calls
 * and `resetAppState()` (logout) use these, so logging out always returns to exactly the
 * values the app started with. (Language, the session fields, the navigation state and the OTP
 * timers have their own providers or hooks.)
 */
const firstSampleRide = sampleRides[0];
if (!firstSampleRide) throw new Error("sampleRides must contain at least one ride");

export const INITIAL_APP_STATE = {
  showLogoutConfirm: false,

  // sign-in, sign-up and password reset
  fullName: "",
  password: "",
  newPassword: "",
  confirmPassword: "",
  otp: "",
  otpPurpose: "signup" as OtpPurpose,
  resetStage: 0 as ResetStage,
  // Where the Change-password flow returns to when it ends: the saved stack of screens (the last one is
  // shown). null for the logged-out Forgot-password flow, which returns to Login.
  resetReturn: null as ScreenId[] | null,

  // passenger flow
  pickup: "",
  dropoff: "",
  searchDone: false,
  selectedRide: firstSampleRide,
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
  documentsPreviewed: [] as string[],
  departure: "",
  rideFrom: "",
  rideTo: "",
  seatCount: "3",
  ridePublishedLocally: false,
};
