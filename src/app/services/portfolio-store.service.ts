import { Injectable, computed, effect, signal } from '@angular/core';
import {
  BuyTranche,
  CandidateAsset,
  FlipEvaluationSummary,
  PortfolioPosition,
  PositionComputedMetrics,
  TrancheTriggerType,
} from '../models/investor.models';
import {
  calculateMaxAllowedPositions,
  calculateTargetSlotAllocation,
  computePositionMetrics,
  evaluateFlipScorecard,
} from './investor-engine';
import {
  DEFAULT_TOTAL_CAPITAL_USD,
  INITIAL_CANDIDATE_ASSETS,
  INITIAL_PORTFOLIO_POSITIONS,
} from './sample-data';

const STORAGE_KEY = 'pm_flip_portfolio_store_v1';

interface PersistedStoreState {
  totalCapitalUsd: number;
  candidates: CandidateAsset[];
  positions: PortfolioPosition[];
  battleCandidateAId: string;
  battleCandidateBId: string;
}

@Injectable({
  providedIn: 'root',
})
export class PortfolioStoreService {
  // Core writable Signals
  readonly totalCapitalUsd = signal<number>(DEFAULT_TOTAL_CAPITAL_USD);
  readonly candidates = signal<CandidateAsset[]>(structuredClone(INITIAL_CANDIDATE_ASSETS));
  readonly positions = signal<PortfolioPosition[]>(structuredClone(INITIAL_PORTFOLIO_POSITIONS));

  // UI / Navigation Signals
  readonly activeTab = signal<'ALL' | 'SCREENER' | 'ALLOCATOR' | 'SIMULATOR'>('ALL');
  readonly battleModeOpen = signal<boolean>(false);
  readonly battleCandidateAId = signal<string>('cand-googl');
  readonly battleCandidateBId = signal<string>('cand-rivn');
  readonly selectedDrawerPositionId = signal<string | null>(null);
  readonly selectedSimulatorPositionId = signal<string>('pos-googl');
  readonly syncStatusMessage = signal<string>('');
  readonly isSyncingLiveQuotes = signal<boolean>(false);

  // Computed Portfolio Rules (2 assets per $1,000, hard-capped at 10)
  readonly maxAllowedPositions = computed<number>(() =>
    calculateMaxAllowedPositions(this.totalCapitalUsd())
  );

  readonly targetSlotAllocationUsd = computed<number>(() =>
    calculateTargetSlotAllocation(this.totalCapitalUsd(), this.maxAllowedPositions())
  );

  readonly activePositionsCount = computed<number>(() => this.positions().length);

  readonly openSlotsCount = computed<number>(() =>
    Math.max(0, this.maxAllowedPositions() - this.activePositionsCount())
  );

  readonly hasOpenSlot = computed<boolean>(() => this.openSlotsCount() > 0);

  // Computed F-L-I-P Evaluations for all Candidates
  readonly candidateEvaluations = computed<
    { candidate: CandidateAsset; evaluation: FlipEvaluationSummary }[]
  >(() =>
    this.candidates().map((candidate) => ({
      candidate,
      evaluation: evaluateFlipScorecard(candidate.assetClass, candidate.flip),
    }))
  );

  readonly qualifiedWatchlistCandidates = computed<CandidateAsset[]>(() =>
    this.candidateEvaluations()
      .filter((item) => item.evaluation.allGreen && !item.candidate.inActivePortfolio)
      .map((item) => item.candidate)
  );

  // Computed Active Position Metrics (20/80 + 7% Rule & T-V-O-D)
  readonly positionMetricsList = computed<PositionComputedMetrics[]>(() => {
    const slotUsd = this.targetSlotAllocationUsd();
    const cands = this.candidates();
    return this.positions().map((pos) => {
      const candidate = cands.find(
        (c) => c.id === pos.candidateId || c.ticker === pos.ticker
      );
      return computePositionMetrics(pos, slotUsd, candidate);
    });
  });

  readonly selectedDrawerMetrics = computed<PositionComputedMetrics | null>(() => {
    const id = this.selectedDrawerPositionId();
    if (!id) return null;
    return this.positionMetricsList().find((m) => m.position.id === id) || null;
  });

  readonly selectedSimulatorMetrics = computed<PositionComputedMetrics | null>(() => {
    const list = this.positionMetricsList();
    if (!list.length) return null;
    const id = this.selectedSimulatorPositionId();
    return list.find((m) => m.position.id === id) || list[0];
  });

  // Portfolio-Wide Rollup Analytics
  readonly portfolioSummary = computed(() => {
    const metrics = this.positionMetricsList();
    const totalCapital = this.totalCapitalUsd();
    const totalDeployedUsd = Number(
      metrics.reduce((sum, m) => sum + m.deployedCapitalUsd, 0).toFixed(2)
    );
    const totalSlotDryPowderUsd = Number(
      metrics.reduce((sum, m) => sum + m.remainingDryPowderUsd, 0).toFixed(2)
    );
    const unallocatedSlotReserveUsd = Number(
      Math.max(0, totalCapital - metrics.length * this.targetSlotAllocationUsd()).toFixed(2)
    );
    const totalDryPowderAndCashUsd = Number(
      Math.max(0, totalCapital - totalDeployedUsd).toFixed(2)
    );
    const totalCurrentMarketValueUsd = Number(
      metrics.reduce((sum, m) => sum + m.currentMarketValueUsd, 0).toFixed(2)
    );
    const totalUnrealizedPnlUsd = Number(
      metrics.reduce((sum, m) => sum + m.unrealizedPnlUsd, 0).toFixed(2)
    );
    const totalUnrealizedPnlPercent =
      totalDeployedUsd > 0
        ? Number(((totalUnrealizedPnlUsd / totalDeployedUsd) * 100).toFixed(2))
        : 0;
    const activeBuyTriggersCount = metrics.filter((m) => m.canExecuteNextTranche).length;
    const activeDoubleAlertsCount = metrics.filter((m) => m.isDoubleAlertActive).length;
    const activeTvodWarningsCount = metrics.filter(
      (m) => m.isThesisDegraded || m.isValuationDetached || m.isDoubleAlertActive
    ).length;

    const deployedPctOfTotal =
      totalCapital > 0 ? Math.min(100, Number(((totalDeployedUsd / totalCapital) * 100).toFixed(1))) : 0;

    return {
      totalCapital,
      totalDeployedUsd,
      totalSlotDryPowderUsd,
      unallocatedSlotReserveUsd,
      totalDryPowderAndCashUsd,
      totalCurrentMarketValueUsd,
      totalPortfolioEquityPlusCashUsd: Number(
        (totalCurrentMarketValueUsd + totalDryPowderAndCashUsd).toFixed(2)
      ),
      totalUnrealizedPnlUsd,
      totalUnrealizedPnlPercent,
      deployedPctOfTotal,
      dryPowderPctOfTotal: Number(Math.max(0, 100 - deployedPctOfTotal).toFixed(1)),
      activeBuyTriggersCount,
      activeDoubleAlertsCount,
      activeTvodWarningsCount,
    };
  });

  constructor() {
    this.loadFromLocalStorage();

    // Automatic localStorage persistence whenever core signals mutate
    effect(() => {
      const state: PersistedStoreState = {
        totalCapitalUsd: this.totalCapitalUsd(),
        candidates: this.candidates(),
        positions: this.positions(),
        battleCandidateAId: this.battleCandidateAId(),
        battleCandidateBId: this.battleCandidateBId(),
      };
      this.saveToLocalStorage(state);
    });
  }

  private loadFromLocalStorage(): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<PersistedStoreState>;
      if (typeof parsed.totalCapitalUsd === 'number' && parsed.totalCapitalUsd >= 500) {
        this.totalCapitalUsd.set(parsed.totalCapitalUsd);
      }
      if (Array.isArray(parsed.candidates) && parsed.candidates.length > 0) {
        this.candidates.set(parsed.candidates);
      }
      if (Array.isArray(parsed.positions)) {
        this.positions.set(parsed.positions);
      }
      if (typeof parsed.battleCandidateAId === 'string') {
        this.battleCandidateAId.set(parsed.battleCandidateAId);
      }
      if (typeof parsed.battleCandidateBId === 'string') {
        this.battleCandidateBId.set(parsed.battleCandidateBId);
      }
    } catch (e) {
      console.warn('Could not load saved portfolio state:', e);
    }
  }

  private saveToLocalStorage(state: PersistedStoreState): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not persist portfolio state:', e);
    }
  }

  setTotalCapital(amountUsd: number): void {
    const clean = Math.max(1000, Math.min(10000000, Math.round(Number(amountUsd) || 5000)));
    this.totalCapitalUsd.set(clean);
  }

  addOrUpdateCandidate(candidate: CandidateAsset): void {
    this.candidates.update((list) => {
      const idx = list.findIndex((c) => c.id === candidate.id);
      if (idx === -1) {
        return [candidate, ...list];
      }
      const next = [...list];
      next[idx] = structuredClone(candidate);
      return next;
    });

    // Sync price to active position if present
    this.positions.update((posList) =>
      posList.map((p) =>
        p.candidateId === candidate.id || p.ticker === candidate.ticker
          ? { ...p, currentPrice: candidate.currentPrice, name: candidate.name }
          : p
      )
    );
  }

  deleteCandidate(candidateId: string): void {
    this.candidates.update((list) => list.filter((c) => c.id !== candidateId));
    this.positions.update((list) => list.filter((p) => p.candidateId !== candidateId));
  }

  /**
   * Gatekeeper Lock Enforcer:
   * Promotes a candidate to the active portfolio ONLY if all 4 F-L-I-P lights are green
   * and an allocation slot is open.
   */
  promoteCandidateToPortfolio(candidateId: string): { ok: boolean; message: string } {
    const candidate = this.candidates().find((c) => c.id === candidateId);
    if (!candidate) {
      return { ok: false, message: 'Candidate asset not found.' };
    }
    if (candidate.inActivePortfolio) {
      return { ok: false, message: `${candidate.ticker} is already in the active portfolio.` };
    }
    const evalSummary = evaluateFlipScorecard(candidate.assetClass, candidate.flip);
    if (!evalSummary.allGreen) {
      return {
        ok: false,
        message: `Gatekeeper Locked: ${candidate.ticker} failed F-L-I-P on [${evalSummary.disqualifyingLetters.join(', ')}].`,
      };
    }
    if (!this.hasOpenSlot()) {
      return {
        ok: false,
        message: `All ${this.maxAllowedPositions()} allowed slots are full. Increase capital or exit a position first.`,
      };
    }

    const slotUsd = this.targetSlotAllocationUsd();
    const initial20PctUsd = Number((slotUsd * 0.2).toFixed(2));
    const entryPrice = Math.max(0.0001, candidate.currentPrice);
    const units = Number((initial20PctUsd / entryPrice).toFixed(6));

    const newPosition: PortfolioPosition = {
      id: `pos-${candidate.ticker.toLowerCase()}-${Date.now()}`,
      candidateId: candidate.id,
      ticker: candidate.ticker,
      name: candidate.name,
      assetClass: candidate.assetClass,
      currentPrice: entryPrice,
      initialEntryPrice: entryPrice,
      principalTrimmedTotalUsd: 0,
      trimCount: 0,
      simulatorPctChange: -35,
      openedAt: new Date().toISOString(),
      tranches: [
        {
          id: `tr-${Date.now()}-1`,
          trancheNumber: 1,
          timestamp: new Date().toISOString(),
          executionPrice: entryPrice,
          usdInvested: initial20PctUsd,
          unitsBought: units,
          triggerType: 'INITIAL_20_PERCENT',
          note: `Initial 20% starter entry ($${initial20PctUsd} of $${slotUsd} target slot)`,
        },
      ],
    };

    this.positions.update((list) => [...list, newPosition]);
    this.candidates.update((list) =>
      list.map((c) => (c.id === candidateId ? { ...c, inActivePortfolio: true } : c))
    );
    this.selectedSimulatorPositionId.set(newPosition.id);

    return {
      ok: true,
      message: `Promoted ${candidate.ticker} with initial 20% buy ($${initial20PctUsd}) & 80% dry powder ($${(slotUsd * 0.8).toFixed(2)}).`,
    };
  }

  /**
   * Executes the next 10%-of-dry-powder tranche when price crosses +7% above Highest Buy
   * or -7% below Lowest Buy (or on manual override).
   */
  executeNextTranche(positionId: string, forceManual = false): { ok: boolean; message: string } {
    const metrics = this.positionMetricsList().find((m) => m.position.id === positionId);
    if (!metrics) {
      return { ok: false, message: 'Position not found.' };
    }
    if (metrics.remainingDryPowderUsd < 1 || metrics.addOnsRemaining <= 0) {
      return { ok: false, message: 'No dry powder or add-on tranches remaining for this slot.' };
    }
    if (!forceManual && !metrics.canExecuteNextTranche) {
      return {
        ok: false,
        message: 'Current price is inside the ±7% wait channel. Wait for a ±7% trigger.',
      };
    }

    const investUsd = metrics.nextTrancheUsd;
    const price = Math.max(0.0001, metrics.position.currentPrice);
    const units = Number((investUsd / price).toFixed(6));
    const nextNumber = metrics.buyTranchesCount + 1;

    let triggerType: TrancheTriggerType = 'MANUAL_TRANCHE';
    let note = `Manual add-on tranche #${nextNumber} ($${investUsd.toFixed(2)})`;
    if (metrics.triggerStatus === 'BUY_BREAKOUT_PLUS_7') {
      triggerType = 'BREAKOUT_PLUS_7';
      note = `Tranche #${nextNumber} (+7% Breakout Buy at $${price.toLocaleString()} >= $${metrics.upsideBreakoutTriggerPrice.toLocaleString()})`;
    } else if (metrics.triggerStatus === 'BUY_SALE_MINUS_7') {
      triggerType = 'SALE_MINUS_7';
      note = `Tranche #${nextNumber} (-7% Sale Buy at $${price.toLocaleString()} <= $${metrics.downsideSaleTriggerPrice.toLocaleString()})`;
    }

    const newTranche: BuyTranche = {
      id: `tr-${Date.now()}-${nextNumber}`,
      trancheNumber: nextNumber,
      timestamp: new Date().toISOString(),
      executionPrice: price,
      usdInvested: investUsd,
      unitsBought: units,
      triggerType,
      note,
    };

    this.positions.update((list) =>
      list.map((pos) =>
        pos.id === positionId
          ? { ...pos, tranches: [...pos.tranches, newTranche] }
          : pos
      )
    );

    return {
      ok: true,
      message: `Executed Tranche #${nextNumber} for ${metrics.position.ticker}: $${investUsd.toFixed(2)} @ $${price.toLocaleString()}.`,
    };
  }

  /**
   * Updates current live/simulated price for a ticker across both Candidates and Active Positions.
   */
  updateAssetCurrentPrice(ticker: string, newPrice: number): void {
    const cleanPrice = Number(newPrice);
    if (!Number.isFinite(cleanPrice) || cleanPrice <= 0) return;

    this.candidates.update((list) =>
      list.map((c) => {
        if (c.ticker !== ticker) return c;
        const multiple =
          c.tvod.intrinsicValueEstimate > 0
            ? Number((cleanPrice / c.tvod.intrinsicValueEstimate).toFixed(2))
            : c.tvod.valuationDetachedMultiple;
        return {
          ...c,
          currentPrice: cleanPrice,
          tvod: {
            ...c.tvod,
            valuationDetachedMultiple: multiple,
            valuationFlagged: multiple >= 3.0,
          },
        };
      })
    );

    this.positions.update((list) =>
      list.map((p) => (p.ticker === ticker ? { ...p, currentPrice: cleanPrice } : p))
    );
  }

  /**
   * Quick helper to nudge a position's price to immediately test -7% Sale, +7% Breakout, or 2x Double triggers.
   */
  snapPositionPriceToTrigger(
    positionId: string,
    mode: 'MINUS_7_SALE' | 'PLUS_7_BREAKOUT' | 'INSIDE_CHANNEL' | 'DOUBLE_2X'
  ): void {
    const metrics = this.positionMetricsList().find((m) => m.position.id === positionId);
    if (!metrics) return;
    const precision = metrics.position.currentPrice >= 1 ? 2 : 4;
    let target = metrics.position.currentPrice;

    if (mode === 'MINUS_7_SALE') {
      target = Number((metrics.lowestBuyPrice * 0.92).toFixed(precision));
    } else if (mode === 'PLUS_7_BREAKOUT') {
      target = Number((metrics.highestBuyPrice * 1.08).toFixed(precision));
    } else if (mode === 'INSIDE_CHANNEL') {
      target = Number(((metrics.highestBuyPrice + metrics.lowestBuyPrice) / 2).toFixed(precision));
    } else if (mode === 'DOUBLE_2X') {
      target = Number((metrics.weightedAvgCostBasis * 2.05).toFixed(precision));
    }

    this.updateAssetCurrentPrice(metrics.position.ticker, target);
  }

  /**
   * T-V-O-D "D — Double Alert (2x Rule)":
   * Trims 30%–50% of principal back to cash/dry powder when position doubles weighted average cost basis.
   */
  logPrincipalTrim(positionId: string, trimFractionOfPrincipal = 0.5): { ok: boolean; message: string } {
    const metrics = this.positionMetricsList().find((m) => m.position.id === positionId);
    if (!metrics || metrics.totalUnitsHeld <= 0) {
      return { ok: false, message: 'Position has no active units to trim.' };
    }
    const clampedFraction = Math.max(0.3, Math.min(0.5, trimFractionOfPrincipal));
    const trimUsd = Number((metrics.deployedCapitalUsd * clampedFraction).toFixed(2));
    if (trimUsd <= 0 || trimUsd >= metrics.currentMarketValueUsd) {
      return { ok: false, message: 'Invalid principal trim amount.' };
    }

    const price = metrics.position.currentPrice;
    const unitsToSell = Number((trimUsd / price).toFixed(6));
    const nowIso = new Date().toISOString();

    const trimTranche: BuyTranche = {
      id: `trim-${Date.now()}`,
      trancheNumber: metrics.position.tranches.length + 1,
      timestamp: nowIso,
      executionPrice: price,
      usdInvested: -trimUsd,
      unitsBought: -unitsToSell,
      triggerType: 'PRINCIPAL_TRIM_2X',
      note: `2X Rule Principal Trim (${Math.round(clampedFraction * 100)}% principal = $${trimUsd.toFixed(2)} returned to dry powder @ $${price.toLocaleString()})`,
    };

    this.positions.update((list) =>
      list.map((pos) =>
        pos.id === positionId
          ? {
              ...pos,
              principalTrimmedTotalUsd: Number((pos.principalTrimmedTotalUsd + trimUsd).toFixed(2)),
              trimCount: pos.trimCount + 1,
              tranches: [...pos.tranches, trimTranche],
            }
          : pos
      )
    );

    this.candidates.update((list) =>
      list.map((c) =>
        c.id === metrics.position.candidateId || c.ticker === metrics.position.ticker
          ? {
              ...c,
              tvod: {
                ...c.tvod,
                principalTrimmedUsd: Number((c.tvod.principalTrimmedUsd + trimUsd).toFixed(2)),
                lastTrimTimestamp: nowIso,
              },
            }
          : c
      )
    );

    return {
      ok: true,
      message: `Trimmed $${trimUsd.toFixed(2)} principal (${Math.round(clampedFraction * 100)}%) from ${metrics.position.ticker} back into Dry Powder.`,
    };
  }

  /**
   * Full exit of an active position (e.g., when T-V-O-D Thesis breaks or replacing with a higher-conviction candidate).
   */
  exitPositionCompletely(positionId: string): void {
    const pos = this.positions().find((p) => p.id === positionId);
    if (!pos) return;
    this.positions.update((list) => list.filter((p) => p.id !== positionId));
    this.candidates.update((list) =>
      list.map((c) =>
        c.id === pos.candidateId || c.ticker === pos.ticker
          ? { ...c, inActivePortfolio: false }
          : c
      )
    );
    if (this.selectedDrawerPositionId() === positionId) {
      this.selectedDrawerPositionId.set(null);
    }
  }

  updateSimulatorPctChange(positionId: string, pctChange: number): void {
    const clamped = Math.max(-60, Math.min(200, Math.round(Number(pctChange) || 0)));
    this.positions.update((list) =>
      list.map((p) => (p.id === positionId ? { ...p, simulatorPctChange: clamped } : p))
    );
  }

  updateCandidateTvod(
    candidateId: string,
    patch: Partial<CandidateAsset['tvod']>
  ): void {
    this.candidates.update((list) =>
      list.map((c) => {
        if (c.id !== candidateId) return c;
        const nextTvod = { ...c.tvod, ...patch };
        if (nextTvod.intrinsicValueEstimate > 0) {
          nextTvod.valuationDetachedMultiple = Number(
            (c.currentPrice / nextTvod.intrinsicValueEstimate).toFixed(2)
          );
          nextTvod.valuationFlagged = nextTvod.valuationDetachedMultiple >= 3.0;
        }
        return { ...c, tvod: nextTvod };
      })
    );
  }

  /**
   * Connects to our reusable Cloudflare Worker (/api/quotes or deployed sibling crypto worker fallback)
   * to refresh live prices where available.
   */
  async syncLiveQuotesFromWorker(): Promise<void> {
    this.isSyncingLiveQuotes.set(true);
    this.syncStatusMessage.set('Syncing live quotes via Cloudflare Worker proxy...');
    const tickers = [...new Set(this.candidates().map((c) => c.ticker))];

    try {
      const res = await fetch(`/api/quotes?symbols=${encodeURIComponent(tickers.join(','))}`);
      if (res.ok) {
        const data = await res.json();
        let updatedCount = 0;
        if (data && data.quotes) {
          for (const ticker of Object.keys(data.quotes)) {
            const q = data.quotes[ticker];
            if (q && Number.isFinite(q.priceUsd) && q.priceUsd > 0) {
              this.updateAssetCurrentPrice(ticker, q.priceUsd);
              updatedCount++;
            }
          }
        }
        if (updatedCount > 0) {
          this.syncStatusMessage.set(`Updated ${updatedCount} live asset quotes via Cloudflare Worker.`);
          this.isSyncingLiveQuotes.set(false);
          return;
        }
      }
    } catch {
      // Fall back to direct public Binance API for crypto tickers when running ng serve locally
    }

    let cryptoUpdated = 0;
    try {
      for (const cand of this.candidates().filter((c) => c.assetClass === 'CRYPTO')) {
        const res = await fetch(
          `https://data-api.binance.vision/api/v3/ticker/price?symbol=${encodeURIComponent(cand.ticker)}USDT`
        );
        if (res.ok) {
          const payload = await res.json();
          const price = Number(payload?.price);
          if (Number.isFinite(price) && price > 0) {
            this.updateAssetCurrentPrice(cand.ticker, Number(price.toFixed(2)));
            cryptoUpdated++;
          }
        }
      }
    } catch {
      // Offline / sandboxed environment fallback
    }

    this.syncStatusMessage.set(
      cryptoUpdated > 0
        ? `Synced ${cryptoUpdated} live crypto quotes (deploy Cloudflare Worker for Yahoo Finance stock quotes).`
        : 'Using local institutional snapshot prices (Cloudflare Worker /api/quotes ready for edge deployment).'
    );
    this.isSyncingLiveQuotes.set(false);
  }

  exportPortfolioJson(): string {
    const payload: PersistedStoreState = {
      totalCapitalUsd: this.totalCapitalUsd(),
      candidates: this.candidates(),
      positions: this.positions(),
      battleCandidateAId: this.battleCandidateAId(),
      battleCandidateBId: this.battleCandidateBId(),
    };
    return JSON.stringify(payload, null, 2);
  }

  importPortfolioJson(rawJson: string): { ok: boolean; message: string } {
    try {
      const parsed = JSON.parse(rawJson) as Partial<PersistedStoreState>;
      if (!Array.isArray(parsed.candidates) || !Array.isArray(parsed.positions)) {
        return { ok: false, message: 'Invalid JSON schema: missing candidates or positions array.' };
      }
      if (typeof parsed.totalCapitalUsd === 'number' && parsed.totalCapitalUsd >= 1000) {
        this.totalCapitalUsd.set(parsed.totalCapitalUsd);
      }
      this.candidates.set(parsed.candidates);
      this.positions.set(parsed.positions);
      if (typeof parsed.battleCandidateAId === 'string') {
        this.battleCandidateAId.set(parsed.battleCandidateAId);
      }
      if (typeof parsed.battleCandidateBId === 'string') {
        this.battleCandidateBId.set(parsed.battleCandidateBId);
      }
      return { ok: true, message: 'Successfully imported portfolio & F-L-I-P screener state.' };
    } catch (e) {
      return { ok: false, message: 'Could not parse JSON file.' };
    }
  }

  resetToSampleData(): void {
    this.totalCapitalUsd.set(DEFAULT_TOTAL_CAPITAL_USD);
    this.candidates.set(structuredClone(INITIAL_CANDIDATE_ASSETS));
    this.positions.set(structuredClone(INITIAL_PORTFOLIO_POSITIONS));
    this.battleCandidateAId.set('cand-googl');
    this.battleCandidateBId.set('cand-rivn');
    this.selectedDrawerPositionId.set(null);
    this.selectedSimulatorPositionId.set('pos-googl');
    this.syncStatusMessage.set('Reset to sample dataset (GOOGL, AMZN, RIVN, INTC, AAPL, BTC, ETH, NVDA).');
  }

  clearAllData(): void {
    this.totalCapitalUsd.set(DEFAULT_TOTAL_CAPITAL_USD);
    this.candidates.set([]);
    this.positions.set([]);
    this.selectedDrawerPositionId.set(null);
    this.syncStatusMessage.set('Cleared all positions and candidates.');
  }
}
