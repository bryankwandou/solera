"use client";

import { useMemo, useState } from "react";
import { clsx } from "clsx";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { Keypair, PublicKey, SystemProgram, Transaction } from "@solana/web3.js";
import {
  MINT_SIZE,
  TOKEN_PROGRAM_ID,
  createAssociatedTokenAccountInstruction,
  createInitializeMint2Instruction,
  createMintToInstruction,
  getAssociatedTokenAddress,
  getMinimumBalanceForRentExemptMint,
} from "@solana/spl-token";
import { useSolRate } from "@/hooks/use-sol-rate";
import { formatSol, formatUsdc, quote, type Currency } from "@/lib/price";

const LICENSES = [
  "All rights reserved",
  "CC BY 4.0 — attribution",
  "CC BY-SA 4.0 — attribution, share alike",
  "CC BY-NC 4.0 — attribution, non-commercial",
  "CC0 — public domain",
];

type Stage =
  | { kind: "idle" }
  | { kind: "working"; note: string }
  | { kind: "done"; sig: string; mint: string }
  | { kind: "error"; message: string };

/**
 * The create form, laid out the way objkt lays theirs out — file first, then the
 * written record, then editions and rights, then the listing. Familiar order
 * matters more than novelty here; artists coming across from Tezos already know
 * where everything lives.
 *
 * Submitting mints a real SPL token on devnet: a fresh mint account with zero
 * decimals, an associated account for the creator, and `editions` tokens minted
 * into it. The signature is shown so it can be checked on the explorer.
 */
export function MintForm() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();
  const { setVisible } = useWalletModal();
  const { rate } = useSolRate();

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [collection, setCollection] = useState("");
  const [editions, setEditions] = useState(1);
  const [royalty, setRoyalty] = useState(10);
  const [license, setLicense] = useState(LICENSES[0]);
  const [listNow, setListNow] = useState(true);
  const [lockedCurrency, setLockedCurrency] = useState<Currency>("USDC");
  const [amount, setAmount] = useState(5);
  const [stage, setStage] = useState<Stage>({ kind: "idle" });

  const tagList = useMemo(
    () =>
      tags
        .split(/[,\n]/)
        .map((t) => t.trim().replace(/^#/, ""))
        .filter(Boolean),
    [tags],
  );

  const q = rate ? quote({ lockedCurrency, lockedAmount: amount }, rate) : null;
  const ready = Boolean(file && title.trim() && connected);
  const busy = stage.kind === "working";

  function onFile(f: File | null) {
    setFile(f);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!connected || !publicKey) {
      setVisible(true);
      return;
    }
    if (!file || !title.trim()) return;

    try {
      setStage({ kind: "working", note: "Preparing the mint account" });

      const mint = Keypair.generate();
      const rent = await getMinimumBalanceForRentExemptMint(connection);
      const ata = await getAssociatedTokenAddress(mint.publicKey, publicKey);

      const tx = new Transaction().add(
        SystemProgram.createAccount({
          fromPubkey: publicKey,
          newAccountPubkey: mint.publicKey,
          space: MINT_SIZE,
          lamports: rent,
          programId: TOKEN_PROGRAM_ID,
        }),
        // Zero decimals: an edition is a whole thing or it is nothing.
        createInitializeMint2Instruction(
          mint.publicKey,
          0,
          publicKey,
          publicKey,
          TOKEN_PROGRAM_ID,
        ),
        createAssociatedTokenAccountInstruction(
          publicKey,
          ata,
          publicKey,
          mint.publicKey,
        ),
        createMintToInstruction(mint.publicKey, ata, publicKey, editions),
      );

      setStage({ kind: "working", note: "Waiting on your signature" });
      const sig = await sendTransaction(tx, connection, { signers: [mint] });

      setStage({ kind: "working", note: "Confirming on devnet" });
      const bh = await connection.getLatestBlockhash();
      await connection.confirmTransaction({ signature: sig, ...bh }, "confirmed");

      setStage({ kind: "done", sig, mint: mint.publicKey.toBase58() });
    } catch (err) {
      setStage({
        kind: "error",
        message:
          err instanceof Error ? err.message : "The mint did not go through.",
      });
    }
  }

  if (stage.kind === "done") {
    return <Receipt stage={stage} title={title} onReset={() => setStage({ kind: "idle" })} />;
  }

  return (
    <form onSubmit={submit} className="mt-10 space-y-10">
      <Section n="01" heading="The file" hint="Image, video or audio. Up to 100 MB.">
        <label
          className={clsx(
            "flex min-h-56 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-6 text-center transition-colors",
            file
              ? "border-amber/40 bg-amber/[0.03]"
              : "border-hairline-strong bg-ink-raised hover:border-amber/40",
          )}
        >
          <input
            type="file"
            accept="image/*,video/*,audio/*"
            className="sr-only"
            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
          />
          {preview && file?.type.startsWith("image/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt=""
              className="max-h-64 rounded-lg object-contain"
            />
          ) : (
            <>
              <span className="font-display text-lg text-bone-dim">
                {file ? file.name : "Drop a file, or pick one"}
              </span>
              <span className="font-mono text-[0.7rem] text-bone-muted">
                {file
                  ? `${(file.size / 1_048_576).toFixed(1)} MB · ${file.type}`
                  : "jpg · png · gif · mp4 · mp3"}
              </span>
            </>
          )}
        </label>
      </Section>

      <Section n="02" heading="The record" hint="What this is, in your words.">
        <Field label="Title" required>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            required
            placeholder="Strength Is Not Always Shiny"
            className={inputClass}
          />
        </Field>

        <Field label="Description">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={6}
            placeholder="Write the wall label. What it is, where it was made, why it exists."
            className={clsx(inputClass, "resize-y leading-relaxed")}
          />
        </Field>

        <Field label="Tags" hint="Comma separated. These drive search.">
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="photography, rust, indonesia"
            className={inputClass}
          />
          {tagList.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {tagList.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-hairline px-2.5 py-1 font-mono text-[0.68rem] text-bone-muted"
                  style={{ animation: "solera-rise 300ms var(--ease-out-quart) both" }}
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </Field>

        <Field label="Collection" hint="Leave blank to keep it loose.">
          <input
            value={collection}
            onChange={(e) => setCollection(e.target.value)}
            placeholder="Creative Art"
            className={inputClass}
          />
        </Field>
      </Section>

      <Section n="03" heading="Editions and rights">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Editions" hint="How many exist. One is one.">
            <input
              type="number"
              min={1}
              max={10000}
              value={editions}
              onChange={(e) =>
                setEditions(Math.max(1, Math.min(10000, Number(e.target.value))))
              }
              className={inputClass}
            />
          </Field>

          <Field label="Royalty" hint="Taken on every resale.">
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={25}
                step={0.5}
                value={royalty}
                onChange={(e) => setRoyalty(Number(e.target.value))}
                className="flex-1 accent-[#e8a33d]"
              />
              <span className="w-16 text-right font-mono text-sm tabular-nums text-bone-dim">
                {royalty.toFixed(1)}%
              </span>
            </div>
          </Field>
        </div>

        <Field label="License">
          <select
            value={license}
            onChange={(e) => setLicense(e.target.value)}
            className={inputClass}
          >
            {LICENSES.map((l) => (
              <option key={l} value={l} className="bg-ink">
                {l}
              </option>
            ))}
          </select>
        </Field>
      </Section>

      <Section
        n="04"
        heading="The listing"
        hint="Pick the currency you want to be paid in. That side is fixed; the other floats."
      >
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={listNow}
            onChange={(e) => setListNow(e.target.checked)}
            className="h-4 w-4 accent-[#e8a33d]"
          />
          <span className="text-sm text-bone-dim">
            List for sale as soon as it mints
          </span>
        </label>

        {listNow && (
          <div
            className="mt-5 space-y-5"
            style={{ animation: "solera-rise 400ms var(--ease-out-quart) both" }}
          >
            <div className="flex flex-wrap items-end gap-5">
              <Field label="Locked price" className="flex-1 min-w-48">
                <input
                  type="number"
                  min={0}
                  step={lockedCurrency === "USDC" ? 1 : 0.01}
                  value={amount}
                  onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                  className={inputClass}
                />
              </Field>

              <div className="flex rounded-full border border-hairline bg-ink p-0.5">
                {(["USDC", "SOL"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setLockedCurrency(c);
                      setAmount(c === "USDC" ? 5 : 0.05);
                    }}
                    className={clsx(
                      "rounded-full px-4 py-2 font-mono text-[0.72rem] transition-colors",
                      lockedCurrency === c
                        ? c === "USDC"
                          ? "bg-usdc/15 text-usdc"
                          : "bg-sol/15 text-sol"
                        : "text-bone-muted hover:text-bone-dim",
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <p className="rounded-xl border border-hairline bg-ink-panel px-4 py-3 font-mono text-[0.75rem] text-bone-muted">
              {q ? (
                <>
                  Buyers see{" "}
                  <span className="text-usdc">{formatUsdc(q.usdc)} USDC</span> or{" "}
                  <span className="text-sol">{formatSol(q.sol)} SOL</span>. The{" "}
                  {lockedCurrency} figure never moves; the other is requoted at
                  every view and again at checkout.
                </>
              ) : (
                "Waiting on a rate before it can quote both legs."
              )}
            </p>
          </div>
        )}
      </Section>

      {stage.kind === "error" && (
        <p className="rounded-xl border border-amber-deep/40 bg-amber-deep/5 px-4 py-3 text-sm text-amber-deep">
          {stage.message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4 border-t border-hairline pt-8">
        <button
          type="submit"
          disabled={busy || (connected && !ready)}
          className={clsx(
            "group relative overflow-hidden rounded-full px-8 py-3.5 text-sm font-medium transition-transform duration-300",
            busy
              ? "cursor-wait bg-ink-panel text-bone-muted"
              : connected && !ready
                ? "cursor-not-allowed bg-ink-panel text-bone-muted"
                : "bg-bone text-ink hover:scale-[1.02] active:scale-[0.99]",
          )}
        >
          <span className="relative z-10">
            {!connected
              ? "Connect a wallet"
              : busy
                ? stage.note
                : "Mint on devnet"}
          </span>
          {!busy && ready && (
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-amber-bright to-amber transition-transform duration-500 group-hover:translate-x-0" />
          )}
        </button>

        <p className="text-[0.75rem] text-bone-muted">
          Costs a fraction of a devnet SOL in rent. Faucet at{" "}
          <a
            href="https://faucet.solana.com"
            target="_blank"
            rel="noreferrer"
            className="text-amber hover:underline"
          >
            faucet.solana.com
          </a>
          .
        </p>
      </div>
    </form>
  );
}

const inputClass =
  "w-full rounded-xl border border-hairline bg-ink-panel px-4 py-3 text-sm text-bone placeholder:text-bone-muted transition-colors focus:border-amber/50 focus:outline-none";

function Section({
  n,
  heading,
  hint,
  children,
}: {
  n: string;
  heading: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-6 border-t border-hairline pt-8 md:grid-cols-[180px_1fr]">
      <div>
        <span className="font-mono text-[0.65rem] tracking-[0.18em] text-amber">
          {n}
        </span>
        <h2 className="mt-1.5 font-display text-lg text-bone">{heading}</h2>
        {hint && (
          <p className="mt-1.5 text-[0.78rem] leading-relaxed text-bone-muted">
            {hint}
          </p>
        )}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  hint,
  required,
  className,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={clsx("block", className)}>
      <span className="font-mono text-[0.65rem] tracking-[0.14em] text-bone-muted uppercase">
        {label}
        {required && <span className="ml-1 text-amber">*</span>}
      </span>
      <div className="mt-2">{children}</div>
      {hint && <p className="mt-1.5 text-[0.72rem] text-bone-muted">{hint}</p>}
    </label>
  );
}

function Receipt({
  stage,
  title,
  onReset,
}: {
  stage: { kind: "done"; sig: string; mint: string };
  title: string;
  onReset: () => void;
}) {
  return (
    <div
      className="mt-10 rounded-2xl border border-hairline bg-ink-raised p-8"
      style={{ animation: "solera-rise 500ms var(--ease-out-quart) both" }}
    >
      <span className="font-mono text-[0.65rem] tracking-[0.18em] text-sol uppercase">
        Minted
      </span>
      <h2 className="mt-3 font-display text-2xl text-bone">
        {title || "Untitled"} is on devnet.
      </h2>

      <dl className="mt-6 space-y-3 border-t border-hairline pt-5 text-sm">
        <div>
          <dt className="font-mono text-[0.62rem] tracking-wider text-bone-muted uppercase">
            Mint address
          </dt>
          <dd className="mt-1 font-mono text-[0.78rem] break-all text-bone-dim">
            {stage.mint}
          </dd>
        </div>
        <div>
          <dt className="font-mono text-[0.62rem] tracking-wider text-bone-muted uppercase">
            Signature
          </dt>
          <dd className="mt-1">
            <a
              href={`https://explorer.solana.com/tx/${stage.sig}?cluster=devnet`}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[0.78rem] break-all text-sol hover:underline"
            >
              {stage.sig} ↗
            </a>
          </dd>
        </div>
      </dl>

      <button
        onClick={onReset}
        className="mt-7 rounded-full border border-hairline px-6 py-2.5 text-sm text-bone-dim transition-colors hover:border-amber/50 hover:text-bone"
      >
        Mint another
      </button>
    </div>
  );
}
