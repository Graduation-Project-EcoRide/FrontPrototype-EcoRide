import { useCallback, useEffect, useState } from "react";
import { listTransactions, type WalletTransaction } from "../api/wallet";
import { useSocketEvent } from "../realtime/useSocket";
import { MONEY_EVENTS } from "./moneyEvents";

/**
 * The wallet's ledger, newest first, 20 rows a page: the first page when the screen opens and when a money
 * notification arrives, more pages on `loadMore()`, and the first page again on `reload()`.
 */
export function useLedger() {
  const [items, setItems] = useState<WalletTransaction[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const reload = useCallback(async () => {
    try {
      const first = await listTransactions(1);
      setItems(first.items);
      setHasMore(first.hasMore);
      setPage(1);
      setError(null);
    } catch (failure) {
      setError(failure);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    try {
      const next = await listTransactions(page + 1);
      setItems((current) => [...current, ...next.items]);
      setHasMore(next.hasMore);
      setPage(page + 1);
    } catch (failure) {
      setError(failure);
    }
  }, [page]);

  useEffect(() => {
    let active = true;
    listTransactions(1).then(
      (first) => {
        if (!active) return;
        setItems(first.items);
        setHasMore(first.hasMore);
        setError(null);
        setLoading(false);
      },
      (failure: unknown) => {
        if (!active) return;
        setError(failure);
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  useSocketEvent<{ type: string }>("notification", (event) => {
    if (MONEY_EVENTS.test(event.type)) void reload();
  });

  return { items, hasMore, loading, error, reload, loadMore };
}
