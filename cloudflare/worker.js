// Cloudflare Worker for Paul Martinelli F-L-I-P & 20/80 + 7% Rule Investor Dashboard.
// Reuses and combines:
// 1. CoinMarketCap /listings and /global proxy pattern from to-invest-dummies / to-crypto-buy-sell-signals
// 2. Yahoo Finance chart quote proxy, search, and static ASSETS pattern from to-income-funds

const CMC_BASE = "https://pro-api.coinmarketcap.com";
const CMC_QS = "start=1&limit=50&convert=USD&sort=market_cap&sort_dir=desc";
const YAHOO_CHART_BASE = "https://query1.finance.yahoo.com/v8/finance/chart/";
const YAHOO_SEARCH_BASE = "https://query2.finance.yahoo.com/v1/finance/search";
const BROWSER_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const UPSTREAM_CACHE = {
  cacheEverything: true,
  cacheTtlByStatus: {
    "200-299": 300,
    "300-599": -1,
  },
};

const TICKER_SYMBOL_MAP = {
  GOOGL: { yahoo: "GOOGL", type: "stock" },
  AMZN: { yahoo: "AMZN", type: "stock" },
  RIVN: { yahoo: "RIVN", type: "stock" },
  INTC: { yahoo: "INTC", type: "stock" },
  AAPL: { yahoo: "AAPL", type: "stock" },
  NVDA: { yahoo: "NVDA", type: "stock" },
  MSFT: { yahoo: "MSFT", type: "stock" },
  TSLA: { yahoo: "TSLA", type: "stock" },
  WMT: { yahoo: "WMT", type: "stock" },
  EBAY: { yahoo: "EBAY", type: "stock" },
  META: { yahoo: "META", type: "stock" },
  AMD: { yahoo: "AMD", type: "stock" },
  IOT: { yahoo: "IOT", type: "stock" },
  PLTR: { yahoo: "PLTR", type: "stock" },
  AVGO: { yahoo: "AVGO", type: "stock" },
  TSM: { yahoo: "TSM", type: "stock" },
  ASML: { yahoo: "ASML", type: "stock" },
  BTC: { yahoo: "BTC-USD", type: "crypto", cmc: "BTC" },
  ETH: { yahoo: "ETH-USD", type: "crypto", cmc: "ETH" },
  SOL: { yahoo: "SOL-USD", type: "crypto", cmc: "SOL" },
  DOGE: { yahoo: "DOGE-USD", type: "crypto", cmc: "DOGE" },
};

export function jsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Access-Control-Allow-Origin": "*",
      ...headers,
    },
  });
}

export function optionsResponse() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Accept, Content-Type",
      "Access-Control-Max-Age": "86400",
    },
  });
}

export function parseYahooQuotePayload(payload, requestedTicker) {
  const result =
    payload &&
    payload.chart &&
    Array.isArray(payload.chart.result) &&
    payload.chart.result[0];
  if (!result || !result.meta) {
    throw new Error(`Invalid Yahoo chart payload for ${requestedTicker}`);
  }
  const meta = result.meta;
  const priceUsd = Number(meta.regularMarketPrice);
  const previousClose = Number(meta.chartPreviousClose ?? meta.previousClose ?? priceUsd);
  const priceTime = Number(meta.regularMarketTime);
  if (!Number.isFinite(priceUsd) || priceUsd <= 0) {
    throw new Error(`Invalid price in Yahoo chart payload for ${requestedTicker}`);
  }
  const changePercent =
    Number.isFinite(previousClose) && previousClose > 0
      ? Number((((priceUsd - previousClose) / previousClose) * 100).toFixed(2))
      : 0;

  return {
    ticker: requestedTicker,
    yahooSymbol: meta.symbol || requestedTicker,
    name: meta.longName || meta.shortName || requestedTicker,
    currency: meta.currency || "USD",
    priceUsd: Number(priceUsd.toFixed(priceUsd >= 1 ? 2 : 4)),
    previousCloseUsd: Number.isFinite(previousClose) ? Number(previousClose.toFixed(2)) : priceUsd,
    changePercent,
    priceAsOf:
      Number.isSafeInteger(priceTime) && priceTime > 0
        ? new Date(priceTime * 1000).toISOString()
        : new Date().toISOString(),
    source: "Yahoo Finance",
  };
}

export function parseYahooSearchResults(payload) {
  const quotes = payload && Array.isArray(payload.quotes) ? payload.quotes : [];
  const results = [];
  for (const item of quotes) {
    if (!item || typeof item.symbol !== "string") continue;
    const qType = String(item.quoteType || "").toUpperCase();
    if (qType !== "EQUITY" && qType !== "CRYPTOCURRENCY" && qType !== "ETF") continue;
    const cleanTicker = item.symbol.replace(/-USD$/, "").toUpperCase();
    results.push({
      ticker: cleanTicker,
      name: item.longname || item.shortname || cleanTicker,
      assetClass: qType === "CRYPTOCURRENCY" ? "CRYPTO" : "STOCK",
      sectorTag: item.industry || item.sector || (qType === "CRYPTOCURRENCY" ? "Crypto Network" : "Public Equity"),
      isDirectoryPreset: false,
    });
  }
  return results;
}

async function fetchWithTimeout(url, accept = "application/json", extraHeaders = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    return await fetch(url, {
      method: "GET",
      headers: {
        Accept: accept,
        "User-Agent": BROWSER_UA,
        ...extraHeaders,
      },
      redirect: "manual",
      cf: UPSTREAM_CACHE,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

export function normalizeTickerList(rawParam) {
  if (!rawParam || typeof rawParam !== "string") {
    return ["GOOGL", "AMZN", "RIVN", "INTC", "AAPL", "BTC", "ETH"];
  }
  const tickers = rawParam
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter((s) => /^[A-Z0-9.-]{1,12}$/.test(s));
  const unique = [...new Set(tickers)].slice(0, 20);
  return unique.length ? unique : ["GOOGL", "AMZN", "RIVN", "INTC", "AAPL", "BTC", "ETH"];
}

async function handleSearch(request) {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim();
  if (!q) {
    return jsonResponse({ results: [] }, 200);
  }
  const searchUrl = `${YAHOO_SEARCH_BASE}?q=${encodeURIComponent(q)}&quotesCount=8&newsCount=0`;
  try {
    const res = await fetchWithTimeout(searchUrl);
    if (!res.ok) {
      return jsonResponse({ error: `Search upstream returned HTTP ${res.status}`, results: [] }, 502);
    }
    const payload = await res.json();
    const results = parseYahooSearchResults(payload);
    return jsonResponse({ query: q, results }, 200, { "Cache-Control": "public, max-age=300" });
  } catch (err) {
    return jsonResponse({ error: "Search request failed", results: [] }, 502);
  }
}

async function handleAssetProfile(request) {
  const url = new URL(request.url);
  const rawSym = (url.searchParams.get("symbol") || "").trim().toUpperCase();
  if (!rawSym || !/^[A-Z0-9.-]{1,12}$/.test(rawSym)) {
    return jsonResponse({ error: "Invalid symbol" }, 400);
  }
  const mapping = TICKER_SYMBOL_MAP[rawSym] || { yahoo: rawSym, type: "stock" };
  const chartUrl = `${YAHOO_CHART_BASE}${encodeURIComponent(mapping.yahoo)}?range=5d&interval=1d`;
  try {
    const res = await fetchWithTimeout(chartUrl);
    if (!res.ok) {
      return jsonResponse({ error: `Upstream HTTP ${res.status}` }, 502);
    }
    const payload = await res.json();
    const parsed = parseYahooQuotePayload(payload, rawSym);
    return jsonResponse(parsed, 200, { "Cache-Control": "public, max-age=300" });
  } catch (err) {
    return jsonResponse({ error: "Profile lookup failed" }, 502);
  }
}

async function handleQuotes(request) {
  const url = new URL(request.url);
  const tickers = normalizeTickerList(url.searchParams.get("symbols"));

  const results = {};
  const errors = [];

  await Promise.all(
    tickers.map(async (ticker) => {
      const mapping = TICKER_SYMBOL_MAP[ticker] || { yahoo: ticker, type: "stock" };
      const chartUrl = `${YAHOO_CHART_BASE}${encodeURIComponent(mapping.yahoo)}?range=5d&interval=1d`;
      try {
        const res = await fetchWithTimeout(chartUrl);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const payload = await res.json();
        results[ticker] = parseYahooQuotePayload(payload, ticker);
      } catch (err) {
        errors.push({ ticker, error: err && err.message ? err.message : "Quote unavailable" });
      }
    }),
  );

  const status = Object.keys(results).length > 0 ? 200 : 502;
  return jsonResponse(
    {
      updatedAt: new Date().toISOString(),
      quotes: results,
      errors,
    },
    status,
    status === 200 ? { "Cache-Control": "public, max-age=300" } : {},
  );
}

async function handleCmcProxy(request, env, pathname) {
  if (env && env.CMC_RATE_LIMITER && typeof env.CMC_RATE_LIMITER.limit === "function") {
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    try {
      const { success } = await env.CMC_RATE_LIMITER.limit({ key: `cmc:${ip}` });
      if (!success) {
        return jsonResponse({ error: "Rate limit exceeded" }, 429, { "Retry-After": "60" });
      }
    } catch (err) {
      console.error("CMC_RATE_LIMITER error:", err);
    }
  }

  const endpoint =
    pathname === "/global" || pathname === "/api/crypto-global"
      ? "/v1/global-metrics/quotes/latest?convert=USD"
      : `/v1/cryptocurrency/listings/latest?${CMC_QS}`;
  const base = env && env.CMC_KEY ? CMC_BASE : `${CMC_BASE}/public-api`;
  const extraHeaders = env && env.CMC_KEY ? { "X-CMC_PRO_API_KEY": env.CMC_KEY } : {};

  try {
    const upstream = await fetchWithTimeout(base + endpoint, "application/json", extraHeaders);
    if (!upstream.ok) {
      return jsonResponse(
        { error: "CoinMarketCap request failed", upstream_status: upstream.status },
        upstream.status === 429 ? 429 : 502,
      );
    }
    return new Response(upstream.body, {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch (err) {
    console.error("CoinMarketCap fetch failed:", err);
    return jsonResponse({ error: "CoinMarketCap request failed" }, 502);
  }
}

export default {
  async fetch(request, env = {}) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (request.method === "OPTIONS") {
      return optionsResponse();
    }

    if (
      pathname === "/api/quotes" ||
      pathname === "/api/search" ||
      pathname === "/api/asset-profile" ||
      pathname === "/api/crypto-listings" ||
      pathname === "/api/crypto-global" ||
      pathname === "/listings" ||
      pathname === "/global"
    ) {
      if (request.method !== "GET") {
        return jsonResponse({ error: "Method not allowed" }, 405, { Allow: "GET, OPTIONS" });
      }
      if (pathname === "/api/quotes") {
        return handleQuotes(request);
      }
      if (pathname === "/api/search") {
        return handleSearch(request);
      }
      if (pathname === "/api/asset-profile") {
        return handleAssetProfile(request);
      }
      return handleCmcProxy(request, env, pathname);
    }

    if (pathname.startsWith("/api/")) {
      return jsonResponse({ error: "Not found" }, 404);
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return jsonResponse({ error: "Method not allowed" }, 405, { Allow: "GET, HEAD" });
    }

    if (env && env.ASSETS && typeof env.ASSETS.fetch === "function") {
      return env.ASSETS.fetch(request);
    }

    return jsonResponse({ error: "Static assets binding is unavailable" }, 503);
  },
};
