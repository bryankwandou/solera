/**
 * Solera — media mirror
 *
 * Pulls every artifact in the manifest down from IPFS at full resolution and
 * writes it under public/art/, keyed by CID. Public gateways are slow and drop
 * requests under load, so this walks a small pool of them, retries, and resumes:
 * anything already on disk is skipped, which makes it safe to run repeatedly
 * until the set is complete.
 *
 *   node scripts/mirror-media.mjs            # everything
 *   node scripts/mirror-media.mjs --limit 40 # a first batch
 */

import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { resolve } from "node:path";

const GATEWAYS = [
  "https://ipfs.io/ipfs/",
  "https://cloudflare-ipfs.com/ipfs/",
  "https://gateway.pinata.cloud/ipfs/",
  "https://dweb.link/ipfs/",
];

const MANIFEST = resolve(process.cwd(), "data/objkt-collection.json");
const OUT_DIR = resolve(process.cwd(), "public/art");
const CONCURRENCY = 4;

const limitArg = process.argv.indexOf("--limit");
const LIMIT = limitArg > -1 ? Number(process.argv[limitArg + 1]) : Infinity;

const cidOf = (uri) => (uri?.startsWith("ipfs://") ? uri.slice(7) : null);

const EXT = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "audio/mpeg": "mp3",
};

async function exists(path) {
  try {
    const s = await stat(path);
    return s.size > 0;
  } catch {
    return false;
  }
}

async function fetchWithFallback(cid) {
  for (const gw of GATEWAYS) {
    try {
      const res = await fetch(gw + cid, {
        signal: AbortSignal.timeout(45_000),
      });
      if (!res.ok) continue;
      return Buffer.from(await res.arrayBuffer());
    } catch {
      // Try the next gateway rather than failing the whole run on one bad host.
    }
  }
  return null;
}

async function main() {
  const manifest = JSON.parse(await readFile(MANIFEST, "utf8"));
  await mkdir(OUT_DIR, { recursive: true });

  const jobs = manifest.items
    .map((item) => {
      const cid = cidOf(item.media.artifact);
      if (!cid) return null;
      return {
        cid,
        title: item.title,
        file: resolve(OUT_DIR, `${cid}.${EXT[item.mime] ?? "bin"}`),
      };
    })
    .filter(Boolean)
    .slice(0, LIMIT);

  console.log(`${jobs.length} artifacts queued`);

  let done = 0;
  let skipped = 0;
  let failed = 0;
  let cursor = 0;

  async function worker() {
    while (cursor < jobs.length) {
      const job = jobs[cursor++];

      if (await exists(job.file)) {
        skipped++;
        continue;
      }

      const bytes = await fetchWithFallback(job.cid);
      if (!bytes) {
        failed++;
        console.log(`  miss  ${job.cid}  ${job.title.slice(0, 48)}`);
        continue;
      }

      await writeFile(job.file, bytes);
      done++;
      if (done % 10 === 0) {
        console.log(`  ${done} written, ${skipped} already on disk, ${failed} missed`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  console.log(
    `\nWritten ${done}, skipped ${skipped}, missed ${failed}.` +
      (failed ? " Re-run to retry the misses." : ""),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
