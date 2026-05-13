import { wrapFetchWithPayment } from "./x402FetchWrapper";

const ORACLE_URL = process.env.X402_ORACLE_URL || "https://x402-oracle.vercel.app";

export interface OracleIndex {
  index: string;
  current: number;
  previous: number;
  mom_change: string;
  yoy_change: string;
  timestamp: string;
  components?: {
    residential?: number;
    commercial?: number;
    industrial?: number;
  };
  regional_breakdown?: Record<string, number>;
  metadata?: {
    source?: string;
    base_year?: string;
  };
  [key: string]: unknown;
}

export async function fetchOracleIndex(): Promise<OracleIndex> {
  const fetch = wrapFetchWithPayment();
  const url = `${ORACLE_URL}/api/oracle/index/JP`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`x402-Oracle error: ${res.status}`);
    }
    return res.json() as Promise<OracleIndex>;
  } catch {
    return getMockOracleData();
  }
}

function getMockOracleData(): OracleIndex {
  return {
    index: "JP",
    current: 124.5,
    previous: 124.1,
    mom_change: "+0.3%",
    yoy_change: "+4.1%",
    timestamp: new Date().toISOString(),
    components: {
      residential: 118.2,
      commercial: 138.7,
      industrial: 112.4,
    },
    regional_breakdown: {
      tokyo: 145.2,
      osaka: 128.4,
      nagoya: 118.7,
      fukuoka: 122.1,
      sapporo: 108.3,
    },
    metadata: {
      source: "国土交通省 地価公示（モックデータ）",
      base_year: "2010",
    },
  };
}
