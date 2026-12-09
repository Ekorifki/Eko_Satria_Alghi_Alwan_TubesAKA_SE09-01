import { useMemo, useRef, useState } from 'react';
import {
  ArrowDownUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cpu,
  GitCompare,
  Layers,
  Play,
  Search,
  X,
} from 'lucide-react';
import {
  CatalogSorter,
  InsertionSortStrategy,
  MergeSortStrategy,
  type SortStrategy,
} from '../algorithms';
import type {
  AlgorithmId,
  NetflixShow,
  ScenarioType,
  SortOrder,
  SortResult,
} from '../types/netflix';
import {
  SCENARIO_META,
  generateScenarioData,
  prepareSampleData,
} from '../utils/datasetGenerator';
import { MetricCard } from './MetricCard';

interface CatalogTabProps {
  dataset: NetflixShow[];
  isLoadingDataset?: boolean;
}

const ITEMS_PER_PAGE = 20;
const QUICK_SAMPLE_SIZES = [100, 500, 1000, 2500, 5000, 8807];
const SKELETON_ROWS = Array.from({ length: 8 }, (_, idx) => idx);

export function CatalogTab({
  dataset,
  isLoadingDataset = false,
}: CatalogTabProps) {
  const strategiesRef = useRef<Record<AlgorithmId, SortStrategy>>({
    insertion: new InsertionSortStrategy(),
    merge: new MergeSortStrategy(),
  });
  const sorterRef = useRef<CatalogSorter>(
    new CatalogSorter(strategiesRef.current.merge)
  );

  const [selectedAlgorithm, setSelectedAlgorithm] =
    useState<AlgorithmId>('merge');
  const [order, setOrder] = useState<SortOrder>('desc');
  const [scenario, setScenario] = useState<ScenarioType>('average');
  const [sampleSize, setSampleSize] = useState<number>(1000);

  const [lastRun, setLastRun] = useState<{
    result: SortResult;
    algorithm: SortStrategy;
    order: SortOrder;
    scenario: ScenarioType;
    sampleSize: number;
    isBootstrapped: boolean;
  } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'Movie' | 'TV Show'>(
    'all'
  );
  const [currentPage, setCurrentPage] = useState(1);

  const activeStrategy = strategiesRef.current[selectedAlgorithm];

  const handleRunSort = () => {
    if (dataset.length === 0) return;

    const clampedSize = Math.max(1, Math.min(50000, Math.floor(sampleSize || 100)));
    setSampleSize(clampedSize);

    const strategy = strategiesRef.current[selectedAlgorithm];
    sorterRef.current.setStrategy(strategy);

    // 1. Siapkan sampel (sampling / bootstrap)
    const sample = prepareSampleData(dataset, clampedSize);
    // 2. Bentuk skenario (Best / Average / Worst)
    const preparedInput = generateScenarioData(sample, scenario, order);
    // 3. Eksekusi Strategy Pattern (performance.now() hanya di dalam strategy.sort)
    const result = sorterRef.current.sort(preparedInput, order);

    setLastRun({
      result,
      algorithm: strategy,
      order,
      scenario,
      sampleSize: clampedSize,
      isBootstrapped: clampedSize > dataset.length,
    });
    setCurrentPage(1);
  };

  const displayedData = lastRun ? lastRun.result.sortedData : dataset;

  const filteredData = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q && typeFilter === 'all') {
      return displayedData;
    }

    return displayedData.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.listed_in.toLowerCase().includes(q) ||
        String(item.release_year).includes(q)
      );
    });
  }, [displayedData, searchQuery, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredData.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredData, safePage]);

  const complexityForCurrentScenario = lastRun
    ? lastRun.algorithm.complexity[lastRun.scenario]
    : activeStrategy.complexity[scenario];

  const complexitySpace = lastRun
    ? lastRun.algorithm.complexity.space
    : activeStrategy.complexity.space;

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <section className="rounded-lg border border-border-subtle bg-surface p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-border-subtle">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">
              Konfigurasi Pengurutan
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Pilih strategi algoritma, arah urutan tahun rilis, ukuran sampel, dan skenario input.
            </p>
          </div>
          <span className="font-mono text-[11px] text-ink-subtle">
            Strategy: {activeStrategy.name} ({activeStrategy.paradigm})
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 items-end">
          {/* Algoritma */}
          <div className="space-y-1.5 min-w-0">
            <span
              id="algorithm-group-label"
              className="block text-[11px] font-medium uppercase tracking-wider text-ink-muted"
            >
              Algoritma
            </span>
            <div
              role="group"
              aria-labelledby="algorithm-group-label"
              className="grid grid-cols-2 gap-1.5 h-[46px] rounded-md border border-border-subtle bg-canvas p-1"
            >
              <button
                type="button"
                aria-pressed={selectedAlgorithm === 'insertion'}
                onClick={() => setSelectedAlgorithm('insertion')}
                className={`h-full rounded px-2.5 text-xs font-medium leading-tight flex flex-col items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70 ${
                  selectedAlgorithm === 'insertion'
                    ? 'bg-active-pill text-ink-primary'
                    : 'text-ink-muted hover:text-ink-primary'
                }`}
              >
                <span>Insertion</span>
                <span className="text-[10px] font-normal text-ink-subtle">
                  Iteratif
                </span>
              </button>
              <button
                type="button"
                aria-pressed={selectedAlgorithm === 'merge'}
                onClick={() => setSelectedAlgorithm('merge')}
                className={`h-full rounded px-2.5 text-xs font-medium leading-tight flex flex-col items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70 ${
                  selectedAlgorithm === 'merge'
                    ? 'bg-active-pill text-ink-primary'
                    : 'text-ink-muted hover:text-ink-primary'
                }`}
              >
                <span>Merge</span>
                <span className="text-[10px] font-normal text-ink-subtle">
                  Rekursif
                </span>
              </button>
            </div>
          </div>

          {/* Urutan */}
          <div className="space-y-1.5">
            <label
              htmlFor="catalog-order"
              className="block text-[11px] font-medium uppercase tracking-wider text-ink-muted"
            >
              Urutan Tahun Rilis
            </label>
            <div className="relative">
              <select
                id="catalog-order"
                value={order}
                onChange={(e) => setOrder(e.target.value as SortOrder)}
                className="w-full h-[46px] appearance-none rounded-md border border-border-subtle bg-canvas pl-3 pr-9 text-xs text-ink-primary focus:border-netflix focus:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70 cursor-pointer"
              >
                <option value="desc">Terbaru → Terlama (DESC)</option>
                <option value="asc">Terlama → Terbaru (ASC)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-ink-muted pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Skenario */}
          <div className="space-y-1.5">
            <label
              htmlFor="catalog-scenario"
              className="block text-[11px] font-medium uppercase tracking-wider text-ink-muted"
            >
              Skenario Data
            </label>
            <div className="relative">
              <select
                id="catalog-scenario"
                value={scenario}
                onChange={(e) => setScenario(e.target.value as ScenarioType)}
                className="w-full h-[46px] appearance-none rounded-md border border-border-subtle bg-canvas pl-3 pr-9 text-xs text-ink-primary focus:border-netflix focus:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70 cursor-pointer"
              >
                <option value="average">Average Case (Acak)</option>
                <option value="best">Best Case (Hampir Terurut)</option>
                <option value="worst">Worst Case (Terurut Terbalik)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-ink-muted pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Ukuran Sampel n */}
          <div className="space-y-1.5">
            <label
              htmlFor="catalog-size"
              className="block text-[11px] font-medium uppercase tracking-wider text-ink-muted"
            >
              Ukuran Sampel (n)
            </label>
            <input
              id="catalog-size"
              type="number"
              min={10}
              max={50000}
              step={50}
              value={sampleSize}
              onChange={(e) => setSampleSize(Number(e.target.value))}
              className="w-full h-[46px] rounded-md border border-border-subtle bg-canvas px-3 font-mono text-xs text-ink-primary tabular-nums focus:border-netflix focus:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70"
            />
          </div>
        </div>

        {/* Quick presets + Action */}
        <div className="mt-4 pt-4 border-t border-border-subtle flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-ink-subtle mr-1">Preset n:</span>
            {QUICK_SAMPLE_SIZES.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setSampleSize(preset)}
                className={`rounded border px-2.5 py-1.5 font-mono text-[11px] tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70 ${
                  sampleSize === preset
                    ? 'border-netflix bg-netflix/15 text-ink-primary'
                    : 'border-border-subtle bg-canvas text-ink-muted hover:border-border-hover hover:text-ink-primary'
                }`}
              >
                {preset.toLocaleString('id-ID')}
              </button>
            ))}
            {dataset.length > 0 && sampleSize > dataset.length && (
              <span className="ml-1 text-[11px] text-ink-muted">
                (bootstrap dari {dataset.length.toLocaleString('id-ID')} data asli)
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={isLoadingDataset || dataset.length === 0}
            onClick={handleRunSort}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-netflix hover:bg-netflix-hover disabled:opacity-40 disabled:cursor-not-allowed px-5 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Jalankan Pengurutan
          </button>
        </div>
      </section>

      {/* Screen-reader live status */}
      <div className="sr-only" aria-live="polite">
        {lastRun
          ? `Pengurutan selesai menggunakan ${lastRun.algorithm.name} untuk ${lastRun.sampleSize} data dalam ${lastRun.result.executionTimeMs.toFixed(4)} milidetik.`
          : ''}
      </div>

      {/* Real-time Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Waktu Eksekusi"
          value={
            lastRun
              ? `${lastRun.result.executionTimeMs.toFixed(4)} ms`
              : '— ms'
          }
          sublabel={
            lastRun
              ? `${lastRun.algorithm.name} (${lastRun.algorithm.paradigm})`
              : 'Tekan Jalankan Pengurutan untuk mengukur'
          }
          accent={Boolean(lastRun)}
          icon={<Clock className="w-4 h-4" />}
        />

        <MetricCard
          label="Jumlah Perbandingan"
          value={
            lastRun
              ? lastRun.result.comparisons.toLocaleString('id-ID')
              : '—'
          }
          sublabel={
            lastRun
              ? SCENARIO_META[lastRun.scenario].shortLabel
              : 'Total operasi perbandingan kunci'
          }
          icon={<GitCompare className="w-4 h-4" />}
        />

        <MetricCard
          label="Ukuran Data (n)"
          value={
            lastRun
              ? lastRun.sampleSize.toLocaleString('id-ID')
              : sampleSize.toLocaleString('id-ID')
          }
          sublabel={
            lastRun
              ? lastRun.isBootstrapped
                ? 'Mode Bootstrap (duplikasi data asli)'
                : 'Mode Sampling dari dataset asli'
              : `Dataset tersedia: ${dataset.length.toLocaleString('id-ID')} entri`
          }
          icon={<Layers className="w-4 h-4" />}
        />

        <MetricCard
          label="Kompleksitas Teoritis"
          value={complexityForCurrentScenario}
          sublabel={`Space: ${complexitySpace} · Best ${
            (lastRun ? lastRun.algorithm : activeStrategy).complexity.best
          } / Worst ${
            (lastRun ? lastRun.algorithm : activeStrategy).complexity.worst
          }`}
          icon={<Cpu className="w-4 h-4" />}
        />
      </section>

      {/* Catalog Table */}
      <section className="rounded-lg border border-border-subtle bg-surface overflow-hidden">
        <div className="p-4 border-b border-border-subtle flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-2">
            <ArrowDownUp className="w-4 h-4 text-netflix" />
            <h3 className="text-sm font-semibold text-ink-primary">
              {lastRun ? 'Hasil Pengurutan Katalog' : 'Pratinjau Katalog Netflix'}
            </h3>
            <span className="font-mono text-xs text-ink-subtle tabular-nums">
              {isLoadingDataset
                ? '(memuat...)'
                : `(${filteredData.length.toLocaleString('id-ID')} entri)`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative flex-1 sm:flex-initial min-w-0">
              <Search className="w-3.5 h-3.5 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="Cari judul, genre, atau tahun rilis"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari judul, genre, tahun..."
                className="w-full sm:w-60 rounded-md border border-border-subtle bg-canvas pl-8 pr-8 py-1.5 text-xs text-ink-primary placeholder:text-ink-subtle focus:border-netflix focus:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Hapus pencarian"
                  onClick={() => {
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded text-ink-subtle hover:text-ink-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Type Filter */}
            <div
              role="group"
              aria-label="Filter tipe tontonan"
              className="flex items-center gap-0.5 rounded-md border border-border-subtle bg-canvas p-0.5 text-xs"
            >
              {(['all', 'Movie', 'TV Show'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={typeFilter === t}
                  onClick={() => {
                    setTypeFilter(t);
                    setCurrentPage(1);
                  }}
                  className={`rounded px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70 ${
                    typeFilter === t
                      ? 'bg-active-pill text-ink-primary'
                      : 'text-ink-muted hover:text-ink-primary'
                  }`}
                >
                  {t === 'all' ? 'Semua' : t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-subtle bg-surface-alt text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                <th className="py-3 pl-4 pr-3 w-14">#</th>
                <th className="py-3 px-3">Judul</th>
                <th className="py-3 px-3 w-28">Tahun Rilis</th>
                <th className="py-3 px-3 w-28">Tipe</th>
                <th className="py-3 px-3">Kategori / Genre</th>
                <th className="py-3 pl-3 pr-4 w-32 text-right">Info</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/70 text-xs">
              {isLoadingDataset ? (
                SKELETON_ROWS.map((rowIdx) => (
                  <tr key={`skeleton-${rowIdx}`} className="animate-pulse motion-reduce:animate-none">
                    <td className="py-3.5 pl-4 pr-3">
                      <div className="h-3.5 w-6 rounded bg-active-pill/80" />
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="h-3.5 w-44 sm:w-56 rounded bg-active-pill/80" />
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="h-3.5 w-12 rounded bg-active-pill/80" />
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="h-5 w-16 rounded bg-active-pill/80" />
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="h-3.5 w-48 sm:w-64 rounded bg-active-pill/80" />
                    </td>
                    <td className="py-3.5 pl-3 pr-4">
                      <div className="ml-auto h-3.5 w-20 rounded bg-active-pill/80" />
                    </td>
                  </tr>
                ))
              ) : paginatedRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-ink-subtle"
                  >
                    {dataset.length === 0
                      ? 'Dataset belum dimuat. Unggah file netflix_titles.csv atau muat dataset simulasi.'
                      : 'Tidak ada judul yang cocok dengan pencarian Anda.'}
                  </td>
                </tr>
              ) : (
                paginatedRows.map((show, idx) => {
                  const rowNum = (safePage - 1) * ITEMS_PER_PAGE + idx + 1;
                  return (
                    <tr
                      key={`${show.id}-${rowNum}`}
                      className="hover:bg-row-hover transition-colors"
                    >
                      <td className="py-3 pl-4 pr-3 font-mono text-ink-subtle tabular-nums">
                        {rowNum}
                      </td>
                      <td
                        className="py-3 px-3 font-medium text-ink-primary max-w-xs truncate"
                        title={show.title}
                      >
                        {show.title}
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold text-ink-primary tabular-nums">
                        {show.release_year}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium border ${
                            show.type === 'Movie'
                              ? 'border-border-subtle bg-surface-hover text-ink-secondary'
                              : 'border-netflix/30 bg-netflix/10 text-[#DC2626] dark:text-[#FF6B73]'
                          }`}
                        >
                          {show.type}
                        </span>
                      </td>
                      <td
                        className="py-3 px-3 text-ink-muted max-w-sm truncate"
                        title={show.listed_in || undefined}
                      >
                        {show.listed_in || '—'}
                      </td>
                      <td className="py-3 pl-3 pr-4 text-right font-mono text-[11px] text-ink-subtle whitespace-nowrap">
                        {show.rating || '—'} · {show.duration || '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-4 py-3 border-t border-border-subtle bg-surface-alt flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
          <span className="text-ink-muted">
            Menampilkan{' '}
            <span className="font-mono text-ink-primary tabular-nums">
              {filteredData.length === 0
                ? 0
                : (safePage - 1) * ITEMS_PER_PAGE + 1}
              –{Math.min(safePage * ITEMS_PER_PAGE, filteredData.length)}
            </span>{' '}
            dari{' '}
            <span className="font-mono text-ink-primary tabular-nums">
              {filteredData.length.toLocaleString('id-ID')}
            </span>{' '}
            judul
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded border border-border-subtle bg-surface hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed px-2.5 py-1.5 text-xs text-ink-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <span className="font-mono text-ink-muted tabular-nums px-2">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded border border-border-subtle bg-surface hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed px-2.5 py-1.5 text-xs text-ink-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
