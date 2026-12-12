import { useCallback, useEffect, useState } from "react";
import { getWallet, type WalletSummary } from "../api/wallet";
import { useSocketEvent } from "../realtime/useSocket";
import { MONEY_EVENTS } from "./moneyEvents";

/**
 * The signed-in user's wallet (`GET /wallet`): loaded when the screen opens, again when a money notification arrives,
 * and on `reload()` (pull to refresh, after a request). `error` is the last failure, cleared by the next success.
 */
export function useWallet() {
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [error, setError] = useState<unknown>(null);

  const reload = useCallback(async () => {
    try {
      setWallet(await getWallet());
      setError(null);
    } catch (failure) {
      setError(failure);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getWallet().then(
      (loaded) => {
        if (active) {
          setWallet(loaded);
          setError(null);
        }
      },
      (failure: unknown) => {
        if (active) setError(failure);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  useSocketEvent<{ type: string }>("notification", (event) => {
    if (MONEY_EVENTS.test(event.type)) void reload();
  });

  return { wallet, error, reload };
}
