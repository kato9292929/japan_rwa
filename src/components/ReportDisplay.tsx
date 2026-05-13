"use client";

import { useState } from "react";
import type { ResearchReport } from "@/types/report";

interface ReportDisplayProps {
  report: ResearchReport;
}

type Lang = "en" | "ja";

function formatNumber(n: number): string {
  if (n >= 1_000_000_000_000) return `¥${(n / 1_000_000_000_000).toFixed(1)}T`;
  if (n >= 1_000_000_000) return `¥${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `¥${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `¥${(n / 1_000).toFixed(0)}K`;
  return `¥${n.toLocaleString()}`;
}

function formatPopulation(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return n.toLocaleString();
}

function RiskBadge({ level }: { level: "low" | "medium" | "high" }) {
  const styles = {
    low: "bg-green-900/40 text-green-400 border-green-800",
    medium: "bg-yellow-900/40 text-yellow-400 border-yellow-800",
    high: "bg-red-900/40 text-red-400 border-red-800",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs border font-medium ${styles[level]}`}>
      {level.toUpperCase()} RISK
    </span>
  );
}

function ScoreGauge({ score }: { score: number }) {
  const color =
    score >= 70 ? "#22c55e" : score >= 50 ? "#f59e0b" : "#ef4444";
  return (
    <div className="flex items-center gap-3">
      <div className="relative w-16 h-16">
        <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
          <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1a1a1a" strokeWidth="3" />
          <circle
            cx="18"
            cy="18"
            r="15.9"
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeDasharray={`${score} ${100 - score}`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold text-white">{score}</span>
        </div>
      </div>
      <div>
        <div className="text-xs text-gray-500">Investment Score</div>
        <div className="text-sm font-semibold" style={{ color }}>
          {score >= 70 ? "Strong Buy" : score >= 50 ? "Neutral" : "Caution"}
        </div>
      </div>
    </div>
  );
}

export default function ReportDisplay({ report }: ReportDisplayProps) {
  const [lang, setLang] = useState<Lang>("en");

  return (
    <div className="space-y-4 animate-slide-up">
      {/* Report Header */}
      <div className="card-dark p-5 border-gold-glow">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-2xl font-bold text-gold-gradient capitalize">
                {report.city}
              </h2>
              <span className="text-gray-500 text-sm">· {report.period}</span>
            </div>
            <p className="text-xs text-gray-600">
              Generated {new Date(report.generated_at).toLocaleString()}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {report.investment_score !== undefined && (
              <ScoreGauge score={report.investment_score} />
            )}
            {report.risk_level && <RiskBadge level={report.risk_level} />}
          </div>
        </div>
      </div>

      {/* Data Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Land Price */}
        <div className="card-dark p-4">
          <div className="text-xs text-gray-500 mb-1 uppercase tracking-wide">
            Avg Land Price / sqm
          </div>
          <div className="text-2xl font-bold text-white">
            {formatNumber(report.land_price.average_per_sqm)}
          </div>
          <div
            className={`text-sm font-medium mt-1 ${
              report.land_price.yoy_change.startsWith("+")
                ? "text-green-400"
                : "text-red-400"
            }`}
          >
            {report.land_price.yoy_change} YoY
          </div>
        </div>

        {/* Population */}
        <div className="card-dark p-4">
          <div className="text-xs text-gray-500 mb-1 uppercase tracking-wide">
            Population
          </div>
          <div className="text-2xl font-bold text-white">
            {formatPopulation(report.population.total)}
          </div>
          <div
            className={`text-sm font-medium mt-1 capitalize ${
              report.population.trend === "growing"
                ? "text-green-400"
                : report.population.trend === "declining"
                ? "text-red-400"
                : "text-yellow-400"
            }`}
          >
            {report.population.trend}
            {report.population.yoy_change && ` · ${report.population.yoy_change}`}
          </div>
        </div>

        {/* Oracle Index */}
        <div className="card-dark p-4">
          <div className="text-xs text-gray-500 mb-1 uppercase tracking-wide">
            Oracle Index (JP)
          </div>
          <div className="text-2xl font-bold text-white">
            {report.oracle_index.current}
          </div>
          <div
            className={`text-sm font-medium mt-1 ${
              report.oracle_index.mom_change.startsWith("+")
                ? "text-green-400"
                : "text-red-400"
            }`}
          >
            {report.oracle_index.mom_change} MoM
            {report.oracle_index.yoy_change && ` · ${report.oracle_index.yoy_change} YoY`}
          </div>
        </div>
      </div>

      {/* District Breakdown */}
      {Object.keys(report.land_price.district_breakdown).length > 0 && (
        <div className="card-dark p-5">
          <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">
            District Breakdown (¥/sqm)
          </h3>
          <div className="space-y-2">
            {Object.entries(report.land_price.district_breakdown).map(
              ([district, price]) => {
                const max = Math.max(
                  ...Object.values(report.land_price.district_breakdown)
                );
                const pct = (price / max) * 100;
                return (
                  <div key={district} className="flex items-center gap-3">
                    <div className="w-20 text-xs text-gray-500 capitalize">{district}</div>
                    <div className="flex-1 bg-dark-800 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full bg-gradient-to-r from-gold-600 to-gold-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="w-20 text-xs text-right text-gray-400">
                      {formatNumber(price)}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>
      )}

      {/* Summary / Insights */}
      <div className="card-dark p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">
            AI Analysis
          </h3>
          {/* Language toggle */}
          <div className="flex bg-dark-800 rounded-lg p-0.5 border border-dark-500">
            <button
              onClick={() => setLang("en")}
              className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                lang === "en"
                  ? "bg-gold-500 text-dark-900"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("ja")}
              className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                lang === "ja"
                  ? "bg-gold-500 text-dark-900"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              日本語
            </button>
          </div>
        </div>

        <p className="text-sm text-gray-300 leading-relaxed mb-4">
          {lang === "en" ? report.summary_en : report.summary_ja}
        </p>

        {/* Key Insights */}
        {((lang === "en" ? report.key_insights_en : report.key_insights_ja) ?? [])
          .length > 0 && (
          <ul className="space-y-2">
            {(lang === "en"
              ? report.key_insights_en
              : report.key_insights_ja
            )?.map((insight, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                <span className="text-gold-500 mt-0.5 shrink-0">▸</span>
                {insight}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Data Sources */}
      <div className="p-4 rounded-xl bg-dark-800 border border-dark-600">
        <p className="text-xs text-gray-600 mb-2 font-medium uppercase tracking-wide">
          Data Sources
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {Object.values(report.data_sources).map((src, i) => (
            <span key={i} className="text-xs text-gray-500">
              · {src}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
