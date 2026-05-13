import { paymentMiddleware, Network, Resource } from "x402-next";
import { X402_CONFIG } from "./config";

const network = X402_CONFIG.networkId as Network;
const walletAddress = X402_CONFIG.walletAddress as `0x${string}`;

export const x402Middleware = paymentMiddleware(
  walletAddress,
  {
    "/api/research/realestate/:city": {
      price: "$0.50",
      network,
      config: {
        description: "Japan Real Estate Research Report - Single City",
      },
    },
    "/api/research/compare": {
      price: "$1.00",
      network,
      config: {
        description: "Japan Real Estate Research Report - City Comparison",
      },
    },
  } as Record<string, { price: string; network: Network; config?: Record<string, string> }>
);
