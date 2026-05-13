import { NextRequest, NextResponse } from "next/server";
import { fetchRealestateData, fetchPopulationData, fetchStatsData } from "@/lib/fetchers/japanDataApi";
import { fetchOracleIndex } from "@/lib/fetchers/x402Oracle";
import { analyzeCity } from "@/lib/claude/analyzer";
import { withPaymentRequired } from "@/lib/x402/withPayment";

const CITY_TO_PREFECTURE: Record<string, string> = {
  tokyo: "tokyo",
  osaka: "osaka",
  fukuoka: "fukuoka",
  nagoya: "aichi",
  sapporo: "hokkaido",
  kyoto: "kyoto",
  yokohama: "kanagawa",
  kobe: "hyogo",
  sendai: "miyagi",
  hiroshima: "hiroshima",
  naha: "okinawa",
  kanazawa: "ishikawa",
};

async function handler(
  request: NextRequest,
  { params }: { params: { city: string } }
): Promise<NextResponse> {
  const city = params.city.toLowerCase();
  const searchParams = request.nextUrl.searchParams;
  const period = searchParams.get("period") || new Date().getFullYear().toString();
  const prefecture = CITY_TO_PREFECTURE[city] || city;

  try {
    // Parallel data fetch via x402
    const [realestateData, populationData, statsData, oracleData] =
      await Promise.all([
        fetchRealestateData(city),
        fetchPopulationData(prefecture),
        fetchStatsData(prefecture),
        fetchOracleIndex(),
      ]);

    // Claude analysis
    const report = await analyzeCity({
      city,
      period,
      realestate: realestateData,
      population: populationData,
      stats: statsData,
      oracle: oracleData,
    });

    return NextResponse.json(report, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        "X-Data-Sources": "Japan Data API, x402-Oracle, Claude AI",
      },
    });
  } catch (error) {
    console.error("Research API error:", error);
    return NextResponse.json(
      { error: "Failed to generate research report", details: String(error) },
      { status: 500 }
    );
  }
}

export const GET = withPaymentRequired(handler, {
  price: "$0.50",
  description: "Japan Real Estate Research Report - Single City Analysis",
});
