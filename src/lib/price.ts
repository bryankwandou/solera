/**
 * Dual-currency parity.
 *
 * A piece is listed in exactly one currency — that side is the *locked* leg and
 * never moves. The other side is *derived*: it is recomputed from the live
 * SOL/USDC rate every time it is displayed or paid.
 *
 * Lock in USDC at 5, and the piece stays 5 USDC forever while its SOL figure
 * drifts with the market. Lock in SOL at 0.03, and the SOL figure is fixed while
 * the USDC figure drifts. A buyer may settle in either leg; the escrow converts
 * at fill time and the seller is made whole in the currency they locked.
 */

export type Currency = "USDC" | "SOL";

export type Listing = {
  /** The side the seller fixed. Never recomputed. */
  lockedCurrency: Currency;
  /** Amount in the locked currency. */
  lockedAmount: number;
};

export type Quote = {
  usdc: number;
  sol: number;
  locked: Currency;
  derived: Currency;
  rate: number;
  quotedAt: number;
};

/** SOL price in USDC. */
export function quote(listing: Listing, rate: number): Quote {
  const locked = listing.lockedCurrency;
  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error("A parity quote needs a positive SOL/USDC rate.");
  }

  const usdc =
    locked === "USDC" ? listing.lockedAmount : listing.lockedAmount * rate;
  const sol =
    locked === "SOL" ? listing.lockedAmount : listing.lockedAmount / rate;

  return {
    usdc: round(usdc, 2),
    sol: round(sol, 4),
    locked,
    derived: locked === "USDC" ? "SOL" : "USDC",
    rate,
    quotedAt: Date.now(),
  };
}

/**
 * A quote is only good for a short window. Past that the derived leg has to be
 * refetched before it can be signed, or the buyer is settling on a stale rate.
 */
export const QUOTE_TTL_MS = 30_000;

export function isStale(q: Quote, now = Date.now()) {
  return now - q.quotedAt > QUOTE_TTL_MS;
}

function round(n: number, dp: number) {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
}

export function formatUsdc(n: number) {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatSol(n: number) {
  if (n >= 1) return n.toFixed(3);
  if (n >= 0.001) return n.toFixed(4);
  return n.toExponential(2);
}
