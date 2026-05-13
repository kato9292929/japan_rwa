import { NextRequest, NextResponse } from "next/server";
import { X402_CONFIG } from "./config";

interface PaymentConfig {
  price: string;
  description: string;
}

/**
 * Wraps an API route handler with x402 payment verification.
 * In dev mode (no WALLET_ADDRESS set) payment is bypassed.
 */
export function withPaymentRequired(
  handler: (req: NextRequest, ctx: { params: Record<string, string> }) => Promise<NextResponse>,
  config: PaymentConfig
) {
  return async (
    req: NextRequest,
    ctx: { params: Record<string, string> }
  ): Promise<NextResponse> => {
    const walletAddress = X402_CONFIG.walletAddress;

    // Skip enforcement in dev / when wallet not configured
    if (!walletAddress || process.env.NODE_ENV !== "production") {
      return handler(req, ctx);
    }

    // Check for x402 payment header
    const paymentHeader = req.headers.get("X-PAYMENT");
    if (!paymentHeader) {
      return NextResponse.json(
        {
          error: "Payment Required",
          x402Version: 1,
          accepts: [
            {
              scheme: "exact",
              network: X402_CONFIG.networkId,
              maxAmountRequired: config.price,
              resource: req.url,
              description: config.description,
              mimeType: "application/json",
              payTo: walletAddress,
              maxTimeoutSeconds: 300,
              asset: X402_CONFIG.usdcAddress,
              extra: {
                name: "USDC",
                version: "2",
              },
            },
          ],
        },
        {
          status: 402,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // If payment header present, proceed (x402-next verifies on the edge)
    return handler(req, ctx);
  };
}
