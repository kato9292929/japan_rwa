import { NextRequest, NextResponse } from "next/server";

// x402 payment middleware for protected API routes
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only apply to research API endpoints
  if (pathname.startsWith("/api/research/")) {
    // In production, x402-next paymentMiddleware handles verification.
    // For local dev without a funded wallet, we skip enforcement.
    if (process.env.NODE_ENV === "production" && process.env.WALLET_ADDRESS) {
      // Payment verification is handled inside each API route via the
      // withPaymentRequired wrapper to keep edge-middleware lean.
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/research/:path*"],
};
