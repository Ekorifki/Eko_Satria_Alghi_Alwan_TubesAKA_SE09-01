import { useRef, type ChangeEvent } from 'react';
import { BarChart3, Database, Film, Upload } from 'lucide-react';

export type ActiveTab = 'catalog' | 'benchmark';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  datasetCount: number;
  datasetSource: string | null;
  skippedRows: number;
  isLoadingDataset: boolean;
  onUploadCsv: (file: File) => void;
}

export function Header({
  activeTab,
  onTabChange,
  datasetCount,
  datasetSource,
  skippedRows,
  isLoadingDataset,
  onUploadCsv,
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
    <header className="border-b border-[#262626] bg-[#0A0A0A]/95 sticky top-0 z-30 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 h-8 w-1 rounded-full bg-[#E50914] shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-semibold tracking-tight text-[#F5F5F5]">
                  Netflix Catalog Sorter
                </h1>
                <span className="hidden sm:inline-flex items-center rounded border border-[#262626] bg-[#141414] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#A3A3A3]">
                  Tubes AKA
                </span>
              </div>
              <p className="text-xs text-[#A3A3A3] mt-0.5">
                Perbandingan Insertion Sort (Iteratif) vs Merge Sort (Rekursif) —{' '}
                <span className="font-mono text-[#D4D4D4]">release_year</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-md border border-[#262626] bg-[#141414] px-3 py-1.5 text-xs">
              <Database className="w-3.5 h-3.5 text-[#E50914] shrink-0" />
              {isLoadingDataset ? (
                <span className="text-[#A3A3A3]">Memuat dataset...</span>
              ) : datasetCount > 0 ? (
                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-medium text-[#F5F5F5] tabular-nums">
                    {datasetCount.toLocaleString('id-ID')}
                  </span>
                  <span className="text-[#A3A3A3]">judul</span>
                  {datasetSource && (
                    <span
                      className="hidden md:inline text-[#737373] max-w-[180px] truncate"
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
                <span className="text-[#A3A3A3]">Belum ada dataset</span>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-md border border-[#262626] bg-[#141414] hover:bg-[#1E1E1E] hover:border-[#3A3A3A] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#A3A3A3]" />
              Upload CSV
            </button>
          </div>
        </div>

        {/* Tab navigation */}
        <nav className="flex items-center gap-6 -mb-px" aria-label="Tabs">
          <button
            type="button"
            onClick={() => onTabChange('catalog')}
            className={`inline-flex items-center gap-2 py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'catalog'
                ? 'border-[#E50914] text-[#F5F5F5]'
                : 'border-transparent text-[#A3A3A3] hover:text-[#E5E5E5]'
            }`}
          >
            <Film className="w-4 h-4" />
            Katalog &amp; Live Sorting
          </button>

          <button
            type="button"
            onClick={() => onTabChange('benchmark')}
            className={`inline-flex items-center gap-2 py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'benchmark'
                ? 'border-[#E50914] text-[#F5F5F5]'
                : 'border-transparent text-[#A3A3A3] hover:text-[#E5E5E5]'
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
