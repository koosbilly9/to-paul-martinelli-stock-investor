import {
  CandidateAsset,
  FlipEvaluationSummary,
  FlipScorecard,
  PortfolioPosition,
  PositionComputedMetrics,
  TriggerBadgeStatus,
} from '../models/investor.models';

/**
 * Evaluates all 4 pillars of the F-L-I-P Conviction Screener,
 * including the Competitor 10x Market Cap Red-Flag warning.
 */
export function evaluateFlipScorecard(
  assetClass: 'STOCK' | 'CRYPTO',
  flip: FlipScorecard
): FlipEvaluationSummary {
  // 1. F — Financials (Survival Runway)
  let fPass = false;
  let fReason = '';

  if (assetClass === 'STOCK') {
    const netCashRatio =
      flip.totalDebtBillions <= 0
        ? 99
        : flip.cashBillions / flip.totalDebtBillions;
    fPass =
      flip.financialPassOverride !== undefined
        ? flip.financialPassOverride
        : flip.positiveFreeCashFlow &&
          (flip.cashBillions >= flip.totalDebtBillions * 0.5 || flip.cashBillions >= 15);
    fReason = fPass
      ? `Fortress balance sheet ($${flip.cashBillions.toFixed(1)}B cash vs $${flip.totalDebtBillions.toFixed(1)}B debt, FCF+)`
      : `Weak survival runway ($${flip.cashBillions.toFixed(1)}B cash vs $${flip.totalDebtBillions.toFixed(1)}B debt, ${
          flip.positiveFreeCashFlow ? 'high leverage' : 'negative FCF / cash burn'
        })`;
    void netCashRatio;
  } else {
    fPass =
      flip.financialPassOverride !== undefined
        ? flip.financialPassOverride
        : flip.emissionSustainable &&
          flip.tvlOrTreasuryBillions >= 5 &&
          flip.annualEmissionRatePercent <= 4.0;
    fReason = fPass
      ? `Sustainable network economics ($${flip.tvlOrTreasuryBillions.toFixed(1)}B TVL/Reserve, ${flip.annualEmissionRatePercent.toFixed(2)}% emission)`
      : `Unsustainable tokenomics ($${flip.tvlOrTreasuryBillions.toFixed(1)}B TVL, ${flip.annualEmissionRatePercent.toFixed(2)}% dilution)`;
  }

  // 2. L — Leadership (Skin in the Game)
  const lPass =
    flip.leadershipPass &&
    (flip.founderLedOrAligned || flip.insiderOwnershipPercent >= 1.0);
  const lReason = lPass
    ? `${flip.founderLedOrAligned ? 'Founder/Visionary-aligned' : 'Aligned operators'} (${flip.insiderOwnershipPercent.toFixed(1)}% skin in the game)`
    : `Weak leadership alignment / mercenary management (${flip.insiderOwnershipPercent.toFixed(1)}% insider ownership)`;

  // 3. I — Industry ("Tuesday-to-Wednesday" Mission-Critical Test)
  const iPass =
    flip.tuesdayToWednesdayPass &&
    flip.industryCategory !== 'Discretionary / Non-Critical Consumer';
  const iReason = iPass
    ? `Passes Tuesday-to-Wednesday Test (${flip.industryCategory})`
    : `Fails Tuesday-to-Wednesday Test — world moves on Wednesday (${flip.industryCategory})`;

  // 4. P — Position, Market Cap Dominance & Profitability
  const validCompetitors = (flip.competitors || []).filter(
    (c) => Number.isFinite(c.marketCapBillions) && c.marketCapBillions > 0
  );
  const largestCompetitor =
    validCompetitors.length > 0
      ? [...validCompetitors].sort((a, b) => b.marketCapBillions - a.marketCapBillions)[0]
      : null;

  const candidateCap = Math.max(0.01, Number(flip.candidateMarketCapBillions) || 0.01);
  const competitorSizeRatio = largestCompetitor
    ? Number((largestCompetitor.marketCapBillions / candidateCap).toFixed(2))
    : 0;

  const isCompetitor10xLarger = competitorSizeRatio >= 10;
  const isNumberOneLeader =
    !largestCompetitor || candidateCap >= largestCompetitor.marketCapBillions;

  // Candidate passes P only if:
  // - Competitor is NOT 10x+ larger
  // - Candidate is #1 leader OR holds a verified Tier-1 dominant moat (within <3.5x of #1)
  // - Profitable or clear path to profit
  const leadsOrTier1Moat =
    isNumberOneLeader || (flip.dominantTier1MoatOverride && competitorSizeRatio < 3.5);
  const pPass = !isCompetitor10xLarger && leadsOrTier1Moat && flip.profitableOrClearPath;

  let pReason = '';
  if (isCompetitor10xLarger && largestCompetitor) {
    pReason = `NOT #1 LEADER — Competitor ${largestCompetitor.ticker} is ${competitorSizeRatio.toFixed(1)}x larger ($${largestCompetitor.marketCapBillions}B vs $${flip.candidateMarketCapBillions}B)`;
  } else if (!leadsOrTier1Moat && largestCompetitor) {
    pReason = `Lacks #1 Dominance — Trail ${largestCompetitor.ticker} by ${competitorSizeRatio.toFixed(1)}x without Tier-1 monopoly moat`;
  } else if (!flip.profitableOrClearPath) {
    pReason = `Unproven unit economics — lacks profitability or clear path to profit`;
  } else {
    pReason = isNumberOneLeader
      ? `#1 Sector Leader ($${flip.candidateMarketCapBillions}B cap) with profitable moat`
      : `Tier-1 Dominant Moat ($${flip.candidateMarketCapBillions}B cap) & profitable core`;
  }

  const disqualifyingLetters: ('F' | 'L' | 'I' | 'P')[] = [];
  if (!fPass) disqualifyingLetters.push('F');
  if (!lPass) disqualifyingLetters.push('L');
  if (!iPass) disqualifyingLetters.push('I');
  if (!pPass) disqualifyingLetters.push('P');

  const greenCount = [fPass, lPass, iPass, pPass].filter(Boolean).length;

  return {
    fPass,
    lPass,
    iPass,
    pPass,
    allGreen: greenCount === 4,
    greenCount,
    largestCompetitor,
    competitorSizeRatio,
    isCompetitor10xLarger,
    isNumberOneLeader,
    disqualifyingLetters,
    fReason,
    lReason,
    iReason,
    pReason,
  };
}

/**
 * Calculates max allowed positions using the "2 assets per $1,000" rule,
 * hard-capped at 10 active positions ($1,000 = 2, $2,000 = 4, $3,000 = 6, $4,000 = 8, $5,000+ = 10).
 */
export function calculateMaxAllowedPositions(totalCapitalUsd: number): number {
  const cap = Number(totalCapitalUsd);
  if (!Number.isFinite(cap) || cap <= 0) return 2;
  const rawSlots = Math.floor(cap / 1000) * 2;
  return Math.max(2, Math.min(10, rawSlots));
}

/**
 * Calculates equal target slot allocation across active target slots.
 */
export function calculateTargetSlotAllocation(
  totalCapitalUsd: number,
  maxSlots: number
): number {
  const safeSlots = Math.max(1, maxSlots);
  const safeCap = Math.max(0, Number(totalCapitalUsd) || 0);
  return Number((safeCap / safeSlots).toFixed(2));
}

/**
 * Computes full 20/80 + 7% Rule & T-V-O-D metrics for a single active position.
 */
export function computePositionMetrics(
  position: PortfolioPosition,
  targetSlotAllocationUsd: number,
  candidate?: CandidateAsset
): PositionComputedMetrics {
  const initialBuyTargetUsd = Number((targetSlotAllocationUsd * 0.2).toFixed(2));
  const initialDryPowderUsd = Number((targetSlotAllocationUsd * 0.8).toFixed(2));
  const addOnTrancheSizeUsd = Number((initialDryPowderUsd * 0.1).toFixed(2)); // 10% of dry powder (8% of slot)

  const buyTranches = position.tranches.filter((t) => t.usdInvested > 0);
  const buyTranchesCount = buyTranches.length;
  const maxTotalBuys = 11; // 1 initial (20%) + 10 add-ons (10% of dry powder each)
  const addOnsUsed = Math.max(0, buyTranchesCount - 1);
  const addOnsRemaining = Math.max(0, 10 - addOnsUsed);

  const grossInvestedUsd = buyTranches.reduce((sum, t) => sum + t.usdInvested, 0);
  const netDeployedUsd = Math.max(
    0,
    Number((grossInvestedUsd - (position.principalTrimmedTotalUsd || 0)).toFixed(2))
  );

  // Remaining dry powder = targetSlotAllocationUsd - grossInvestedUsd + principalTrimmedTotalUsd (capped at slot size)
  const remainingDryPowderUsd = Math.max(
    0,
    Number((targetSlotAllocationUsd - grossInvestedUsd + (position.principalTrimmedTotalUsd || 0)).toFixed(2))
  );

  const deployedPercentOfSlot =
    targetSlotAllocationUsd > 0
      ? Math.min(100, Number(((netDeployedUsd / targetSlotAllocationUsd) * 100).toFixed(1)))
      : 0;

  const totalUnitsHeld = Math.max(
    0,
    Number(position.tranches.reduce((sum, t) => sum + t.unitsBought, 0).toFixed(6))
  );

  // Weighted Average Cost Basis across buy tranches
  const totalBuyUnits = buyTranches.reduce((sum, t) => sum + t.unitsBought, 0);
  const weightedAvgCostBasis =
    totalBuyUnits > 0
      ? Number((grossInvestedUsd / totalBuyUnits).toFixed(position.currentPrice >= 1 ? 2 : 4))
      : position.initialEntryPrice;

  const currentMarketValueUsd = Number((totalUnitsHeld * position.currentPrice).toFixed(2));
  const costOfHeldUnitsUsd = Number((totalUnitsHeld * weightedAvgCostBasis).toFixed(2));
  const unrealizedPnlUsd = Number((currentMarketValueUsd - costOfHeldUnitsUsd).toFixed(2));
  const unrealizedPnlPercent =
    costOfHeldUnitsUsd > 0
      ? Number(((unrealizedPnlUsd / costOfHeldUnitsUsd) * 100).toFixed(2))
      : 0;

  const priceVsInitialEntryPercent =
    position.initialEntryPrice > 0
      ? Number(
          (((position.currentPrice - position.initialEntryPrice) / position.initialEntryPrice) * 100).toFixed(2)
        )
      : 0;

  const buyPrices = buyTranches.map((t) => t.executionPrice).filter((p) => p > 0);
  const highestBuyPrice =
    buyPrices.length > 0 ? Math.max(...buyPrices) : position.initialEntryPrice;
  const lowestBuyPrice =
    buyPrices.length > 0 ? Math.min(...buyPrices) : position.initialEntryPrice;

  const precision = position.currentPrice >= 1 ? 2 : 4;
  const upsideBreakoutTriggerPrice = Number((highestBuyPrice * 1.07).toFixed(precision));
  const downsideSaleTriggerPrice = Number((lowestBuyPrice * 0.93).toFixed(precision));

  const nextTrancheUsd = Math.min(addOnTrancheSizeUsd, remainingDryPowderUsd);
  const hasDryPowder = remainingDryPowderUsd >= 1 && addOnsRemaining > 0;

  let triggerStatus: TriggerBadgeStatus = 'WAIT_INSIDE_CHANNEL';
  if (!hasDryPowder) {
    triggerStatus = 'MAX_TRANCHES_DEPLOYED';
  } else if (position.currentPrice >= upsideBreakoutTriggerPrice) {
    triggerStatus = 'BUY_BREAKOUT_PLUS_7';
  } else if (position.currentPrice <= downsideSaleTriggerPrice) {
    triggerStatus = 'BUY_SALE_MINUS_7';
  }

  const canExecuteNextTranche =
    hasDryPowder &&
    (triggerStatus === 'BUY_BREAKOUT_PLUS_7' || triggerStatus === 'BUY_SALE_MINUS_7');

  const priceVsCostBasisMultiple =
    weightedAvgCostBasis > 0
      ? Number((position.currentPrice / weightedAvgCostBasis).toFixed(2))
      : 1;

  const isDoubleAlertActive = priceVsCostBasisMultiple >= 2.0 && totalUnitsHeld > 0;

  const flipSummary = candidate
    ? evaluateFlipScorecard(candidate.assetClass, candidate.flip)
    : null;
  const isThesisDegraded =
    (flipSummary !== null && !flipSummary.allGreen) ||
    (candidate ? !candidate.tvod.thesisIntact : false);

  const intrinsic = candidate?.tvod.intrinsicValueEstimate || 0;
  const valuationMultiple =
    intrinsic > 0 ? position.currentPrice / intrinsic : 1;
  const isValuationDetached =
    (candidate?.tvod.valuationFlagged ?? false) || valuationMultiple >= 3.0;

  return {
    position,
    candidate,
    flipSummary,
    targetSlotAllocationUsd,
    initialBuyTargetUsd,
    initialDryPowderUsd,
    addOnTrancheSizeUsd,
    buyTranchesCount,
    maxTotalBuys,
    addOnsUsed,
    addOnsRemaining,
    deployedCapitalUsd: netDeployedUsd,
    remainingDryPowderUsd,
    deployedPercentOfSlot,
    totalUnitsHeld,
    weightedAvgCostBasis,
    currentMarketValueUsd,
    unrealizedPnlUsd,
    unrealizedPnlPercent,
    priceVsInitialEntryPercent,
    priceVsCostBasisMultiple,
    highestBuyPrice,
    lowestBuyPrice,
    upsideBreakoutTriggerPrice,
    downsideSaleTriggerPrice,
    triggerStatus,
    canExecuteNextTranche,
    nextTrancheUsd,
    isDoubleAlertActive,
    isThesisDegraded,
    isValuationDetached,
  };
}

/**
 * Simulates the "Punch in the Face" drawdown and recovery scenario for an asset,
 * comparing disciplined 20/80 + -7% dip tranches vs. going 100% All-In on Day 1.
 */
export interface PunchSimulationResult {
  targetPrice: number;
  pctChangeFromInitial: number;
  // All-in Day 1 ($500 at initialEntryPrice)
  allInUnits: number;
  allInCostBasis: number;
  allInEndingValueUsd: number;
  allInReturnPct: number;
  allInReturnUsd: number;
  // 20/80 + 7% Rule simulation
  stagedTranchesTriggered: number;
  stagedCapitalDeployedUsd: number;
  stagedDryPowderLeftUsd: number;
  stagedUnitsAccumulated: number;
  stagedWeightedCostBasis: number;
  stagedEndingValueUsd: number; // Value of units + remaining dry powder cash
  stagedPositionReturnPct: number; // Return on deployed capital
  stagedTotalPortfolioValueUsd: number;
  costBasisDiscountPct: number;
  stagedAdvantageUsd: number;
   dipLadderSteps: {
    trancheNumber: number;
    triggerPrice: number;
    investedUsd: number;
    unitsBought: number;
    triggered: boolean;
  }[];
}

export function simulatePunchInTheFace(
  initialEntryPrice: number,
  targetSlotUsd: number,
  pctChangeFromInitial: number,
  simulateDrawdownThenRecovery = true
): PunchSimulationResult {
  const safeInitial = Math.max(0.01, initialEntryPrice);
  const safeSlot = Math.max(100, targetSlotUsd);
  const targetPrice = Number((safeInitial * (1 + pctChangeFromInitial / 100)).toFixed(safeInitial >= 1 ? 2 : 4));

  // All-In Day 1
  const allInUnits = safeSlot / safeInitial;
  const allInEndingValueUsd = Number((allInUnits * targetPrice).toFixed(2));
  const allInReturnUsd = Number((allInEndingValueUsd - safeSlot).toFixed(2));
  const allInReturnPct = Number(((allInReturnUsd / safeSlot) * 100).toFixed(2));

  // Staged 20/80 + -7% Dip Ladder
  const initialBuyUsd = safeSlot * 0.2;
  const dryPowderTotal = safeSlot * 0.8;
  const trancheUsd = dryPowderTotal * 0.1;

  // If price drops (pctChange < 0), we trigger sequential -7% sale buys down to targetPrice.
  // If simulateDrawdownThenRecovery is true and pctChange >= 0, we demonstrate a 35% "punch in the face" drawdown (6 dip buys triggered) followed by recovery to targetPrice!
  const effectiveLowPrice =
    pctChangeFromInitial < 0
      ? targetPrice
      : simulateDrawdownThenRecovery
        ? safeInitial * 0.65 // 35% drawdown before recovery
        : targetPrice;

  const dipLadderSteps: PunchSimulationResult['dipLadderSteps'] = [];
  let runningLowestBuy = safeInitial;
  let stagedCapitalDeployedUsd = initialBuyUsd;
  let stagedUnitsAccumulated = initialBuyUsd / safeInitial;
  let stagedTranchesTriggered = 1;

  dipLadderSteps.push({
    trancheNumber: 1,
    triggerPrice: Number(safeInitial.toFixed(2)),
    investedUsd: Number(initialBuyUsd.toFixed(2)),
    unitsBought: Number((initialBuyUsd / safeInitial).toFixed(4)),
    triggered: true,
  });

  for (let i = 2; i <= 11; i++) {
    const nextDipTrigger = Number((runningLowestBuy * 0.93).toFixed(safeInitial >= 1 ? 2 : 4));
    const triggered = effectiveLowPrice <= nextDipTrigger;
    const units = triggered ? trancheUsd / nextDipTrigger : 0;
    dipLadderSteps.push({
      trancheNumber: i,
      triggerPrice: nextDipTrigger,
      investedUsd: Number(trancheUsd.toFixed(2)),
      unitsBought: Number(units.toFixed(4)),
      triggered,
    });
    if (triggered) {
      stagedTranchesTriggered++;
      stagedCapitalDeployedUsd += trancheUsd;
      stagedUnitsAccumulated += units;
      runningLowestBuy = nextDipTrigger;
    }
  }

  const stagedDryPowderLeftUsd = Math.max(0, Number((safeSlot - stagedCapitalDeployedUsd).toFixed(2)));
  const stagedWeightedCostBasis = Number(
    (stagedCapitalDeployedUsd / stagedUnitsAccumulated).toFixed(safeInitial >= 1 ? 2 : 4)
  );
  const stagedEquityValueUsd = stagedUnitsAccumulated * targetPrice;
  const stagedTotalPortfolioValueUsd = Number(
    (stagedEquityValueUsd + stagedDryPowderLeftUsd).toFixed(2)
  );
  const stagedPositionReturnPct = Number(
    (((stagedEquityValueUsd - stagedCapitalDeployedUsd) / stagedCapitalDeployedUsd) * 100).toFixed(2)
  );
  const costBasisDiscountPct = Number(
    (((safeInitial - stagedWeightedCostBasis) / safeInitial) * 100).toFixed(2)
  );
  const stagedAdvantageUsd = Number(
    (stagedTotalPortfolioValueUsd - allInEndingValueUsd).toFixed(2)
  );

  return {
    targetPrice,
    pctChangeFromInitial,
    allInUnits: Number(allInUnits.toFixed(4)),
    allInCostBasis: safeInitial,
    allInEndingValueUsd,
    allInReturnPct,
    allInReturnUsd,
    stagedTranchesTriggered,
    stagedCapitalDeployedUsd: Number(stagedCapitalDeployedUsd.toFixed(2)),
    stagedDryPowderLeftUsd,
    stagedUnitsAccumulated: Number(stagedUnitsAccumulated.toFixed(4)),
    stagedWeightedCostBasis,
    stagedEndingValueUsd: Number(stagedEquityValueUsd.toFixed(2)),
    stagedPositionReturnPct,
    stagedTotalPortfolioValueUsd,
    costBasisDiscountPct,
    stagedAdvantageUsd,
    dipLadderSteps,
  };
}
