/** Notification types after which the balances or the ledger may have changed (docs/socket-events.md). */
export const MONEY_EVENTS = /^(TOPUP_|WITHDRAWAL_|DEBT_RECOVERED|FARE_|DEPOSIT_|PASSENGER_REMOVED|RIDE_CANCELLED|RIDE_EXPIRED|BOOKING_DEFAULTED|NO_SHOW_REVERSED|DROPPED_OFF)/;
