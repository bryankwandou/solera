"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { PublicKey, Transaction } from "@solana/web3.js";
import {
  createBurnCheckedInstruction,
  createCloseAccountInstruction,
  getAccount,
  getAssociatedTokenAddress,
  getMint,
} from "@solana/spl-token";

type Loaded = {
  mint: PublicKey;
  ata: PublicKey;
  balance: bigint;
  decimals: number;
};

type Stage =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "ready"; token: Loaded }
  | { kind: "burning"; note: string }
  | { kind: "done"; sig: string }
  | { kind: "error"; message: string };

/**
 * Burns editions of a mint the connected wallet holds.
 *
 * The address is checked against the chain before the button becomes live —
 * asking someone to confirm an irreversible action against an address that
 * might not even be theirs is how people destroy the wrong thing.
 */
export function BurnPanel() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();
  const { setVisible } = useWalletModal();

  const [address, setAddress] = useState("");
  const [amount, setAmount] = useState(1);
  const [closeAccount, setCloseAccount] = useState(true);
  const [confirmed, setConfirmed] = useState(false);
  const [stage, setStage] = useState<Stage>({ kind: "idle" });

  async function check() {
    if (!publicKey) {
      setVisible(true);
      return;
    }
    try {
      setStage({ kind: "checking" });
      const mint = new PublicKey(address.trim());
      const ata = await getAssociatedTokenAddress(mint, publicKey);
      const [account, info] = await Promise.all([
        getAccount(connection, ata),
        getMint(connection, mint),
      ]);

      if (account.amount === 0n) {
        setStage({ kind: "error", message: "You hold none of this mint." });
        return;
      }

      setAmount(1);
      setConfirmed(false);
      setStage({
        kind: "ready",
        token: {
          mint,
          ata,
          balance: account.amount,
          decimals: info.decimals,
        },
      });
    } catch (err) {
      setStage({
        kind: "error",
        message:
          err instanceof Error
            ? `Could not read that mint: ${err.message}`
            : "Could not read that mint.",
      });
    }
  }

  async function burn(token: Loaded) {
    if (!publicKey) return;
    try {
      setStage({ kind: "burning", note: "Waiting on your signature" });

      const tx = new Transaction().add(
        createBurnCheckedInstruction(
          token.ata,
          token.mint,
          publicKey,
          BigInt(amount) * BigInt(10 ** token.decimals),
          token.decimals,
        ),
      );

      // Only worth closing when the last edition is going — otherwise the
      // account still holds a balance and the instruction would fail.
      if (closeAccount && BigInt(amount) === token.balance) {
        tx.add(
          createCloseAccountInstruction(token.ata, publicKey, publicKey),
        );
      }

      const sig = await sendTransaction(tx, connection);
      setStage({ kind: "burning", note: "Confirming on devnet" });

      const bh = await connection.getLatestBlockhash();
      await connection.confirmTransaction({ signature: sig, ...bh }, "confirmed");
      setStage({ kind: "done", sig });
    } catch (err) {
      setStage({
        kind: "error",
        message:
          err instanceof Error ? err.message : "The burn did not go through.",
      });
    }
  }

  if (stage.kind === "done") {
    return (
      <div
        className="mt-10 rounded-2xl border border-hairline bg-ink-raised p-7"
        style={{ animation: "solera-rise 500ms var(--ease-out-quart) both" }}
      >
        <span className="font-mono text-[0.65rem] tracking-[0.18em] text-amber uppercase">
          Burned
        </span>
        <p className="mt-3 font-display text-xl text-bone">
          The supply is reduced on chain.
        </p>
        <a
          href={`https://explorer.solana.com/tx/${stage.sig}?cluster=devnet`}
          target="_blank"
          rel="noreferrer"
          className="mt-4 block font-mono text-[0.75rem] break-all text-sol hover:underline"
        >
          {stage.sig} ↗
        </a>
        <button
          onClick={() => {
            setStage({ kind: "idle" });
            setAddress("");
          }}
          className="mt-6 rounded-full border border-hairline px-5 py-2.5 text-sm text-bone-dim transition-colors hover:border-amber/50 hover:text-bone"
        >
          Burn another
        </button>
      </div>
    );
  }

  const token = stage.kind === "ready" ? stage.token : null;

  return (
    <div className="mt-10 rounded-2xl border border-hairline bg-ink-raised p-6 sm:p-7">
      <label className="block">
        <span className="font-mono text-[0.65rem] tracking-[0.14em] text-bone-muted uppercase">
          Mint address
        </span>
        <div className="mt-2 flex gap-2">
          <input
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              setStage({ kind: "idle" });
            }}
            placeholder="The mint address of the edition you hold"
            spellCheck={false}
            className="w-full rounded-xl border border-hairline bg-ink-panel px-4 py-3 font-mono text-[0.8rem] text-bone placeholder:font-sans placeholder:text-bone-muted focus:border-amber/50 focus:outline-none"
          />
          <button
            onClick={check}
            disabled={!address.trim() || stage.kind === "checking"}
            className="shrink-0 rounded-xl border border-hairline px-5 text-sm text-bone-dim transition-colors hover:border-amber/50 hover:text-bone disabled:opacity-40"
          >
            {stage.kind === "checking" ? "Reading…" : "Check"}
          </button>
        </div>
      </label>

      {stage.kind === "error" && (
        <p className="mt-4 text-sm leading-relaxed text-amber-deep">
          {stage.message}
        </p>
      )}

      {token && (
        <div
          className="mt-7 space-y-6 border-t border-hairline pt-6"
          style={{ animation: "solera-rise 400ms var(--ease-out-quart) both" }}
        >
          <p className="font-mono text-[0.78rem] text-bone-dim">
            You hold{" "}
            <span className="text-bone tabular-nums">
              {token.balance.toString()}
            </span>{" "}
            edition{token.balance === 1n ? "" : "s"}.
          </p>

          <label className="block">
            <span className="font-mono text-[0.65rem] tracking-[0.14em] text-bone-muted uppercase">
              How many to destroy
            </span>
            <input
              type="number"
              min={1}
              max={Number(token.balance)}
              value={amount}
              onChange={(e) =>
                setAmount(
                  Math.max(
                    1,
                    Math.min(Number(token.balance), Number(e.target.value)),
                  ),
                )
              }
              className="mt-2 w-40 rounded-xl border border-hairline bg-ink-panel px-4 py-3 tabular-nums text-bone focus:border-amber/50 focus:outline-none"
            />
          </label>

          {BigInt(amount) === token.balance && (
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={closeAccount}
                onChange={(e) => setCloseAccount(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#e8a33d]"
              />
              <span className="text-sm leading-relaxed text-bone-dim">
                Close the token account and recover its rent. Only possible when
                the balance reaches zero.
              </span>
            </label>
          )}

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-amber-deep/30 bg-amber-deep/[0.04] p-4">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#c2611b]"
            />
            <span className="text-sm leading-relaxed text-bone-dim">
              I understand this destroys {amount} edition
              {amount === 1 ? "" : "s"} permanently and cannot be reversed.
            </span>
          </label>

          <button
            onClick={() => burn(token)}
            disabled={!confirmed || stage.kind === "burning"}
            className={clsx(
              "w-full rounded-full py-3.5 text-sm font-medium transition-all duration-300",
              confirmed && stage.kind !== "burning"
                ? "bg-amber-deep text-bone hover:brightness-110 active:scale-[0.99]"
                : "cursor-not-allowed bg-ink-panel text-bone-muted",
            )}
          >
            {stage.kind === "burning"
              ? stage.note
              : `Burn ${amount} edition${amount === 1 ? "" : "s"}`}
          </button>
        </div>
      )}

      {!connected && (
        <p className="mt-5 text-[0.75rem] text-bone-muted">
          Connect a wallet to read your holdings.
        </p>
      )}
    </div>
  );
}
