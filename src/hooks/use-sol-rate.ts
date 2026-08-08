"use client";

import { useEffect, useState } from "react";

type RateState = {
  rate: number | null;
  source: string | null;
  at: number | null;
  error: string | null;
};

/**
 * Polls the SOL/USDC rate every 20s. Every derived price on the site reads from
 * this one hook, so a piece quoted at 5 USDC shows the same SOL figure in the
 * grid, on its page, and in the buy sheet.
 */
export function useSolRate(intervalMs = 20_000): RateState {
  const [state, setState] = useState<RateState>({
    rate: null,
    source: null,
    at: null,
    error: null,
  });

  useEffect(() => {
    let live = true;

    const load = async () => {
      try {
        const res = await fetch("/api/rate", { cache: "no-store" });
        const body = await res.json();
        if (!live) return;
        setState({
          rate: body.rate ?? null,
          source: body.source ?? null,
          at: body.at ?? null,
          error: body.error ?? null,
        });
      } catch {
        if (live) {
          setState((s) => ({ ...s, error: "Rate feed unreachable." }));
        }
      }
    };

    load();
    const id = setInterval(load, intervalMs);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, [intervalMs]);

  return state;
}
