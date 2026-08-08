"use client";

import { useMemo } from "react";
import { clusterApiUrl } from "@solana/web3.js";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import "@solana/wallet-adapter-react-ui/styles.css";

/**
 * Devnet only, deliberately. Every price, mint and settlement in this build is a
 * real on-chain devnet transaction — nothing here is mocked, and nothing here
 * touches mainnet funds.
 */
export const ENDPOINT =
  process.env.NEXT_PUBLIC_SOLANA_RPC ?? clusterApiUrl("devnet");

export function WalletProviders({ children }: { children: React.ReactNode }) {
  // Wallet Standard discovers Phantom, Solflare, Backpack and friends from the
  // page itself, so an explicit adapter list would only duplicate them.
  const wallets = useMemo(() => [], []);

  return (
    <ConnectionProvider endpoint={ENDPOINT}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>{children}</WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
