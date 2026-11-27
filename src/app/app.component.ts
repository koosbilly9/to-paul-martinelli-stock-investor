import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { AssetDetailDrawerComponent } from './components/asset-detail-drawer.component';
import { FlipScreenerComponent } from './components/flip-screener.component';
import { PortfolioAllocatorComponent } from './components/portfolio-allocator.component';
import { PriceSimulatorComponent } from './components/price-simulator.component';
import { PortfolioStoreService } from './services/portfolio-store.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    FlipScreenerComponent,
    PortfolioAllocatorComponent,
    PriceSimulatorComponent,
    AssetDetailDrawerComponent,
  ],
  template: `
    <div class="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-slate-950">
      <!-- Top Institutional Navigation & Action Header -->
      <header class="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
        <div class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <!-- Brand Identity -->
          <div class="flex items-center gap-3">
            <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-slate-950 shadow-lg shadow-emerald-950/60">
              <lucide-icon name="shield-check" class="h-6 w-6 stroke-[2.5]"></lucide-icon>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="text-[11px] font-black uppercase tracking-widest text-emerald-400">
                  Paul Martinelli Institutional Framework
                </span>
                <span class="hidden sm:inline-flex rounded-full bg-slate-800 border border-slate-700 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                  F-L-I-P · 20/80 + 7% Rule · T-V-O-D
                </span>
              </div>
              <h1 class="text-lg font-black tracking-tight text-white sm:text-xl">
                Conviction Screener &amp; 10-Asset Staged Position-Building Engine
              </h1>
            </div>
          </div>

          <!-- Module View Switcher & Global Actions (Cloudflare Live Sync, Export/Import JSON, Reset) -->
          <div class="flex flex-wrap items-center gap-2">
            <!-- View Mode Tabs -->
            <nav class="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs font-bold" aria-label="Dashboard Modules">
              <button
                type="button"
                (click)="store.activeTab.set('ALL')"
                class="rounded-lg px-3 py-1.5 transition"
                [ngClass]="store.activeTab() === 'ALL' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'"
              >
                All Modules
              </button>
              <button
                type="button"
                (click)="store.activeTab.set('SCREENER')"
                class="rounded-lg px-3 py-1.5 transition"
                [ngClass]="store.activeTab() === 'SCREENER' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'"
              >
                1. F-L-I-P Screener
              </button>
              <button
                type="button"
                (click)="store.activeTab.set('ALLOCATOR')"
                class="rounded-lg px-3 py-1.5 transition"
                [ngClass]="store.activeTab() === 'ALLOCATOR' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'"
              >
                2. 20/80 + 7% Engine
              </button>
              <button
                type="button"
                (click)="store.activeTab.set('SIMULATOR')"
                class="rounded-lg px-3 py-1.5 transition"
                [ngClass]="store.activeTab() === 'SIMULATOR' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'"
              >
                3. Simulator
              </button>
            </nav>

            <!-- Live Quote Sync via Reusable Cloudflare Worker -->
            <button
              type="button"
              [disabled]="store.isSyncingLiveQuotes()"
              (click)="store.syncLiveQuotesFromWorker()"
              class="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 px-3 py-2 text-xs font-bold text-cyan-300 transition"
              title="Fetch live stock & crypto quotes via Cloudflare Worker /api/quotes"
            >
              <lucide-icon name="refresh-cw" class="h-3.5 w-3.5" [ngClass]="store.isSyncingLiveQuotes() ? 'animate-spin' : ''"></lucide-icon>
              <span>{{ store.isSyncingLiveQuotes() ? 'Syncing...' : 'Sync Quotes' }}</span>
            </button>

            <!-- Export JSON -->
            <button
              type="button"
              (click)="downloadJsonExport()"
              class="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-slate-500 px-3 py-2 text-xs font-bold text-slate-200 transition"
              title="Export F-L-I-P & Portfolio state to JSON"
            >
              <lucide-icon name="download" class="h-3.5 w-3.5"></lucide-icon>
              <span>Export</span>
            </button>

            <!-- Import JSON -->
            <label
              class="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-slate-500 px-3 py-2 text-xs font-bold text-slate-200 transition cursor-pointer"
              title="Import F-L-I-P & Portfolio state from JSON"
            >
              <lucide-icon name="upload" class="h-3.5 w-3.5"></lucide-icon>
              <span>Import</span>
              <input type="file" accept=".json,application/json" (change)="onImportFile($event)" class="hidden" />
            </label>

            <!-- Reset Sample Data -->
            <button
              type="button"
              (click)="store.resetToSampleData()"
              class="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:border-amber-400 px-3 py-2 text-xs font-bold text-amber-300 transition"
              title="Reset to pre-loaded sample dataset (GOOGL, AMZN, RIVN, INTC, AAPL, BTC, ETH, NVDA)"
            >
              <lucide-icon name="rotate-ccw" class="h-3.5 w-3.5"></lucide-icon>
              <span>Reset Sample</span>
            </button>
          </div>
        </div>

        <!-- Status Notification Bar -->
        @if (store.syncStatusMessage() || headerNotice()) {
          <div class="border-t border-slate-800/80 bg-slate-900/95 px-4 py-1.5 text-xs text-slate-300">
            <div class="mx-auto flex max-w-[1440px] items-center justify-between">
              <span>{{ headerNotice() || store.syncStatusMessage() }}</span>
              <button
                type="button"
                (click)="clearNotices()"
                class="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>
          </div>
        }
      </header>

      <!-- Main Single-Page Dashboard Content -->
      <main class="mx-auto max-w-[1440px] space-y-8 px-4 py-6 sm:px-6">
        <!-- Module 1: F-L-I-P Screener & Battle Mode -->
        @if (store.activeTab() === 'ALL' || store.activeTab() === 'SCREENER') {
          <app-flip-screener></app-flip-screener>
        }

        <!-- Module 2: Concentration & Staged Position-Building Engine (Max 10 Assets) -->
        @if (store.activeTab() === 'ALL' || store.activeTab() === 'ALLOCATOR') {
          <app-portfolio-allocator></app-portfolio-allocator>
        }

        <!-- Module 3: Interactive "Punch in the Face" Price Simulator -->
        @if (store.activeTab() === 'ALL' || store.activeTab() === 'SIMULATOR') {
          <app-price-simulator></app-price-simulator>
        }
      </main>

      <!-- Module 3: Slide-Over T-V-O-D Exit & Tranche Ledger Drawer -->
      <app-asset-detail-drawer></app-asset-detail-drawer>

      <!-- Institutional Footer -->
      <footer class="mt-12 border-t border-slate-800/80 bg-slate-950 py-6 text-xs text-slate-400">
        <div class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div>
            <strong>Paul Martinelli F-L-I-P &amp; 20/80 + 7% Rule Dashboard</strong> · Educational &amp; analytical decision-support framework; not financial or investment advice.
          </div>
          <div class="flex items-center gap-3">
            <span>Auto-saved to browser <code>localStorage</code></span>
            <span>·</span>
            <button
              type="button"
              (click)="store.clearAllData()"
              class="text-rose-400 hover:underline font-semibold"
            >
              Clear All Positions
            </button>
          </div>
        </div>
      </footer>
    </div>
  `,
})
export class AppComponent {
  readonly store = inject(PortfolioStoreService);
  readonly headerNotice = signal<string>('');

  downloadJsonExport(): void {
    const json = this.store.exportPortfolioJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paul-martinelli-flip-portfolio-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.headerNotice.set('Exported portfolio and F-L-I-P screener JSON snapshot.');
  }

  onImportFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const res = this.store.importPortfolioJson(content);
      this.headerNotice.set(res.message);
      input.value = '';
    };
    reader.readAsText(file);
  }

  clearNotices(): void {
    this.headerNotice.set('');
    this.store.syncStatusMessage.set('');
  }
}
