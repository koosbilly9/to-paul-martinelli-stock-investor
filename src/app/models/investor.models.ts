export type AssetClass = 'STOCK' | 'CRYPTO';

export type InfrastructureCategory =
  | 'AI & Compute Infrastructure'
  | 'Cloud & Hyperscale Backbone'
  | 'Semiconductors & Foundry'
  | 'Energy & Grid Infrastructure'
  | 'Defense & Aerospace Systems'
  | 'L1 Blockchain Settlement & Smart Contracts'
  | 'Digital Store of Value / Monetary Network'
  | 'Consumer Hardware & Ecosystem'
  | 'E-Commerce & Logistics Network'
  | 'Discretionary / Non-Critical Consumer';

export interface CompetitorPeer {
  name: string;
  ticker: string;
  marketCapBillions: number; // USD Billions (or FDV for crypto)
}

export interface FlipScorecard {
  // F — Financials (Survival Runway)
  // Stocks: Cash vs Debt, FCF status
  cashBillions: number;
  totalDebtBillions: number;
  positiveFreeCashFlow: boolean;
  // Crypto: TVL / Treasury runway & token emission sustainability
  tvlOrTreasuryBillions: number;
  annualEmissionRatePercent: number;
  emissionSustainable: boolean;
  financialNotes: string;
  financialPassOverride?: boolean; // Optional manual override or auto-computed

  // L — Leadership (Skin in the Game)
  founderLedOrAligned: boolean;
  insiderOwnershipPercent: number;
  leadershipNotes: string;
  leadershipPass: boolean;

  // I — Industry ("Tuesday-to-Wednesday" Mission-Critical Test)
  industryCategory: InfrastructureCategory;
  tuesdayToWednesdayPass: boolean;
  industryNotes: string;

  // P — Position, Market Cap Dominance & Profitability
  candidateMarketCapBillions: number; // Market Cap (Stocks) or FDV/Market Cap (Crypto) in $B
  competitors: CompetitorPeer[]; // Up to 3 top sector competitors
  dominantTier1MoatOverride: boolean; // True only if co-leader with distinct monopoly/duopoly moat
  moatDescription: string;
  profitableOrClearPath: boolean;
}

export interface FlipEvaluationSummary {
  fPass: boolean;
  lPass: boolean;
  iPass: boolean;
  pPass: boolean;
  allGreen: boolean;
  greenCount: number;
  largestCompetitor: CompetitorPeer | null;
  competitorSizeRatio: number; // largestCompetitor.marketCap / candidateMarketCap
  isCompetitor10xLarger: boolean;
  isNumberOneLeader: boolean;
  disqualifyingLetters: ('F' | 'L' | 'I' | 'P')[];
  fReason: string;
  lReason: string;
  iReason: string;
  pReason: string;
}

export interface TvodEvaluation {
  // T — Thesis Check (linked to F-L-I-P scorecard)
  thesisIntact: boolean;
  thesisNotes: string;
  // V — Valuation Check (detached 3x-5x from intrinsic value)
  intrinsicValueEstimate: number;
  valuationDetachedMultiple: number; // currentPrice / intrinsicValueEstimate
  valuationFlagged: boolean;
  valuationNotes: string;
  // O — Opportunity Check (compare against higher-conviction watchlist candidates)
  betterOpportunityCandidateId: string | null;
  opportunityNotes: string;
  // D — Double Alert (2x Rule: trim 30%-50% principal when price or value >= 2x cost basis)
  principalTrimmedUsd: number;
  lastTrimTimestamp: string | null;
}

export interface CandidateAsset {
  id: string;
  ticker: string;
  name: string;
  assetClass: AssetClass;
  currentPrice: number;
  sectorTag: string;
  flip: FlipScorecard;
  tvod: TvodEvaluation;
  inActivePortfolio: boolean;
  createdAt: string;
}

export type TrancheTriggerType =
  | 'INITIAL_20_PERCENT'
  | 'BREAKOUT_PLUS_7'
  | 'SALE_MINUS_7'
  | 'MANUAL_TRANCHE'
  | 'PRINCIPAL_TRIM_2X';

export interface BuyTranche {
  id: string;
  trancheNumber: number; // 1 = Initial 20%, 2..11 = 10% Dry Powder Add-ons
  timestamp: string;
  executionPrice: number;
  usdInvested: number; // Positive for buy, negative for principal trim
  unitsBought: number; // Positive for buy, negative for trim
  triggerType: TrancheTriggerType;
  note: string;
}

export interface PortfolioPosition {
  id: string;
  candidateId: string;
  ticker: string;
  name: string;
  assetClass: AssetClass;
  currentPrice: number;
  initialEntryPrice: number;
  tranches: BuyTranche[];
  principalTrimmedTotalUsd: number;
  trimCount: number;
  simulatorPctChange: number; // -60 to +200 for the Punch in the Face simulator
  openedAt: string;
}

export type TriggerBadgeStatus =
  | 'BUY_BREAKOUT_PLUS_7'
  | 'BUY_SALE_MINUS_7'
  | 'WAIT_INSIDE_CHANNEL'
  | 'MAX_TRANCHES_DEPLOYED';

export interface PositionComputedMetrics {
  position: PortfolioPosition;
  candidate: CandidateAsset | undefined;
  flipSummary: FlipEvaluationSummary | null;
  targetSlotAllocationUsd: number; // e.g. $500
  initialBuyTargetUsd: number; // 20% of slot = $100
  initialDryPowderUsd: number; // 80% of slot = $400
  addOnTrancheSizeUsd: number; // 10% of initial dry powder = $40
  buyTranchesCount: number; // 1 to 11
  maxTotalBuys: number; // 11 (1 initial + 10 add-ons)
  addOnsUsed: number; // 0 to 10
  addOnsRemaining: number; // 10 - addOnsUsed
  deployedCapitalUsd: number;
  remainingDryPowderUsd: number;
  deployedPercentOfSlot: number;
  totalUnitsHeld: number;
  weightedAvgCostBasis: number;
  currentMarketValueUsd: number;
  unrealizedPnlUsd: number;
  unrealizedPnlPercent: number;
  priceVsInitialEntryPercent: number;
  priceVsCostBasisMultiple: number;
  highestBuyPrice: number;
  lowestBuyPrice: number;
  upsideBreakoutTriggerPrice: number; // Highest Buy Price * 1.07
  downsideSaleTriggerPrice: number; // Lowest Buy Price * 0.93
  triggerStatus: TriggerBadgeStatus;
  canExecuteNextTranche: boolean;
  nextTrancheUsd: number;
  isDoubleAlertActive: boolean; // Price or value >= 2.0x weightedAvgCostBasis
  isThesisDegraded: boolean;
  isValuationDetached: boolean;
}
