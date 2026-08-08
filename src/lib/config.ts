/**
 * Devnet constants.
 *
 * The treasury is a throwaway devnet keypair generated for this build. Its
 * secret never leaves the machine and is git-ignored; only the public key is
 * shipped, because that is all a client needs to pay into it.
 */

export const TREASURY =
  process.env.NEXT_PUBLIC_TREASURY ??
  "HsZrkspuCuvTghKBVTvTMTMse5cLCLwXH689i1uDBStP";

/** Circle's devnet USDC. Six decimals, same as mainnet. */
export const DEVNET_USDC_MINT =
  process.env.NEXT_PUBLIC_USDC_MINT ??
  "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU";

export const USDC_DECIMALS = 6;

export const EXPLORER = (sig: string) =>
  `https://explorer.solana.com/tx/${sig}?cluster=devnet`;

export const ARTIST = {
  alias: "nayrbryanGaming",
  tezos: "tz2LB1bnJNcyQe5Fy89XJKvhCcDfovpZ2gi5",
  tzdomain: "nayrbryangaming.tez",
  objkt: "https://objkt.com/@nayrbryangaming/created",
};
