import { NextResponse } from "next/server";

export const revalidate = 0;

const SOL_MINT = "So11111111111111111111111111111111111111112";

/**
 * SOL/USDC, proxied server-side.
 *
 * Two independent sources, tried in order, because a marketplace that settles in
 * two currencies cannot afford to stop quoting when one price feed has a bad
 * minute. If both are down we say so rather than inventing a number — a wrong
 * rate here means someone overpays.
 */
async function fromJupiter(): Promise<number | null> {
  try {
    const res = await fetch(
      `https://lite-api.jup.ag/price/v3?ids=${SOL_MINT}`,
      { signal: AbortSignal.timeout(4000), cache: "no-store" },
    );
    if (!res.ok) return null;
    const body = await res.json();
    const price = body?.[SOL_MINT]?.usdPrice ?? body?.data?.[SOL_MINT]?.price;
    return Number.isFinite(Number(price)) ? Number(price) : null;
  } catch {
    return null;
  }
}

async function fromCoinGecko(): Promise<number | null> {
  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd",
      { signal: AbortSignal.timeout(4000), cache: "no-store" },
    );
    if (!res.ok) return null;
    const body = await res.json();
    const price = body?.solana?.usd;
    return Number.isFinite(Number(price)) ? Number(price) : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const jup = await fromJupiter();
  if (jup) {
    return NextResponse.json(
      { rate: jup, source: "jupiter", at: Date.now() },
      { headers: { "cache-control": "no-store" } },
    );
  }

  const cg = await fromCoinGecko();
  if (cg) {
    return NextResponse.json(
      { rate: cg, source: "coingecko", at: Date.now() },
      { headers: { "cache-control": "no-store" } },
    );
  }

  return NextResponse.json(
    { rate: null, source: null, error: "No price feed responded." },
    { status: 503, headers: { "cache-control": "no-store" } },
  );
}
