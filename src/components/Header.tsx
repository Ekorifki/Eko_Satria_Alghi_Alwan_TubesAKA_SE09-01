import { useRef, type ChangeEvent } from 'react';
import { BarChart3, Database, Film, Moon, Sun, Upload } from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';

export type ActiveTab = 'catalog' | 'benchmark';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  datasetCount: number;
  datasetSource: string | null;
  skippedRows: number;
  isLoadingDataset: boolean;
  onUploadCsv: (file: File) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Header({
  activeTab,
  onTabChange,
  datasetCount,
  datasetSource,
  skippedRows,
  isLoadingDataset,
  onUploadCsv,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onUploadCsv(file);
    }
    event.target.value = '';
  };

  return (
    <header className="border-b border-border-subtle bg-header-bg sticky top-0 z-30 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="mt-0.5 h-8 w-1 rounded-full bg-netflix shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-semibold tracking-tight text-ink-primary">
                  Netflix Catalog Sorter
                </h1>
                <span className="hidden sm:inline-flex items-center rounded border border-border-subtle bg-surface px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Tubes AKA
                </span>
              </div>
              <p className="text-xs text-ink-muted mt-0.5">
                Perbandingan Insertion Sort (Iteratif) vs Merge Sort (Rekursif) —{' '}
                <span className="font-mono text-ink-secondary">release_year</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2 rounded-md border border-border-subtle bg-surface px-3 py-1.5 text-xs">
              <Database className="w-3.5 h-3.5 text-netflix shrink-0" />
              {isLoadingDataset ? (
                <span className="text-ink-muted">Memuat dataset...</span>
              ) : datasetCount > 0 ? (
                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-medium text-ink-primary tabular-nums">
                    {datasetCount.toLocaleString('id-ID')}
                  </span>
                  <span className="text-ink-muted">judul</span>
                  {datasetSource && (
                    <span
                      className="hidden md:inline text-ink-subtle max-w-[180px] truncate"
                      title={
                        skippedRows > 0
                          ? `${datasetSource} (${skippedRows} baris invalid dilewati)`
                          : datasetSource
                      }
                    >
                      · {datasetSource}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-ink-muted">Belum ada dataset</span>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              aria-label="Unggah file CSV dataset Netflix"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-md border border-border-subtle bg-surface hover:bg-surface-hover hover:border-border-hover px-3 py-1.5 text-xs font-medium text-ink-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70"
            >
              <Upload className="w-3.5 h-3.5 text-ink-muted" />
              Upload CSV
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Aktifkan Light Mode'
                  : 'Aktifkan Dark Mode'
              }
              title={
                theme === 'dark'
                  ? 'Beralih ke Light Mode'
                  : 'Beralih ke Dark Mode'
              }
              className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-surface hover:bg-surface-hover hover:border-border-hover px-2.5 py-1.5 text-xs font-medium text-ink-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-600" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Tab navigation */}
        <nav
          className="flex items-center gap-6 -mb-px"
          role="tablist"
          aria-label="Navigasi Utama"
        >
          <button
            id="tab-catalog"
            type="button"
            role="tab"
            aria-selected={activeTab === 'catalog'}
            aria-controls="panel-catalog"
            onClick={() => onTabChange('catalog')}
            className={`inline-flex items-center gap-2 py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70 rounded-t ${
              activeTab === 'catalog'
                ? 'border-netflix text-ink-primary'
                : 'border-transparent text-ink-muted hover:text-ink-secondary'
            }`}
          >
            <Film className="w-4 h-4" />
            Katalog &amp; Live Sorting
          </button>

          <button
            id="tab-benchmark"
            type="button"
            role="tab"
            aria-selected={activeTab === 'benchmark'}
            aria-controls="panel-benchmark"
            onClick={() => onTabChange('benchmark')}
            className={`inline-flex items-center gap-2 py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70 rounded-t ${
              activeTab === 'benchmark'
                ? 'border-netflix text-ink-primary'
                : 'border-transparent text-ink-muted hover:text-ink-secondary'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Benchmark &amp; Grafik Analisis
          </button>
        </nav>
      </div>
    </header>
  );
}
