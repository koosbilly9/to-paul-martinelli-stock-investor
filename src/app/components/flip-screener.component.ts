import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import {
  AssetClass,
  CandidateAsset,
  CompetitorPeer,
  InfrastructureCategory,
} from '../models/investor.models';
import {
  AssetLookupProfile,
  AssetLookupService,
  INSTITUTIONAL_ASSET_DIRECTORY,
  SearchSuggestionItem,
} from '../services/asset-lookup.service';
import { evaluateFlipScorecard } from '../services/investor-engine';
import { PortfolioStoreService } from '../services/portfolio-store.service';
import { BattleComparisonComponent } from './battle-comparison.component';

@Component({
  selector: 'app-flip-screener',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, BattleComparisonComponent],
  template: `
    <section class="space-y-6" aria-labelledby="flip-screener-heading">
      <!-- Section Header Bar -->
      <div class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl">
        <div>
          <div class="flex items-center gap-2">
            <span class="rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
              Module 1 · Pre-Investment Gatekeeper
            </span>
            <span class="text-xs text-slate-400">
              4/4 Green Lights Required for Buy List Qualification
            </span>
          </div>
          <h2 id="flip-screener-heading" class="mt-1 text-xl font-black tracking-tight text-white">
            F-L-I-P Conviction Screener &amp; Competitor Dominance Check
          </h2>
          <p class="text-xs text-slate-400 mt-0.5">
            Financials (Survival Runway) · Leadership (Skin in the Game) · Industry (Tuesday-to-Wednesday Test) · Position (#1 Dominance &amp; 10x Competitor Alert)
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Filter Pills -->
          <div class="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs font-semibold">
            <button
              type="button"
              (click)="assetFilter.set('ALL')"
              class="rounded-lg px-3 py-1.5 transition"
              [ngClass]="assetFilter() === 'ALL' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'"
            >
              All ({{ store.candidateEvaluations().length }})
            </button>
            <button
              type="button"
              (click)="assetFilter.set('STOCK')"
              class="rounded-lg px-3 py-1.5 transition"
              [ngClass]="assetFilter() === 'STOCK' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'"
            >
              Stocks
            </button>
            <button
              type="button"
              (click)="assetFilter.set('CRYPTO')"
              class="rounded-lg px-3 py-1.5 transition"
              [ngClass]="assetFilter() === 'CRYPTO' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'"
            >
              Crypto
            </button>
          </div>

          <!-- Toggle A vs B Battle Mode -->
          <button
            type="button"
            (click)="store.battleModeOpen.set(!store.battleModeOpen())"
            class="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition"
            [ngClass]="
              store.battleModeOpen()
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
            "
          >
            <lucide-icon name="swords" class="h-4 w-4"></lucide-icon>
            {{ store.battleModeOpen() ? 'Hide A vs. B Battle Mode' : 'Launch A vs. B Battle Mode' }}
          </button>

          <!-- New Candidate Button -->
          <button
            type="button"
            (click)="openNewCandidateForm()"
            class="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-emerald-950/50 transition"
          >
            <lucide-icon name="plus-circle" class="h-4 w-4"></lucide-icon>
            Screen New Asset
          </button>
        </div>
      </div>

      <!-- Status Toast Feedback -->
      @if (feedbackMessage()) {
        <div class="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-xs font-semibold text-emerald-200">
          <div class="flex items-center gap-2">
            <lucide-icon name="info" class="h-4 w-4 text-emerald-400"></lucide-icon>
            <span>{{ feedbackMessage() }}</span>
          </div>
          <button type="button" (click)="feedbackMessage.set('')" class="text-slate-400 hover:text-white">✕</button>
        </div>
      }

      <!-- Toggleable Side-by-Side A vs. B Battle Mode -->
      @if (store.battleModeOpen()) {
        <app-battle-comparison></app-battle-comparison>
      }

      <!-- Interactive F-L-I-P Scorecard Editor Modal / Panel -->
      @if (editingCandidate()) {
        <div class="rounded-2xl border border-emerald-500/40 bg-slate-900 p-6 shadow-2xl">
          <div class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Interactive 4-Stage F-L-I-P Scorecard Builder
              </span>
              <h3 class="text-lg font-bold text-white">
                {{ isNewCandidate() ? 'Screen New Stock or Crypto Candidate' : 'Edit F-L-I-P Scorecard: ' + editingCandidate()!.ticker }}
              </h3>
            </div>

            <!-- Live Preview Status Badge -->
            @if (livePreviewEval(); as preview) {
              <div class="flex items-center gap-3">
                <div
                  class="rounded-xl border px-3.5 py-1.5 text-xs font-bold"
                  [ngClass]="
                    preview.allGreen
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                  "
                >
                  {{ preview.allGreen ? 'BUY LIST QUALIFIED (4/4 GREEN)' : preview.greenCount + '/4 GREEN — GATEKEEPER LOCKED' }}
                </div>
                <button
                  type="button"
                  (click)="cancelEdit()"
                  class="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
                >
                  Close
                </button>
              </div>
            }
          </div>

          <!-- Smart Ticker / Company Name Search & Auto-Fill Bar -->
          <div class="mt-4 rounded-xl border border-cyan-500/30 bg-slate-950/90 p-4">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div class="flex items-center gap-2">
                <lucide-icon name="sparkles" class="h-4 w-4 text-cyan-400"></lucide-icon>
                <span class="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Instant Ticker or Company Name Search &amp; Auto-Fill
                </span>
                @if (autoFillSourceLabel()) {
                  <span class="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    Auto-Filled: {{ autoFillSourceLabel() }}
                  </span>
                }
              </div>

              <!-- Quick 1-Click Directory Chips (including IOT Samsara!) -->
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-[10px] font-semibold uppercase text-slate-400 mr-1">Quick Fill:</span>
                @for (quick of quickPresetTickers; track quick.ticker) {
                  <button
                    type="button"
                    (click)="selectAndAutoFillTicker(quick.ticker)"
                    class="rounded-md border border-slate-800 bg-slate-900 hover:border-cyan-400 hover:text-cyan-200 px-2 py-0.5 text-[11px] font-bold text-slate-300 transition"
                    [title]="'Auto-fill ' + quick.name + ' (' + quick.ticker + ') F-L-I-P Scorecard'"
                  >
                    {{ quick.ticker }}
                  </button>
                }
              </div>
            </div>

            <div class="relative flex flex-wrap items-center gap-2">
              <div class="relative flex-1 min-w-[260px]">
                <input
                  type="text"
                  [ngModel]="searchQuery()"
                  (ngModelChange)="onSearchQueryChange($event)"
                  (keydown.enter)="triggerLookupFromQuery()"
                  placeholder="Search by ticker or company name (e.g. IOT, Samsara, MSFT, Palantir, TSLA, ASML, SOL, eBay)..."
                  class="w-full rounded-xl border border-slate-700 bg-slate-900 pl-3.5 pr-4 py-2 text-xs font-semibold text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <button
                type="button"
                [disabled]="isLookingUp()"
                (click)="triggerLookupFromQuery()"
                class="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-4 py-2 text-xs font-bold text-white shadow transition"
              >
                <lucide-icon name="search" class="h-3.5 w-3.5"></lucide-icon>
                <span>{{ isLookingUp() ? 'Fetching...' : 'Search & Auto-Fill Fields' }}</span>
              </button>
            </div>

            <!-- Typeahead Suggestions Dropdown -->
            @if (searchSuggestions().length > 0 && searchQuery().trim().length > 0) {
              <div class="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3 border-t border-slate-800/80 pt-2.5">
                @for (item of searchSuggestions(); track item.ticker) {
                  <button
                    type="button"
                    (click)="selectAndAutoFillTicker(item.ticker, item)"
                    class="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/90 hover:border-cyan-400/60 hover:bg-slate-800/90 px-3 py-2 text-left text-xs transition"
                  >
                    <div class="min-w-0 pr-2">
                      <div class="flex items-center gap-1.5">
                        <span class="font-mono font-black text-white">{{ item.ticker }}</span>
                        <span class="truncate font-semibold text-slate-200">{{ item.name }}</span>
                      </div>
                      <div class="truncate text-[10px] text-slate-400">{{ item.sectorTag }}</div>
                    </div>
                    <div class="shrink-0 text-right">
                      <span
                        class="rounded px-1.5 py-0.5 text-[9px] font-bold"
                        [ngClass]="
                          item.isDirectoryPreset
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        "
                      >
                        {{ item.isDirectoryPreset ? 'FULL F-L-I-P' : 'LIVE QUOTE' }}
                      </span>
                      @if (item.currentPrice) {
                        <div class="mt-0.5 font-mono text-[10px] text-slate-300">
                          \${{ item.currentPrice.toLocaleString() }}
                        </div>
                      }
                    </div>
                  </button>
                }
              </div>
            }
          </div>

          @if (editingCandidate(); as draft) {
            <!-- Basic Identity Row -->
            <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label class="block text-xs font-semibold text-slate-400 mb-1">Asset Class</label>
                <div class="grid grid-cols-2 gap-1 rounded-lg border border-slate-700 bg-slate-950 p-1">
                  <button
                    type="button"
                    (click)="setDraftAssetClass('STOCK')"
                    class="rounded-md py-1.5 text-xs font-bold transition"
                    [ngClass]="draft.assetClass === 'STOCK' ? 'bg-indigo-600 text-white' : 'text-slate-400'"
                  >
                    STOCK
                  </button>
                  <button
                    type="button"
                    (click)="setDraftAssetClass('CRYPTO')"
                    class="rounded-md py-1.5 text-xs font-bold transition"
                    [ngClass]="draft.assetClass === 'CRYPTO' ? 'bg-amber-600 text-white' : 'text-slate-400'"
                  >
                    CRYPTO
                  </button>
                </div>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-400 mb-1">
                  Ticker / Symbol <span class="text-cyan-400">(Auto-fills on match)</span>
                </label>
                <div class="flex gap-1.5">
                  <input
                    type="text"
                    [ngModel]="draft.ticker"
                    (ngModelChange)="onTickerInputChange($event)"
                    placeholder="e.g. IOT, MSFT, BTC"
                    class="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-bold uppercase text-white focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    (click)="selectAndAutoFillTicker(draft.ticker)"
                    title="Auto-fill fields for this ticker"
                    class="rounded-lg border border-cyan-500/40 bg-cyan-500/15 hover:bg-cyan-500/25 px-2.5 text-xs font-bold text-cyan-300 transition shrink-0"
                  >
                    Fill
                  </button>
                </div>
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-400 mb-1">Company / Network Name</label>
                <input
                  type="text"
                  [(ngModel)]="draft.name"
                  placeholder="e.g. Samsara Inc."
                  class="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-400 mb-1">Current Price (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  [(ngModel)]="draft.currentPrice"
                  class="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label class="block text-xs font-semibold text-slate-400 mb-1">Sector Summary Tag</label>
                <input
                  type="text"
                  [(ngModel)]="draft.sectorTag"
                  placeholder="e.g. Connected Operations Cloud"
                  class="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <!-- 4 F-L-I-P Pillars Grid -->
            <div class="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <!-- 1. F — Financials -->
              <div class="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                <div class="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <span class="text-sm font-bold text-white">1. F — Financials (Survival Runway)</span>
                  <span
                    class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    [ngClass]="
                      livePreviewEval()?.fPass
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    "
                  >
                    {{ livePreviewEval()?.fPass ? 'GREEN LIGHT' : 'RED LIGHT' }}
                  </span>
                </div>

                @if (draft.assetClass === 'STOCK') {
                  <div class="mt-3 grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs text-slate-400 mb-1">Cash on Hand ($B)</label>
                      <input
                        type="number"
                        step="0.1"
                        [(ngModel)]="draft.flip.cashBillions"
                        class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-sm text-white"
                      />
                    </div>
                    <div>
                      <label class="block text-xs text-slate-400 mb-1">Total Debt ($B)</label>
                      <input
                        type="number"
                        step="0.1"
                        [(ngModel)]="draft.flip.totalDebtBillions"
                        class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-sm text-white"
                      />
                    </div>
                  </div>
                  <label class="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      [(ngModel)]="draft.flip.positiveFreeCashFlow"
                      class="h-4 w-4 rounded border-slate-600 text-emerald-500"
                    />
                    Positive Free Cash Flow / Self-Funding Survival Runway ("No begging for capital")
                  </label>
                } @else {
                  <div class="mt-3 grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs text-slate-400 mb-1">TVL / Treasury Runway ($B)</label>
                      <input
                        type="number"
                        step="0.1"
                        [(ngModel)]="draft.flip.tvlOrTreasuryBillions"
                        class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-sm text-white"
                      />
                    </div>
                    <div>
                      <label class="block text-xs text-slate-400 mb-1">Annual Token Emission (%)</label>
                      <input
                        type="number"
                        step="0.05"
                        [(ngModel)]="draft.flip.annualEmissionRatePercent"
                        class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-sm text-white"
                      />
                    </div>
                  </div>
                  <label class="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      [(ngModel)]="draft.flip.emissionSustainable"
                      class="h-4 w-4 rounded border-slate-600 text-emerald-500"
                    />
                    Token Emission Sustainable (&le;4% annual dilution, strong fee burn / liquidity)
                  </label>
                }

                <div class="mt-3">
                  <label class="block text-xs text-slate-400 mb-1">Financial Survival Notes</label>
                  <input
                    type="text"
                    [(ngModel)]="draft.flip.financialNotes"
                    class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200"
                  />
                </div>
              </div>

              <!-- 2. L — Leadership -->
              <div class="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                <div class="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <span class="text-sm font-bold text-white">2. L — Leadership (Skin in the Game)</span>
                  <span
                    class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    [ngClass]="
                      livePreviewEval()?.lPass
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    "
                  >
                    {{ livePreviewEval()?.lPass ? 'GREEN LIGHT' : 'RED LIGHT' }}
                  </span>
                </div>

                <div class="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs text-slate-400 mb-1">Insider / Team Ownership (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      [(ngModel)]="draft.flip.insiderOwnershipPercent"
                      class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-sm text-white"
                    />
                  </div>
                  <div class="flex flex-col justify-end gap-2">
                    <label class="flex items-center gap-2 text-xs font-semibold text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        [(ngModel)]="draft.flip.founderLedOrAligned"
                        class="h-4 w-4 rounded border-slate-600 text-emerald-500"
                      />
                      Founder-Led / Decentralized Core
                    </label>
                    <label class="flex items-center gap-2 text-xs font-semibold text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        [(ngModel)]="draft.flip.leadershipPass"
                        class="h-4 w-4 rounded border-slate-600 text-emerald-500"
                      />
                      Passes Long-Term Alignment Audit
                    </label>
                  </div>
                </div>

                <div class="mt-3">
                  <label class="block text-xs text-slate-400 mb-1">Leadership &amp; Capital Allocation Notes</label>
                  <input
                    type="text"
                    [(ngModel)]="draft.flip.leadershipNotes"
                    class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200"
                  />
                </div>
              </div>

              <!-- 3. I — Industry (Tuesday-to-Wednesday Test) -->
              <div class="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                <div class="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <span class="text-sm font-bold text-white">3. I — Industry ("Tuesday-to-Wednesday" Test)</span>
                  <span
                    class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    [ngClass]="
                      livePreviewEval()?.iPass
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    "
                  >
                    {{ livePreviewEval()?.iPass ? 'GREEN LIGHT' : 'RED LIGHT' }}
                  </span>
                </div>

                <div class="mt-3">
                  <label class="block text-xs text-slate-400 mb-1">Mission-Critical Infrastructure Category</label>
                  <select
                    [(ngModel)]="draft.flip.industryCategory"
                    class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
                  >
                    @for (cat of infrastructureCategories; track cat) {
                      <option [value]="cat">{{ cat }}</option>
                    }
                  </select>
                </div>

                <label class="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    [(ngModel)]="draft.flip.tuesdayToWednesdayPass"
                    class="h-4 w-4 rounded border-slate-600 text-emerald-500"
                  />
                  Mandatory Test: "Would the world notice on Wednesday if it disappeared on Tuesday?"
                </label>

                <div class="mt-3">
                  <label class="block text-xs text-slate-400 mb-1">Tuesday-to-Wednesday Impact Proof</label>
                  <input
                    type="text"
                    [(ngModel)]="draft.flip.industryNotes"
                    class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200"
                  />
                </div>
              </div>

              <!-- 4. P — Position, Market Cap Dominance & Profitability -->
              <div class="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                <div class="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <span class="text-sm font-bold text-white">4. P — Position, Market Cap Dominance &amp; Moat</span>
                  <span
                    class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    [ngClass]="
                      livePreviewEval()?.pPass
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    "
                  >
                    {{ livePreviewEval()?.pPass ? 'GREEN LIGHT' : 'RED LIGHT' }}
                  </span>
                </div>

                <div class="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs text-slate-400 mb-1">
                      Candidate {{ draft.assetClass === 'CRYPTO' ? 'FDV / Market Cap ($B)' : 'Market Cap ($B)' }}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      [(ngModel)]="draft.flip.candidateMarketCapBillions"
                      class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-sm font-bold text-white"
                    />
                  </div>
                  <div class="flex flex-col justify-end gap-1.5">
                    <label class="flex items-center gap-2 text-xs font-semibold text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        [(ngModel)]="draft.flip.profitableOrClearPath"
                        class="h-4 w-4 rounded border-slate-600 text-emerald-500"
                      />
                      Profitable / Clear Path to Profit
                    </label>
                    <label class="flex items-center gap-2 text-xs font-semibold text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        [(ngModel)]="draft.flip.dominantTier1MoatOverride"
                        class="h-4 w-4 rounded border-slate-600 text-emerald-500"
                      />
                      Holds Dominant Tier-1 Monopoly/Duopoly Moat
                    </label>
                  </div>
                </div>

                <!-- Up to 3 Top Sector Competitors Market Cap Check -->
                <div class="mt-3">
                  <span class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Top 3 Sector Competitors Market Cap Check ($B)
                  </span>
                  <div class="grid grid-cols-3 gap-2">
                    @for (comp of draft.flip.competitors; track $index; let i = $index) {
                      <div class="rounded-lg border border-slate-800 bg-slate-900 p-2">
                        <input
                          type="text"
                          [(ngModel)]="comp.ticker"
                          placeholder="Peer Ticker"
                          class="w-full bg-transparent text-xs font-bold uppercase text-amber-300 focus:outline-none"
                        />
                        <input
                          type="number"
                          step="1"
                          [(ngModel)]="comp.marketCapBillions"
                          placeholder="Cap $B"
                          class="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-xs text-white"
                        />
                      </div>
                    }
                  </div>
                </div>

                @if (livePreviewEval()?.isCompetitor10xLarger && livePreviewEval()?.largestCompetitor) {
                  <div class="mt-2.5 rounded-lg border border-rose-500/60 bg-rose-500/20 px-3 py-2 text-xs font-bold text-rose-200 flex items-center gap-2">
                    <lucide-icon name="alert-octagon" class="h-4 w-4 text-rose-400 shrink-0"></lucide-icon>
                    <span>
                      NOT #1 LEADER — Competitor ({{ livePreviewEval()!.largestCompetitor!.ticker }}: \${{ livePreviewEval()!.largestCompetitor!.marketCapBillions }}B) is {{ livePreviewEval()!.competitorSizeRatio }}x Larger! (Stop "Redrawing the Circle")
                    </span>
                  </div>
                }

                <div class="mt-3">
                  <label class="block text-xs text-slate-400 mb-1">Competitive Moat Description</label>
                  <input
                    type="text"
                    [(ngModel)]="draft.flip.moatDescription"
                    class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200"
                  />
                </div>
              </div>
            </div>

            <!-- Save / Cancel Footer -->
            <div class="mt-5 flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
              <button
                type="button"
                (click)="cancelEdit()"
                class="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                (click)="saveCandidateDraft()"
                class="rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2 text-xs font-bold text-white shadow-lg"
              >
                Save F-L-I-P Scorecard
              </button>
            </div>
          }
        </div>
      }

      <!-- Candidate Cards Grid -->
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        @for (item of filteredEvaluations(); track item.candidate.id) {
          <div
            class="flex flex-col justify-between rounded-2xl border p-4 shadow-xl transition"
            [ngClass]="
              item.evaluation.allGreen
                ? 'border-slate-800 bg-slate-900/90 hover:border-emerald-500/40'
                : 'border-rose-500/30 bg-slate-900/75 hover:border-rose-500/50'
            "
          >
            <div>
              <!-- Card Top Header -->
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="text-lg font-black tracking-tight text-white">{{ item.candidate.ticker }}</span>
                    <span
                      class="rounded px-2 py-0.5 text-[10px] font-bold uppercase"
                      [ngClass]="
                        item.candidate.assetClass === 'CRYPTO'
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                      "
                    >
                      {{ item.candidate.assetClass }}
                    </span>
                    @if (item.candidate.inActivePortfolio) {
                      <span class="rounded bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        IN PORTFOLIO
                      </span>
                    }
                  </div>
                  <div class="text-xs font-semibold text-slate-300">{{ item.candidate.name }}</div>
                  <div class="text-[11px] text-slate-400 truncate max-w-[230px]">{{ item.candidate.sectorTag }}</div>
                </div>

                <div class="text-right">
                  <div class="font-mono text-sm font-bold text-white">
                    \${{ item.candidate.currentPrice.toLocaleString() }}
                  </div>
                  <div class="font-mono text-[11px] text-slate-400">
                    Cap: \${{ item.candidate.flip.candidateMarketCapBillions }}B
                  </div>
                </div>
              </div>

              <!-- Qualification Status Badge + 4 F-L-I-P Lights -->
              <div class="mt-3 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2">
                <div class="flex items-center gap-1.5">
                  @for (pillar of [
                    { letter: 'F', pass: item.evaluation.fPass, title: item.evaluation.fReason },
                    { letter: 'L', pass: item.evaluation.lPass, title: item.evaluation.lReason },
                    { letter: 'I', pass: item.evaluation.iPass, title: item.evaluation.iReason },
                    { letter: 'P', pass: item.evaluation.pPass, title: item.evaluation.pReason }
                  ]; track pillar.letter) {
                    <span
                      [title]="pillar.title"
                      class="flex h-7 w-7 items-center justify-center rounded-lg border font-mono text-xs font-black transition"
                      [ngClass]="
                        pillar.pass
                          ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300 shadow-sm shadow-emerald-950'
                          : 'border-rose-500/50 bg-rose-500/20 text-rose-300'
                      "
                    >
                      {{ pillar.letter }}
                    </span>
                  }
                </div>

                @if (item.evaluation.allGreen) {
                  <span class="rounded-full bg-emerald-500/15 border border-emerald-500/40 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    BUY LIST QUALIFIED
                  </span>
                } @else {
                  <span class="rounded-full bg-rose-500/15 border border-rose-500/40 px-2.5 py-0.5 text-[10px] font-bold text-rose-300">
                    DISQUALIFIED ({{ item.evaluation.disqualifyingLetters.join(', ') }})
                  </span>
                }
              </div>

              <!-- Competitor 10x+ Red Flag Warning Banner -->
              @if (item.evaluation.isCompetitor10xLarger && item.evaluation.largestCompetitor) {
                <div class="mt-2.5 rounded-xl border border-rose-500/60 bg-rose-950/40 p-2.5 text-[11px] text-rose-200">
                  <div class="flex items-center gap-1.5 font-extrabold text-rose-300">
                    <lucide-icon name="alert-triangle" class="h-3.5 w-3.5 shrink-0"></lucide-icon>
                    <span>NOT #1 LEADER — Competitor is 10x+ Larger</span>
                  </div>
                  <p class="mt-0.5 text-rose-200/90">
                    {{ item.evaluation.largestCompetitor.ticker }} (\${{ item.evaluation.largestCompetitor.marketCapBillions }}B) is
                    <strong class="underline">{{ item.evaluation.competitorSizeRatio }}x larger</strong> than {{ item.candidate.ticker }} (\${{ item.candidate.flip.candidateMarketCapBillions }}B).
                  </p>
                </div>
              } @else if (item.evaluation.largestCompetitor) {
                <div class="mt-2.5 rounded-xl border border-slate-800/80 bg-slate-950/50 px-2.5 py-1.5 text-[11px] text-slate-300 flex items-center justify-between">
                  <span>Top Peer: <strong>{{ item.evaluation.largestCompetitor.ticker }}</strong> (\${{ item.evaluation.largestCompetitor.marketCapBillions }}B)</span>
                  <span class="font-mono text-emerald-400 font-semibold">
                    {{ item.evaluation.isNumberOneLeader ? '#1 Sector Leader' : 'Peer Ratio: ' + item.evaluation.competitorSizeRatio + 'x' }}
                  </span>
                </div>
              }

              <!-- Pillar Bullet Reasons -->
              <ul class="mt-3 space-y-1.5 text-[11px] text-slate-300">
                <li class="flex items-start gap-1.5">
                  <span class="font-bold" [ngClass]="item.evaluation.fPass ? 'text-emerald-400' : 'text-rose-400'">F:</span>
                  <span class="line-clamp-1">{{ item.candidate.flip.financialNotes }}</span>
                </li>
                <li class="flex items-start gap-1.5">
                  <span class="font-bold" [ngClass]="item.evaluation.lPass ? 'text-emerald-400' : 'text-rose-400'">L:</span>
                  <span class="line-clamp-1">{{ item.candidate.flip.leadershipNotes }}</span>
                </li>
                <li class="flex items-start gap-1.5">
                  <span class="font-bold" [ngClass]="item.evaluation.iPass ? 'text-emerald-400' : 'text-rose-400'">I:</span>
                  <span class="line-clamp-1">{{ item.candidate.flip.industryCategory }}</span>
                </li>
                <li class="flex items-start gap-1.5">
                  <span class="font-bold" [ngClass]="item.evaluation.pPass ? 'text-emerald-400' : 'text-rose-400'">P:</span>
                  <span class="line-clamp-1">{{ item.candidate.flip.moatDescription }}</span>
                </li>
              </ul>
            </div>

            <!-- Card Action Footer: Gatekeeper Lock + Edit + Battle -->
            <div class="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  (click)="editCandidate(item.candidate)"
                  class="rounded-lg border border-slate-700 bg-slate-800/90 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-slate-500 hover:text-white transition"
                >
                  Edit F-L-I-P
                </button>
                <button
                  type="button"
                  (click)="sendToBattle(item.candidate.id)"
                  title="Pit in A-vs-B Battle Mode"
                  class="rounded-lg border border-slate-700 bg-slate-800/90 px-2 py-1.5 text-[11px] font-semibold text-amber-300 hover:border-amber-400 transition"
                >
                  vs. Battle
                </button>
              </div>

              <!-- Gatekeeper Lock Promote Button -->
              @if (item.candidate.inActivePortfolio) {
                <span class="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1.5 text-[11px] font-bold text-emerald-300">
                  <lucide-icon name="shield-check" class="h-3.5 w-3.5"></lucide-icon>
                  Active Slot
                </span>
              } @else {
                <button
                  type="button"
                  [disabled]="!item.evaluation.allGreen || !store.hasOpenSlot()"
                  (click)="promoteToPortfolio(item.candidate.id)"
                  class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold transition"
                  [ngClass]="
                    item.evaluation.allGreen && store.hasOpenSlot()
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950 cursor-pointer'
                      : 'bg-slate-800/80 border border-slate-700/80 text-slate-500 cursor-not-allowed'
                  "
                  [title]="
                    !item.evaluation.allGreen
                      ? 'Gatekeeper Locked: Must pass all 4 F-L-I-P lights first'
                      : !store.hasOpenSlot()
                        ? 'All allowed portfolio slots are currently full'
                        : 'Promote to Active Portfolio with 20% initial entry'
                  "
                >
                  <lucide-icon
                    [name]="item.evaluation.allGreen && store.hasOpenSlot() ? 'unlock' : 'lock'"
                    class="h-3.5 w-3.5"
                  ></lucide-icon>
                  {{ item.evaluation.allGreen ? 'Promote to Portfolio' : 'Gatekeeper Locked' }}
                </button>
              }
            </div>
          </div>
        }
      </div>
    </section>
  `,
})
export class FlipScreenerComponent {
  readonly store = inject(PortfolioStoreService);
  readonly lookup = inject(AssetLookupService);

  readonly assetFilter = signal<'ALL' | 'STOCK' | 'CRYPTO'>('ALL');
  readonly editingCandidate = signal<CandidateAsset | null>(null);
  readonly isNewCandidate = signal<boolean>(false);
  readonly feedbackMessage = signal<string>('');

  // Search & Auto-Fill Signals
  readonly searchQuery = signal<string>('');
  readonly searchSuggestions = signal<SearchSuggestionItem[]>([]);
  readonly isLookingUp = signal<boolean>(false);
  readonly autoFillSourceLabel = signal<string>('');

  readonly quickPresetTickers = INSTITUTIONAL_ASSET_DIRECTORY.slice(0, 10);

  readonly infrastructureCategories: InfrastructureCategory[] = [
    'AI & Compute Infrastructure',
    'Cloud & Hyperscale Backbone',
    'Semiconductors & Foundry',
    'Energy & Grid Infrastructure',
    'Defense & Aerospace Systems',
    'L1 Blockchain Settlement & Smart Contracts',
    'Digital Store of Value / Monetary Network',
    'Consumer Hardware & Ecosystem',
    'E-Commerce & Logistics Network',
    'Discretionary / Non-Critical Consumer',
  ];

  readonly filteredEvaluations = computed(() => {
    const filter = this.assetFilter();
    const all = this.store.candidateEvaluations();
    if (filter === 'ALL') return all;
    return all.filter((item) => item.candidate.assetClass === filter);
  });

  readonly livePreviewEval = computed(() => {
    const draft = this.editingCandidate();
    if (!draft) return null;
    return evaluateFlipScorecard(draft.assetClass, draft.flip);
  });

  private existingAsProfiles(): AssetLookupProfile[] {
    return this.store.candidates().map((c) => ({
      ticker: c.ticker,
      name: c.name,
      assetClass: c.assetClass,
      currentPrice: c.currentPrice,
      sectorTag: c.sectorTag,
      flip: structuredClone(c.flip),
      intrinsicValueEstimate: c.tvod.intrinsicValueEstimate,
      sourceLabel: 'Existing Watchlist Scorecard',
    }));
  }

  onSearchQueryChange(query: string): void {
    this.searchQuery.set(query);
    const localMatches = this.lookup.searchLocalDirectory(query, this.existingAsProfiles());
    this.searchSuggestions.set(localMatches);

    // If user typed 2+ chars and few local matches exist, also query live remote search
    if (query.trim().length >= 2 && localMatches.length < 3) {
      this.lookup.searchRemoteAssets(query).then((remote) => {
        if (this.searchQuery() !== query) return;
        const merged = [...localMatches];
        for (const r of remote) {
          if (!merged.some((m) => m.ticker === r.ticker)) {
            merged.push(r);
          }
        }
        this.searchSuggestions.set(merged.slice(0, 9));
      });
    }
  }

  onTickerInputChange(newTicker: string): void {
    const draft = this.editingCandidate();
    if (!draft) return;
    draft.ticker = newTicker;
    this.editingCandidate.set({ ...draft });

    // If the typed ticker matches an exact preset in our directory (like IOT, MSFT, PLTR, TSLA, SOL)
    // and company name is still empty, auto-fill immediately!
    const clean = (newTicker || '').trim().toUpperCase();
    if (clean.length >= 2 && !draft.name.trim()) {
      const exactPreset = INSTITUTIONAL_ASSET_DIRECTORY.find((p) => p.ticker === clean);
      if (exactPreset) {
        this.applyProfileToDraft(exactPreset);
      }
    }
  }

  async triggerLookupFromQuery(): Promise<void> {
    const q = this.searchQuery().trim() || this.editingCandidate()?.ticker?.trim() || '';
    if (!q) return;
    await this.selectAndAutoFillTicker(q);
  }

  async selectAndAutoFillTicker(
    tickerOrQuery: string,
    suggestion?: SearchSuggestionItem
  ): Promise<void> {
    this.isLookingUp.set(true);
    try {
      const profile = await this.lookup.resolveFullAssetProfile(
        suggestion ? suggestion.ticker : tickerOrQuery,
        this.existingAsProfiles()
      );
      if (profile) {
        if (suggestion && !suggestion.isDirectoryPreset && suggestion.name) {
          profile.name = suggestion.name;
          profile.assetClass = suggestion.assetClass;
          profile.sectorTag = suggestion.sectorTag;
        }
        this.applyProfileToDraft(profile);
        this.searchSuggestions.set([]);
        this.searchQuery.set(`${profile.ticker} — ${profile.name}`);
      }
    } finally {
      this.isLookingUp.set(false);
    }
  }

  private applyProfileToDraft(profile: AssetLookupProfile): void {
    const currentDraft = this.editingCandidate();
    if (!currentDraft) return;

    const clonedFlip = structuredClone(profile.flip);
    while (clonedFlip.competitors.length < 3) {
      clonedFlip.competitors.push({ name: '', ticker: '', marketCapBillions: 0 });
    }

    this.autoFillSourceLabel.set(profile.sourceLabel);
    this.editingCandidate.set({
      ...currentDraft,
      ticker: profile.ticker,
      name: profile.name,
      assetClass: profile.assetClass,
      currentPrice: profile.currentPrice,
      sectorTag: profile.sectorTag,
      flip: clonedFlip,
      tvod: {
        ...currentDraft.tvod,
        intrinsicValueEstimate: profile.intrinsicValueEstimate || profile.currentPrice,
      },
    });
  }

  openNewCandidateForm(): void {
    const blankCompetitors: CompetitorPeer[] = [
      { name: 'Competitor 1', ticker: 'PEER1', marketCapBillions: 150 },
      { name: 'Competitor 2', ticker: 'PEER2', marketCapBillions: 80 },
      { name: 'Competitor 3', ticker: 'PEER3', marketCapBillions: 40 },
    ];
    this.isNewCandidate.set(true);
    this.searchQuery.set('');
    this.searchSuggestions.set([]);
    this.autoFillSourceLabel.set('');
    this.editingCandidate.set({
      id: `cand-${Date.now()}`,
      ticker: '',
      name: '',
      assetClass: 'STOCK',
      currentPrice: 100,
      sectorTag: 'Mission-Critical Infrastructure',
      inActivePortfolio: false,
      createdAt: new Date().toISOString(),
      flip: {
        cashBillions: 25,
        totalDebtBillions: 10,
        positiveFreeCashFlow: true,
        tvlOrTreasuryBillions: 20,
        annualEmissionRatePercent: 1.5,
        emissionSustainable: true,
        financialNotes: 'Strong liquidity and positive free cash flow runway.',
        founderLedOrAligned: true,
        insiderOwnershipPercent: 5.0,
        leadershipNotes: 'Founder-led executive team with high insider skin in the game.',
        leadershipPass: true,
        industryCategory: 'AI & Compute Infrastructure',
        tuesdayToWednesdayPass: true,
        industryNotes: 'Enterprise operations would halt Wednesday if it disappeared Tuesday.',
        candidateMarketCapBillions: 500,
        competitors: blankCompetitors,
        dominantTier1MoatOverride: true,
        moatDescription: '#1 category leader with high switching costs.',
        profitableOrClearPath: true,
      },
      tvod: {
        thesisIntact: true,
        thesisNotes: 'All 4 F-L-I-P pillars verified.',
        intrinsicValueEstimate: 120,
        valuationDetachedMultiple: 0.83,
        valuationFlagged: false,
        valuationNotes: 'Reasonable multiple vs intrinsic value.',
        betterOpportunityCandidateId: null,
        opportunityNotes: '',
        principalTrimmedUsd: 0,
        lastTrimTimestamp: null,
      },
    });
  }

  editCandidate(candidate: CandidateAsset): void {
    const cloned = structuredClone(candidate);
    while (cloned.flip.competitors.length < 3) {
      cloned.flip.competitors.push({ name: '', ticker: '', marketCapBillions: 0 });
    }
    this.isNewCandidate.set(false);
    this.searchQuery.set('');
    this.searchSuggestions.set([]);
    this.autoFillSourceLabel.set('');
    this.editingCandidate.set(cloned);
  }

  setDraftAssetClass(assetClass: AssetClass): void {
    const draft = this.editingCandidate();
    if (!draft) return;
    draft.assetClass = assetClass;
    if (assetClass === 'CRYPTO' && draft.flip.industryCategory === 'AI & Compute Infrastructure') {
      draft.flip.industryCategory = 'L1 Blockchain Settlement & Smart Contracts';
    }
    this.editingCandidate.set({ ...draft });
  }

  saveCandidateDraft(): void {
    const draft = this.editingCandidate();
    if (!draft || !draft.ticker.trim()) {
      this.feedbackMessage.set('Please enter a valid Ticker symbol before saving.');
      return;
    }
    draft.ticker = draft.ticker.trim().toUpperCase();
    draft.name = draft.name.trim() || draft.ticker;
    this.store.addOrUpdateCandidate(draft);
    this.feedbackMessage.set(`Saved F-L-I-P scorecard for ${draft.ticker} (${draft.name}).`);
    this.editingCandidate.set(null);
  }

  cancelEdit(): void {
    this.editingCandidate.set(null);
  }

  promoteToPortfolio(candidateId: string): void {
    const res = this.store.promoteCandidateToPortfolio(candidateId);
    this.feedbackMessage.set(res.message);
  }

  sendToBattle(candidateId: string): void {
    this.store.battleModeOpen.set(true);
    if (this.store.battleCandidateAId() === candidateId) return;
    this.store.battleCandidateBId.set(candidateId);
  }
}
