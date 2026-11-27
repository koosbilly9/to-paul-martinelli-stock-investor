import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { PositionComputedMetrics } from '../models/investor.models';
import { PortfolioStoreService } from '../services/portfolio-store.service';

@Component({
  selector: 'app-portfolio-allocator',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <section class="space-y-6" aria-labelledby="allocator-heading">
      <!-- Module 2 Header & Global Capital / Slot Enforcer Bar -->
      <div class="rounded-2xl border border-slate-800 bg-slate-900/95 p-5 shadow-xl">
        <div class="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div class="flex items-center gap-2">
              <span class="rounded-md bg-indigo-500/15 border border-indigo-500/30 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-indigo-300">
                Module 2 · Concentration &amp; Staged Position-Building Engine
              </span>
              <span class="text-xs text-slate-400">
                2 Assets per $1,000 Rule (Hard-Capped at 10 Slots)
              </span>
            </div>
            <h2 id="allocator-heading" class="mt-1 text-xl font-black tracking-tight text-white">
              10-Asset "20/80 + 7% Rule" Position Builder &amp; Dry Powder Tracker
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              20% Initial Entry · 80% Reserved Dry Powder (10 Add-On Tranches of 10% Each) · Dynamic ±7% Breakout &amp; Sale Buy Triggers
            </p>
          </div>

          <!-- Global Total Capital Input & Quick Presets -->
          <div class="flex flex-wrap items-center gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div>
              <label for="global-capital-input" class="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Global Total Capital (USD)
              </label>
              <div class="mt-1 flex items-center gap-1.5">
                <span class="font-mono text-sm font-bold text-emerald-400">$</span>
                <input
                  id="global-capital-input"
                  type="number"
                  step="500"
                  min="1000"
                  [ngModel]="store.totalCapitalUsd()"
                  (ngModelChange)="store.setTotalCapital($event)"
                  class="w-28 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-sm font-bold text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div class="flex flex-col gap-1">
              <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">2-per-$1k Presets</span>
              <div class="flex items-center gap-1">
                @for (preset of [1000, 2000, 3000, 4000, 5000, 10000]; track preset) {
                  <button
                    type="button"
                    (click)="store.setTotalCapital(preset)"
                    class="rounded-md border px-2 py-1 font-mono text-[11px] font-bold transition"
                    [ngClass]="
                      store.totalCapitalUsd() === preset
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                    "
                  >
                    \${{ preset >= 1000 ? preset / 1000 + 'k' : preset }}
                  </button>
                }
              </div>
            </div>
          </div>
        </div>

        <!-- 5 Institutional KPI Summary Cards + Portfolio-Wide Deployed vs Dry Powder Stacked Bar -->
        <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <!-- Slot Enforcer Card -->
          <div class="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
            <div class="flex items-center justify-between text-xs text-slate-400">
              <span>Max Allowed Slots</span>
              <lucide-icon name="layers" class="h-4 w-4 text-indigo-400"></lucide-icon>
            </div>
            <div class="mt-1 flex items-baseline gap-2">
              <span class="font-mono text-2xl font-black text-white">
                {{ store.activePositionsCount() }} / {{ store.maxAllowedPositions() }}
              </span>
              <span class="text-xs font-semibold text-indigo-300">
                ({{ store.openSlotsCount() }} open)
              </span>
            </div>
            <div class="mt-1 text-[11px] text-slate-400">
              Target Slot: <strong class="font-mono text-white">\${{ store.targetSlotAllocationUsd().toLocaleString() }}</strong> / asset
            </div>
          </div>

          <!-- Per-Asset 20/80 Breakdown Card -->
          <div class="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
            <div class="flex items-center justify-between text-xs text-slate-400">
              <span>20/80 Tranche Blueprint</span>
              <lucide-icon name="pie-chart" class="h-4 w-4 text-emerald-400"></lucide-icon>
            </div>
            <div class="mt-1 font-mono text-lg font-black text-white">
              \${{ (store.targetSlotAllocationUsd() * 0.2).toFixed(0) }} Initial · \${{ (store.targetSlotAllocationUsd() * 0.8).toFixed(0) }} Powder
            </div>
            <div class="mt-1 text-[11px] text-slate-400">
              10 Add-On Buys of <strong class="font-mono text-emerald-300">\${{ (store.targetSlotAllocationUsd() * 0.08).toFixed(0) }}</strong> (10% powder)
            </div>
          </div>

          <!-- Deployed vs Dry Powder Card -->
          <div class="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
            <div class="flex items-center justify-between text-xs text-slate-400">
              <span>Deployed vs. Dry Powder</span>
              <lucide-icon name="wallet" class="h-4 w-4 text-amber-400"></lucide-icon>
            </div>
            <div class="mt-1 flex items-baseline justify-between">
              <span class="font-mono text-lg font-black text-emerald-400">
                \${{ store.portfolioSummary().totalDeployedUsd.toLocaleString() }}
              </span>
              <span class="text-xs text-slate-400">vs.</span>
              <span class="font-mono text-lg font-black text-amber-300">
                \${{ store.portfolioSummary().totalDryPowderAndCashUsd.toLocaleString() }}
              </span>
            </div>
            <!-- Visual Stacked Bar -->
            <div class="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800 flex">
              <div
                class="bg-emerald-500 transition-all duration-300"
                [style.width.%]="store.portfolioSummary().deployedPctOfTotal"
                title="Deployed Capital"
              ></div>
              <div
                class="bg-amber-500/70 transition-all duration-300"
                [style.width.%]="store.portfolioSummary().dryPowderPctOfTotal"
                title="Remaining Dry Powder"
              ></div>
            </div>
          </div>

          <!-- Total Unrealized Return Card -->
          <div class="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
            <div class="flex items-center justify-between text-xs text-slate-400">
              <span>Total Unrealized P&amp;L</span>
              <lucide-icon name="trending-up" class="h-4 w-4 text-emerald-400"></lucide-icon>
            </div>
            <div
              class="mt-1 font-mono text-xl font-black"
              [ngClass]="
                store.portfolioSummary().totalUnrealizedPnlUsd >= 0 ? 'text-emerald-400' : 'text-rose-400'
              "
            >
              {{ store.portfolioSummary().totalUnrealizedPnlUsd >= 0 ? '+' : '' }}\${{ store.portfolioSummary().totalUnrealizedPnlUsd.toLocaleString() }}
              <span class="text-xs font-bold">
                ({{ store.portfolioSummary().totalUnrealizedPnlUsd >= 0 ? '+' : '' }}{{ store.portfolioSummary().totalUnrealizedPnlPercent }}%)
              </span>
            </div>
            <div class="mt-1 text-[11px] text-slate-400">
              Position Value: <strong class="font-mono text-white">\${{ store.portfolioSummary().totalCurrentMarketValueUsd.toLocaleString() }}</strong>
            </div>
          </div>

          <!-- Active Triggers & 2x Double Alerts Card -->
          <div class="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
            <div class="flex items-center justify-between text-xs text-slate-400">
              <span>Actionable Signals</span>
              <lucide-icon name="bell-ring" class="h-4 w-4 text-amber-400"></lucide-icon>
            </div>
            <div class="mt-1.5 flex items-center gap-2">
              <span class="rounded-lg bg-emerald-500/15 border border-emerald-500/40 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
                {{ store.portfolioSummary().activeBuyTriggersCount }} ±7% Buy Hits
              </span>
              <span class="rounded-lg bg-amber-500/15 border border-amber-500/40 px-2.5 py-1 font-mono text-xs font-bold text-amber-300">
                {{ store.portfolioSummary().activeDoubleAlertsCount }} 2X Doubles
              </span>
            </div>
            <div class="mt-1.5 text-[11px] text-slate-400">
              Click any card's T-V-O-D drawer to trim or review
            </div>
          </div>
        </div>
      </div>

      <!-- Toast Message -->
      @if (actionToast()) {
        <div class="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-950/50 px-4 py-3 text-xs font-bold text-emerald-200">
          <div class="flex items-center gap-2">
            <lucide-icon name="check-circle-2" class="h-4 w-4 text-emerald-400"></lucide-icon>
            <span>{{ actionToast() }}</span>
          </div>
          <button type="button" (click)="actionToast.set('')" class="text-slate-400 hover:text-white">✕</button>
        </div>
      }

      <!-- Active Position Cards Grid -->
      <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
        @for (m of store.positionMetricsList(); track m.position.id) {
          <div
            class="rounded-2xl border bg-slate-900/95 p-5 shadow-xl transition"
            [ngClass]="
              m.isDoubleAlertActive
                ? 'border-amber-500/60 shadow-amber-950/20'
                : m.canExecuteNextTranche
                  ? 'border-emerald-500/60 shadow-emerald-950/20'
                  : 'border-slate-800'
            "
          >
            <!-- Top Row: Asset Info + Status Badges -->
            <div class="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/90 pb-3.5">
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-xl font-black tracking-tight text-white">{{ m.position.ticker }}</span>
                  <span class="text-sm font-semibold text-slate-300">{{ m.position.name }}</span>
                  <span
                    class="rounded px-2 py-0.5 text-[10px] font-bold"
                    [ngClass]="
                      m.position.assetClass === 'CRYPTO'
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                    "
                  >
                    {{ m.position.assetClass }}
                  </span>
                </div>
                <div class="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>Tranches: <strong class="font-mono text-white">{{ m.buyTranchesCount }} / {{ m.maxTotalBuys }} Buys Used</strong></span>
                  <span>·</span>
                  <span>Units: <strong class="font-mono text-slate-200">{{ m.totalUnitsHeld }}</strong></span>
                </div>
              </div>

              <!-- Dynamic ±7% Status Badge & 2X Double Alert Badge -->
              <div class="flex flex-col items-end gap-1.5">
                @switch (m.triggerStatus) {
                  @case ('BUY_BREAKOUT_PLUS_7') {
                    <span class="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400 px-3 py-1 text-xs font-black text-emerald-300 animate-pulse">
                      <lucide-icon name="arrow-up-right" class="h-3.5 w-3.5"></lucide-icon>
                      BUY TRIGGER HIT (+7% BREAKOUT)
                    </span>
                  }
                  @case ('BUY_SALE_MINUS_7') {
                    <span class="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 border border-cyan-400 px-3 py-1 text-xs font-black text-cyan-200 animate-pulse">
                      <lucide-icon name="arrow-down-right" class="h-3.5 w-3.5"></lucide-icon>
                      BUY TRIGGER HIT (-7% SALE)
                    </span>
                  }
                  @case ('WAIT_INSIDE_CHANNEL') {
                    <span class="inline-flex items-center gap-1.5 rounded-full bg-slate-800 border border-slate-700 px-3 py-1 text-xs font-bold text-slate-300">
                      <lucide-icon name="pause-circle" class="h-3.5 w-3.5 text-slate-400"></lucide-icon>
                      WAIT — INSIDE ±7% CHANNEL
                    </span>
                  }
                  @case ('MAX_TRANCHES_DEPLOYED') {
                    <span class="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/50 px-3 py-1 text-xs font-bold text-indigo-200">
                      <lucide-icon name="check-circle-2" class="h-3.5 w-3.5"></lucide-icon>
                      100% SLOT DEPLOYED (11/11)
                    </span>
                  }
                }

                @if (m.isDoubleAlertActive) {
                  <span class="inline-flex items-center gap-1 rounded-full bg-amber-500/25 border border-amber-400 px-3 py-0.5 text-[11px] font-black text-amber-200">
                    <lucide-icon name="flame" class="h-3.5 w-3.5 text-amber-300"></lucide-icon>
                    2X DOUBLE ({{ m.priceVsCostBasisMultiple }}x) — Trim 30%–50% Principal
                  </span>
                }
              </div>
            </div>

            <!-- Row 2: Live Price Editor & Quick Trigger Test Buttons -->
            <div class="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/90 bg-slate-950/90 p-3">
              <div class="flex items-center gap-2">
                <label class="text-xs font-bold text-slate-400">Current Price ($):</label>
                <input
                  type="number"
                  step="0.1"
                  [ngModel]="m.position.currentPrice"
                  (ngModelChange)="store.updateAssetCurrentPrice(m.position.ticker, $event)"
                  class="w-28 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-sm font-bold text-white focus:border-emerald-500 focus:outline-none"
                />
                <span
                  class="font-mono text-xs font-bold"
                  [ngClass]="m.priceVsInitialEntryPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'"
                >
                  ({{ m.priceVsInitialEntryPercent >= 0 ? '+' : '' }}{{ m.priceVsInitialEntryPercent }}% vs Initial)
                </span>
              </div>

              <!-- Quick Test Snap Buttons -->
              <div class="flex flex-wrap items-center gap-1">
                <span class="text-[10px] font-semibold uppercase text-slate-400 mr-1">Test Price:</span>
                <button
                  type="button"
                  (click)="store.snapPositionPriceToTrigger(m.position.id, 'MINUS_7_SALE')"
                  class="rounded border border-cyan-500/40 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold text-cyan-300 hover:bg-cyan-500/20"
                  title="Simulate -7% Sale dip below Lowest Buy"
                >
                  -7% Sale
                </button>
                <button
                  type="button"
                  (click)="store.snapPositionPriceToTrigger(m.position.id, 'INSIDE_CHANNEL')"
                  class="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300 hover:bg-slate-700"
                  title="Set price inside the ±7% Wait channel"
                >
                  Channel
                </button>
                <button
                  type="button"
                  (click)="store.snapPositionPriceToTrigger(m.position.id, 'PLUS_7_BREAKOUT')"
                  class="rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/20"
                  title="Simulate +7% Breakout above Highest Buy"
                >
                  +7% Breakout
                </button>
                <button
                  type="button"
                  (click)="store.snapPositionPriceToTrigger(m.position.id, 'DOUBLE_2X')"
                  class="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-300 hover:bg-amber-500/20"
                  title="Simulate 2x Double vs Weighted Average Cost Basis"
                >
                  2x Double
                </button>
              </div>
            </div>

            <!-- Row 3: ±7% Trigger Engine Channel Readout -->
            <div class="mt-3.5 grid grid-cols-3 gap-2.5 text-center">
              <div
                class="rounded-xl border p-2.5"
                [ngClass]="
                  m.triggerStatus === 'BUY_SALE_MINUS_7'
                    ? 'border-cyan-400 bg-cyan-950/30'
                    : 'border-slate-800 bg-slate-950/60'
                "
              >
                <div class="text-[10px] font-bold uppercase text-cyan-400">Downside Sale Trigger (-7%)</div>
                <div class="mt-0.5 font-mono text-sm font-black text-white">
                  &le; \${{ m.downsideSaleTriggerPrice.toLocaleString() }}
                </div>
                <div class="text-[10px] text-slate-400">
                  Lowest Buy: \${{ m.lowestBuyPrice.toLocaleString() }}
                </div>
              </div>

              <div class="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
                <div class="text-[10px] font-bold uppercase text-slate-400">Weighted Avg Cost Basis</div>
                <div class="mt-0.5 font-mono text-sm font-black text-emerald-300">
                  \${{ m.weightedAvgCostBasis.toLocaleString() }}
                </div>
                <div class="text-[10px] text-slate-400">
                  Initial: \${{ m.position.initialEntryPrice.toLocaleString() }}
                </div>
              </div>

              <div
                class="rounded-xl border p-2.5"
                [ngClass]="
                  m.triggerStatus === 'BUY_BREAKOUT_PLUS_7'
                    ? 'border-emerald-400 bg-emerald-950/30'
                    : 'border-slate-800 bg-slate-950/60'
                "
              >
                <div class="text-[10px] font-bold uppercase text-emerald-400">Upside Breakout Trigger (+7%)</div>
                <div class="mt-0.5 font-mono text-sm font-black text-white">
                  &ge; \${{ m.upsideBreakoutTriggerPrice.toLocaleString() }}
                </div>
                <div class="text-[10px] text-slate-400">
                  Highest Buy: \${{ m.highestBuyPrice.toLocaleString() }}
                </div>
              </div>
            </div>

            <!-- Row 4: Deployed Capital vs Remaining Dry Powder Stacked Progress Bar -->
            <div class="mt-3.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div class="flex items-center justify-between text-xs">
                <div>
                  <span class="text-slate-400">Deployed: </span>
                  <strong class="font-mono text-emerald-400">\${{ m.deployedCapitalUsd.toFixed(2) }}</strong>
                  <span class="text-slate-400"> ({{ m.deployedPercentOfSlot }}%)</span>
                </div>
                <div>
                  <span class="text-slate-400">Dry Powder: </span>
                  <strong class="font-mono text-amber-300">\${{ m.remainingDryPowderUsd.toFixed(2) }}</strong>
                  <span class="text-slate-400"> ({{ m.addOnsRemaining }} tranches left)</span>
                </div>
              </div>

              <div class="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800 flex">
                <div
                  class="bg-emerald-500 transition-all duration-300"
                  [style.width.%]="m.deployedPercentOfSlot"
                ></div>
                <div
                  class="bg-amber-500/60 transition-all duration-300"
                  [style.width.%]="100 - m.deployedPercentOfSlot"
                ></div>
              </div>

              <!-- 11-Segment Tranche Pill Strip (1 Initial 20% + 10 Add-Ons) -->
              <div class="mt-2.5 grid grid-cols-11 gap-1">
                @for (slotNum of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; track slotNum) {
                  <div
                    class="h-2 rounded-sm transition"
                    [ngClass]="
                      slotNum <= m.buyTranchesCount
                        ? slotNum === 1
                          ? 'bg-indigo-400'
                          : 'bg-emerald-400'
                        : 'bg-slate-800'
                    "
                    [title]="
                      slotNum === 1
                        ? 'Tranche #1: Initial 20% Entry ($' + m.initialBuyTargetUsd + ')'
                        : 'Add-on Tranche #' + slotNum + ': 10% Dry Powder ($' + m.addOnTrancheSizeUsd + ')'
                    "
                  ></div>
                }
              </div>

              <!-- Unrealized P&L & Current Value -->
              <div class="mt-2.5 flex items-center justify-between border-t border-slate-800/80 pt-2 text-xs">
                <div>
                  <span class="text-slate-400">Market Value: </span>
                  <strong class="font-mono text-white">\${{ m.currentMarketValueUsd.toLocaleString() }}</strong>
                </div>
                <div>
                  <span class="text-slate-400">Unrealized Return: </span>
                  <strong
                    class="font-mono"
                    [ngClass]="m.unrealizedPnlUsd >= 0 ? 'text-emerald-400' : 'text-rose-400'"
                  >
                    {{ m.unrealizedPnlUsd >= 0 ? '+' : '' }}\${{ m.unrealizedPnlUsd.toLocaleString() }}
                    ({{ m.unrealizedPnlUsd >= 0 ? '+' : '' }}{{ m.unrealizedPnlPercent }}%)
                  </strong>
                </div>
              </div>
            </div>

            <!-- Row 5: Action Buttons (One-Click Execute Next Tranche, T-V-O-D Drawer, Simulator) -->
            <div class="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <!-- One-Click Execute Next Tranche Button -->
                <button
                  type="button"
                  [disabled]="!m.canExecuteNextTranche"
                  (click)="executeTranche(m)"
                  class="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-black transition"
                  [ngClass]="
                    m.canExecuteNextTranche
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/60 cursor-pointer'
                      : 'border border-slate-800 bg-slate-950/60 text-slate-400 cursor-not-allowed'
                  "
                >
                  <lucide-icon name="zap" class="h-3.5 w-3.5"></lucide-icon>
                  @if (m.canExecuteNextTranche) {
                    Execute Next Tranche (\${{ m.nextTrancheUsd.toFixed(0) }})
                  } @else if (m.remainingDryPowderUsd <= 0) {
                    All 11 Tranches Deployed
                  } @else {
                    Wait for ±7% Trigger
                  }
                </button>

                @if (m.isDoubleAlertActive) {
                  <button
                    type="button"
                    (click)="quickTrimPrincipal(m)"
                    class="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/60 bg-amber-500/20 hover:bg-amber-500/30 px-3 py-2 text-xs font-black text-amber-200 transition"
                  >
                    <lucide-icon name="scissors" class="h-3.5 w-3.5"></lucide-icon>
                    Trim 50% Principal
                  </button>
                }
              </div>

              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  (click)="openSimulatorFor(m.position.id)"
                  class="rounded-xl border border-slate-700 bg-slate-800/80 hover:border-indigo-400 px-3 py-2 text-xs font-bold text-slate-200 transition"
                >
                  Simulator
                </button>
                <button
                  type="button"
                  (click)="store.selectedDrawerPositionId.set(m.position.id)"
                  class="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:border-emerald-400 px-3 py-2 text-xs font-bold text-white transition"
                >
                  <lucide-icon name="sliders-horizontal" class="h-3.5 w-3.5 text-emerald-400"></lucide-icon>
                  T-V-O-D &amp; Log ({{ m.position.tranches.length }})
                </button>
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Empty Open Slots Visualization -->
      @if (store.openSlotsCount() > 0) {
        <div class="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-emerald-400">
                <lucide-icon name="plus" class="h-5 w-5"></lucide-icon>
              </div>
              <div>
                <h3 class="text-sm font-bold text-white">
                  {{ store.openSlotsCount() }} Open Portfolio Slot{{ store.openSlotsCount() > 1 ? 's' : '' }} Available (\${{ store.targetSlotAllocationUsd().toLocaleString() }} each)
                </h3>
                <p class="text-xs text-slate-400">
                  Qualify candidates with 4/4 Green Lights in the F-L-I-P Screener above to unlock promotion into an active slot.
                </p>
              </div>
            </div>

            @if (store.qualifiedWatchlistCandidates().length > 0) {
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs text-emerald-400 font-semibold">Ready to Promote:</span>
                @for (cand of store.qualifiedWatchlistCandidates(); track cand.id) {
                  <button
                    type="button"
                    (click)="promoteFromSlotBar(cand.id)"
                    class="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white shadow transition"
                  >
                    <lucide-icon name="unlock" class="h-3.5 w-3.5"></lucide-icon>
                    Promote {{ cand.ticker }} (\${{ (store.targetSlotAllocationUsd() * 0.2).toFixed(0) }} Initial)
                  </button>
                }
              </div>
            }
          </div>
        </div>
      }
    </section>
  `,
})
export class PortfolioAllocatorComponent {
  readonly store = inject(PortfolioStoreService);
  readonly actionToast = signal<string>('');

  executeTranche(m: PositionComputedMetrics): void {
    const res = this.store.executeNextTranche(m.position.id);
    this.actionToast.set(res.message);
  }

  quickTrimPrincipal(m: PositionComputedMetrics): void {
    const res = this.store.logPrincipalTrim(m.position.id, 0.5);
    this.actionToast.set(res.message);
  }

  promoteFromSlotBar(candidateId: string): void {
    const res = this.store.promoteCandidateToPortfolio(candidateId);
    this.actionToast.set(res.message);
  }

  openSimulatorFor(positionId: string): void {
    this.store.selectedSimulatorPositionId.set(positionId);
    const el = document.getElementById('punch-simulator-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
