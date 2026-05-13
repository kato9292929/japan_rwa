import { wrapFetchWithPayment } from "./x402FetchWrapper";

const BASE_URL = process.env.JAPAN_DATA_API_URL || "https://apijapan.vercel.app";

export interface RealestateData {
  city: string;
  prefecture?: string;
  period?: string;
  land_price?: {
    average_per_sqm?: number;
    yoy_change?: string;
    district_breakdown?: Record<string, number>;
    commercial_average?: number;
    residential_average?: number;
  };
  metadata?: {
    source?: string;
    updated_at?: string;
  };
  [key: string]: unknown;
}

export interface PopulationData {
  prefecture: string;
  total?: number;
  trend?: string;
  age_distribution?: {
    under_15?: number;
    aged_15_64?: number;
    over_65?: number;
  };
  density?: number;
  yoy_change?: string;
  [key: string]: unknown;
}

export interface StatsData {
  prefecture: string;
  gdp?: number;
  gdp_per_capita?: number;
  employment_rate?: number;
  average_income?: number;
  housing_starts?: number;
  [key: string]: unknown;
}

export async function fetchRealestateData(city: string): Promise<RealestateData> {
  const fetch = wrapFetchWithPayment();
  const url = `${BASE_URL}/api/realestate/${encodeURIComponent(city)}`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Japan Data API realestate error: ${res.status}`);
    }
    return res.json() as Promise<RealestateData>;
  } catch {
    // Return mock data if API is unavailable
    return getMockRealestateData(city);
  }
}

export async function fetchPopulationData(prefecture: string): Promise<PopulationData> {
  const fetch = wrapFetchWithPayment();
  const url = `${BASE_URL}/api/population/${encodeURIComponent(prefecture)}`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Japan Data API population error: ${res.status}`);
    }
    return res.json() as Promise<PopulationData>;
  } catch {
    return getMockPopulationData(prefecture);
  }
}

export async function fetchStatsData(prefecture: string): Promise<StatsData> {
  const fetch = wrapFetchWithPayment();
  const url = `${BASE_URL}/api/stats/${encodeURIComponent(prefecture)}`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Japan Data API stats error: ${res.status}`);
    }
    return res.json() as Promise<StatsData>;
  } catch {
    return getMockStatsData(prefecture);
  }
}

// Fallback mock data for development/demo
function getMockRealestateData(city: string): RealestateData {
  const mockPrices: Record<string, number> = {
    tokyo: 850000,
    osaka: 420000,
    fukuoka: 180000,
    nagoya: 210000,
    sapporo: 95000,
    kyoto: 350000,
    yokohama: 380000,
    kobe: 280000,
  };
  const key = city.toLowerCase();
  const avgPrice = mockPrices[key] || 150000;
  return {
    city,
    land_price: {
      average_per_sqm: avgPrice,
      yoy_change: "+3.2%",
      district_breakdown: {
        central: Math.round(avgPrice * 2.5),
        residential: Math.round(avgPrice * 0.8),
        suburban: Math.round(avgPrice * 0.4),
      },
      commercial_average: Math.round(avgPrice * 3),
      residential_average: Math.round(avgPrice * 0.9),
    },
    metadata: {
      source: "国土交通省 地価公示（モックデータ）",
      updated_at: "2024-01-01",
    },
  };
}

function getMockPopulationData(prefecture: string): PopulationData {
  const mockPop: Record<string, number> = {
    tokyo: 13960000,
    osaka: 8800000,
    fukuoka: 5130000,
    aichi: 7540000,
    hokkaido: 5140000,
    kyoto: 2570000,
    kanagawa: 9240000,
    hyogo: 5430000,
  };
  const key = prefecture.toLowerCase();
  const total = mockPop[key] || 1000000;
  return {
    prefecture,
    total,
    trend: "declining",
    age_distribution: {
      under_15: Math.round(total * 0.117),
      aged_15_64: Math.round(total * 0.594),
      over_65: Math.round(total * 0.289),
    },
    density: 640,
    yoy_change: "-0.32%",
  };
}

function getMockStatsData(prefecture: string): StatsData {
  return {
    prefecture,
    gdp: 95200000000000,
    gdp_per_capita: 6800000,
    employment_rate: 75.2,
    average_income: 5200000,
    housing_starts: 42000,
  };
}
