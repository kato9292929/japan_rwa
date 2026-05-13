/**
 * Returns a fetch wrapper that automatically handles x402 payment challenges.
 * Uses x402-fetch when WALLET_PRIVATE_KEY is configured.
 */
export function wrapFetchWithPayment(): typeof fetch {
  const privateKey = process.env.WALLET_PRIVATE_KEY;

  if (!privateKey || process.env.NODE_ENV !== "production") {
    // In dev mode, use plain fetch
    return fetch;
  }

  // Dynamically import x402-fetch to avoid issues in edge runtime
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createFetch } = require("x402-fetch");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createWalletClient, http } = require("viem");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { privateKeyToAccount } = require("viem/accounts");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { base } = require("viem/chains");

    const account = privateKeyToAccount(privateKey as `0x${string}`);
    const walletClient = createWalletClient({
      account,
      chain: base,
      transport: http(),
    });

    return createFetch(walletClient);
  } catch {
    // Fallback to plain fetch if x402-fetch not available
    return fetch;
  }
}
