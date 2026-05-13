# Japan Real Estate Agent

> x402プロトコル対応の日本不動産横断分析AIエージェント  
> AI-powered Japan real estate market analysis with x402 micro-payments

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/kato9292929/japan_rwa)

## Overview

Japan Data API と x402-Oracle を並列取得し、Claude AI で統合分析して  
日英バイリンガルのリサーチレポートを生成するエージェントです。  
分析レポート自体も x402 対応 API として外部エージェントに提供します。

## Tech Stack

- **Next.js 14** (App Router) + TypeScript
- **x402-fetch** — automatic USDC micro-payments for upstream APIs
- **x402-next** — expose paid API endpoints
- **Claude API** — analysis & bilingual report generation (claude-opus-4-7)
- **Tailwind CSS** — Outfit font, dark background, gold accents

## Agent Flow

```
User Input (city + period)
        ↓
Parallel x402 fetch:
  ├─ Japan Data API /realestate/{city}   ($0.005)
  ├─ Japan Data API /population/{pref}   ($0.003)
  ├─ Japan Data API /stats/{pref}        ($0.003)
  └─ x402-Oracle   /oracle/index/JP     ($0.020)
        ↓
Claude API (claude-opus-4-7)
  → Bilingual analysis + scores
        ↓
x402 Research Report API
  /api/research/realestate/{city}  ($0.50/call)
  /api/research/compare            ($1.00/call)
```

## API Endpoints (x402)

### `GET /api/research/realestate/{city}`
Single city research report · **$0.50 USDC**

```bash
curl -H "X-PAYMENT: <x402-token>" \
  https://japan-realestate-agent.vercel.app/api/research/realestate/tokyo?period=2024
```

**Response:**
```json
{
  "city": "tokyo",
  "period": "2024",
  "land_price": {
    "average_per_sqm": 850000,
    "yoy_change": "+3.2%",
    "district_breakdown": { "central": 2125000, "residential": 680000 }
  },
  "population": { "total": 13960000, "trend": "declining" },
  "oracle_index": { "current": 124.5, "mom_change": "+0.3%" },
  "summary_en": "Tokyo's real estate market...",
  "summary_ja": "東京の不動産市場は...",
  "investment_score": 72,
  "risk_level": "medium"
}
```

### `GET /api/research/compare?cities=tokyo,osaka,fukuoka`
Multi-city comparison · **$1.00 USDC** · max 5 cities

### `GET /.well-known/x402.json`
Service discovery for AI agents & Agentic.market Bazaar

## x402 Quick Start (Agent SDK)

```typescript
import { createFetch } from "x402-fetch";
import { createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { base } from "viem/chains";

const account = privateKeyToAccount(process.env.PRIVATE_KEY as `0x${string}`);
const wallet = createWalletClient({ account, chain: base, transport: http() });

// Automatically pays $0.50 USDC when API returns 402
const x402Fetch = createFetch(wallet);
const report = await x402Fetch(
  "https://japan-realestate-agent.vercel.app/api/research/realestate/tokyo"
);
const data = await report.json();
```

## Data Sources

| Source | Provider | Cost |
|--------|----------|------|
| Japan Data API `/realestate` | 国土交通省 地価公示 | $0.005/call |
| Japan Data API `/population` | 総務省統計局 | $0.003/call |
| Japan Data API `/stats` | e-Stat 統計データ | $0.003/call |
| x402-Oracle `/oracle/index/JP` | 国土交通省 地価公示 | $0.020/call |
| Claude API | Anthropic | per token |

## Environment Variables

```env
# Required
ANTHROPIC_API_KEY=sk-ant-...
WALLET_ADDRESS=0x...          # USDC receiving address (Base)
WALLET_PRIVATE_KEY=0x...      # For paying upstream x402 APIs

# Defaults
NETWORK_ID=eip155:8453
JAPAN_DATA_API_URL=https://apijapan.vercel.app
X402_ORACLE_URL=https://x402-oracle.vercel.app
NEXT_PUBLIC_APP_URL=https://japan-realestate-agent.vercel.app
```

## Deploy to Vercel

```bash
# 1. Fork / clone
git clone https://github.com/kato9292929/japan_rwa
cd japan_rwa

# 2. Install
npm install

# 3. Set env vars in Vercel dashboard or .env.local

# 4. Deploy
vercel --prod
```

## License

MIT
