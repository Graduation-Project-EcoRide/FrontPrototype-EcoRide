import { useCallback, useEffect, useState } from "react";
import { OTP_EXPIRY_SECONDS, OTP_RESEND_SECONDS } from "../constants";

/**
 * The OTP preview timers: seconds until "Resend" is offered, and seconds until the code expires.
 * While `active` is true they count down once a second. They restart from the full values each
 * time `active` turns true (the OTP screen opens), and stop at 0. `restart()` resets both, which
 * is what the "Resend code" button does. Demo only: no code is ever sent.
 */
export function useOtpTimer(active: boolean) {
  const [resendSeconds, setResendSeconds] = useState(OTP_RESEND_SECONDS);
  const [expirySeconds, setExpirySeconds] = useState(OTP_EXPIRY_SECONDS);

  const restart = useCallback(() => {
    setResendSeconds(OTP_RESEND_SECONDS);
    setExpirySeconds(OTP_EXPIRY_SECONDS);
  }, []);

  useEffect(() => {
    if (!active) return;
    // The countdowns must restart each time the OTP screen becomes active (tests P1-P4 pin this), so the
    // reset belongs in this effect and cannot be derived during render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    restart();
    const timer = setInterval(() => {
      setResendSeconds((remaining) => (remaining > 0 ? remaining - 1 : 0));
      setExpirySeconds((remaining) => (remaining > 0 ? remaining - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [active, restart]);

  return { resendSeconds, expirySeconds, restart };
}

/** What `useOtpTimer` returns, for components that receive the timer as a prop. */
export type OtpTimer = ReturnType<typeof useOtpTimer>;
