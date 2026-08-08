import { MintForm } from "@/components/mint-form";

export const metadata = {
  title: "Create",
  description:
    "Mint a piece on Solana devnet. Set a price in USDC or SOL and the other side follows the market.",
};

export default function CreatePage() {
  return (
    <div className="mx-auto max-w-[880px] px-5 py-14 sm:px-8">
      <header>
        <h1 className="font-display text-[clamp(2rem,4.5vw,3rem)] leading-tight text-bone">
          Mint a piece
        </h1>
        <p className="mt-3 max-w-lg leading-relaxed text-bone-dim">
          Everything below is written into the token metadata. Fill in what
          matters and skip what does not — only the file, the title and a price
          are required.
        </p>
      </header>

      <MintForm />
    </div>
  );
}
