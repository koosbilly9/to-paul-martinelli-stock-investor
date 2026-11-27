import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { simulatePunchInTheFace } from '../services/investor-engine';
import { PortfolioStoreService } from '../services/portfolio-store.service';

@Component({
  selector: 'app-price-simulator',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <section
      id="punch-simulator-section"
      class="rounded-2xl border border-slate-800 bg-slate-900/95 p-5 shadow-xl"
      aria-labelledby="simulator-heading"
    >
      <div class="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div class="flex items-center gap-2">
            <span class="rounded-md bg-cyan-500/15 border border-cyan-500/30 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
              Module 3 · Interactive "Punch in the Face" Price Simulator
            </span>
            <span class="text-xs text-slate-400">
              -60% Drawdown to +200% Recovery Comparison
            </span>
          </div>
          <h2 id="simulator-heading" class="mt-1 text-xl font-black tracking-tight text-white">
            Staged 20/80 + (-7% Dip Ladder) vs. Going 100% "All-In" on Day One
          </h2>
          <p class="text-xs text-slate-400 mt-0.5">
            Everyone has a plan until the market punches them in the face (-35% drawdown). See how reserving 80% dry powder to buy -7% sales lowers your weighted cost basis and beats Day-1 All-In.
          </p>
        </div>

        <!-- Asset Selector & Drawdown-Recovery Toggle -->
        <div class="flex flex-wrap items-center gap-3">
          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Simulate Active Position
            </label>
            <select
              [ngModel]="store.selectedSimulatorPositionId()"
              (ngModelChange)="store.selectedSimulatorPositionId.set($event)"
              class="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-bold text-white focus:border-cyan-500 focus:outline-none"
            >
              @for (m of store.positionMetricsList(); track m.position.id) {
                <option [value]="m.position.id">
                  {{ m.position.ticker }} — {{ m.position.name }} (Initial Entry: \${{ m.position.initialEntryPrice.toLocaleString() }})
                </option>
              }
            </select>
          </div>

          <label class="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 cursor-pointer mt-4">
            <input
              type="checkbox"
              [ngModel]="include35PctDrawdownFirst()"
              (ngModelChange)="include35PctDrawdownFirst.set($event)"
              class="h-4 w-4 rounded border-slate-600 text-cyan-500"
            />
            <span>Simulate -35% Drawdown Before Recovery</span>
          </label>
        </div>
      </div>

      @if (store.selectedSimulatorMetrics(); as activeMetrics) {
        @if (simulation(); as sim) {
          <!-- Interactive Slider (-60% to +200%) -->
          <div class="mt-5 rounded-xl border border-slate-800 bg-slate-950/90 p-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Simulated Price Move vs. Initial Entry (\${{ activeMetrics.position.initialEntryPrice.toLocaleString() }}):
                </span>
                <span
                  class="rounded-lg px-2.5 py-1 font-mono text-sm font-black"
                  [ngClass]="
                    sim.pctChangeFromInitial >= 0
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  "
                >
                  {{ sim.pctChangeFromInitial >= 0 ? '+' : '' }}{{ sim.pctChangeFromInitial }}% &rarr; \${{ sim.targetPrice.toLocaleString() }}
                </span>
              </div>

              <!-- Quick Scenario Buttons -->
              <div class="flex flex-wrap items-center gap-1.5">
                @for (preset of [
                  { label: '-60% Crash', val: -60 },
                  { label: '-35% Punch', val: -35 },
                  { label: '-15% Dip', val: -15 },
                  { label: '0% Breakeven Recovery', val: 0 },
                  { label: '+50% Bull', val: 50 },
                  { label: '+100% Double', val: 100 },
                  { label: '+200% 3x Cycle', val: 200 }
                ]; track preset.val) {
                  <button
                    type="button"
                    (click)="store.updateSimulatorPctChange(activeMetrics.position.id, preset.val)"
                    class="rounded-lg border px-2.5 py-1 text-[11px] font-bold transition"
                    [ngClass]="
                      activeMetrics.position.simulatorPctChange === preset.val
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                    "
                  >
                    {{ preset.label }}
                  </button>
                }
              </div>
            </div>

            <div class="mt-4">
              <input
                type="range"
                min="-60"
                max="200"
                step="1"
                [ngModel]="activeMetrics.position.simulatorPctChange"
                (ngModelChange)="store.updateSimulatorPctChange(activeMetrics.position.id, $event)"
                class="w-full accent-cyan-400 cursor-pointer h-2 rounded-lg bg-slate-800"
              />
              <div class="mt-1 flex justify-between font-mono text-[11px] text-slate-400">
                <span>-60% Capitulation</span>
                <span>-35% Punch Drawdown</span>
                <span>0% Initial Entry (\${{ activeMetrics.position.initialEntryPrice.toLocaleString() }})</span>
                <span>+100% (2x)</span>
                <span>+200% (3x)</span>
              </div>
            </div>
          </div>

          <!-- Side-by-Side Comparison: Day-1 All-In vs 20/80 + 7% Rule -->
          <div class="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <!-- Strategy A: 100% All-In on Day 1 -->
            <div class="rounded-xl border border-rose-500/30 bg-rose-950/10 p-4">
              <div class="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <span class="text-xs font-bold uppercase tracking-wider text-rose-300">
                  Amateur Strategy: 100% All-In Day 1
                </span>
                <span class="rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                  $0 Dry Powder
                </span>
              </div>

              <div class="mt-3 space-y-2 text-xs">
                <div class="flex justify-between">
                  <span class="text-slate-400">Day-1 Capital Deployed:</span>
                  <span class="font-mono font-bold text-white">\${{ activeMetrics.targetSlotAllocationUsd.toFixed(2) }} (100%)</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-400">Locked-In Cost Basis:</span>
                  <span class="font-mono font-bold text-white">\${{ sim.allInCostBasis.toLocaleString() }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-400">Total Units Accumulated:</span>
                  <span class="font-mono font-bold text-slate-200">{{ sim.allInUnits }}</span>
                </div>
                <div class="flex justify-between border-t border-slate-800 pt-2">
                  <span class="text-slate-300 font-semibold">Ending Slot Value:</span>
                  <span class="font-mono text-base font-black text-white">\${{ sim.allInEndingValueUsd.toLocaleString() }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-400">Net P&amp;L Return:</span>
                  <span
                    class="font-mono font-bold"
                    [ngClass]="sim.allInReturnUsd >= 0 ? 'text-emerald-400' : 'text-rose-400'"
                  >
                    {{ sim.allInReturnUsd >= 0 ? '+' : '' }}\${{ sim.allInReturnUsd.toFixed(2) }} ({{ sim.allInReturnPct }}%)
                  </span>
                </div>
              </div>
            </div>

            <!-- Strategy B: 20/80 + 7% Rule Dip Engine -->
            <div class="rounded-xl border border-emerald-500/40 bg-emerald-950/15 p-4">
              <div class="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <span class="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  20/80 + (-7% Sale Ladder)
                </span>
                <span class="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  {{ sim.stagedTranchesTriggered }} / 11 Tranches Used
                </span>
              </div>

              <div class="mt-3 space-y-2 text-xs">
                <div class="flex justify-between">
                  <span class="text-slate-400">Deployed / Remaining Powder:</span>
                  <span class="font-mono font-bold text-white">
                    \${{ sim.stagedCapitalDeployedUsd }} / <span class="text-amber-300">\${{ sim.stagedDryPowderLeftUsd }}</span>
                  </span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-400">Lowered Weighted Cost Basis:</span>
                  <span class="font-mono font-bold text-emerald-300">
                    \${{ sim.stagedWeightedCostBasis.toLocaleString() }} (-{{ sim.costBasisDiscountPct }}% discount)
                  </span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-400">Units Accumulated:</span>
                  <span class="font-mono font-bold text-slate-200">{{ sim.stagedUnitsAccumulated }}</span>
                </div>
                <div class="flex justify-between border-t border-slate-800 pt-2">
                  <span class="text-slate-300 font-semibold">Ending Slot Value (Equity + Cash):</span>
                  <span class="font-mono text-base font-black text-emerald-300">
                    \${{ sim.stagedTotalPortfolioValueUsd.toLocaleString() }}
                  </span>
                </div>
                <div class="flex justify-between">
                  <span class="text-slate-400">Return on Deployed Capital:</span>
                  <span
                    class="font-mono font-bold"
                    [ngClass]="sim.stagedPositionReturnPct >= 0 ? 'text-emerald-400' : 'text-rose-400'"
                  >
                    {{ sim.stagedPositionReturnPct >= 0 ? '+' : '' }}{{ sim.stagedPositionReturnPct }}%
                  </span>
                </div>
              </div>
            </div>

            <!-- Column 3: Mathematical Edge & Dip Ladder Table -->
            <div class="rounded-xl border border-cyan-500/30 bg-slate-950/90 p-4 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <span class="text-xs font-bold uppercase tracking-wider text-cyan-300">
                    Discipline Advantage
                  </span>
                  <lucide-icon name="shield" class="h-4 w-4 text-cyan-400"></lucide-icon>
                </div>

                <div class="mt-3 grid grid-cols-2 gap-2.5">
                  <div class="rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                    <div class="text-[10px] uppercase text-slate-400">Cost Basis Discount</div>
                    <div class="mt-0.5 font-mono text-lg font-black text-emerald-400">
                      -{{ sim.costBasisDiscountPct }}%
                    </div>
                  </div>
                  <div class="rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                    <div class="text-[10px] uppercase text-slate-400">Return Edge on Deployed</div>
                    <div class="mt-0.5 font-mono text-lg font-black text-cyan-300">
                      {{ (sim.stagedPositionReturnPct - sim.allInReturnPct) >= 0 ? '+' : '' }}{{ (sim.stagedPositionReturnPct - sim.allInReturnPct).toFixed(1) }}%
                    </div>
                  </div>
                </div>

                <p class="mt-3 text-xs text-slate-300 leading-relaxed">
                  @if (sim.pctChangeFromInitial === 0 && include35PctDrawdownFirst()) {
                    Even when {{ activeMetrics.position.ticker }} merely recovers back to your Day-1 entry price (\${{ activeMetrics.position.initialEntryPrice.toLocaleString() }}), All-In is at <strong>0% breakeven</strong> while your 20/80 dip tranches are already up <strong class="text-emerald-400">+{{ sim.stagedPositionReturnPct }}%</strong>!
                  } @else if (sim.pctChangeFromInitial < 0) {
                    During a {{ sim.pctChangeFromInitial }}% drawdown, All-In loses <strong>\${{ Math.abs(sim.allInReturnUsd).toFixed(2) }}</strong> with zero cash to buy the sale. The 20/80 rule lowers your cost basis to <strong class="text-emerald-400">\${{ sim.stagedWeightedCostBasis.toLocaleString() }}</strong> and preserves <strong class="text-amber-300">\${{ sim.stagedDryPowderLeftUsd }}</strong> in dry powder.
                  } @else {
                    By accumulating -7% dip tranches during the 35% drawdown and riding the recovery to \${{ sim.targetPrice.toLocaleString() }}, your deployed capital earns <strong class="text-emerald-400">+{{ sim.stagedPositionReturnPct }}%</strong> vs. +{{ sim.allInReturnPct }}% for Day-1 All-In.
                  }
                </p>
              </div>

              <!-- Apply Simulated Price Button -->
              <div class="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between">
                <span class="text-[11px] text-slate-400">Test this price in live portfolio?</span>
                <button
                  type="button"
                  (click)="store.updateAssetCurrentPrice(activeMetrics.position.ticker, sim.targetPrice)"
                  class="rounded-lg bg-cyan-600 hover:bg-cyan-500 px-3 py-1.5 text-xs font-bold text-white transition"
                >
                  Apply \${{ sim.targetPrice.toLocaleString() }} to {{ activeMetrics.position.ticker }}
                </button>
              </div>
            </div>
          </div>

          <!-- 11-Step -7% Dip Accumulation Ladder Breakdown -->
          <div class="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <div class="text-xs font-bold text-slate-300 mb-2">
              11-Tranche Sequential -7% Sale Buy Ladder (Initial 20% + Ten 10% Dry Powder Add-Ons)
            </div>
            <div class="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11">
              @for (step of sim.dipLadderSteps; track step.trancheNumber) {
                <div
                  class="rounded-lg border p-2 text-[11px]"
                  [ngClass]="
                    step.triggered
                      ? 'border-emerald-500/40 bg-emerald-950/25 text-slate-200'
                      : 'border-slate-800/70 bg-slate-900/40 text-slate-400'
                  "
                >
                  <div class="flex items-center justify-between font-bold">
                    <span>#{{ step.trancheNumber }}</span>
                    <span
                      class="text-[9px] uppercase px-1 rounded"
                      [ngClass]="step.triggered ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'"
                    >
                      {{ step.trancheNumber === 1 ? '20%' : '-7%' }}
                    </span>
                  </div>
                  <div class="mt-1 font-mono font-bold text-white">\${{ step.triggerPrice.toLocaleString() }}</div>
                  <div class="font-mono text-[10px] text-emerald-300">\${{ step.investedUsd }}</div>
                </div>
              }
            </div>
          </div>
        }
      }
    </section>
  `,
})
export class PriceSimulatorComponent {
  readonly store = inject(PortfolioStoreService);
  readonly Math = Math;
  readonly include35PctDrawdownFirst = signal<boolean>(true);

  readonly simulation = computed(() => {
    const m = this.store.selectedSimulatorMetrics();
    if (!m) return null;
    return simulatePunchInTheFace(
      m.position.initialEntryPrice,
      m.targetSlotAllocationUsd,
      m.position.simulatorPctChange,
      this.include35PctDrawdownFirst()
    );
  });
}
