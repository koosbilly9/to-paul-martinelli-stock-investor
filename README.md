# Paul Martinelli F-L-I-P & 20/80 + 7% Rule Investor Dashboard

Single-page Angular 19+ institutional investor dashboard combining a 4-stage **F-L-I-P Stock & Crypto Conviction Screener** (with A-vs-B Battle Mode and a 10x Competitor Market-Cap Red-Flag check) with a disciplined 10-Asset **"20/80 + 7% Rule" Position-Building Engine**, **"Punch in the Face" Price Simulator**, and **T-V-O-D Sell Evaluator**.

## Cloudflare Worker Reusability & Architecture

This project reuses and unifies the Cloudflare Worker patterns from the sibling repositories in this workspace:
- **From `to-invest-dummies` & `to-crypto-buy-sell-signals`**: Reuses the CoinMarketCap `/listings` and `/global` proxy with optional `CMC_KEY` and `CMC_RATE_LIMITER` binding, plus public Binance API fallback for live crypto quotes (`BTC`, `ETH`).
- **From `to-income-funds`**: Reuses the Cloudflare Workers Static Assets (`[assets]` binding with `run_worker_first = ["/api/*", "/listings", "/global"]`) and the Yahoo Finance v8 chart quote proxy (`query1.finance.yahoo.com/v8/finance/chart/<SYMBOL>`) via `/api/quotes?symbols=GOOGL,AMZN,RIVN,INTC,AAPL,NVDA,BTC,ETH`.

## Tech Stack
- **Angular 19+** Standalone Components (`FlipScreenerComponent`, `BattleComparisonComponent`, `PortfolioAllocatorComponent`, `PriceSimulatorComponent`, `AssetDetailDrawerComponent`)
- **Angular Signals** reactive state service (`PortfolioStoreService`) with Zoneless change detection (`provideExperimentalZonelessChangeDetection()`), automatic `localStorage` persistence, and JSON export/import
- **Tailwind CSS** dark-mode institutional financial UI + **Lucide Angular** icons

## Pre-Loaded Sample Dataset
Includes realistic F-L-I-P scorecards, competitor market cap checks, and active 20/80 tranches for:
- **Qualified 4/4 Green Leaders**: Alphabet (`GOOGL`), Amazon (`AMZN`), Apple (`AAPL`), Bitcoin (`BTC` — triggering a 2x Double Principal Trim Alert), Ethereum (`ETH` — triggering a `-7%` Sale Buy Alert), and NVIDIA (`NVDA` — ready on watchlist for promotion).
- **Disqualified F-L-I-P Examples**: Rivian (`RIVN` — fails F, I, P with a 91.5x Tesla competitor warning) and Intel (`INTC` — fails F, L, P with a 33.1x NVIDIA competitor warning).

## Running Tests & Building

```sh
export PATH="$HOME/.bun/bin:$PATH"
bun test tests/*.test.mjs
bun run build
```
