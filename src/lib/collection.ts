import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { cache } from "react";

export type Piece = {
  id: string;
  source: "objkt" | "drip";
  sourcePk: number;
  tokenId: string;
  contract: string | null;
  collection: string | null;
  collectionPath: string | null;
  title: string;
  description: string;
  hashtags: string[];
  tags: string[];
  mime: string;
  supply: number;
  mintedAt: string;
  dimensions: unknown;
  royaltyBps: number;
  media: {
    artifact: string;
    display: string | null;
    thumbnail: string | null;
    artifactUrl: string | null;
    displayUrl: string | null;
    thumbnailUrl: string | null;
  };
  origin: {
    chain: "tezos" | "solana";
    url: string;
    lowestAskMutez: number | null;
  };
  price: { usdc: number; lockedCurrency: "USDC" | "SOL" };
};

export type Manifest = {
  creator: string;
  alias: string;
  harvestedAt: string;
  count: number;
  collections: string[];
  items: Piece[];
};

export const getManifest = cache(async (): Promise<Manifest> => {
  const raw = await readFile(
    resolve(process.cwd(), "data/objkt-collection.json"),
    "utf8",
  );
  return JSON.parse(raw) as Manifest;
});

export async function getPiece(id: string): Promise<Piece | undefined> {
  const { items } = await getManifest();
  return items.find((p) => p.id === id);
}

/**
 * Deterministic shuffle so the featured strip is varied but stable between the
 * server render and the client — a random order here would hydrate mismatched.
 */
export function pick<T>(items: T[], count: number, seed = 7): T[] {
  const out: T[] = [];
  const step = Math.max(1, Math.floor(items.length / count));
  for (let i = 0; out.length < count && i < items.length; i += step) {
    out.push(items[(i + seed) % items.length]);
  }
  return out;
}
