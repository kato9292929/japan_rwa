"use client";

import { useState } from "react";
import Header from "@/components/Header";
import ResearchForm from "@/components/ResearchForm";
import ReportDisplay from "@/components/ReportDisplay";
import CompareForm from "@/components/CompareForm";
import ApiDocs from "@/components/ApiDocs";
import Footer from "@/components/Footer";
import type { ResearchReport, CompareReport } from "@/types/report";

type Tab = "single" | "compare" | "docs";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("single");
  const [report, setReport] = useState<ResearchReport | null>(null);
  const [compareReport, setCompareReport] = useState<CompareReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSingleResearch = async (city: string, period: string) => {
    setLoading(true);
    setError(null);
    setReport(null);
    try {
      const res = await fetch(
        `/api/research/realestate/${encodeURIComponent(city)}?period=${encodeURIComponent(period)}`
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }
      const data: ResearchReport = await res.json();
      setReport(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const handleCompareResearch = async (cities: string[]) => {
    setLoading(true);
    setError(null);
    setCompareReport(null);
    try {
      const res = await fetch(
        `/api/research/compare?cities=${cities.join(",")}`
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }
      const data: CompareReport = await res.json();
      setCompareReport(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
        {/* Tab Navigation */}
        <div className="flex gap-1 mb-8 bg-dark-800 rounded-xl p-1 border border-dark-600">
          {(
            [
              { id: "single", label: "単一都市分析", labelEn: "Single City" },
              { id: "compare", label: "都市比較", labelEn: "Compare Cities" },
              { id: "docs", label: "API Docs", labelEn: "API Docs" },
            ] as { id: Tab; label: string; labelEn: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-gold-500 text-dark-900 shadow-lg"
                  : "text-gray-400 hover:text-gray-200 hover:bg-dark-700"
              }`}
            >
              <span className="hidden sm:inline">{tab.labelEn}</span>
              <span className="sm:hidden">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-6 p-4 bg-red-950 border border-red-800 rounded-xl text-red-300 text-sm animate-fade-in">
            <span className="font-semibold">Error: </span>
            {error}
          </div>
        )}

        {/* Tab Content */}
        {activeTab === "single" && (
          <div className="space-y-8 animate-fade-in">
            <ResearchForm onSubmit={handleSingleResearch} loading={loading} />
            {report && <ReportDisplay report={report} />}
          </div>
        )}

        {activeTab === "compare" && (
          <div className="space-y-8 animate-fade-in">
            <CompareForm onSubmit={handleCompareResearch} loading={loading} />
            {compareReport && (
              <div className="card-dark p-6 animate-slide-up">
                <h2 className="text-xl font-bold text-gold-400 mb-4">
                  Comparison Report
                </h2>
                <pre className="text-xs text-gray-300 overflow-auto max-h-96 bg-dark-800 p-4 rounded-lg">
                  {JSON.stringify(compareReport, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}

        {activeTab === "docs" && (
          <div className="animate-fade-in">
            <ApiDocs />
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
