import { Injectable } from '@angular/core';
import {
  AssetClass,
  CompetitorPeer,
  FlipScorecard,
  InfrastructureCategory,
} from '../models/investor.models';

export interface AssetLookupProfile {
  ticker: string;
  name: string;
  assetClass: AssetClass;
  currentPrice: number;
  sectorTag: string;
  flip: FlipScorecard;
  intrinsicValueEstimate: number;
  sourceLabel: string;
}

/**
 * Curated institutional directory of popular Stocks & Crypto (including Samsara IOT, Palantir PLTR,
 * Microsoft MSFT, Tesla TSLA, Meta META, Broadcom AVGO, ASML, AMD, Solana SOL, etc.)
 * Used for instant 0ms search & auto-fill, augmented by live Cloudflare Worker / Yahoo Finance / CoinGecko lookups.
 */
export const INSTITUTIONAL_ASSET_DIRECTORY: AssetLookupProfile[] = [
  {
    ticker: 'IOT',
    name: 'Samsara Inc.',
    assetClass: 'STOCK',
    currentPrice: 51.8,
    sectorTag: 'Connected Operations Cloud & Physical AI Telematics',
    intrinsicValueEstimate: 55,
    sourceLabel: 'Institutional Directory + Live Quote',
    flip: {
      cashBillions: 0.72,
      totalDebtBillions: 0.08,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: true,
      financialNotes: '$720M cash vs minimal lease debt (~$80M); positive adjusted free cash flow margin with 30%+ ARR growth.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 18.5,
      leadershipNotes: 'Co-founded & led by Sanjit Biswas (CEO) and John Bicket (CTO), previous co-founders of Meraki (acquired by Cisco).',
      leadershipPass: true,
      industryCategory: 'AI & Compute Infrastructure',
      tuesdayToWednesdayPass: true,
      industryNotes: 'Mission-critical physical operations cloud for fleets, logistics, utilities, and municipalities — operations stall Wednesday if down Tuesday.',
      candidateMarketCapBillions: 28.9,
      competitors: [
        { name: 'Trimble Inc.', ticker: 'TRMB', marketCapBillions: 17.5 },
        { name: 'Zebra Technologies', ticker: 'ZBRA', marketCapBillions: 20.2 },
        { name: 'PowerFleet Inc.', ticker: 'AIOT', marketCapBillions: 0.9 }
      ],
      dominantTier1MoatOverride: true,
      moatDescription: '#1 Connected Operations Cloud by market cap ($28.9B vs Trimble $17.5B) with billions of AI video & IoT sensor miles.',
      profitableOrClearPath: true
    }
  },
  {
    ticker: 'MSFT',
    name: 'Microsoft Corporation',
    assetClass: 'STOCK',
    currentPrice: 428.5,
    sectorTag: 'Azure Cloud Backbone & Enterprise Software Monopoly',
    intrinsicValueEstimate: 460,
    sourceLabel: 'Institutional Directory',
    flip: {
      cashBillions: 78.4,
      totalDebtBillions: 44.9,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: true,
      financialNotes: 'AAA-rated balance sheet ($78.4B cash vs $44.9B debt) generating $74B+ annual free cash flow.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 1.5,
      leadershipNotes: 'Satya Nadella transformed Microsoft into an AI & Azure cloud powerhouse with deep long-term equity alignment.',
      leadershipPass: true,
      industryCategory: 'Cloud & Hyperscale Backbone',
      tuesdayToWednesdayPass: true,
      industryNotes: 'If Windows, Azure, Office 365, and GitHub vanished Tuesday, global enterprise & government IT stops Wednesday.',
      candidateMarketCapBillions: 3180,
      competitors: [
        { name: 'Amazon.com Inc.', ticker: 'AMZN', marketCapBillions: 2390 },
        { name: 'Alphabet Inc.', ticker: 'GOOGL', marketCapBillions: 2240 },
        { name: 'Oracle Corporation', ticker: 'ORCL', marketCapBillions: 510 }
      ],
      dominantTier1MoatOverride: true,
      moatDescription: '#1 enterprise software + hyperscale cloud lock-in across Fortune 500.',
      profitableOrClearPath: true
    }
  },
  {
    ticker: 'PLTR',
    name: 'Palantir Technologies Inc.',
    assetClass: 'STOCK',
    currentPrice: 64.2,
    sectorTag: 'Defense AI Operating System & Enterprise Ontology (AIP)',
    intrinsicValueEstimate: 48,
    sourceLabel: 'Institutional Directory',
    flip: {
      cashBillions: 4.6,
      totalDebtBillions: 0.0,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: true,
      financialNotes: '$4.6B cash and zero debt; Rule of 68+ with $1B+ annual free cash flow and GAAP profitability.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 12.8,
      leadershipNotes: 'Co-founders Alex Karp, Peter Thiel, and Stephen Cohen retain founder control and high skin in the game.',
      leadershipPass: true,
      industryCategory: 'Defense & Aerospace Systems',
      tuesdayToWednesdayPass: true,
      industryNotes: 'Powers allied defense battlefield intelligence (Gotham) and Fortune 500 operational ontology (Foundry/AIP).',
      candidateMarketCapBillions: 146,
      competitors: [
        { name: 'Booz Allen Hamilton', ticker: 'BAH', marketCapBillions: 19 },
        { name: 'C3.ai Inc.', ticker: 'AI', marketCapBillions: 4.8 },
        { name: 'Snowflake Inc.', ticker: 'SNOW', marketCapBillions: 56 }
      ],
      dominantTier1MoatOverride: true,
      moatDescription: '#1 Defense & Enterprise AI Ontology platform with IL6 government security clearance moat.',
      profitableOrClearPath: true
    }
  },
  {
    ticker: 'TSLA',
    name: 'Tesla Inc.',
    assetClass: 'STOCK',
    currentPrice: 342.0,
    sectorTag: 'Autonomous FSD, Megapack Grid Storage & EV Scale Leader',
    intrinsicValueEstimate: 310,
    sourceLabel: 'Institutional Directory',
    flip: {
      cashBillions: 33.6,
      totalDebtBillions: 7.4,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: true,
      financialNotes: '$33.6B cash war chest vs $7.4B debt; self-funds AI compute clusters and Megapack factories.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 12.9,
      leadershipNotes: 'Led by Elon Musk (~13% ownership) with multi-decade autonomy, robotics, and energy storage roadmap.',
      leadershipPass: true,
      industryCategory: 'Energy & Grid Infrastructure',
      tuesdayToWednesdayPass: true,
      industryNotes: 'Supercharger NACS standard, Megapack utility grid storage, and millions of connected FSD vehicles.',
      candidateMarketCapBillions: 1080,
      competitors: [
        { name: 'Toyota Motor', ticker: 'TM', marketCapBillions: 235 },
        { name: 'BYD Company', ticker: 'BYDDY', marketCapBillions: 112 },
        { name: 'Rivian Automotive', ticker: 'RIVN', marketCapBillions: 11.8 }
      ],
      dominantTier1MoatOverride: true,
      moatDescription: '#1 global automotive & energy company by market cap (4.5x larger than Toyota, 91x larger than Rivian).',
      profitableOrClearPath: true
    }
  },
  {
    ticker: 'META',
    name: 'Meta Platforms Inc.',
    assetClass: 'STOCK',
    currentPrice: 585.0,
    sectorTag: 'Global Social Graph & Open-Weight Llama AI Infrastructure',
    intrinsicValueEstimate: 620,
    sourceLabel: 'Institutional Directory',
    flip: {
      cashBillions: 70.9,
      totalDebtBillions: 28.8,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: true,
      financialNotes: '$70.9B cash vs $28.8B debt; $52B+ annual free cash flow with 40%+ operating margins.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 13.5,
      leadershipNotes: 'Founder & CEO Mark Zuckerberg holds controlling voting shares and ~13.5% economic ownership.',
      leadershipPass: true,
      industryCategory: 'AI & Compute Infrastructure',
      tuesdayToWednesdayPass: true,
      industryNotes: '3.29 billion daily active people across WhatsApp, Instagram, and Facebook rely on Meta for communication & SMB commerce.',
      candidateMarketCapBillions: 1480,
      competitors: [
        { name: 'Alphabet Inc.', ticker: 'GOOGL', marketCapBillions: 2240 },
        { name: 'Snap Inc.', ticker: 'SNAP', marketCapBillions: 18 },
        { name: 'Pinterest Inc.', ticker: 'PINS', marketCapBillions: 21 }
      ],
      dominantTier1MoatOverride: true,
      moatDescription: 'Unrivaled 3.29B daily active social graph + AI ad targeting engine (82x larger than Snap).',
      profitableOrClearPath: true
    }
  },
  {
    ticker: 'AVGO',
    name: 'Broadcom Inc.',
    assetClass: 'STOCK',
    currentPrice: 172.5,
    sectorTag: 'Custom AI XPUs, Ethernet Switching Silicon & VMware Cloud',
    intrinsicValueEstimate: 185,
    sourceLabel: 'Institutional Directory',
    flip: {
      cashBillions: 10.0,
      totalDebtBillions: 67.0,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: true,
      financialNotes: 'Generates $22B+ annual free cash flow (~45% of revenue) rapidly deleveraging post-VMware acquisition.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 1.9,
      leadershipNotes: 'CEO Hock Tan has compounded Broadcom over 18 years with disciplined franchise acquisitions.',
      leadershipPass: true,
      industryCategory: 'Semiconductors & Foundry',
      tuesdayToWednesdayPass: true,
      industryNotes: '99% of internet traffic crosses at least one Broadcom networking chip; powers custom AI silicon for Google & Meta.',
      candidateMarketCapBillions: 810,
      competitors: [
        { name: 'Marvell Technology', ticker: 'MRVL', marketCapBillions: 82 },
        { name: 'Qualcomm Inc.', ticker: 'QCOM', marketCapBillions: 185 },
        { name: 'Cisco Systems', ticker: 'CSCO', marketCapBillions: 235 }
      ],
      dominantTier1MoatOverride: true,
      moatDescription: '#1 custom AI ASIC & hyperscale data-center switching silicon leader (9.8x larger than Marvell).',
      profitableOrClearPath: true
    }
  },
  {
    ticker: 'TSM',
    name: 'Taiwan Semiconductor Manufacturing Co.',
    assetClass: 'STOCK',
    currentPrice: 190.0,
    sectorTag: '3nm/2nm Leading-Edge Wafer Foundry Monopoly',
    intrinsicValueEstimate: 225,
    sourceLabel: 'Institutional Directory',
    flip: {
      cashBillions: 66.0,
      totalDebtBillions: 31.0,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: true,
      financialNotes: '$66B cash vs $31B debt; >55% gross margins and massive positive free cash flow.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 6.4,
      leadershipNotes: 'Morris Chang’s pure-play foundry culture maintained by C.C. Wei with unmatched yield discipline.',
      leadershipPass: true,
      industryCategory: 'Semiconductors & Foundry',
      tuesdayToWednesdayPass: true,
      industryNotes: 'Fabricates >90% of the world’s advanced AI & smartphone chips for Apple, NVIDIA, AMD, and Broadcom.',
      candidateMarketCapBillions: 985,
      competitors: [
        { name: 'Intel Corporation', ticker: 'INTC', marketCapBillions: 102 },
        { name: 'GlobalFoundries', ticker: 'GFS', marketCapBillions: 23 },
        { name: 'United Microelectronics', ticker: 'UMC', marketCapBillions: 17 }
      ],
      dominantTier1MoatOverride: true,
      moatDescription: 'Undisputed #1 advanced semiconductor foundry globally (9.6x larger than Intel).',
      profitableOrClearPath: true
    }
  },
  {
    ticker: 'ASML',
    name: 'ASML Holding N.V.',
    assetClass: 'STOCK',
    currentPrice: 685.0,
    sectorTag: '100% Global Monopoly in EUV Semiconductor Lithography',
    intrinsicValueEstimate: 820,
    sourceLabel: 'Institutional Directory',
    flip: {
      cashBillions: 5.5,
      totalDebtBillions: 4.9,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: true,
      financialNotes: 'Net cash positive ($5.5B cash vs $4.9B debt) with 51% gross margins and €35B+ order backlog.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 1.2,
      leadershipNotes: 'Deep engineering continuity across Eindhoven research ecosystem and customer co-investment.',
      leadershipPass: true,
      industryCategory: 'Semiconductors & Foundry',
      tuesdayToWednesdayPass: true,
      industryNotes: '100% monopoly on Extreme Ultraviolet (EUV) lithography machines required to print every 3nm/2nm chip on Earth.',
      candidateMarketCapBillions: 272,
      competitors: [
        { name: 'Nikon Corporation', ticker: 'NINOY', marketCapBillions: 3.8 },
        { name: 'Canon Inc.', ticker: 'CAJPY', marketCapBillions: 33 },
        { name: 'Applied Materials', ticker: 'AMAT', marketCapBillions: 145 }
      ],
      dominantTier1MoatOverride: true,
      moatDescription: '100% EUV lithography monopoly — zero direct competitors in leading-edge lithography.',
      profitableOrClearPath: true
    }
  },
  {
    ticker: 'AMD',
    name: 'Advanced Micro Devices Inc.',
    assetClass: 'STOCK',
    currentPrice: 139.0,
    sectorTag: 'EPYC Server CPUs & Instinct AI Accelerators (Challenger)',
    intrinsicValueEstimate: 155,
    sourceLabel: 'Institutional Directory',
    flip: {
      cashBillions: 5.4,
      totalDebtBillions: 2.2,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: true,
      financialNotes: 'Passes F: $5.4B cash vs $2.2B debt and positive free cash flow.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 1.1,
      leadershipNotes: 'Passes L: Dr. Lisa Su engineered one of the greatest semiconductor turnarounds in history.',
      leadershipPass: true,
      industryCategory: 'Semiconductors & Foundry',
      tuesdayToWednesdayPass: true,
      industryNotes: 'Passes I: EPYC server processors power major cloud instances.',
      candidateMarketCapBillions: 225,
      competitors: [
        { name: 'NVIDIA Corporation', ticker: 'NVDA', marketCapBillions: 3380 },
        { name: 'Intel Corporation', ticker: 'INTC', marketCapBillions: 102 },
        { name: 'Broadcom Inc.', ticker: 'AVGO', marketCapBillions: 810 }
      ],
      dominantTier1MoatOverride: false,
      moatDescription: 'Fails P: NVIDIA ($3,380B) is 15.0x larger than AMD ($225B) and controls the CUDA AI software standard.',
      profitableOrClearPath: true
    }
  },
  {
    ticker: 'WMT',
    name: 'Walmart Inc.',
    assetClass: 'STOCK',
    currentPrice: 86.5,
    sectorTag: 'Omnichannel Grocery & Retail Supply Chain',
    intrinsicValueEstimate: 78,
    sourceLabel: 'Institutional Directory',
    flip: {
      cashBillions: 9.4,
      totalDebtBillions: 46.0,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: true,
      financialNotes: '$15B+ annual free cash flow, though carries $46B debt vs $9.4B cash.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 45.2,
      leadershipNotes: 'Walton family retains ~45% ownership alignment.',
      leadershipPass: true,
      industryCategory: 'E-Commerce & Logistics Network',
      tuesdayToWednesdayPass: true,
      industryNotes: 'Largest US grocery and essential retail distribution footprint.',
      candidateMarketCapBillions: 690,
      competitors: [
        { name: 'Amazon.com Inc.', ticker: 'AMZN', marketCapBillions: 2390 },
        { name: 'Costco Wholesale', ticker: 'COST', marketCapBillions: 415 },
        { name: 'Target Corporation', ticker: 'TGT', marketCapBillions: 60 }
      ],
      dominantTier1MoatOverride: false,
      moatDescription: 'Trails Amazon ($2,390B) by 3.46x in market cap and lacks AWS-scale high-margin cloud engine.',
      profitableOrClearPath: true
    }
  },
  {
    ticker: 'EBAY',
    name: 'eBay Inc.',
    assetClass: 'STOCK',
    currentPrice: 63.0,
    sectorTag: 'Secondary Online Marketplace (Legacy Runner-Up)',
    intrinsicValueEstimate: 60,
    sourceLabel: 'Institutional Directory',
    flip: {
      cashBillions: 5.1,
      totalDebtBillions: 7.7,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: true,
      financialNotes: 'Positive free cash flow (~$2B/yr) from asset-light marketplace model.',
      founderLedOrAligned: false,
      insiderOwnershipPercent: 0.3,
      leadershipNotes: 'Fails L: Low insider ownership (0.3%) and non-founder caretaker management.',
      leadershipPass: false,
      industryCategory: 'Discretionary / Non-Critical Consumer',
      tuesdayToWednesdayPass: false,
      industryNotes: 'Fails I: Secondary collectibles & auction marketplace — commerce continues seamlessly Wednesday.',
      candidateMarketCapBillions: 31,
      competitors: [
        { name: 'Amazon.com Inc.', ticker: 'AMZN', marketCapBillions: 2390 },
        { name: 'Walmart Inc.', ticker: 'WMT', marketCapBillions: 690 },
        { name: 'Shopify Inc.', ticker: 'SHOP', marketCapBillions: 138 }
      ],
      dominantTier1MoatOverride: false,
      moatDescription: 'Fails P: Amazon ($2,390B) is 77.1x larger than eBay ($31B). Classic "NOT #1 LEADER" example.',
      profitableOrClearPath: true
    }
  },
  {
    ticker: 'SOL',
    name: 'Solana',
    assetClass: 'CRYPTO',
    currentPrice: 228.0,
    sectorTag: 'High-Throughput Monolithic L1 Blockchain',
    intrinsicValueEstimate: 250,
    sourceLabel: 'Institutional Directory',
    flip: {
      cashBillions: 0,
      totalDebtBillions: 0,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 8.6,
      annualEmissionRatePercent: 4.7,
      emissionSustainable: false,
      financialNotes: 'Fails F: $8.6B TVL is strong, but annual staking inflation (~4.7%) exceeds the strict <=4.0% threshold.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 12.0,
      leadershipNotes: 'Anatoly Yakovenko & Raj Gokal lead high-velocity engineering execution.',
      leadershipPass: true,
      industryCategory: 'L1 Blockchain Settlement & Smart Contracts',
      tuesdayToWednesdayPass: true,
      industryNotes: 'High-speed DEX & consumer crypto execution layer.',
      candidateMarketCapBillions: 108,
      competitors: [
        { name: 'Ethereum', ticker: 'ETH', marketCapBillions: 348 },
        { name: 'Bitcoin', ticker: 'BTC', marketCapBillions: 1870 },
        { name: 'Avalanche', ticker: 'AVAX', marketCapBillions: 14 }
      ],
      dominantTier1MoatOverride: false,
      moatDescription: 'Fails P: Trails Ethereum ($348B) by 3.2x in smart-contract L1 market cap and TVL.',
      profitableOrClearPath: true
    }
  },
  {
    ticker: 'DOGE',
    name: 'Dogecoin',
    assetClass: 'CRYPTO',
    currentPrice: 0.38,
    sectorTag: 'Retail Meme Coin',
    intrinsicValueEstimate: 0.1,
    sourceLabel: 'Institutional Directory',
    flip: {
      cashBillions: 0,
      totalDebtBillions: 0,
      positiveFreeCashFlow: false,
      tvlOrTreasuryBillions: 0.05,
      annualEmissionRatePercent: 3.4,
      emissionSustainable: false,
      financialNotes: 'Fails F: 5 billion new DOGE minted every year forever with negligible DeFi TVL.',
      founderLedOrAligned: false,
      insiderOwnershipPercent: 0.1,
      leadershipNotes: 'Fails L: Original creators exited years ago; driven by social media hype cycles.',
      leadershipPass: false,
      industryCategory: 'Discretionary / Non-Critical Consumer',
      tuesdayToWednesdayPass: false,
      industryNotes: 'Fails I: Pure speculative meme token — zero mission-critical infrastructure.',
      candidateMarketCapBillions: 55,
      competitors: [
        { name: 'Bitcoin', ticker: 'BTC', marketCapBillions: 1870 },
        { name: 'Ethereum', ticker: 'ETH', marketCapBillions: 348 },
        { name: 'Solana', ticker: 'SOL', marketCapBillions: 108 }
      ],
      dominantTier1MoatOverride: false,
      moatDescription: 'Fails P: Bitcoin ($1,870B) is 34.0x larger. Disqualified on all 4 F-L-I-P letters.',
      profitableOrClearPath: false
    }
  }
];

export interface SearchSuggestionItem {
  ticker: string;
  name: string;
  assetClass: AssetClass;
  sectorTag: string;
  currentPrice?: number;
  marketCapBillions?: number;
  isDirectoryPreset: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class AssetLookupService {
  /**
   * Returns instant local matches from the Institutional Directory + existing candidates,
   * and optionally queries the Cloudflare Worker /api/search or CoinGecko public search API.
   */
  searchLocalDirectory(query: string, existingCandidates: AssetLookupProfile[] = []): SearchSuggestionItem[] {
    const q = (query || '').trim().toLowerCase();
    const combined = [...INSTITUTIONAL_ASSET_DIRECTORY, ...existingCandidates];
    const seen = new Set<string>();
    const list: SearchSuggestionItem[] = [];

    for (const item of combined) {
      if (seen.has(item.ticker)) continue;
      if (
        !q ||
        item.ticker.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.sectorTag.toLowerCase().includes(q)
      ) {
        seen.add(item.ticker);
        list.push({
          ticker: item.ticker,
          name: item.name,
          assetClass: item.assetClass,
          sectorTag: item.sectorTag,
          currentPrice: item.currentPrice,
          marketCapBillions: item.flip.candidateMarketCapBillions,
          isDirectoryPreset: true,
        });
      }
    }
    return list.slice(0, 10);
  }

  /**
   * Searches live public APIs (Cloudflare Worker /api/search -> Yahoo Finance + CoinGecko public API)
   * when the user types a ticker or company name not in the local directory.
   */
  async searchRemoteAssets(query: string): Promise<SearchSuggestionItem[]> {
    const q = (query || '').trim();
    if (q.length < 2) return [];

    // 1. Try Cloudflare Worker /api/search first (handles Yahoo Finance & CoinGecko without CORS limits)
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.results) && data.results.length > 0) {
          return data.results;
        }
      }
    } catch {
      // Fall through to browser-side CoinGecko & Yahoo proxy fallback
    }

    const remoteSuggestions: SearchSuggestionItem[] = [];

    // 2. Try Yahoo Finance search via allorigins CORS-friendly fallback (same pattern as to-invest-dummies)
    try {
      const yahooSearchUrl = `https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=6&newsCount=0`;
      const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(yahooSearchUrl)}`;
      const res = await fetch(proxyUrl);
      if (res.ok) {
        const payload = await res.json();
        const quotes = Array.isArray(payload?.quotes) ? payload.quotes : [];
        for (const item of quotes) {
          if (!item || !item.symbol) continue;
          const qType = String(item.quoteType || '').toUpperCase();
          if (qType !== 'EQUITY' && qType !== 'CRYPTOCURRENCY' && qType !== 'ETF') continue;
          const cleanTicker = String(item.symbol).replace(/-USD$/, '').toUpperCase();
          remoteSuggestions.push({
            ticker: cleanTicker,
            name: item.longname || item.shortname || cleanTicker,
            assetClass: qType === 'CRYPTOCURRENCY' ? 'CRYPTO' : 'STOCK',
            sectorTag: item.industry || item.sector || (qType === 'CRYPTOCURRENCY' ? 'Crypto Network' : 'Public Equity'),
            isDirectoryPreset: false,
          });
        }
      }
    } catch {
      // Ignore CORS proxy timeout
    }

    // 3. Try direct CoinGecko search for Crypto names/tickers
    try {
      const cgRes = await fetch(`https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(q)}`);
      if (cgRes.ok) {
        const cgData = await cgRes.json();
        const coins = Array.isArray(cgData?.coins) ? cgData.coins.slice(0, 4) : [];
        for (const coin of coins) {
          const sym = String(coin.symbol || '').toUpperCase();
          if (!sym || remoteSuggestions.some((s) => s.ticker === sym)) continue;
          remoteSuggestions.push({
            ticker: sym,
            name: coin.name || sym,
            assetClass: 'CRYPTO',
            sectorTag: coin.market_cap_rank ? `Crypto Rank #${coin.market_cap_rank}` : 'Cryptocurrency Network',
            isDirectoryPreset: false,
          });
        }
      }
    } catch {
      // Offline fallback
    }

    return remoteSuggestions.slice(0, 8);
  }

  /**
   * Resolves a full F-L-I-P profile for a ticker or company name:
   * 1. Checks curated Institutional Directory first (e.g. IOT, MSFT, PLTR, TSLA, META, AVGO, TSM, ASML, AMD, WMT, EBAY, SOL, DOGE)
   * 2. Fetches live price & market cap via Cloudflare Worker (/api/asset-profile or /api/quotes) or Yahoo Finance / CoinGecko / Binance
   */
  async resolveFullAssetProfile(
    tickerOrQuery: string,
    existingCandidates: AssetLookupProfile[] = []
  ): Promise<AssetLookupProfile | null> {
    const clean = (tickerOrQuery || '').trim().toUpperCase();
    if (!clean) return null;

    // Check local directory or existing candidates by exact ticker or name substring
    const allLocal = [...INSTITUTIONAL_ASSET_DIRECTORY, ...existingCandidates];
    const exactMatch =
      allLocal.find((a) => a.ticker.toUpperCase() === clean) ||
      allLocal.find((a) => a.name.toUpperCase().includes(clean));

    const baseProfile: AssetLookupProfile = exactMatch
      ? structuredClone(exactMatch)
      : this.createDefaultProfileSkeleton(clean);

    // Attempt live quote/fundamental enrichment from Cloudflare Worker or public endpoints
    try {
      const workerRes = await fetch(`/api/asset-profile?symbol=${encodeURIComponent(baseProfile.ticker)}`);
      if (workerRes.ok) {
        const live = await workerRes.json();
        this.mergeLiveMetricsIntoProfile(baseProfile, live);
        return baseProfile;
      }
    } catch {
      // Fall through to browser-level quote lookup
    }

    // Browser-level live price enrichment (Binance for Crypto, Yahoo via allorigins for Stocks)
    if (baseProfile.assetClass === 'CRYPTO') {
      try {
        const binRes = await fetch(
          `https://data-api.binance.vision/api/v3/ticker/price?symbol=${encodeURIComponent(baseProfile.ticker)}USDT`
        );
        if (binRes.ok) {
          const binData = await binRes.json();
          const p = Number(binData?.price);
          if (Number.isFinite(p) && p > 0) {
            baseProfile.currentPrice = Number(p.toFixed(p >= 1 ? 2 : 4));
            baseProfile.sourceLabel = exactMatch
              ? 'Institutional Directory + Live Binance Price'
              : 'Live Binance Price';
          }
        }
      } catch {
        // Ignore
      }
    } else {
      try {
        const chartUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(baseProfile.ticker)}?range=5d&interval=1d`;
        const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(chartUrl)}`;
        const res = await fetch(proxyUrl);
        if (res.ok) {
          const payload = await res.json();
          const meta = payload?.chart?.result?.[0]?.meta;
          const p = Number(meta?.regularMarketPrice);
          if (Number.isFinite(p) && p > 0) {
            baseProfile.currentPrice = Number(p.toFixed(2));
            if (!exactMatch && meta?.longName) {
              baseProfile.name = meta.longName;
            }
            baseProfile.sourceLabel = exactMatch
              ? 'Institutional Directory + Live Yahoo Finance Price'
              : 'Live Yahoo Finance Quote';
          }
        }
      } catch {
        // Ignore
      }
    }

    return baseProfile;
  }

  private mergeLiveMetricsIntoProfile(
    profile: AssetLookupProfile,
    live: Record<string, unknown>
  ): void {
    if (typeof live['name'] === 'string' && live['name']) {
      profile.name = live['name'];
    }
    if (typeof live['priceUsd'] === 'number' && live['priceUsd'] > 0) {
      profile.currentPrice = live['priceUsd'];
    }
    if (typeof live['marketCapBillions'] === 'number' && live['marketCapBillions'] > 0) {
      profile.flip.candidateMarketCapBillions = live['marketCapBillions'];
    }
    if (typeof live['cashBillions'] === 'number' && live['cashBillions'] >= 0) {
      profile.flip.cashBillions = live['cashBillions'];
    }
    if (typeof live['totalDebtBillions'] === 'number' && live['totalDebtBillions'] >= 0) {
      profile.flip.totalDebtBillions = live['totalDebtBillions'];
    }
    if (typeof live['positiveFreeCashFlow'] === 'boolean') {
      profile.flip.positiveFreeCashFlow = live['positiveFreeCashFlow'];
    }
    if (typeof live['insiderOwnershipPercent'] === 'number' && live['insiderOwnershipPercent'] >= 0) {
      profile.flip.insiderOwnershipPercent = live['insiderOwnershipPercent'];
    }
    if (typeof live['sectorTag'] === 'string' && live['sectorTag']) {
      profile.sectorTag = live['sectorTag'];
    }
    profile.sourceLabel = 'Live Cloudflare Worker Yahoo Finance Profile';
  }

  private createDefaultProfileSkeleton(ticker: string): AssetLookupProfile {
    const defaultPeers: CompetitorPeer[] = [
      { name: 'Sector Leader 1', ticker: 'MSFT', marketCapBillions: 3180 },
      { name: 'Sector Leader 2', ticker: 'GOOGL', marketCapBillions: 2240 },
      { name: 'Sector Leader 3', ticker: 'AMZN', marketCapBillions: 2390 },
    ];
    const defaultCategory: InfrastructureCategory = 'AI & Compute Infrastructure';

    return {
      ticker,
      name: `${ticker} Corp.`,
      assetClass: 'STOCK',
      currentPrice: 100,
      sectorTag: 'Public Equity Candidate',
      intrinsicValueEstimate: 110,
      sourceLabel: 'Custom Ticker Skeleton (Edit F-L-I-P metrics below)',
      flip: {
        cashBillions: 10,
        totalDebtBillions: 5,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 10,
        annualEmissionRatePercent: 1.5,
        emissionSustainable: true,
        financialNotes: `Verify ${ticker} cash vs debt and free cash flow survival runway.`,
        founderLedOrAligned: true,
        insiderOwnershipPercent: 5.0,
        leadershipNotes: `Verify ${ticker} founder status and insider ownership %.`,
        leadershipPass: true,
        industryCategory: defaultCategory,
        tuesdayToWednesdayPass: true,
        industryNotes: `Verify if the world would notice on Wednesday if ${ticker} disappeared Tuesday.`,
        candidateMarketCapBillions: 50,
        competitors: defaultPeers,
        dominantTier1MoatOverride: false,
        moatDescription: `Compare ${ticker} market cap against the #1 sector leader.`,
        profitableOrClearPath: true,
      },
    };
  }
}
