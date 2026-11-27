import { CandidateAsset, PortfolioPosition } from '../models/investor.models';

export const DEFAULT_TOTAL_CAPITAL_USD = 5000;

export const INITIAL_CANDIDATE_ASSETS: CandidateAsset[] = [
  {
    id: 'cand-googl',
    ticker: 'GOOGL',
    name: 'Alphabet Inc.',
    assetClass: 'STOCK',
    currentPrice: 182.5,
    sectorTag: 'Search, AI Compute & Cloud Infrastructure',
    inActivePortfolio: true,
    createdAt: '2026-10-01T09:00:00.000Z',
    flip: {
      cashBillions: 93.2,
      totalDebtBillions: 13.2,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: true,
      financialNotes: '$93B+ cash fortress vs $13B debt; $70B+ annual free cash flow self-funds AI capex.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 11.4,
      leadershipNotes: 'Page & Brin hold super-voting control & active AI oversight; deep institutional R&D alignment.',
      leadershipPass: true,
      industryCategory: 'AI & Compute Infrastructure',
      tuesdayToWednesdayPass: true,
      industryNotes: 'If Google Search, Android, YouTube, and GCP vanished Tuesday, global commerce & navigation halt Wednesday.',
      candidateMarketCapBillions: 2240,
      competitors: [
        { name: 'Meta Platforms', ticker: 'META', marketCapBillions: 1480 },
        { name: 'Baidu Inc.', ticker: 'BIDU', marketCapBillions: 32 },
        { name: 'Snap Inc.', ticker: 'SNAP', marketCapBillions: 18 }
      ],
      dominantTier1MoatOverride: true,
      moatDescription: '90%+ global search share, custom TPU silicon moat, YouTube distribution monopoly, and hyperscale cloud.',
      profitableOrClearPath: true
    },
    tvod: {
      thesisIntact: true,
      thesisNotes: 'Search monetization expanding with AI Overviews; GCP operating margins accelerating.',
      intrinsicValueEstimate: 215,
      valuationDetachedMultiple: 0.85,
      valuationFlagged: false,
      valuationNotes: 'Trading at ~22x forward earnings — well below 3x-5x bubble detachment.',
      betterOpportunityCandidateId: null,
      opportunityNotes: 'Core Tier-1 anchor compounder.',
      principalTrimmedUsd: 0,
      lastTrimTimestamp: null
    }
  },
  {
    id: 'cand-amzn',
    ticker: 'AMZN',
    name: 'Amazon.com Inc.',
    assetClass: 'STOCK',
    currentPrice: 228.4,
    sectorTag: 'AWS Cloud Backbone & Global Logistics',
    inActivePortfolio: true,
    createdAt: '2026-10-02T09:00:00.000Z',
    flip: {
      cashBillions: 88.0,
      totalDebtBillions: 54.0,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: true,
      financialNotes: '$88B liquidity with surging operating cash flow exceeding $110B TTM.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 9.2,
      leadershipNotes: 'Jeff Bezos remains Executive Chair and largest shareholder (~9.2%); Day-1 capital allocation culture.',
      leadershipPass: true,
      industryCategory: 'Cloud & Hyperscale Backbone',
      tuesdayToWednesdayPass: true,
      industryNotes: 'AWS powers ~32% of the internet backbone; US logistics network delivers daily essentials within 24 hours.',
      candidateMarketCapBillions: 2390,
      competitors: [
        { name: 'Walmart Inc.', ticker: 'WMT', marketCapBillions: 690 },
        { name: 'Shopify Inc.', ticker: 'SHOP', marketCapBillions: 138 },
        { name: 'eBay Inc.', ticker: 'EBAY', marketCapBillions: 31 }
      ],
      dominantTier1MoatOverride: true,
      moatDescription: 'Unmatched AWS enterprise cloud lock-in + robotics fulfillment network that would cost $500B+ to replicate.',
      profitableOrClearPath: true
    },
    tvod: {
      thesisIntact: true,
      thesisNotes: 'AWS AI demand & high-margin advertising revenue driving record operating income.',
      intrinsicValueEstimate: 250,
      valuationDetachedMultiple: 0.91,
      valuationFlagged: false,
      valuationNotes: 'EV/OCF remains historically reasonable relative to AWS growth.',
      betterOpportunityCandidateId: null,
      opportunityNotes: 'Top cloud + fulfillment compounder.',
      principalTrimmedUsd: 0,
      lastTrimTimestamp: null
    }
  },
  {
    id: 'cand-btc',
    ticker: 'BTC',
    name: 'Bitcoin',
    assetClass: 'CRYPTO',
    currentPrice: 94500,
    sectorTag: 'L1 Monetary Network & Digital Gold',
    inActivePortfolio: true,
    createdAt: '2026-10-03T09:00:00.000Z',
    flip: {
      cashBillions: 0,
      totalDebtBillions: 0,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 1870,
      annualEmissionRatePercent: 0.83,
      emissionSustainable: true,
      financialNotes: '21M hard cap; post-2024 halving supply emission is ~0.83%/yr (lower than gold) with institutional ETF inflows.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 5.0,
      leadershipNotes: 'Immutable, credibly neutral protocol with zero VC unlock overhang or central foundation risk.',
      leadershipPass: true,
      industryCategory: 'Digital Store of Value / Monetary Network',
      tuesdayToWednesdayPass: true,
      industryNotes: 'Global 24/7 sovereign-grade bearer settlement asset and treasury reserve collateral.',
      candidateMarketCapBillions: 1870,
      competitors: [
        { name: 'Ethereum', ticker: 'ETH', marketCapBillions: 385 },
        { name: 'Solana', ticker: 'SOL', marketCapBillions: 108 },
        { name: 'Litecoin', ticker: 'LTC', marketCapBillions: 7.5 }
      ],
      dominantTier1MoatOverride: true,
      moatDescription: 'Undisputed #1 crypto asset (~58% dominance), highest PoW hash-rate security, and sovereign/ETF adoption.',
      profitableOrClearPath: true
    },
    tvod: {
      thesisIntact: true,
      thesisNotes: '2x Double Alert triggered after accumulating $42k-$48k tranches; ready for 30-50% principal trim evaluation.',
      intrinsicValueEstimate: 100000,
      valuationDetachedMultiple: 0.95,
      valuationFlagged: false,
      valuationNotes: 'Tracking global M2 liquidity expansion and gold parity trajectory.',
      betterOpportunityCandidateId: null,
      opportunityNotes: 'Undisputed #1 digital monetary asset.',
      principalTrimmedUsd: 0,
      lastTrimTimestamp: null
    }
  },
  {
    id: 'cand-eth',
    ticker: 'ETH',
    name: 'Ethereum',
    assetClass: 'CRYPTO',
    currentPrice: 2890,
    sectorTag: 'L1 Smart Contract & Stablecoin Settlement',
    inActivePortfolio: true,
    createdAt: '2026-10-04T09:00:00.000Z',
    flip: {
      cashBillions: 0,
      totalDebtBillions: 0,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 68.5,
      annualEmissionRatePercent: 0.35,
      emissionSustainable: true,
      financialNotes: '$68.5B+ DeFi TVL + $100B+ stablecoin float; EIP-1559 fee burn keeps net issuance near zero/deflationary.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 8.5,
      leadershipNotes: 'Vitalik Buterin & core developer ecosystem aligned on L2 rollup-centric scaling roadmap.',
      leadershipPass: true,
      industryCategory: 'L1 Blockchain Settlement & Smart Contracts',
      tuesdayToWednesdayPass: true,
      industryNotes: 'Settles the majority of global tokenized RWAs, stablecoins (USDC/USDT), and institutional L2 rollups (Base, Arbitrum).',
      candidateMarketCapBillions: 348,
      competitors: [
        { name: 'Solana', ticker: 'SOL', marketCapBillions: 108 },
        { name: 'Avalanche', ticker: 'AVAX', marketCapBillions: 14 },
        { name: 'Cardano', ticker: 'ADA', marketCapBillions: 28 }
      ],
      dominantTier1MoatOverride: true,
      moatDescription: '#1 smart-contract settlement layer with 3.2x market cap lead over Solana and deepest EVM liquidity moat.',
      profitableOrClearPath: true
    },
    tvod: {
      thesisIntact: true,
      thesisNotes: 'Down -9% from initial $3,180 entry — currently triggering a -7% SALE BUY opportunity.',
      intrinsicValueEstimate: 4200,
      valuationDetachedMultiple: 0.69,
      valuationFlagged: false,
      valuationNotes: 'Trading at a discount to historical BTC ratio despite record L2 settlement volume.',
      betterOpportunityCandidateId: null,
      opportunityNotes: 'Primary smart contract infrastructure position.',
      principalTrimmedUsd: 0,
      lastTrimTimestamp: null
    }
  },
  {
    id: 'cand-aapl',
    ticker: 'AAPL',
    name: 'Apple Inc.',
    assetClass: 'STOCK',
    currentPrice: 245.9,
    sectorTag: 'Global iOS Hardware & Services Ecosystem',
    inActivePortfolio: true,
    createdAt: '2026-10-05T09:00:00.000Z',
    flip: {
      cashBillions: 156.0,
      totalDebtBillions: 96.0,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: true,
      financialNotes: '$156B cash & marketable securities; $108B+ annual free cash flow powering massive buybacks.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 1.4,
      leadershipNotes: 'Tim Cook & executive bench deeply aligned with multi-decade capital return & silicon integration.',
      leadershipPass: true,
      industryCategory: 'Consumer Hardware & Ecosystem',
      tuesdayToWednesdayPass: true,
      industryNotes: '2.2B+ active iOS devices power global daily communication, Apple Pay, authentication, and enterprise mobility.',
      candidateMarketCapBillions: 3520,
      competitors: [
        { name: 'Samsung Electronics', ticker: 'SSNLF', marketCapBillions: 265 },
        { name: 'Xiaomi Corp', ticker: 'XIACY', marketCapBillions: 92 },
        { name: 'Dell Technologies', ticker: 'DELL', marketCapBillions: 88 }
      ],
      dominantTier1MoatOverride: true,
      moatDescription: '#1 consumer hardware & services ecosystem globally, capturing >80% of global smartphone profit pool.',
      profitableOrClearPath: true
    },
    tvod: {
      thesisIntact: true,
      thesisNotes: 'Up +8.8% above highest tranche — triggering +7% BREAKOUT BUY signal.',
      intrinsicValueEstimate: 240,
      valuationDetachedMultiple: 1.02,
      valuationFlagged: false,
      valuationNotes: 'Services recurring revenue expanding gross margins above 46%.',
      betterOpportunityCandidateId: null,
      opportunityNotes: 'High-conviction ecosystem compounder.',
      principalTrimmedUsd: 0,
      lastTrimTimestamp: null
    }
  },
  {
    id: 'cand-rivn',
    ticker: 'RIVN',
    name: 'Rivian Automotive Inc.',
    assetClass: 'STOCK',
    currentPrice: 11.4,
    sectorTag: 'Electric Vehicles (Challenger)',
    inActivePortfolio: false,
    createdAt: '2026-10-06T09:00:00.000Z',
    flip: {
      cashBillions: 6.7,
      totalDebtBillions: 5.4,
      positiveFreeCashFlow: false,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: false,
      financialNotes: 'Fails F: Negative free cash flow (-$4B+/yr burn); dependent on JV capital injections and debt issuance.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 2.1,
      leadershipNotes: 'Founder RJ Scaringe still leads, but equity dilution risk remains elevated.',
      leadershipPass: true,
      industryCategory: 'Discretionary / Non-Critical Consumer',
      tuesdayToWednesdayPass: false,
      industryNotes: 'Fails I: Niche luxury electric trucks/SUVs — if Rivian disappeared Tuesday, global transport would not blink Wednesday.',
      candidateMarketCapBillions: 11.8,
      competitors: [
        { name: 'Tesla Inc.', ticker: 'TSLA', marketCapBillions: 1080 },
        { name: 'BYD Company', ticker: 'BYDDY', marketCapBillions: 112 },
        { name: 'Toyota Motor', ticker: 'TM', marketCapBillions: 235 }
      ],
      dominantTier1MoatOverride: false,
      moatDescription: 'Fails P: Redrawing the circle as "adventure EVs" cannot hide that Tesla is 91.5x larger with positive FCF.',
      profitableOrClearPath: false
    },
    tvod: {
      thesisIntact: false,
      thesisNotes: 'Classic F-L-I-P Gatekeeper rejection: Fails F (Cash burn), I (Tuesday-Wednesday test), and P (Tesla is 91x larger).',
      intrinsicValueEstimate: 8,
      valuationDetachedMultiple: 1.43,
      valuationFlagged: false,
      valuationNotes: 'Unprofitable per vehicle delivered.',
      betterOpportunityCandidateId: 'cand-googl',
      opportunityNotes: 'Locked out of portfolio by F-L-I-P Gatekeeper.',
      principalTrimmedUsd: 0,
      lastTrimTimestamp: null
    }
  },
  {
    id: 'cand-intc',
    ticker: 'INTC',
    name: 'Intel Corporation',
    assetClass: 'STOCK',
    currentPrice: 23.8,
    sectorTag: 'Legacy x86 Semiconductors & Foundry Turnaround',
    inActivePortfolio: false,
    createdAt: '2026-10-07T09:00:00.000Z',
    flip: {
      cashBillions: 24.1,
      totalDebtBillions: 50.2,
      positiveFreeCashFlow: false,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: false,
      financialNotes: 'Fails F: $50.2B total debt vs $24.1B cash with negative FCF from heavy foundry capex losses.',
      founderLedOrAligned: false,
      insiderOwnershipPercent: 0.15,
      leadershipNotes: 'Fails L: Non-founder turnaround regimes with minimal insider ownership (<0.2%) and decade of missed nodes.',
      leadershipPass: false,
      industryCategory: 'Semiconductors & Foundry',
      tuesdayToWednesdayPass: true,
      industryNotes: 'Passes I: x86 CPUs still run legacy enterprise servers and PCs globally.',
      candidateMarketCapBillions: 102,
      competitors: [
        { name: 'NVIDIA Corporation', ticker: 'NVDA', marketCapBillions: 3380 },
        { name: 'Taiwan Semiconductor', ticker: 'TSM', marketCapBillions: 985 },
        { name: 'Advanced Micro Devices', ticker: 'AMD', marketCapBillions: 225 }
      ],
      dominantTier1MoatOverride: false,
      moatDescription: 'Fails P: NVIDIA is 33.1x larger and TSMC is 9.7x larger; Intel lost #1 process & AI compute leadership.',
      profitableOrClearPath: false
    },
    tvod: {
      thesisIntact: false,
      thesisNotes: 'Disqualified on F, L, and P (NVIDIA is 33x larger). Value trap warning.',
      intrinsicValueEstimate: 20,
      valuationDetachedMultiple: 1.19,
      valuationFlagged: false,
      valuationNotes: 'Book value Optical illusion while losing AI data center share.',
      betterOpportunityCandidateId: 'cand-nvda',
      opportunityNotes: 'Compare directly against NVIDIA or Apple in A-vs-B Battle Mode.',
      principalTrimmedUsd: 0,
      lastTrimTimestamp: null
    }
  },
  {
    id: 'cand-nvda',
    ticker: 'NVDA',
    name: 'NVIDIA Corporation',
    assetClass: 'STOCK',
    currentPrice: 138.6,
    sectorTag: 'AI Accelerated Computing & CUDA Monopoly',
    inActivePortfolio: false,
    createdAt: '2026-10-08T09:00:00.000Z',
    flip: {
      cashBillions: 38.5,
      totalDebtBillions: 8.5,
      positiveFreeCashFlow: true,
      tvlOrTreasuryBillions: 0,
      annualEmissionRatePercent: 0,
      emissionSustainable: true,
      financialNotes: '$38.5B cash vs $8.5B debt; 55%+ net margins generating $60B+ annual FCF.',
      founderLedOrAligned: true,
      insiderOwnershipPercent: 3.8,
      leadershipNotes: 'Founder & CEO Jensen Huang has led NVIDIA since 1993 with ~$120B personal skin in the game.',
      leadershipPass: true,
      industryCategory: 'Semiconductors & Foundry',
      tuesdayToWednesdayPass: true,
      industryNotes: 'Powers >85% of global AI training and inference data centers.',
      candidateMarketCapBillions: 3380,
      competitors: [
        { name: 'Advanced Micro Devices', ticker: 'AMD', marketCapBillions: 225 },
        { name: 'Intel Corporation', ticker: 'INTC', marketCapBillions: 102 },
        { name: 'Broadcom Inc.', ticker: 'AVGO', marketCapBillions: 810 }
      ],
      dominantTier1MoatOverride: true,
      moatDescription: 'Full-stack CUDA software ecosystem + NVLink rack architecture with 15x lead over AMD.',
      profitableOrClearPath: true
    },
    tvod: {
      thesisIntact: true,
      thesisNotes: '4/4 Green Lights — Buy List Qualified and ready to promote into an open portfolio slot.',
      intrinsicValueEstimate: 150,
      valuationDetachedMultiple: 0.92,
      valuationFlagged: false,
      valuationNotes: 'PEG ratio ~1.1x supported by sovereign and hyperscaler Blackwell ramp.',
      betterOpportunityCandidateId: null,
      opportunityNotes: 'Top Watchlist candidate ready for promotion.',
      principalTrimmedUsd: 0,
      lastTrimTimestamp: null
    }
  }
];

export const INITIAL_PORTFOLIO_POSITIONS: PortfolioPosition[] = [
  {
    id: 'pos-googl',
    candidateId: 'cand-googl',
    ticker: 'GOOGL',
    name: 'Alphabet Inc.',
    assetClass: 'STOCK',
    currentPrice: 182.5,
    initialEntryPrice: 175.0,
    principalTrimmedTotalUsd: 0,
    trimCount: 0,
    simulatorPctChange: -35,
    openedAt: '2026-10-05T14:30:00.000Z',
    tranches: [
      {
        id: 'tr-googl-1',
        trancheNumber: 1,
        timestamp: '2026-10-05T14:30:00.000Z',
        executionPrice: 175.0,
        usdInvested: 100,
        unitsBought: 0.571429,
        triggerType: 'INITIAL_20_PERCENT',
        note: 'Initial 20% starter entry ($100 of $500 slot)'
      },
      {
        id: 'tr-googl-2',
        trancheNumber: 2,
        timestamp: '2026-10-18T15:10:00.000Z',
        executionPrice: 162.5,
        usdInvested: 40,
        unitsBought: 0.246154,
        triggerType: 'SALE_MINUS_7',
        note: 'Tranche #2 (-7% Sale Buy triggered below $162.75)'
      },
      {
        id: 'tr-googl-3',
        trancheNumber: 3,
        timestamp: '2026-11-10T16:00:00.000Z',
        executionPrice: 187.5,
        usdInvested: 40,
        unitsBought: 0.213333,
        triggerType: 'BREAKOUT_PLUS_7',
        note: 'Tranche #3 (+7% Breakout Buy above $187.25)'
      }
    ]
  },
  {
    id: 'pos-amzn',
    candidateId: 'cand-amzn',
    ticker: 'AMZN',
    name: 'Amazon.com Inc.',
    assetClass: 'STOCK',
    currentPrice: 228.4,
    initialEntryPrice: 198.0,
    principalTrimmedTotalUsd: 0,
    trimCount: 0,
    simulatorPctChange: -35,
    openedAt: '2026-10-06T14:30:00.000Z',
    tranches: [
      {
        id: 'tr-amzn-1',
        trancheNumber: 1,
        timestamp: '2026-10-06T14:30:00.000Z',
        executionPrice: 198.0,
        usdInvested: 100,
        unitsBought: 0.505051,
        triggerType: 'INITIAL_20_PERCENT',
        note: 'Initial 20% starter entry ($100 of $500 slot)'
      },
      {
        id: 'tr-amzn-2',
        trancheNumber: 2,
        timestamp: '2026-10-29T15:00:00.000Z',
        executionPrice: 212.0,
        usdInvested: 40,
        unitsBought: 0.188679,
        triggerType: 'BREAKOUT_PLUS_7',
        note: 'Tranche #2 (+7% Breakout Buy above $211.86)'
      }
    ]
  },
  {
    id: 'pos-btc',
    candidateId: 'cand-btc',
    ticker: 'BTC',
    name: 'Bitcoin',
    assetClass: 'CRYPTO',
    currentPrice: 94500,
    initialEntryPrice: 46000,
    principalTrimmedTotalUsd: 0,
    trimCount: 0,
    simulatorPctChange: -35,
    openedAt: '2026-09-15T10:00:00.000Z',
    tranches: [
      {
        id: 'tr-btc-1',
        trancheNumber: 1,
        timestamp: '2026-09-15T10:00:00.000Z',
        executionPrice: 46000,
        usdInvested: 100,
        unitsBought: 0.002174,
        triggerType: 'INITIAL_20_PERCENT',
        note: 'Initial 20% starter entry ($100 at $46,000)'
      },
      {
        id: 'tr-btc-2',
        trancheNumber: 2,
        timestamp: '2026-09-28T11:20:00.000Z',
        executionPrice: 42500,
        usdInvested: 40,
        unitsBought: 0.000941,
        triggerType: 'SALE_MINUS_7',
        note: 'Tranche #2 (-7% Sale Buy below $42,780)'
      },
      {
        id: 'tr-btc-3',
        trancheNumber: 3,
        timestamp: '2026-10-14T09:45:00.000Z',
        executionPrice: 49500,
        usdInvested: 40,
        unitsBought: 0.000808,
        triggerType: 'BREAKOUT_PLUS_7',
        note: 'Tranche #3 (+7% Breakout Buy above $49,220)'
      }
    ]
  },
  {
    id: 'pos-eth',
    candidateId: 'cand-eth',
    ticker: 'ETH',
    name: 'Ethereum',
    assetClass: 'CRYPTO',
    currentPrice: 2890,
    initialEntryPrice: 3180,
    principalTrimmedTotalUsd: 0,
    trimCount: 0,
    simulatorPctChange: -35,
    openedAt: '2026-10-12T12:00:00.000Z',
    tranches: [
      {
        id: 'tr-eth-1',
        trancheNumber: 1,
        timestamp: '2026-10-12T12:00:00.000Z',
        executionPrice: 3180,
        usdInvested: 100,
        unitsBought: 0.031447,
        triggerType: 'INITIAL_20_PERCENT',
        note: 'Initial 20% starter entry ($100 at $3,180)'
      }
    ]
  },
  {
    id: 'pos-aapl',
    candidateId: 'cand-aapl',
    ticker: 'AAPL',
    name: 'Apple Inc.',
    assetClass: 'STOCK',
    currentPrice: 245.9,
    initialEntryPrice: 226.0,
    principalTrimmedTotalUsd: 0,
    trimCount: 0,
    simulatorPctChange: -35,
    openedAt: '2026-10-15T14:00:00.000Z',
    tranches: [
      {
        id: 'tr-aapl-1',
        trancheNumber: 1,
        timestamp: '2026-10-15T14:00:00.000Z',
        executionPrice: 226.0,
        usdInvested: 100,
        unitsBought: 0.442478,
        triggerType: 'INITIAL_20_PERCENT',
        note: 'Initial 20% starter entry ($100 at $226.00)'
      }
    ]
  }
];
