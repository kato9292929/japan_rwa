import Anthropic from "@anthropic-ai/sdk";
import type { RealestateData } from "../fetchers/japanDataApi";
import type { PopulationData } from "../fetchers/japanDataApi";
import type { StatsData } from "../fetchers/japanDataApi";
import type { OracleIndex } from "../fetchers/x402Oracle";
import type { ResearchReport, CompareReport, CityComparison } from "@/types/report";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface CityDataBundle {
  city: string;
  period: string;
  realestate: RealestateData;
  population: PopulationData;
  stats: StatsData;
  oracle: OracleIndex;
}

export async function analyzeCity(data: CityDataBundle): Promise<ResearchReport> {
  const prompt = buildSingleCityPrompt(data);

  const message = await client.messages.create({
    model: "claude-opus-4-7",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
    system: SYSTEM_PROMPT,
  });

  const content = message.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected response type from Claude");
  }

  const parsed = parseJsonResponse<Partial<ResearchReport>>(content.text);

  return {
    city: data.city,
    period: data.period,
    generated_at: new Date().toISOString(),
    land_price: {
      average_per_sqm: data.realestate.land_price?.average_per_sqm ?? 0,
      yoy_change: data.realestate.land_price?.yoy_change ?? "N/A",
      district_breakdown: data.realestate.land_price?.district_breakdown ?? {},
      commercial_average: data.realestate.land_price?.commercial_average,
      residential_average: data.realestate.land_price?.residential_average,
    },
    population: {
      total: data.population.total ?? 0,
      trend: data.population.trend ?? "unknown",
      age_distribution: data.population.age_distribution ?? {},
      density: data.population.density,
      yoy_change: data.population.yoy_change,
    },
    oracle_index: {
      current: data.oracle.current,
      mom_change: data.oracle.mom_change,
      yoy_change: data.oracle.yoy_change,
      components: data.oracle.components,
    },
    summary_en: parsed.summary_en ?? "Analysis unavailable.",
    summary_ja: parsed.summary_ja ?? "分析不可。",
    investment_score: parsed.investment_score ?? 50,
    risk_level: parsed.risk_level ?? "medium",
    key_insights_en: parsed.key_insights_en ?? [],
    key_insights_ja: parsed.key_insights_ja ?? [],
    data_sources: {
      japan_data_api: "Japan Data API (国土交通省・総務省・e-Stat)",
      x402_oracle: "x402-Oracle (国土交通省 地価公示)",
      analysis_by: "Claude AI (Anthropic)",
    },
  };
}

export async function analyzeCities(
  cityDataList: CityDataBundle[]
): Promise<CompareReport> {
  const prompt = buildCompareCitiesPrompt(cityDataList);

  const message = await client.messages.create({
    model: "claude-opus-4-7",
    max_tokens: 3000,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
    system: SYSTEM_PROMPT,
  });

  const content = message.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected response type from Claude");
  }

  const parsed = parseJsonResponse<Partial<CompareReport>>(content.text);

  const comparison: CityComparison[] = cityDataList.map((d) => ({
    city: d.city,
    land_price_avg: d.realestate.land_price?.average_per_sqm ?? 0,
    yoy_change: d.realestate.land_price?.yoy_change ?? "N/A",
    population: d.population.total ?? 0,
    population_trend: d.population.trend ?? "unknown",
    oracle_contribution:
      (d.oracle.regional_breakdown?.[d.city.toLowerCase()] ?? d.oracle.current),
    investment_score: 50,
    risk_level: "medium" as const,
  }));

  // Merge Claude's per-city scores if provided
  if (Array.isArray(parsed.comparison)) {
    parsed.comparison.forEach((pc: Partial<CityComparison>) => {
      const found = comparison.find(
        (c) => c.city.toLowerCase() === (pc.city ?? "").toLowerCase()
      );
      if (found) {
        found.investment_score = pc.investment_score ?? found.investment_score;
        found.risk_level = pc.risk_level ?? found.risk_level;
      }
    });
  }

  const sortedByScore = [...comparison].sort(
    (a, b) => b.investment_score - a.investment_score
  );
  const sortedByGrowth = [...comparison].sort((a, b) => {
    const aNum = parseFloat(a.yoy_change.replace(/[^-\d.]/g, ""));
    const bNum = parseFloat(b.yoy_change.replace(/[^-\d.]/g, ""));
    return bNum - aNum;
  });

  return {
    cities: cityDataList.map((d) => d.city),
    period: cityDataList[0]?.period ?? new Date().getFullYear().toString(),
    generated_at: new Date().toISOString(),
    comparison,
    rankings: {
      best_value: sortedByScore[0]?.city ?? "",
      highest_growth: sortedByGrowth[0]?.city ?? "",
      lowest_risk: parsed.rankings?.lowest_risk ?? sortedByScore[sortedByScore.length - 1]?.city ?? "",
    },
    summary_en: parsed.summary_en ?? "Comparison analysis unavailable.",
    summary_ja: parsed.summary_ja ?? "比較分析不可。",
    data_sources: {
      japan_data_api: "Japan Data API (国土交通省・総務省・e-Stat)",
      x402_oracle: "x402-Oracle (国土交通省 地価公示)",
      analysis_by: "Claude AI (Anthropic)",
    },
  };
}

const SYSTEM_PROMPT = `You are an expert Japan real estate market analyst fluent in both English and Japanese.
You analyze data from official Japanese government sources (Ministry of Land, Infrastructure, Transport and Tourism; Statistics Bureau; e-Stat) and provide bilingual reports.
Always respond with valid JSON only. No markdown fences, no extra text.
Be specific, data-driven, and provide actionable insights for investors and researchers.`;

function buildSingleCityPrompt(data: CityDataBundle): string {
  return `Analyze the following Japan real estate data for ${data.city} (period: ${data.period}) and return a JSON object with these exact keys:
- summary_en: 3-4 sentence English market summary
- summary_ja: 3-4 sentence Japanese market summary (日本語)
- investment_score: integer 0-100 (higher = more attractive investment)
- risk_level: "low" | "medium" | "high"
- key_insights_en: array of 3-5 English bullet insights
- key_insights_ja: array of 3-5 Japanese bullet insights (日本語)

DATA:
${JSON.stringify(
  {
    realestate: data.realestate,
    population: data.population,
    stats: data.stats,
    oracle_index: {
      current: data.oracle.current,
      mom_change: data.oracle.mom_change,
      yoy_change: data.oracle.yoy_change,
      regional: data.oracle.regional_breakdown,
    },
  },
  null,
  2
)}

Return ONLY valid JSON.`;
}

function buildCompareCitiesPrompt(cities: CityDataBundle[]): string {
  const summary = cities.map((d) => ({
    city: d.city,
    land_price_avg: d.realestate.land_price?.average_per_sqm,
    yoy_change: d.realestate.land_price?.yoy_change,
    population: d.population.total,
    population_trend: d.population.trend,
    oracle_index: d.oracle.current,
    gdp_per_capita: d.stats.gdp_per_capita,
    avg_income: d.stats.average_income,
  }));

  return `Compare these Japanese cities for real estate investment and return a JSON object with these exact keys:
- comparison: array of { city, investment_score (0-100), risk_level ("low"|"medium"|"high") } for each city
- rankings: { best_value: cityName, highest_growth: cityName, lowest_risk: cityName }
- summary_en: 4-5 sentence English comparative summary
- summary_ja: 4-5 sentence Japanese comparative summary (日本語)

CITY DATA:
${JSON.stringify(summary, null, 2)}

Return ONLY valid JSON.`;
}

function parseJsonResponse<T>(text: string): T {
  // Strip markdown fences if present
  const cleaned = text
    .replace(/^```(?:json)?\n?/m, "")
    .replace(/\n?```$/m, "")
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    // Try extracting JSON block
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]) as T;
    }
    return {} as T;
  }
}
