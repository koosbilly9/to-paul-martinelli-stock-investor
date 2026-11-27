import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { PositionComputedMetrics } from '../models/investor.models';
import { PortfolioStoreService } from '../services/portfolio-store.service';

@Component({
  selector: 'app-asset-detail-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    @if (store.selectedDrawerMetrics(); as m) {
      <!-- Backdrop -->
      <div
        class="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm transition-opacity"
        (click)="closeDrawer()"
      ></div>

      <!-- Slide-Over Institutional Drawer -->
      <aside
        class="fixed inset-y-0 right-0 z-50 w-full max-w-2xl overflow-y-auto border-l border-slate-800 bg-slate-900 p-6 shadow-2xl"
        aria-label="T-V-O-D Sell Evaluator and Tranche Ledger"
      >
        <!-- Drawer Header -->
        <div class="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div class="flex items-center gap-2">
              <span class="rounded bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Module 3 · T-V-O-D Sell &amp; Profit-Taking Evaluator
              </span>
              <span class="font-mono text-xs text-slate-400">
                Cost Basis: \${{ m.weightedAvgCostBasis.toLocaleString() }} · Current: \${{ m.position.currentPrice.toLocaleString() }} ({{ m.priceVsCostBasisMultiple }}x)
              </span>
            </div>
            <h2 class="mt-1 text-2xl font-black text-white">
              {{ m.position.ticker }} — {{ m.position.name }}
            </h2>
          </div>

          <button
            type="button"
            (click)="closeDrawer()"
            class="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white"
          >
            Close ✕
          </button>
        </div>

        @if (drawerFeedback()) {
          <div class="mt-4 flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-950/50 px-4 py-2.5 text-xs font-bold text-emerald-200">
            <span>{{ drawerFeedback() }}</span>
            <button type="button" (click)="drawerFeedback.set('')" class="text-slate-400 hover:text-white">✕</button>
          </div>
        }

        <!-- T-V-O-D 4-Pillar Exit & Profit-Taking Checklist -->
        <div class="mt-5 space-y-4">
          <!-- D — Double Alert (2x Rule) Highlighted at Top when active -->
          <div
            class="rounded-2xl border p-4"
            [ngClass]="
              m.isDoubleAlertActive
                ? 'border-amber-400 bg-amber-950/25 shadow-lg shadow-amber-950/30'
                : 'border-slate-800 bg-slate-950/70'
            "
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 font-mono text-xs font-black text-amber-300 border border-amber-500/40">
                  D
                </span>
                <div>
                  <h3 class="text-sm font-bold text-white">D — Double Alert (The 2x House-Money Rule)</h3>
                  <p class="text-[11px] text-slate-400">
                    When position price or value doubles weighted average cost basis (2.0x+), trim 30%–50% of initial principal back to dry powder.
                  </p>
                </div>
              </div>

              @if (m.isDoubleAlertActive) {
                <span class="rounded-full bg-amber-500/25 border border-amber-400 px-3 py-1 text-xs font-black text-amber-200">
                  2X DOUBLE — Trim 30%–50% Principal ({{ m.priceVsCostBasisMultiple }}x)
                </span>
              } @else {
                <span class="rounded-full bg-slate-800 px-3 py-1 font-mono text-xs font-bold text-slate-300">
                  At {{ m.priceVsCostBasisMultiple }}x / 2.00x Target (\${{ (m.weightedAvgCostBasis * 2).toLocaleString() }})
                </span>
              }
            </div>

            <div class="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
              <div class="text-xs text-slate-300">
                Principal Trimmed So Far:
                <strong class="font-mono text-amber-300">\${{ m.position.principalTrimmedTotalUsd.toFixed(2) }}</strong>
                ({{ m.position.trimCount }} trims)
              </div>

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  (click)="trimPrincipal(m, 0.3)"
                  class="rounded-xl border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 px-3 py-1.5 text-xs font-bold text-amber-200 transition"
                >
                  Log 30% Principal Trim (\${{ (m.deployedCapitalUsd * 0.3).toFixed(0) }})
                </button>
                <button
                  type="button"
                  (click)="trimPrincipal(m, 0.5)"
                  class="rounded-xl bg-amber-500 hover:bg-amber-400 px-3.5 py-1.5 text-xs font-black text-slate-950 transition"
                >
                  Log 50% Principal Trim (\${{ (m.deployedCapitalUsd * 0.5).toFixed(0) }})
                </button>
              </div>
            </div>
          </div>

          <!-- T — Thesis Check (Linked directly to F-L-I-P Scorecard) -->
          <div
            class="rounded-2xl border p-4"
            [ngClass]="
              m.isThesisDegraded
                ? 'border-rose-500/50 bg-rose-950/20'
                : 'border-slate-800 bg-slate-950/70'
            "
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span
                  class="flex h-7 w-7 items-center justify-center rounded-lg font-mono text-xs font-black border"
                  [ngClass]="
                    m.isThesisDegraded
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  "
                >
                  T
                </span>
                <div>
                  <h3 class="text-sm font-bold text-white">T — Thesis Check (Linked to Live F-L-I-P Scorecard)</h3>
                  <p class="text-[11px] text-slate-400">
                    Alerts immediately if any F-L-I-P pillar degrades or if #1 market leadership is lost.
                  </p>
                </div>
              </div>

              @if (m.isThesisDegraded) {
                <span class="rounded-full bg-rose-500/25 border border-rose-400 px-3 py-1 text-xs font-black text-rose-200">
                  THESIS DEGRADED — REVIEW EXIT
                </span>
              } @else {
                <span class="rounded-full bg-emerald-500/20 border border-emerald-500/40 px-3 py-1 text-xs font-bold text-emerald-300">
                  4/4 F-L-I-P THESIS INTACT
                </span>
              }
            </div>

            @if (m.candidate; as cand) {
              <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <label class="flex items-center gap-2 font-semibold text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    [ngModel]="cand.tvod.thesisIntact"
                    (ngModelChange)="store.updateCandidateTvod(cand.id, { thesisIntact: $event })"
                    class="h-4 w-4 rounded border-slate-600 text-emerald-500"
                  />
                  Fundamental F-L-I-P Moat Remains Intact
                </label>
                @if (m.flipSummary) {
                  <span class="text-slate-400">
                    F-L-I-P Score: <strong class="text-white">{{ m.flipSummary.greenCount }}/4 Green</strong>
                  </span>
                }
              </div>
              <input
                type="text"
                [ngModel]="cand.tvod.thesisNotes"
                (ngModelChange)="store.updateCandidateTvod(cand.id, { thesisNotes: $event })"
                class="mt-2 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-200"
              />
            }
          </div>

          <!-- V — Valuation Check (3x-5x Intrinsic Value Detachment) -->
          <div
            class="rounded-2xl border p-4"
            [ngClass]="
              m.isValuationDetached
                ? 'border-rose-500/50 bg-rose-950/20'
                : 'border-slate-800 bg-slate-950/70'
            "
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span
                  class="flex h-7 w-7 items-center justify-center rounded-lg font-mono text-xs font-black border"
                  [ngClass]="
                    m.isValuationDetached
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  "
                >
                  V
                </span>
                <div>
                  <h3 class="text-sm font-bold text-white">V — Valuation Detachment Check (3x–5x Bubble Rule)</h3>
                  <p class="text-[11px] text-slate-400">
                    Flags if market price detaches 3x–5x above estimated intrinsic fair value.
                  </p>
                </div>
              </div>

              @if (m.isValuationDetached) {
                <span class="rounded-full bg-rose-500/25 border border-rose-400 px-3 py-1 text-xs font-black text-rose-200">
                  DETACHED 3X-5X — EUPHORIA ALERT
                </span>
              } @else {
                <span class="rounded-full bg-slate-800 px-3 py-1 font-mono text-xs font-bold text-emerald-300">
                  {{ m.candidate?.tvod?.valuationDetachedMultiple || 1 }}x Intrinsic Value
                </span>
              }
            </div>

            @if (m.candidate; as cand) {
              <div class="mt-3 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label class="block text-slate-400 mb-1">Intrinsic Fair Value Estimate ($)</label>
                  <input
                    type="number"
                    step="1"
                    [ngModel]="cand.tvod.intrinsicValueEstimate"
                    (ngModelChange)="store.updateCandidateTvod(cand.id, { intrinsicValueEstimate: $event })"
                    class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-white"
                  />
                </div>
                <div class="flex items-end">
                  <label class="flex items-center gap-2 font-semibold text-slate-200 cursor-pointer pb-1.5">
                    <input
                      type="checkbox"
                      [ngModel]="cand.tvod.valuationFlagged"
                      (ngModelChange)="store.updateCandidateTvod(cand.id, { valuationFlagged: $event })"
                      class="h-4 w-4 rounded border-slate-600 text-rose-500"
                    />
                    Manual 3x–5x Overvaluation Flag
                  </label>
                </div>
              </div>
            }
          </div>

          <!-- O — Opportunity Cost Check -->
          <div class="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/20 font-mono text-xs font-black text-indigo-300 border border-indigo-500/40">
                  O
                </span>
                <div>
                  <h3 class="text-sm font-bold text-white">O — Opportunity Cost Check</h3>
                  <p class="text-[11px] text-slate-400">
                    Compare against higher-conviction 4/4 F-L-I-P candidates waiting on the watchlist.
                  </p>
                </div>
              </div>

              <span class="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-300">
                {{ store.qualifiedWatchlistCandidates().length }} Qualified on Bench
              </span>
            </div>

            @if (m.candidate; as cand) {
              <div class="mt-3">
                <label class="block text-xs text-slate-400 mb-1">Higher-Conviction Bench Replacement Candidate</label>
                <select
                  [ngModel]="cand.tvod.betterOpportunityCandidateId"
                  (ngModelChange)="store.updateCandidateTvod(cand.id, { betterOpportunityCandidateId: $event })"
                  class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <option [ngValue]="null">None — Keep current slot allocation</option>
                  @for (bench of store.qualifiedWatchlistCandidates(); track bench.id) {
                    <option [value]="bench.id">
                      {{ bench.ticker }} — {{ bench.name }} (4/4 Green · Cap: \${{ bench.flip.candidateMarketCapBillions }}B)
                    </option>
                  }
                </select>
              </div>
            }
          </div>
        </div>

        <!-- Complete Tranche Execution Ledger -->
        <div class="mt-6 rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
          <div class="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 class="text-sm font-bold text-white">
                Logged Tranche &amp; Trim Ledger ({{ m.position.tranches.length }} Entries)
              </h3>
              <p class="text-[11px] text-slate-400">
                Highest Buy: \${{ m.highestBuyPrice.toLocaleString() }} · Lowest Buy: \${{ m.lowestBuyPrice.toLocaleString() }} · Weighted Avg: \${{ m.weightedAvgCostBasis.toLocaleString() }}
              </p>
            </div>

            @if (m.remainingDryPowderUsd >= 1 && m.addOnsRemaining > 0) {
              <button
                type="button"
                (click)="forceManualTranche(m)"
                class="rounded-lg border border-slate-700 bg-slate-800 hover:border-emerald-400 px-2.5 py-1 text-[11px] font-bold text-slate-200 transition"
              >
                + Log Manual Tranche (\${{ m.nextTrancheUsd.toFixed(0) }})
              </button>
            }
          </div>

          <div class="mt-3 space-y-2 max-h-64 overflow-y-auto pr-1">
            @for (tr of m.position.tranches; track tr.id) {
              <div
                class="flex items-center justify-between rounded-xl border p-2.5 text-xs"
                [ngClass]="
                  tr.triggerType === 'PRINCIPAL_TRIM_2X'
                    ? 'border-amber-500/40 bg-amber-950/20'
                    : 'border-slate-800 bg-slate-900/70'
                "
              >
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-mono font-bold text-white">#{{ tr.trancheNumber }}</span>
                    <span
                      class="rounded px-1.5 py-0.5 text-[10px] font-bold"
                      [ngClass]="
                        tr.triggerType === 'INITIAL_20_PERCENT'
                          ? 'bg-indigo-500/20 text-indigo-300'
                          : tr.triggerType === 'SALE_MINUS_7'
                            ? 'bg-cyan-500/20 text-cyan-300'
                            : tr.triggerType === 'BREAKOUT_PLUS_7'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : tr.triggerType === 'PRINCIPAL_TRIM_2X'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-slate-800 text-slate-300'
                      "
                    >
                      {{ tr.triggerType }}
                    </span>
                    <span class="text-[11px] text-slate-400">{{ tr.timestamp | date:'mediumDate' }}</span>
                  </div>
                  <p class="mt-0.5 text-[11px] text-slate-300">{{ tr.note }}</p>
                </div>

                <div class="text-right font-mono">
                  <div
                    class="font-bold"
                    [ngClass]="tr.usdInvested >= 0 ? 'text-emerald-300' : 'text-amber-300'"
                  >
                    {{ tr.usdInvested >= 0 ? '+' : '' }}\${{ tr.usdInvested.toFixed(2) }}
                  </div>
                  <div class="text-[11px] text-slate-400">
                    {{ tr.unitsBought }} &#64; \${{ tr.executionPrice.toLocaleString() }}
                  </div>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Full Position Exit Footer -->
        <div class="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
          <span class="text-xs text-slate-400">
            Thesis broken or rotating into a higher-conviction F-L-I-P leader?
          </span>
          <button
            type="button"
            (click)="exitFullPosition(m.position.id)"
            class="rounded-xl border border-rose-500/50 bg-rose-500/15 hover:bg-rose-500/25 px-4 py-2 text-xs font-bold text-rose-300 transition"
          >
            Exit Position &amp; Free Slot
          </button>
        </div>
      </aside>
    }
  `,
})
export class AssetDetailDrawerComponent {
  readonly store = inject(PortfolioStoreService);
  readonly drawerFeedback = signal<string>('');

  closeDrawer(): void {
    this.store.selectedDrawerPositionId.set(null);
    this.drawerFeedback.set('');
  }

  trimPrincipal(m: PositionComputedMetrics, fraction: number): void {
    const res = this.store.logPrincipalTrim(m.position.id, fraction);
    this.drawerFeedback.set(res.message);
  }

  forceManualTranche(m: PositionComputedMetrics): void {
    const res = this.store.executeNextTranche(m.position.id, true);
    this.drawerFeedback.set(res.message);
  }

  exitFullPosition(positionId: string): void {
    this.store.exitPositionCompletely(positionId);
  }
}
