import test from "node:test";
import assert from "node:assert/strict";
import worker, {
  normalizeTickerList,
  parseYahooQuotePayload,
} from "../cloudflare/worker.js";
import {
  calculateMaxAllowedPositions,
  calculateTargetSlotAllocation,
  computePositionMetrics,
  evaluateFlipScorecard,
  simulatePunchInTheFace,
} from "../src/app/services/investor-engine.ts";
import {
  INITIAL_CANDIDATE_ASSETS,
  INITIAL_PORTFOLIO_POSITIONS,
} from "../src/app/services/sample-data.ts";

test("F-L-I-P Screener passes GOOGL, AMZN, AAPL, BTC, ETH, NVDA (4/4 Green) and disqualifies RIVN & INTC with 10x+ Competitor Red Flag", () => {
  const byTicker = Object.fromEntries(
    INITIAL_CANDIDATE_ASSETS.map((c) => [
      c.ticker,
      evaluateFlipScorecard(c.assetClass, c.flip),
    ]),
  );

  // Qualified 4/4 assets
  for (const ticker of ["GOOGL", "AMZN", "AAPL", "BTC", "ETH", "NVDA"]) {
    assert.equal(byTicker[ticker].allGreen, true, `${ticker} should pass all 4 F-L-I-P gates`);
    assert.equal(byTicker[ticker].greenCount, 4);
    assert.equal(byTicker[ticker].isCompetitor10xLarger, false);
  }

  // Disqualified RIVN: fails F, I, P and triggers 10x+ competitor warning (TSLA is >90x larger)
  assert.equal(byTicker.RIVN.allGreen, false);
  assert.equal(byTicker.RIVN.fPass, false);
  assert.equal(byTicker.RIVN.iPass, false);
  assert.equal(byTicker.RIVN.pPass, false);
  assert.equal(byTicker.RIVN.isCompetitor10xLarger, true);
  assert.equal(byTicker.RIVN.largestCompetitor.ticker, "TSLA");
  assert.ok(byTicker.RIVN.competitorSizeRatio >= 90);

  // Disqualified INTC: fails F, L, P and triggers 10x+ competitor warning (NVDA is >33x larger)
  assert.equal(byTicker.INTC.allGreen, false);
  assert.equal(byTicker.INTC.fPass, false);
  assert.equal(byTicker.INTC.lPass, false);
  assert.equal(byTicker.INTC.pPass, false);
  assert.equal(byTicker.INTC.isCompetitor10xLarger, true);
  assert.equal(byTicker.INTC.largestCompetitor.ticker, "NVDA");
  assert.ok(byTicker.INTC.competitorSizeRatio >= 30);
});

test("Portfolio Slot Enforcer enforces 2 assets per $1,000 hard-capped at 10 active positions", () => {
  assert.equal(calculateMaxAllowedPositions(1000), 2);
  assert.equal(calculateMaxAllowedPositions(2000), 4);
  assert.equal(calculateMaxAllowedPositions(3000), 6);
  assert.equal(calculateMaxAllowedPositions(4000), 8);
  assert.equal(calculateMaxAllowedPositions(5000), 10);
  assert.equal(calculateMaxAllowedPositions(12000), 10);

  assert.equal(calculateTargetSlotAllocation(5000, 10), 500);
  assert.equal(calculateTargetSlotAllocation(3000, 6), 500);
});

test("Per-Asset 20/80 & ±7% Trigger Engine computes initial 20%, 10 add-on tranches, and ±7% breakout/sale triggers", () => {
  const slotUsd = 500;
  const googlPos = INITIAL_PORTFOLIO_POSITIONS.find((p) => p.ticker === "GOOGL");
  const ethPos = INITIAL_PORTFOLIO_POSITIONS.find((p) => p.ticker === "ETH");
  const aaplPos = INITIAL_PORTFOLIO_POSITIONS.find((p) => p.ticker === "AAPL");
  const btcPos = INITIAL_PORTFOLIO_POSITIONS.find((p) => p.ticker === "BTC");

  const googlMetrics = computePositionMetrics(googlPos, slotUsd);
  assert.equal(googlMetrics.initialBuyTargetUsd, 100);
  assert.equal(googlMetrics.initialDryPowderUsd, 400);
  assert.equal(googlMetrics.addOnTrancheSizeUsd, 40);
  assert.equal(googlMetrics.deployedCapitalUsd, 180);
  assert.equal(googlMetrics.remainingDryPowderUsd, 320);
  assert.equal(googlMetrics.lowestBuyPrice, 162.5);
  assert.equal(googlMetrics.highestBuyPrice, 187.5);
  assert.equal(googlMetrics.downsideSaleTriggerPrice, Number((162.5 * 0.93).toFixed(2)));
  assert.equal(googlMetrics.upsideBreakoutTriggerPrice, Number((187.5 * 1.07).toFixed(2)));
  assert.equal(googlMetrics.triggerStatus, "WAIT_INSIDE_CHANNEL");

  // ETH is at $2,890 vs $3,180 initial entry (-9.1%), which crosses -7% sale trigger ($2,957.40)
  const ethMetrics = computePositionMetrics(ethPos, slotUsd);
  assert.equal(ethMetrics.downsideSaleTriggerPrice, 2957.4);
  assert.equal(ethMetrics.triggerStatus, "BUY_SALE_MINUS_7");
  assert.equal(ethMetrics.canExecuteNextTranche, true);
  assert.equal(ethMetrics.nextTrancheUsd, 40);

  // AAPL is at $245.90 vs $226.00 initial entry (+8.8%), which crosses +7% breakout trigger ($241.82)
  const aaplMetrics = computePositionMetrics(aaplPos, slotUsd);
  assert.equal(aaplMetrics.upsideBreakoutTriggerPrice, 241.82);
  assert.equal(aaplMetrics.triggerStatus, "BUY_BREAKOUT_PLUS_7");
  assert.equal(aaplMetrics.canExecuteNextTranche, true);

  // BTC is at $94,500 vs ~$45,867 weighted avg cost basis (>2.0x), activating 2X Double Alert
  const btcMetrics = computePositionMetrics(btcPos, slotUsd);
  assert.equal(btcMetrics.isDoubleAlertActive, true);
  assert.ok(btcMetrics.priceVsCostBasisMultiple >= 2.0);
});

test("Punch in the Face Simulator demonstrates 20/80 + (-7% dip buys) lowering cost basis vs Day-1 All-In", () => {
  const simAtDrawdown = simulatePunchInTheFace(100, 500, -35, true);
  assert.equal(simAtDrawdown.targetPrice, 65);
  assert.equal(simAtDrawdown.allInCostBasis, 100);
  assert.equal(simAtDrawdown.allInEndingValueUsd, 325);
  assert.ok(simAtDrawdown.stagedWeightedCostBasis < 86, "Weighted cost basis should drop below $86");
  assert.ok(simAtDrawdown.costBasisDiscountPct > 14);
  assert.ok(simAtDrawdown.stagedTotalPortfolioValueUsd > simAtDrawdown.allInEndingValueUsd);

  const simAtRecovery = simulatePunchInTheFace(100, 500, 0, true);
  assert.equal(simAtRecovery.allInReturnPct, 0);
  assert.ok(simAtRecovery.stagedPositionReturnPct > 15, "Staged dip buyers profit even on recovery back to Day-1 entry");
});

test("Cloudflare Worker /api/quotes and /listings reuse Yahoo Finance and CoinMarketCap proxy patterns", async () => {
  assert.deepEqual(normalizeTickerList("googl, amzn, btc"), ["GOOGL", "AMZN", "BTC"]);

  const parsedQuote = parseYahooQuotePayload(
    {
      chart: {
        result: [
          {
            meta: {
              symbol: "GOOGL",
              currency: "USD",
              regularMarketPrice: 185.25,
              chartPreviousClose: 180.0,
              regularMarketTime: 1730000000,
            },
          },
        ],
      },
    },
    "GOOGL",
  );
  assert.equal(parsedQuote.ticker, "GOOGL");
  assert.equal(parsedQuote.priceUsd, 185.25);
  assert.equal(parsedQuote.changePercent, 2.92);

  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async (url) => {
      const urlStr = String(url);
      if (urlStr.includes("query1.finance.yahoo.com")) {
        return Response.json({
          chart: {
            result: [
              {
                meta: {
                  symbol: "GOOGL",
                  currency: "USD",
                  regularMarketPrice: 185.25,
                  chartPreviousClose: 180.0,
                  regularMarketTime: 1730000000,
                },
              },
            ],
          },
        });
      }
      return Response.json({ data: [{ symbol: "BTC", quote: { USD: { price: 95000 } } }] });
    };

    const quoteRes = await worker.fetch(
      new Request("https://investor.example/api/quotes?symbols=GOOGL"),
      {},
    );
    assert.equal(quoteRes.status, 200);
    assert.equal(quoteRes.headers.get("Access-Control-Allow-Origin"), "*");
    const quoteBody = await quoteRes.json();
    assert.equal(quoteBody.quotes.GOOGL.priceUsd, 185.25);

    const cmcRes = await worker.fetch(
      new Request("https://investor.example/listings"),
      {},
    );
    assert.equal(cmcRes.status, 200);
    const cmcBody = await cmcRes.json();
    assert.equal(cmcBody.data[0].symbol, "BTC");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
