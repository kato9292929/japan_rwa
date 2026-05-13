"use client";

import { useState } from "react";

interface ResearchFormProps {
  onSubmit: (city: string, period: string) => void;
  loading: boolean;
}

const POPULAR_CITIES = [
  "tokyo",
  "osaka",
  "fukuoka",
  "nagoya",
  "sapporo",
  "kyoto",
  "yokohama",
  "kobe",
];

const CITY_LABELS: Record<string, string> = {
  tokyo: "東京",
  osaka: "大阪",
  fukuoka: "福岡",
  nagoya: "名古屋",
  sapporo: "札幌",
  kyoto: "京都",
  yokohama: "横浜",
  kobe: "神戸",
};

export default function ResearchForm({ onSubmit, loading }: ResearchFormProps) {
  const [city, setCity] = useState("");
  const [period, setPeriod] = useState(new Date().getFullYear().toString());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (city.trim()) {
      onSubmit(city.trim().toLowerCase(), period);
    }
  };

  return (
    <div className="card-dark p-6 border-gold-glow">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white mb-1">
          不動産リサーチ
          <span className="ml-2 text-sm font-normal text-gray-500">
            Real Estate Research
          </span>
        </h2>
        <p className="text-sm text-gray-500">
          都市名を入力してAI分析レポートを生成します。x402で$0.50が自動決済されます。
        </p>
      </div>

      {/* Cost badge */}
      <div className="flex items-center gap-2 mb-5 p-3 bg-dark-800 rounded-lg border border-dark-500">
        <div className="w-6 h-6 rounded-full bg-gold-500/20 flex items-center justify-center">
          <span className="text-gold-400 text-xs font-bold">$</span>
        </div>
        <div className="text-sm">
          <span className="text-gold-400 font-semibold">$0.50 USDC</span>
          <span className="text-gray-500 ml-2">per research call · Base Network</span>
        </div>
        <div className="ml-auto text-xs text-gray-600">x402 Protocol</div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* City input */}
        <div>
          <label
            htmlFor="city"
            className="block text-sm font-medium text-gray-300 mb-1.5"
          >
            都市名 / City
          </label>
          <input
            id="city"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. tokyo, osaka, fukuoka"
            className="w-full bg-dark-800 border border-dark-500 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 transition-colors text-sm"
            disabled={loading}
          />
        </div>

        {/* Period input */}
        <div>
          <label
            htmlFor="period"
            className="block text-sm font-medium text-gray-300 mb-1.5"
          >
            分析期間 / Period
          </label>
          <select
            id="period"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="w-full bg-dark-800 border border-dark-500 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 transition-colors text-sm"
            disabled={loading}
          >
            {[2024, 2023, 2022, 2021].map((y) => (
              <option key={y} value={y.toString()}>
                {y}
              </option>
            ))}
          </select>
        </div>

        {/* Popular cities */}
        <div>
          <p className="text-xs text-gray-600 mb-2">人気都市 / Popular Cities</p>
          <div className="flex flex-wrap gap-2">
            {POPULAR_CITIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCity(c)}
                disabled={loading}
                className={`px-3 py-1 rounded-full text-xs border transition-all duration-150 ${
                  city === c
                    ? "border-gold-500 bg-gold-500/10 text-gold-400"
                    : "border-dark-500 text-gray-500 hover:border-dark-400 hover:text-gray-400"
                }`}
              >
                {c} <span className="opacity-60">({CITY_LABELS[c]})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !city.trim()}
          className="w-full py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-200 bg-gold-500 hover:bg-gold-400 text-dark-900 disabled:opacity-50 disabled:cursor-not-allowed animate-pulse-gold"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg
                className="spinner w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
              </svg>
              Analyzing... (x402 paying)
            </span>
          ) : (
            "Generate Research Report → $0.50"
          )}
        </button>
      </form>
    </div>
  );
}
