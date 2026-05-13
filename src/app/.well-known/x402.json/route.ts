import { NextResponse } from "next/server";
import { X402_CONFIG } from "@/lib/x402/config";

export const dynamic = "force-dynamic";

export async function GET() {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://japan-realestate-agent.vercel.app";
  const walletAddress = X402_CONFIG.walletAddress || "0x0000000000000000000000000000000000000000";

  const discovery = {
    x402Version: 1,
    serviceProvider: {
      name: "Japan Real Estate Agent",
      description:
        "AI-powered Japan real estate market analysis. Bilingual (EN/JA) research reports using official government data sources and x402 micro-payments.",
      url: appUrl,
      logo: `${appUrl}/logo.png`,
      contact: "https://github.com/kato9292929/japan_rwa",
    },
    endpoints: [
      {
        path: "/api/research/realestate/{city}",
        method: "GET",
        description:
          "Single city real estate research report. Analyzes land prices, population trends, and oracle index for the specified Japanese city.",
        descriptionJa:
          "単一都市の不動産リサーチレポート。地価・人口動向・オラクルインデックスを分析します。",
        price: "$0.50",
        currency: "USDC",
        network: X402_CONFIG.networkId,
        payTo: walletAddress,
        asset: X402_CONFIG.usdcAddress,
        parameters: {
          city: {
            type: "string",
            description: "City name (e.g. tokyo, osaka, fukuoka, nagoya, sapporo, kyoto)",
            examples: ["tokyo", "osaka", "fukuoka", "nagoya", "sapporo", "kyoto", "yokohama"],
          },
          period: {
            type: "string",
            description: "Analysis period year (e.g. 2024)",
            default: "current year",
          },
        },
        responseSchema: {
          type: "object",
          properties: {
            city: { type: "string" },
            period: { type: "string" },
            land_price: {
              type: "object",
              properties: {
                average_per_sqm: { type: "number", description: "JPY per sqm" },
                yoy_change: { type: "string" },
                district_breakdown: { type: "object" },
              },
            },
            population: {
              type: "object",
              properties: {
                total: { type: "number" },
                trend: { type: "string", enum: ["growing", "stable", "declining"] },
                age_distribution: { type: "object" },
              },
            },
            oracle_index: {
              type: "object",
              properties: {
                current: { type: "number" },
                mom_change: { type: "string" },
              },
            },
            summary_en: { type: "string" },
            summary_ja: { type: "string" },
            investment_score: { type: "number", minimum: 0, maximum: 100 },
            risk_level: { type: "string", enum: ["low", "medium", "high"] },
          },
        },
      },
      {
        path: "/api/research/compare",
        method: "GET",
        description:
          "Multi-city comparison report (up to 5 cities). Ranks cities by investment attractiveness, growth rate, and risk level.",
        descriptionJa:
          "複数都市比較レポート（最大5都市）。投資魅力度・成長率・リスクでランキングします。",
        price: "$1.00",
        currency: "USDC",
        network: X402_CONFIG.networkId,
        payTo: walletAddress,
        asset: X402_CONFIG.usdcAddress,
        parameters: {
          cities: {
            type: "string",
            description: "Comma-separated city names (max 5)",
            example: "tokyo,osaka,fukuoka",
          },
          period: {
            type: "string",
            description: "Analysis period year",
            default: "current year",
          },
        },
      },
    ],
    dataSources: [
      {
        name: "Japan Data API",
        url: "https://apijapan.vercel.app",
        description: "Official Japanese government data aggregator",
        sources: ["国土交通省", "総務省統計局", "e-Stat"],
        endpoints: [
          { path: "/api/realestate/{city}", price: "$0.005", description: "Land price data" },
          { path: "/api/population/{prefecture}", price: "$0.003", description: "Population statistics" },
          { path: "/api/stats/{prefecture}", price: "$0.003", description: "Economic statistics" },
        ],
      },
      {
        name: "x402-Oracle",
        url: "https://x402-oracle.vercel.app",
        description: "Real-time Japan land price oracle index",
        sources: ["国土交通省 地価公示"],
        endpoints: [
          { path: "/api/oracle/index/JP", price: "$0.02", description: "Japan national land price index" },
        ],
      },
      {
        name: "Claude AI",
        url: "https://anthropic.com",
        description: "AI analysis and bilingual report generation",
        model: "claude-opus-4-7",
      },
    ],
    agenticMarket: {
      category: "real-estate-research",
      tags: ["japan", "real-estate", "land-price", "population", "investment", "bilingual"],
      useCases: [
        "Investment site selection",
        "Market due diligence",
        "Portfolio monitoring",
        "Cross-city comparison",
        "不動産投資調査",
        "市場デューデリジェンス",
      ],
    },
  };

  return NextResponse.json(discovery, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, s-maxage=3600",
    },
  });
}
