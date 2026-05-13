"use client";

import { useState } from "react";

interface CompareFormProps {
  onSubmit: (cities: string[]) => void;
  loading: boolean;
}

const AVAILABLE_CITIES = [
  "tokyo", "osaka", "fukuoka", "nagoya", "sapporo",
  "kyoto", "yokohama", "kobe", "sendai", "hiroshima",
];

const CITY_LABELS: Record<string, string> = {
  tokyo: "東京", osaka: "大阪", fukuoka: "福岡", nagoya: "名古屋",
  sapporo: "札幌", kyoto: "京都", yokohama: "横浜", kobe: "神戸",
  sendai: "仙台", hiroshima: "広島",
};

export default function CompareForm({ onSubmit, loading }: CompareFormProps) {
  const [selected, setSelected] = useState<string[]>(["tokyo", "osaka"]);

  const toggle = (city: string) => {
    if (selected.includes(city)) {
      if (selected.length > 2) setSelected(selected.filter((c) => c !== city));
    } else if (selected.length < 5) {
      setSelected([...selected, city]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(selected);
  };

  return (
    <div className="card-dark p-6 border-gold-glow">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white mb-1">
          都市比較分析
          <span className="ml-2 text-sm font-normal text-gray-500">
            Multi-City Comparison
          </span>
        </h2>
        <p className="text-sm text-gray-500">
          2〜5都市を選択して比較レポートを生成します。x402で$1.00が自動決済されます。
        </p>
      </div>

      {/* Cost badge */}
      <div className="flex items-center gap-2 mb-5 p-3 bg-dark-800 rounded-lg border border-dark-500">
        <div className="w-6 h-6 rounded-full bg-gold-500/20 flex items-center justify-center">
          <span className="text-gold-400 text-xs font-bold">$</span>
        </div>
        <div className="text-sm">
          <span className="text-gold-400 font-semibold">$1.00 USDC</span>
          <span className="text-gray-500 ml-2">per comparison · up to 5 cities</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-300">
              都市を選択 / Select Cities
            </label>
            <span className="text-xs text-gray-600">
              {selected.length}/5 selected (min 2)
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {AVAILABLE_CITIES.map((city) => {
              const isSelected = selected.includes(city);
              const isDisabled = !isSelected && selected.length >= 5;
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => toggle(city)}
                  disabled={loading || isDisabled}
                  className={`px-3 py-2 rounded-lg text-sm border transition-all duration-150 ${
                    isSelected
                      ? "border-gold-500 bg-gold-500/10 text-gold-400 font-medium"
                      : isDisabled
                      ? "border-dark-600 text-gray-700 cursor-not-allowed"
                      : "border-dark-500 text-gray-400 hover:border-dark-400 hover:text-gray-300"
                  }`}
                >
                  <div className="capitalize font-medium">{city}</div>
                  <div className="text-xs opacity-70">{CITY_LABELS[city]}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected preview */}
        <div className="flex flex-wrap gap-1.5">
          {selected.map((c) => (
            <span
              key={c}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-400 text-xs"
            >
              {c}
              <button
                type="button"
                onClick={() => toggle(c)}
                disabled={selected.length <= 2 || loading}
                className="opacity-60 hover:opacity-100 disabled:opacity-20"
              >
                ×
              </button>
            </span>
          ))}
        </div>

        <button
          type="submit"
          disabled={loading || selected.length < 2}
          className="w-full py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-200 bg-gold-500 hover:bg-gold-400 text-dark-900 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="spinner w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
              </svg>
              Comparing cities...
            </span>
          ) : (
            `Compare ${selected.length} Cities → $1.00`
          )}
        </button>
      </form>
    </div>
  );
}
