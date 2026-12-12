import { useCallback, useEffect, useState } from "react";
import { OTP_EXPIRY_SECONDS } from "../constants";

/**
 * The OTP screen's countdowns: seconds until "Resend code" is offered, and seconds until the code expires.
 * While `active` is true they count down once a second. They restart each time `active` turns true (the OTP
 * screen opens): the resend wait from `resendStart` (the backend's `resendAfterSec` for the code it just sent)
 * and the expiry from the 5 minutes of NFR03. `restart(seconds)` resets both after a new code was sent.
 */
export function useOtpTimer(active: boolean, resendStart: number) {
  const [resendSeconds, setResendSeconds] = useState(resendStart);
  const [expirySeconds, setExpirySeconds] = useState(OTP_EXPIRY_SECONDS);

  const restart = useCallback((resend: number) => {
    setResendSeconds(resend);
    setExpirySeconds(OTP_EXPIRY_SECONDS);
  }, []);

  useEffect(() => {
    if (!active) return;
    // The countdowns must restart each time the OTP screen becomes active (tests P1-P4 pin this), so the
    // reset belongs in this effect and cannot be derived during render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    restart(resendStart);
    const timer = setInterval(() => {
      setResendSeconds((remaining) => (remaining > 0 ? remaining - 1 : 0));
      setExpirySeconds((remaining) => (remaining > 0 ? remaining - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [active, restart, resendStart]);

  return { resendSeconds, expirySeconds, restart };
}

/** What `useOtpTimer` returns, for components that receive the timer as a prop. */
export type OtpTimer = ReturnType<typeof useOtpTimer>;
