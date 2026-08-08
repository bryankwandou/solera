/**
 * Solera — objkt.com harvester
 *
 * Pulls the complete created-works record for a Tezos address off the public
 * objkt GraphQL API (no auth, 120 req/min, 500 rows max per page) and writes a
 * single normalised JSON manifest that the rest of the pipeline reads.
 *
 *   node scripts/harvest-objkt.mjs
 */

import { writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const ENDPOINT = "https://data.objkt.com/v3/graphql";
const CREATOR = process.env.TEZOS_CREATOR ?? "tz2LB1bnJNcyQe5Fy89XJKvhCcDfovpZ2gi5";
const PAGE = 500;
const OUT = resolve(process.cwd(), "data/objkt-collection.json");

const QUERY = `
query Created($creator: String!, $limit: Int!, $offset: Int!) {
  token(
    where: { creators: { creator_address: { _eq: $creator } } }
    order_by: { pk: asc }
    limit: $limit
    offset: $offset
  ) {
    pk
    token_id
    name
    description
    display_uri
    artifact_uri
    thumbnail_uri
    mime
    supply
    timestamp
    royalties { amount decimals receiver_address }
    tags { tag { name } }
    fa { contract name path }
    lowest_ask
    dimensions
  }
}`;

async function gql(variables, attempt = 1) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query: QUERY, variables }),
  });

  if (res.status === 429 && attempt <= 5) {
    const wait = attempt * 2000;
    console.log(`  rate limited, waiting ${wait}ms`);
    await new Promise((r) => setTimeout(r, wait));
    return gql(variables, attempt + 1);
  }
  if (!res.ok) throw new Error(`objkt responded ${res.status}`);

  const body = await res.json();
  if (body.errors) throw new Error(JSON.stringify(body.errors));
  return body.data.token;
}

/** objkt stores media as ipfs:// — turn it into something a browser can load. */
function gateway(uri) {
  if (!uri) return null;
  return uri.startsWith("ipfs://")
    ? `https://ipfs.io/ipfs/${uri.slice(7)}`
    : uri;
}

/**
 * Descriptions on these pieces end with a long hashtag block. Split the prose
 * from the tags so the UI can render each properly instead of dumping 40
 * hashtags into a paragraph.
 */
function splitDescription(raw) {
  if (!raw) return { body: "", hashtags: [] };
  const hashtags = [...raw.matchAll(/#([\p{L}\p{N}_]+)/gu)].map((m) => m[1]);
  const body = raw
    .replace(/#[\p{L}\p{N}_]+/gu, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { body, hashtags: [...new Set(hashtags)] };
}

/**
 * Pricing rule from the brief: a piece listed on Tezos carries its number
 * across as USDC (5 xtz -> 5 USDC, 31 xtz -> 31 USDC), clamped to 1..31.
 * Anything unlisted settles at the flat 5 USDC floor.
 */
function priceUsdc(lowestAsk) {
  if (!lowestAsk) return 5;
  const xtz = Number(lowestAsk) / 1_000_000;
  if (!Number.isFinite(xtz) || xtz <= 0) return 5;
  return Math.min(31, Math.max(1, Math.round(xtz)));
}

async function main() {
  console.log(`Harvesting created works for ${CREATOR}`);
  const rows = [];

  for (let offset = 0; ; offset += PAGE) {
    const page = await gql({ creator: CREATOR, limit: PAGE, offset });
    rows.push(...page);
    console.log(`  +${page.length} (total ${rows.length})`);
    if (page.length < PAGE) break;
    await new Promise((r) => setTimeout(r, 600)); // stay well under 120/min
  }

  const items = rows.map((t) => {
    const { body, hashtags } = splitDescription(t.description);
    return {
      id: `objkt-${t.fa?.contract}-${t.token_id}`,
      source: "objkt",
      sourcePk: t.pk,
      tokenId: t.token_id,
      contract: t.fa?.contract ?? null,
      collection: t.fa?.name ?? null,
      collectionPath: t.fa?.path ?? null,
      title: t.name ?? "Untitled",
      description: body,
      hashtags,
      tags: (t.tags ?? []).map((x) => x.tag.name),
      mime: t.mime,
      supply: t.supply,
      mintedAt: t.timestamp,
      dimensions: t.dimensions ?? null,
      royaltyBps: (t.royalties ?? []).reduce(
        (sum, r) => sum + Math.round((Number(r.amount) / 10 ** r.decimals) * 10000),
        0,
      ),
      media: {
        artifact: t.artifact_uri,
        display: t.display_uri,
        thumbnail: t.thumbnail_uri,
        artifactUrl: gateway(t.artifact_uri),
        displayUrl: gateway(t.display_uri),
        thumbnailUrl: gateway(t.thumbnail_uri),
      },
      origin: {
        chain: "tezos",
        url: `https://objkt.com/tokens/${t.fa?.contract}/${t.token_id}`,
        lowestAskMutez: t.lowest_ask ?? null,
      },
      price: {
        usdc: priceUsdc(t.lowest_ask),
        // SOL side is resolved at mint time against the locked USDC figure.
        lockedCurrency: "USDC",
      },
    };
  });

  const collections = [...new Set(items.map((i) => i.collection).filter(Boolean))];

  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(
    OUT,
    JSON.stringify(
      {
        creator: CREATOR,
        alias: "nayrbryanGaming",
        harvestedAt: new Date().toISOString(),
        count: items.length,
        collections,
        items,
      },
      null,
      2,
    ),
  );

  console.log(`\nWrote ${items.length} pieces to ${OUT}`);
  console.log(`Collections: ${collections.join(", ")}`);
  const dist = items.reduce((acc, i) => {
    acc[i.price.usdc] = (acc[i.price.usdc] ?? 0) + 1;
    return acc;
  }, {});
  console.log("USDC price spread:", dist);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
