import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Japan Real Estate Agent | x402 Powered Research",
  description:
    "AI-powered Japan real estate market analysis. Pay-per-research via x402 protocol. Data from Japan Data API & x402-Oracle.",
  keywords: [
    "Japan real estate",
    "property analysis",
    "x402",
    "USDC",
    "AI agent",
    "land price",
    "Tokyo",
    "Osaka",
  ],
  openGraph: {
    title: "Japan Real Estate Agent",
    description: "横断的日本不動産市場分析 × x402自動決済",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="font-outfit bg-dark-900 text-gray-100 antialiased">
        {children}
      </body>
    </html>
  );
}
