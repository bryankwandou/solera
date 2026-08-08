# Solera

An artist-owned art marketplace on Solana devnet, built around two ideas that
most NFT storefronts get wrong.

**Provenance should survive a chain migration.** 515 pieces made between 2022 and
2026 on Tezos were read out of objkt's public API and carried across with their
titles, descriptions, tags, royalty splits, edition sizes, IPFS artifacts and —
importantly — their original mint dates and a pointer back to the contract they
came from. A 2022 piece reads as a 2022 piece here, not as a fresh mint.

**A price should not force a currency on the buyer.** A seller locks one side of
a listing, in USDC or in SOL. That side never moves. The other side is derived
from the live rate at display time and requoted once more the instant the buyer
signs. Either side is payable.

The name comes from the Andalusian *solera* system: barrels stacked in tiers,
new wine poured onto old, nothing ever fully drained, so what you draw today
carries a trace of every year since the system was laid down.

## Running it

```bash
npm install
cp .env.example .env.local
npm run dev
```

Devnet SOL from [faucet.solana.com](https://faucet.solana.com). Devnet USDC from
Circle's faucet. Nothing in this build touches mainnet.

## Re-harvesting the catalogue

```bash
npm run harvest
```

Reads every created token for `tz2LB1bnJNcyQe5Fy89XJKvhCcDfovpZ2gi5` from
`data.objkt.com/v3/graphql`, paginating at 500 rows and pacing under the 120
req/min limit, then writes `data/objkt-collection.json`. The endpoint needs no
key.

Pricing is applied during the harvest: a piece with a live Tezos ask carries its
number across as USDC, clamped to 1–31; anything unlisted settles at a 5 USDC
floor. The current spread is 408 pieces at 5, 79 at 10, 26 at 1, and two
outliers.

## How the two currencies stay in agreement

`src/lib/price.ts` holds a single `quote()` function. The grid, the detail page,
the parity calculator on the landing page and the checkout all call it against
the same feed, so a piece cannot show one SOL figure in a card and a different
one on its own page.

Quotes carry a timestamp and expire after 30 seconds. Past that they are stale
and must be refetched before they can be signed. `BuyPanel` refetches the rate at
press time regardless and builds the transfer from that value rather than from
whatever was rendered — the gap between display and fill is the protocol's to
carry, and bounding it is the whole point.

The rate itself comes from `/api/rate`, which tries Jupiter first and falls back
to CoinGecko. If both fail it returns 503 rather than a guess; a marketplace that
invents a rate makes someone overpay.

## On chain

Everything runs against Solana devnet through Wallet Standard, so Phantom,
Solflare and Backpack are all discovered without an adapter list.

- **Minting** (`src/components/mint-form.tsx`) creates a real SPL mint with zero
  decimals, opens an associated token account for the creator, and mints the
  edition count into it — four instructions in one transaction, signed by the
  creator and the new mint keypair.
- **Buying** (`src/components/buy-panel.tsx`) sends either a `SystemProgram`
  transfer for the SOL leg or a checked SPL transfer against Circle's devnet USDC
  mint for the USDC leg.
- Both surface the signature with an explorer link, because a claim that
  something is on chain should be checkable in one click.

## Layout

```
data/objkt-collection.json   harvested catalogue, 515 entries
scripts/harvest-objkt.mjs    the harvester
src/lib/price.ts             quote(), staleness, formatting
src/lib/collection.ts        manifest loader
src/lib/config.ts            devnet addresses
src/components/              UI, wallet, parity calculator
src/app/                     routes
brand.md                     palette, mark, voice
```

## Design

Warm ground rather than the blue-black every Solana front end reaches for —
galleries light work with tungsten. Currency colour is load-bearing: green means
the figure is quoted in SOL, blue means USDC, and neither is used for anything
else. Details in [brand.md](./brand.md).

## Devnet only

The treasury is a throwaway keypair generated for this build; its secret is
git-ignored and only the public key ships. No mainnet value moves through any
code path here.
