"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import {
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import {
  createTransferCheckedInstruction,
  getAssociatedTokenAddress,
} from "@solana/spl-token";
import type { Piece } from "@/lib/collection";
import { useSolRate } from "@/hooks/use-sol-rate";
import { formatSol, formatUsdc, quote, type Currency } from "@/lib/price";
import { DEVNET_USDC_MINT, TREASURY } from "@/lib/config";

type Status =
  | { kind: "idle" }
  | { kind: "building" }
  | { kind: "signing" }
  | { kind: "confirming"; sig: string }
  | { kind: "done"; sig: string }
  | { kind: "error"; message: string };

/**
 * Settlement in either currency against a single locked price.
 *
 * The seller locked one leg. Whichever leg the buyer picks, the amount is
 * recomputed against the rate at the moment they press the button — not the
 * rate that happened to be on screen when the page loaded.
 */
export function BuyPanel({ piece }: { piece: Piece }) {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();
  const { setVisible } = useWalletModal();
  const { rate } = useSolRate();

  const [payWith, setPayWith] = useState<Currency>(piece.price.lockedCurrency);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const listing = {
    lockedCurrency: piece.price.lockedCurrency,
    lockedAmount: piece.price.usdc,
  };
  const q = rate ? quote(listing, rate) : null;

  const busy =
    status.kind === "building" ||
    status.kind === "signing" ||
    status.kind === "confirming";

  async function buy() {
    if (!connected || !publicKey) {
      setVisible(true);
      return;
    }
    if (!rate) {
      setStatus({ kind: "error", message: "No live rate — cannot quote yet." });
      return;
    }

    try {
      setStatus({ kind: "building" });

      // Requote at press time. The figure on screen may be up to 20s stale.
      const fresh = await fetch("/api/rate", { cache: "no-store" }).then((r) =>
        r.json(),
      );
      if (!fresh?.rate) throw new Error("Price feed did not answer.");
      const settled = quote(listing, fresh.rate);

      const treasury = new PublicKey(TREASURY);
      const tx = new Transaction();

      if (payWith === "SOL") {
        tx.add(
          SystemProgram.transfer({
            fromPubkey: publicKey,
            toPubkey: treasury,
            lamports: Math.round(settled.sol * LAMPORTS_PER_SOL),
          }),
        );
      } else {
        const mint = new PublicKey(DEVNET_USDC_MINT);
        const from = await getAssociatedTokenAddress(mint, publicKey);
        const to = await getAssociatedTokenAddress(mint, treasury, true);
        tx.add(
          createTransferCheckedInstruction(
            from,
            mint,
            to,
            publicKey,
            Math.round(settled.usdc * 1_000_000), // USDC carries 6 decimals
            6,
          ),
        );
      }

      setStatus({ kind: "signing" });
      const sig = await sendTransaction(tx, connection);

      setStatus({ kind: "confirming", sig });
      const bh = await connection.getLatestBlockhash();
      await connection.confirmTransaction(
        { signature: sig, ...bh },
        "confirmed",
      );

      setStatus({ kind: "done", sig });
    } catch (err) {
      setStatus({
        kind: "error",
        message:
          err instanceof Error
            ? err.message
            : "The transaction did not go through.",
      });
    }
  }

  return (
    <div className="mt-7 rounded-2xl border border-hairline bg-ink-raised p-5 sm:p-6">
      <div className="flex items-start justify-between gap-6">
        <div>
          <span className="font-mono text-[0.62rem] tracking-[0.16em] text-bone-muted uppercase">
            Price
          </span>
          <p
            className={clsx(
              "mt-1.5 font-display text-3xl tabular-nums",
              listing.lockedCurrency === "USDC" ? "text-usdc" : "text-sol",
            )}
          >
            {listing.lockedCurrency === "USDC"
              ? `${formatUsdc(listing.lockedAmount)} USDC`
              : `${formatSol(listing.lockedAmount)} SOL`}
          </p>
          <p className="mt-1 font-mono text-[0.72rem] text-bone-muted">
            {q
              ? listing.lockedCurrency === "USDC"
                ? `floats at ≈ ${formatSol(q.sol)} SOL`
                : `floats at ≈ ${formatUsdc(q.usdc)} USDC`
              : "quoting…"}
          </p>
        </div>

        <div className="text-right">
          <span className="font-mono text-[0.62rem] tracking-[0.16em] text-bone-muted uppercase">
            Pay with
          </span>
          <div className="mt-1.5 flex rounded-full border border-hairline bg-ink p-0.5">
            {(["USDC", "SOL"] as const).map((c) => (
              <button
                key={c}
                onClick={() => setPayWith(c)}
                disabled={busy}
                className={clsx(
                  "rounded-full px-3.5 py-1.5 font-mono text-[0.7rem] transition-colors disabled:opacity-50",
                  payWith === c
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
      </div>

      <button
        onClick={buy}
        disabled={busy}
        className={clsx(
          "group relative mt-6 w-full overflow-hidden rounded-full py-3.5 text-sm font-medium transition-transform duration-300",
          busy
            ? "cursor-wait bg-ink-panel text-bone-muted"
            : "bg-bone text-ink hover:scale-[1.01] active:scale-[0.99]",
        )}
      >
        <span className="relative z-10">
          {!connected
            ? "Connect a wallet"
            : status.kind === "building"
              ? "Requoting…"
              : status.kind === "signing"
                ? "Waiting on your signature…"
                : status.kind === "confirming"
                  ? "Confirming on devnet…"
                  : status.kind === "done"
                    ? "Settled"
                    : q
                      ? `Buy for ${payWith === "USDC" ? `${formatUsdc(q.usdc)} USDC` : `${formatSol(q.sol)} SOL`}`
                      : "Buy"}
        </span>
        {!busy && (
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-amber-bright to-amber transition-transform duration-500 group-hover:translate-x-0" />
        )}
      </button>

      {status.kind === "error" && (
        <p className="mt-3 text-[0.78rem] leading-relaxed text-amber-deep">
          {status.message}
        </p>
      )}

      {(status.kind === "confirming" || status.kind === "done") && (
        <a
          href={`https://explorer.solana.com/tx/${status.sig}?cluster=devnet`}
          target="_blank"
          rel="noreferrer"
          className="mt-3 block font-mono text-[0.72rem] break-all text-sol transition-opacity hover:opacity-75"
        >
          {status.sig} ↗
        </a>
      )}

      <p className="mt-4 border-t border-hairline pt-3 text-[0.7rem] leading-relaxed text-bone-muted">
        Devnet. Get test SOL from a faucet, and devnet USDC from Circle&apos;s.
        Nothing here moves mainnet value.
      </p>
    </div>
  );
}
