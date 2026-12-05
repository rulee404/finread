# FinRead · 原典财报

面向中国投资者的 SEC 披露原文、管理层原话与结构化投研摘要；中英对照，数据与引文可溯源。

## 已覆盖公司 (Q4/FY2025)

| Ticker | Company | Exchange |
|--------|---------|----------|
| HOOD | Robinhood Markets, Inc. | NASDAQ |
| COIN | Coinbase Global, Inc. | NASDAQ |
| CRCL | Circle Internet Group, Inc. | NYSE |

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4
- **Auth**: Supabase Auth (email/password)
- **Deploy**: Vercel
- **Data**: Static JSON (no database needed for content)

## Local Development

```bash
# Install dependencies
npm install

# Copy env file and add your Supabase keys
cp .env.example .env.local

# Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase Setup

1. Go to [supabase.com](https://supabase.com) and create a free project
2. Go to **Settings → API** and copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Paste them into `.env.local`

> Auth works out of the box - Supabase creates the `auth.users` table automatically.

## Deploy to Vercel

### Option A: One-click deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/finread)

### Option B: CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard:
# NEXT_PUBLIC_SUPABASE_URL
# NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### Option C: GitHub auto-deploy

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import from GitHub
3. Add environment variables in the Vercel dashboard
4. Every push to `main` auto-deploys

## Custom Domain

After deploying to Vercel:

1. Go to Vercel Dashboard → Project → Settings → Domains
2. Add your domain (e.g., `finread.app`)
3. Update DNS records as instructed by Vercel

### Domain Suggestions

| Domain | Notes |
|--------|-------|
| `finread.app` | 简洁，品牌感强 |
| `finread.cc` | 备选 |
| `caibao.one` | 中文域名，直观 |
| `yuandoc.com` | 源文档，突出一手信息 |

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Homepage
│   ├── company/[ticker]/           # Company pages (HOOD/COIN/CRCL)
│   ├── weekly/                     # Weekly report list
│   ├── weekly/[slug]/              # Weekly report detail
│   ├── login/                      # Login page
│   ├── register/                   # Register page
│   └── pro/                        # Pro upgrade page
├── components/                     # Shared UI components
├── data/
│   ├── companies/                  # Company data (JSON)
│   └── weekly/                     # Weekly report data
└── lib/
    ├── types.ts                    # TypeScript types
    ├── companies.ts                # Company data helpers
    └── supabase/                   # Supabase client setup
```

## Adding a New Company

1. Create `src/data/companies/new-ticker.json` following the `CompanyData` type
2. Import it in `src/lib/companies.ts`
3. That's it - routes are generated automatically

## 更新 CoreWeave 交付时间轴

在 [`prototype/tracking-data/crwv-capacity.json`](prototype/tracking-data/crwv-capacity.json) 中更新对应园区的 `milestones`、来源和核对日期。`year` 填对应年份，待定填 `null`。`status` 使用 `live`（已上线、交付或起租）、`build`（在建或待交付）或 `plan`（已签或规划），在备注里写明具体里程碑和容量口径。集团容量数据与分期数据分别更新。

园区的 `customers` 记录有来源支持的终端客户和具体分期。`customerContracts` 记录公开的具名合同，填入 `projectId` 可链接到有证据对应的园区 `id`。在备注注明客户专属 MW、合同金额和计费起点的披露范围。

运行 `npm run dashboard` 生成网站页面，然后在 `/market.html#stock-crwv-capacity` 核对。按现有的 `main` 分支部署流程发布。

## 06.ai 年化收入追踪

OpenAI 和 Anthropic 个股页以及个股跟踪总览显示 [06.ai](https://06.ai/trackers/openai-anthropic-revenue/) 的当期年化收入估算、年末预测及最近七个发布版本。预测区间沿用来源的 80% 区间。数据保留 CSV 的原始美元十亿单位，页面换算为亿美元；它不是公司披露、FinRead 预测或全年确认收入。

GitHub Actions 每天北京时间 18:17 尝试同步，可在 Actions 页面手动触发 `Sync 06.ai lab revenue forecasts`。更新只读公开 CSV，不需要密钥。数据有变化时才提交快照和生成页，由现有 Vercel 集成发布；验证失败时不替换最后成功的数据。GitHub 定时任务可能排队，模块始终显示上游数据对应日期。

本地运行 `npm run arr:test` 验证解析，`npm run arr:sync -- --check` 只读核对最新数据，或运行 `npm run arr:sync && npm run dashboard` 同步并重建页面。

## License

Private - All rights reserved.
