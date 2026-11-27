import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { PortfolioStoreService } from '../services/portfolio-store.service';

@Component({
  selector: 'app-battle-comparison',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="rounded-2xl border border-amber-500/30 bg-slate-900/95 p-5 shadow-2xl">
      <div class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <lucide-icon name="swords" class="h-5 w-5"></lucide-icon>
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-bold uppercase tracking-widest text-amber-400">Head-to-Head Conviction Arena</span>
              <span class="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 border border-amber-500/30">
                A vs. B Battle Mode
              </span>
            </div>
            <h3 class="text-lg font-bold text-white">
              Pit Two Watchlist Candidates Side-by-Side — Expose the Exact Disqualifying F-L-I-P Letter
            </h3>
          </div>
        </div>

        <!-- Quick Preset Battles -->
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs text-slate-400 mr-1">Classic Matchups:</span>
          <button
            type="button"
            (click)="selectMatchup('cand-googl', 'cand-rivn')"
            class="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400 hover:text-amber-300 transition"
          >
            GOOGL vs. RIVN
          </button>
          <button
            type="button"
            (click)="selectMatchup('cand-nvda', 'cand-intc')"
            class="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400 hover:text-amber-300 transition"
          >
            NVDA vs. INTC
          </button>
          <button
            type="button"
            (click)="selectMatchup('cand-amzn', 'cand-aapl')"
            class="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400 hover:text-amber-300 transition"
          >
            AMZN vs. AAPL
          </button>
          <button
            type="button"
            (click)="selectMatchup('cand-btc', 'cand-eth')"
            class="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400 hover:text-amber-300 transition"
          >
            BTC vs. ETH
          </button>
        </div>
      </div>

      <!-- Candidate Selectors -->
      <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div class="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
          <label class="block text-xs font-bold uppercase tracking-wider text-emerald-400 mb-1.5">
            Contender A
          </label>
          <select
            [ngModel]="store.battleCandidateAId()"
            (ngModelChange)="store.battleCandidateAId.set($event)"
            class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-semibold text-white focus:border-emerald-500 focus:outline-none"
          >
            @for (item of store.candidateEvaluations(); track item.candidate.id) {
              <option [value]="item.candidate.id">
                {{ item.candidate.ticker }} — {{ item.candidate.name }} ({{ item.evaluation.greenCount }}/4 Green)
              </option>
            }
          </select>
        </div>

        <div class="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
          <label class="block text-xs font-bold uppercase tracking-wider text-amber-400 mb-1.5">
            Contender B
          </label>
          <select
            [ngModel]="store.battleCandidateBId()"
            (ngModelChange)="store.battleCandidateBId.set($event)"
            class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-semibold text-white focus:border-amber-500 focus:outline-none"
          >
            @for (item of store.candidateEvaluations(); track item.candidate.id) {
              <option [value]="item.candidate.id">
                {{ item.candidate.ticker }} — {{ item.candidate.name }} ({{ item.evaluation.greenCount }}/4 Green)
              </option>
            }
          </select>
        </div>
      </div>

      <!-- Verdict Banner -->
      @if (contenderA() && contenderB()) {
        <div class="mt-4 rounded-xl border border-slate-800 bg-slate-950/90 p-4 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <lucide-icon name="trophy" class="h-5 w-5 text-amber-400"></lucide-icon>
            <div class="text-sm text-slate-200">
              <span class="font-bold text-white">Battle Verdict: </span>
              <span>{{ battleVerdictText() }}</span>
            </div>
          </div>
          <div class="flex items-center gap-2">
            @if (contenderB()!.evaluation.disqualifyingLetters.length > 0) {
              <span class="rounded-lg bg-rose-500/15 border border-rose-500/40 px-3 py-1 text-xs font-bold text-rose-300">
                {{ contenderB()!.candidate.ticker }} Disqualified on: {{ contenderB()!.evaluation.disqualifyingLetters.join(', ') }}
              </span>
            }
            @if (contenderA()!.evaluation.disqualifyingLetters.length > 0) {
              <span class="rounded-lg bg-rose-500/15 border border-rose-500/40 px-3 py-1 text-xs font-bold text-rose-300">
                {{ contenderA()!.candidate.ticker }} Disqualified on: {{ contenderA()!.evaluation.disqualifyingLetters.join(', ') }}
              </span>
            }
          </div>
        </div>

        <!-- 2-Column F-L-I-P Pillar Breakdown -->
        <div class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          @for (side of [contenderA()!, contenderB()!]; track side.candidate.id; let idx = $index) {
            <div
              class="rounded-xl border p-4 transition"
              [ngClass]="
                side.evaluation.allGreen
                  ? 'border-emerald-500/40 bg-emerald-950/15'
                  : 'border-rose-500/40 bg-rose-950/10'
              "
            >
              <div class="flex items-start justify-between gap-3 border-b border-slate-800/80 pb-3">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="text-lg font-black tracking-tight text-white">{{ side.candidate.ticker }}</span>
                    <span class="text-sm text-slate-300">{{ side.candidate.name }}</span>
                    <span class="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                      {{ side.candidate.assetClass }}
                    </span>
                  </div>
                  <p class="text-xs text-slate-400 mt-0.5">{{ side.candidate.sectorTag }}</p>
                </div>

                <div class="text-right">
                  @if (side.evaluation.allGreen) {
                    <span class="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-3 py-1 text-xs font-bold text-emerald-300">
                      <lucide-icon name="check-circle-2" class="h-3.5 w-3.5"></lucide-icon>
                      4/4 QUALIFIED
                    </span>
                  } @else {
                    <span class="inline-flex items-center gap-1 rounded-full bg-rose-500/20 border border-rose-500/40 px-3 py-1 text-xs font-bold text-rose-300">
                      <lucide-icon name="x-circle" class="h-3.5 w-3.5"></lucide-icon>
                      {{ side.evaluation.greenCount }}/4 — FAILS {{ side.evaluation.disqualifyingLetters.join(' & ') }}
                    </span>
                  }
                  <div class="mt-1 font-mono text-xs text-slate-400">
                    Price: \${{ side.candidate.currentPrice.toLocaleString() }} · Cap: \${{ side.candidate.flip.candidateMarketCapBillions }}B
                  </div>
                </div>
              </div>

              <!-- 4 F-L-I-P Rows -->
              <div class="mt-3 space-y-2.5 text-xs">
                <!-- F -->
                <div
                  class="rounded-lg border p-2.5"
                  [ngClass]="
                    side.evaluation.fPass
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : 'border-rose-500/40 bg-rose-500/10'
                  "
                >
                  <div class="flex items-center justify-between font-bold">
                    <span [ngClass]="side.evaluation.fPass ? 'text-emerald-300' : 'text-rose-300'">
                      F — Financials (Survival Runway)
                    </span>
                    <span
                      class="rounded px-1.5 py-0.5 text-[10px] uppercase"
                      [ngClass]="
                        side.evaluation.fPass
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/30 text-rose-200'
                      "
                    >
                      {{ side.evaluation.fPass ? 'GREEN LIGHT' : 'DISQUALIFIED' }}
                    </span>
                  </div>
                  <p class="mt-1 text-slate-300">{{ side.evaluation.fReason }}</p>
                </div>

                <!-- L -->
                <div
                  class="rounded-lg border p-2.5"
                  [ngClass]="
                    side.evaluation.lPass
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : 'border-rose-500/40 bg-rose-500/10'
                  "
                >
                  <div class="flex items-center justify-between font-bold">
                    <span [ngClass]="side.evaluation.lPass ? 'text-emerald-300' : 'text-rose-300'">
                      L — Leadership (Skin in the Game)
                    </span>
                    <span
                      class="rounded px-1.5 py-0.5 text-[10px] uppercase"
                      [ngClass]="
                        side.evaluation.lPass
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/30 text-rose-200'
                      "
                    >
                      {{ side.evaluation.lPass ? 'GREEN LIGHT' : 'DISQUALIFIED' }}
                    </span>
                  </div>
                  <p class="mt-1 text-slate-300">{{ side.evaluation.lReason }}</p>
                </div>

                <!-- I -->
                <div
                  class="rounded-lg border p-2.5"
                  [ngClass]="
                    side.evaluation.iPass
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : 'border-rose-500/40 bg-rose-500/10'
                  "
                >
                  <div class="flex items-center justify-between font-bold">
                    <span [ngClass]="side.evaluation.iPass ? 'text-emerald-300' : 'text-rose-300'">
                      I — Industry (Tuesday-to-Wednesday Test)
                    </span>
                    <span
                      class="rounded px-1.5 py-0.5 text-[10px] uppercase"
                      [ngClass]="
                        side.evaluation.iPass
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/30 text-rose-200'
                      "
                    >
                      {{ side.evaluation.iPass ? 'GREEN LIGHT' : 'DISQUALIFIED' }}
                    </span>
                  </div>
                  <p class="mt-1 text-slate-300">{{ side.evaluation.iReason }}</p>
                </div>

                <!-- P -->
                <div
                  class="rounded-lg border p-2.5"
                  [ngClass]="
                    side.evaluation.pPass
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : 'border-rose-500/40 bg-rose-500/10'
                  "
                >
                  <div class="flex items-center justify-between font-bold">
                    <span [ngClass]="side.evaluation.pPass ? 'text-emerald-300' : 'text-rose-300'">
                      P — Position, Market Cap Dominance & Moat
                    </span>
                    <span
                      class="rounded px-1.5 py-0.5 text-[10px] uppercase"
                      [ngClass]="
                        side.evaluation.pPass
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/30 text-rose-200'
                      "
                    >
                      {{ side.evaluation.pPass ? 'GREEN LIGHT' : 'DISQUALIFIED' }}
                    </span>
                  </div>
                  <p class="mt-1 text-slate-300">{{ side.evaluation.pReason }}</p>
                  @if (side.evaluation.isCompetitor10xLarger && side.evaluation.largestCompetitor) {
                    <div class="mt-1.5 rounded bg-rose-500/25 border border-rose-500/50 px-2 py-1 font-bold text-rose-200 flex items-center gap-1.5">
                      <lucide-icon name="alert-triangle" class="h-3.5 w-3.5 text-rose-300 shrink-0"></lucide-icon>
                      <span>
                        NOT #1 LEADER — Competitor ({{ side.evaluation.largestCompetitor.ticker }}) is {{ side.evaluation.competitorSizeRatio }}x Larger!
                      </span>
                    </div>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class BattleComparisonComponent {
  readonly store = inject(PortfolioStoreService);

  readonly contenderA = computed(() =>
    this.store.candidateEvaluations().find((x) => x.candidate.id === this.store.battleCandidateAId())
  );

  readonly contenderB = computed(() =>
    this.store.candidateEvaluations().find((x) => x.candidate.id === this.store.battleCandidateBId())
  );

  readonly battleVerdictText = computed(() => {
    const a = this.contenderA();
    const b = this.contenderB();
    if (!a || !b) return 'Select two candidates to compare.';
    if (a.evaluation.allGreen && !b.evaluation.allGreen) {
      return `${a.candidate.ticker} wins cleanly (4/4 Green Lights). ${b.candidate.ticker} is eliminated by letter(s) [${b.evaluation.disqualifyingLetters.join(', ')}].`;
    }
    if (b.evaluation.allGreen && !a.evaluation.allGreen) {
      return `${b.candidate.ticker} wins cleanly (4/4 Green Lights). ${a.candidate.ticker} is eliminated by letter(s) [${a.evaluation.disqualifyingLetters.join(', ')}].`;
    }
    if (a.evaluation.allGreen && b.evaluation.allGreen) {
      const bigger =
        a.candidate.flip.candidateMarketCapBillions >= b.candidate.flip.candidateMarketCapBillions
          ? a.candidate
          : b.candidate;
      return `Both ${a.candidate.ticker} and ${b.candidate.ticker} pass all 4 F-L-I-P gates! ${bigger.ticker} commands the larger market cap fortress ($${bigger.flip.candidateMarketCapBillions}B).`;
    }
    return `Neither candidate qualifies! Both fail F-L-I-P gatekeeper checks and remain locked out of the portfolio.`;
  });

  selectMatchup(idA: string, idB: string): void {
    this.store.battleCandidateAId.set(idA);
    this.store.battleCandidateBId.set(idB);
  }
}
