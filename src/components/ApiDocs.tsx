export default function ApiDocs() {
  const baseUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://japan-realestate-agent.vercel.app";

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="card-dark p-6 border-gold-glow">
        <h2 className="text-xl font-bold text-white mb-2">
          エージェントとして使う
          <span className="ml-2 text-sm font-normal text-gray-500">
            Use as an AI Agent
          </span>
        </h2>
        <p className="text-sm text-gray-400 leading-relaxed">
          このAPIはx402プロトコルに対応しています。AIエージェントはUSDCを自動決済しながら
          日本の不動産データを取得できます。
          The API is x402-native — AI agents can autonomously pay USDC and fetch
          Japan real estate research.
        </p>
      </div>

      {/* Endpoints */}
      <div className="space-y-4">
        <EndpointCard
          method="GET"
          path="/api/research/realestate/{city}"
          price="$0.50"
          description="Single city real estate research report"
          descriptionJa="単一都市の不動産リサーチレポート"
          example={`curl -H "X-PAYMENT: <x402-token>" \\
  ${baseUrl}/api/research/realestate/tokyo?period=2024`}
          response={`{
  "city": "tokyo",
  "period": "2024",
  "land_price": {
    "average_per_sqm": 850000,
    "yoy_change": "+3.2%",
    "district_breakdown": {
      "central": 2125000,
      "residential": 680000,
      "suburban": 340000
    }
  },
  "population": {
    "total": 13960000,
    "trend": "declining",
    "age_distribution": { ... }
  },
  "oracle_index": {
    "current": 124.5,
    "mom_change": "+0.3%"
  },
  "summary_en": "Tokyo's land market shows...",
  "summary_ja": "東京の地価は...",
  "investment_score": 72,
  "risk_level": "medium"
}`}
        />

        <EndpointCard
          method="GET"
          path="/api/research/compare"
          price="$1.00"
          description="Multi-city comparison (up to 5 cities)"
          descriptionJa="複数都市比較（最大5都市）"
          example={`curl -H "X-PAYMENT: <x402-token>" \\
  "${baseUrl}/api/research/compare?cities=tokyo,osaka,fukuoka"`}
          response={`{
  "cities": ["tokyo", "osaka", "fukuoka"],
  "comparison": [
    { "city": "tokyo", "investment_score": 72, "risk_level": "medium" },
    { "city": "osaka", "investment_score": 68, "risk_level": "low" },
    { "city": "fukuoka", "investment_score": 75, "risk_level": "low" }
  ],
  "rankings": {
    "best_value": "fukuoka",
    "highest_growth": "fukuoka",
    "lowest_risk": "osaka"
  },
  "summary_en": "...",
  "summary_ja": "..."
}`}
        />
      </div>

      {/* x402 Quick Start */}
      <div className="card-dark p-5">
        <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">
          x402 Quick Start (TypeScript)
        </h3>
        <pre className="text-xs text-gray-400 bg-dark-800 rounded-lg p-4 overflow-auto leading-relaxed">
{`import { createFetch } from "x402-fetch";
import { createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { base } from "viem/chains";

const account = privateKeyToAccount(process.env.PRIVATE_KEY);
const wallet = createWalletClient({
  account, chain: base, transport: http()
});

// x402-fetch auto-pays the $0.50 USDC when the API returns 402
const x402Fetch = createFetch(wallet);

const report = await x402Fetch(
  "${baseUrl}/api/research/realestate/tokyo?period=2024"
);
const data = await report.json();
console.log(data.summary_en);`}
        </pre>
      </div>

      {/* Discovery */}
      <div className="card-dark p-5">
        <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">
          Discovery & Agentic Market
        </h3>
        <div className="space-y-2 text-sm text-gray-400">
          <p>
            <span className="text-gold-400 font-mono">GET /.well-known/x402.json</span>
            {" "}— Full service discovery document with pricing, schema, and data sources.
          </p>
          <p>
            Compatible with Agentic.market Bazaar auto-registration via{" "}
            <span className="text-gold-400 font-mono">declareDiscoveryExtension</span>.
          </p>
        </div>
        <a
          href="/.well-known/x402.json"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 mt-3 text-xs text-gold-500 hover:text-gold-400 transition-colors"
        >
          View x402.json ↗
        </a>
      </div>

      {/* Data Sources */}
      <div className="card-dark p-5">
        <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wide">
          Data Provenance
        </h3>
        <div className="space-y-3">
          {[
            {
              name: "Japan Data API",
              url: "https://apijapan.vercel.app",
              detail: "国土交通省・総務省統計局・e-Stat",
              price: "$0.005–$0.003/call",
              color: "text-blue-400",
            },
            {
              name: "x402-Oracle",
              url: "https://x402-oracle.vercel.app",
              detail: "国土交通省 地価公示（National Land Price Index）",
              price: "$0.02/call",
              color: "text-purple-400",
            },
            {
              name: "Claude AI (Anthropic)",
              url: "https://anthropic.com",
              detail: "Analysis & bilingual report generation",
              price: "Per token",
              color: "text-gold-400",
            },
          ].map((src) => (
            <div key={src.name} className="flex items-start gap-3 p-3 bg-dark-800 rounded-lg">
              <div className={`text-xs font-bold mt-0.5 ${src.color}`}>●</div>
              <div>
                <div className="text-sm font-medium text-white">{src.name}</div>
                <div className="text-xs text-gray-500">{src.detail}</div>
                <div className="text-xs text-gray-600 mt-0.5">{src.price}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface EndpointCardProps {
  method: string;
  path: string;
  price: string;
  description: string;
  descriptionJa: string;
  example: string;
  response: string;
}

function EndpointCard({
  method,
  path,
  price,
  description,
  descriptionJa,
  example,
  response,
}: EndpointCardProps) {
  return (
    <div className="card-dark overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-dark-600">
        <span className="px-2 py-0.5 rounded text-xs font-bold bg-green-900/40 text-green-400 border border-green-800">
          {method}
        </span>
        <code className="text-sm text-gold-300 font-mono flex-1">{path}</code>
        <span className="text-xs text-gray-500 font-medium">{price} USDC</span>
      </div>

      {/* Description */}
      <div className="p-4 pb-0">
        <p className="text-sm text-gray-400">
          {description}
          <span className="ml-2 text-gray-600">/ {descriptionJa}</span>
        </p>
      </div>

      {/* Code */}
      <div className="p-4 grid md:grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-gray-600 mb-1.5 uppercase tracking-wide">Request</p>
          <pre className="text-xs text-gray-400 bg-dark-800 rounded-lg p-3 overflow-auto leading-relaxed">
            {example}
          </pre>
        </div>
        <div>
          <p className="text-xs text-gray-600 mb-1.5 uppercase tracking-wide">Response</p>
          <pre className="text-xs text-gray-400 bg-dark-800 rounded-lg p-3 overflow-auto max-h-48 leading-relaxed">
            {response}
          </pre>
        </div>
      </div>
    </div>
  );
}
