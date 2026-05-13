export interface LandPrice {
  average_per_sqm: number;
  yoy_change: string;
  district_breakdown: Record<string, number>;
  commercial_average?: number;
  residential_average?: number;
}

export interface Population {
  total: number;
  trend: string;
  age_distribution: {
    under_15?: number;
    aged_15_64?: number;
    over_65?: number;
  };
  density?: number;
  yoy_change?: string;
}

export interface OracleIndex {
  current: number;
  mom_change: string;
  yoy_change?: string;
  components?: {
    residential?: number;
    commercial?: number;
    industrial?: number;
  };
}

export interface DataSources {
  japan_data_api: string;
  x402_oracle: string;
  analysis_by: string;
}

export interface ResearchReport {
  city: string;
  period: string;
  generated_at: string;
  land_price: LandPrice;
  population: Population;
  oracle_index: OracleIndex;
  summary_en: string;
  summary_ja: string;
  investment_score?: number;
  risk_level?: "low" | "medium" | "high";
  key_insights_en?: string[];
  key_insights_ja?: string[];
  data_sources: DataSources;
}

export interface CityComparison {
  city: string;
  land_price_avg: number;
  yoy_change: string;
  population: number;
  population_trend: string;
  oracle_contribution: number;
  investment_score: number;
  risk_level: "low" | "medium" | "high";
}

export interface CompareReport {
  cities: string[];
  period: string;
  generated_at: string;
  comparison: CityComparison[];
  rankings: {
    best_value: string;
    highest_growth: string;
    lowest_risk: string;
  };
  summary_en: string;
  summary_ja: string;
  data_sources: DataSources;
}
