import { NextRequest, NextResponse } from "next/server";
import { fetchRealestateData, fetchPopulationData, fetchStatsData } from "@/lib/fetchers/japanDataApi";
import { fetchOracleIndex } from "@/lib/fetchers/x402Oracle";
import { analyzeCities } from "@/lib/claude/analyzer";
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

async function handler(request: NextRequest): Promise<NextResponse> {
  const searchParams = request.nextUrl.searchParams;
  const citiesParam = searchParams.get("cities") || "";
  const period = searchParams.get("period") || new Date().getFullYear().toString();

  const cities = citiesParam
    .split(",")
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 5); // max 5 cities

  if (cities.length < 2) {
    return NextResponse.json(
      { error: "At least 2 cities required. Use ?cities=tokyo,osaka,fukuoka" },
      { status: 400 }
    );
  }

  try {
    // Fetch oracle once, realestate/population/stats per city in parallel
    const [oracleData, ...cityDataArrays] = await Promise.all([
      fetchOracleIndex(),
      ...cities.map((city) => {
        const prefecture = CITY_TO_PREFECTURE[city] || city;
        return Promise.all([
          fetchRealestateData(city),
          fetchPopulationData(prefecture),
          fetchStatsData(prefecture),
        ]);
      }),
    ]);

    const cityDataBundles = (cityDataArrays as [
      Awaited<ReturnType<typeof fetchRealestateData>>,
      Awaited<ReturnType<typeof fetchPopulationData>>,
      Awaited<ReturnType<typeof fetchStatsData>>
    ][]).map(([realestate, population, stats], i) => ({
      city: cities[i],
      period,
      realestate,
      population,
      stats,
      oracle: oracleData,
    }));

    const report = await analyzeCities(cityDataBundles);

    return NextResponse.json(report, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        "X-Data-Sources": "Japan Data API, x402-Oracle, Claude AI",
      },
    });
  } catch (error) {
    console.error("Compare API error:", error);
    return NextResponse.json(
      { error: "Failed to generate comparison report", details: String(error) },
      { status: 500 }
    );
  }
}

export const GET = withPaymentRequired(
  (req, _ctx) => handler(req),
  {
    price: "$1.00",
    description: "Japan Real Estate Research Report - City Comparison (up to 5 cities)",
  }
);
