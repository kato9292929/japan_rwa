export const X402_CONFIG = {
  networkId: (process.env.NETWORK_ID as string) || "eip155:8453",
  walletAddress: (process.env.WALLET_ADDRESS as string) || "",
  // USDC on Base Mainnet
  usdcAddress: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  facilitatorUrl: "https://x402.org/facilitator",
};

export const API_PRICES = {
  singleCity: "$0.50",
  compareCity: "$1.00",
} as const;
