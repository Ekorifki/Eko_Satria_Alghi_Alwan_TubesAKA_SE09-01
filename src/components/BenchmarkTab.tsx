import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Check,
  ChevronDown,
  Copy,
  Play,
  Plus,
  Square,
  X,
} from 'lucide-react';
import type {
  BenchmarkProgress,
  BenchmarkResultsByScenario,
  BenchmarkWorkerRequest,
  BenchmarkWorkerResponse,
  NetflixShow,
  ScenarioType,
  SortOrder,
} from '../types/netflix';
import { SCENARIO_META } from '../utils/datasetGenerator';
import { generateBenchmarkMarkdown } from '../utils/markdownExport';
import { BenchmarkChart } from './BenchmarkChart';
import type { ThemeMode } from '../hooks/useTheme';

interface BenchmarkTabProps {
  dataset: NetflixShow[];
  theme: ThemeMode;
}

const DEFAULT_PRESET_SIZES = [100, 250, 500, 750, 1000, 2500, 5000, 10000, 25000];
const SCENARIOS: ScenarioType[] = ['best', 'average', 'worst'];

function sortNumbersAsc(nums: number[]): number[] {
  const arr = nums.slice();
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
  return arr;
}

export function BenchmarkTab({ dataset, theme }: BenchmarkTabProps) {
  const workerRef = useRef<Worker | null>(null);

  const [availableSizes, setAvailableSizes] = useState<number[]>(
    DEFAULT_PRESET_SIZES
  );
  const [selectedSizes, setSelectedSizes] = useState<number[]>(
    DEFAULT_PRESET_SIZES
  );
  const [customSizeInput, setCustomSizeInput] = useState('');
  const [order, setOrder] = useState<SortOrder>('desc');

  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState<BenchmarkProgress | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [results, setResults] = useState<BenchmarkResultsByScenario | null>(
    null
  );
  const [lastRunOrder, setLastRunOrder] = useState<SortOrder>('desc');
  const [activeScenario, setActiveScenario] = useState<ScenarioType>('average');

  const [copiedMode, setCopiedMode] = useState<'all' | 'active' | null>(null);

  useEffect(() => {
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
    };
  }, []);

  const toggleSize = (size: number) => {
    setSelectedSizes((prev) => {
      if (prev.includes(size)) {
        return prev.filter((s) => s !== size);
      }
      return sortNumbersAsc([...prev, size]);
    });
  };

  const handleAddCustomSize = () => {
    const parsed = Number.parseInt(customSizeInput.trim(), 10);
    if (Number.isNaN(parsed) || parsed < 10 || parsed > 100000) {
      setErrorMessage('Masukkan ukuran kustom antara 10 hingga 100.000.');
      return;
    }
    setErrorMessage(null);

    if (!availableSizes.includes(parsed)) {
      setAvailableSizes((prev) => sortNumbersAsc([...prev, parsed]));
    }
    if (!selectedSizes.includes(parsed)) {
      setSelectedSizes((prev) => sortNumbersAsc([...prev, parsed]));
    }
    setCustomSizeInput('');
  };

  const handleRemoveCustomSize = (size: number) => {
    setAvailableSizes((prev) => prev.filter((s) => s !== size));
    setSelectedSizes((prev) => prev.filter((s) => s !== size));
  };

  const handleCancelBenchmark = () => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
    setIsRunning(false);
    setProgress(null);
  };

  const handleRunBenchmark = () => {
    if (dataset.length === 0) {
      setErrorMessage('Muat atau unggah dataset terlebih dahulu.');
      return;
    }

    if (selectedSizes.length < 2) {
      setErrorMessage(
        'Pilih minimal 2 ukuran data (disarankan minimal 6 ukuran) untuk membentuk grafik perbandingan.'
      );
      return;
    }

    setErrorMessage(null);
    setIsRunning(true);
    setProgress({
      completedSteps: 0,
      totalSteps: SCENARIOS.length * selectedSizes.length * 2,
      currentScenario: 'best',
      currentSize: selectedSizes[0],
      currentAlgorithm: 'Menyiapkan Web Worker...',
    });

    if (workerRef.current) {
      workerRef.current.terminate();
    }

    const worker = new Worker(
      new URL('../workers/benchmark.worker.ts', import.meta.url),
      { type: 'module' }
    );
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<BenchmarkWorkerResponse>) => {
      const msg = event.data;
      if (msg.type === 'PROGRESS') {
        setProgress(msg.payload);
      } else if (msg.type === 'COMPLETE') {
        setResults(msg.payload);
        setLastRunOrder(order);
        setIsRunning(false);
        setProgress(null);
        worker.terminate();
        workerRef.current = null;
      } else if (msg.type === 'ERROR') {
        setErrorMessage(msg.payload);
        setIsRunning(false);
        setProgress(null);
        worker.terminate();
        workerRef.current = null;
      }
    };

    worker.onerror = (err) => {
      setErrorMessage(`Web Worker error: ${err.message}`);
      setIsRunning(false);
      setProgress(null);
      worker.terminate();
      workerRef.current = null;
    };

    const request: BenchmarkWorkerRequest = {
      type: 'RUN_BENCHMARK',
      dataset,
      sizes: selectedSizes,
      order,
    };
    worker.postMessage(request);
  };

  const handleCopyMarkdown = async (mode: 'all' | 'active') => {
    if (!results) return;
    const markdown = generateBenchmarkMarkdown(
      results,
      lastRunOrder,
      mode === 'active' ? activeScenario : undefined
    );

    try {
      await navigator.clipboard.writeText(markdown);
      setCopiedMode(mode);
      window.setTimeout(() => setCopiedMode(null), 2200);
    } catch {
      setErrorMessage('Gagal menyalin ke clipboard. Periksa izin browser.');
    }
  };

  const progressPercent =
    progress && progress.totalSteps > 0
      ? Math.round((progress.completedSteps / progress.totalSteps) * 100)
      : 0;

  const activePoints = results ? results[activeScenario] : [];

  return (
    <div className="space-y-6">
      {/* Benchmark Config Card */}
      <section className="rounded-lg border border-border-subtle bg-surface p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-border-subtle">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">
              Konfigurasi Benchmark Otomatis (Web Worker)
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Menguji Insertion Sort vs Merge Sort pada 3 skenario (Best, Average, Worst) secara non-blocking.
            </p>
          </div>
          <span className="font-mono text-[11px] text-ink-subtle tabular-nums">
            {selectedSizes.length} ukuran terpilih · {selectedSizes.length * 3 * 2} eksekusi
          </span>
        </div>

        {/* Size Checklist */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              Ukuran Data Uji (n)
            </label>
            <button
              type="button"
              disabled={isRunning}
              onClick={() => {
                setAvailableSizes(DEFAULT_PRESET_SIZES);
                setSelectedSizes(DEFAULT_PRESET_SIZES);
              }}
              className="text-[11px] text-ink-muted hover:text-ink-primary underline underline-offset-2 cursor-pointer disabled:opacity-40 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70"
            >
              Reset Default
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {availableSizes.map((size) => {
              const checked = selectedSizes.includes(size);
              const isCustom = !DEFAULT_PRESET_SIZES.includes(size);
              return (
                <div
                  key={size}
                  className={`inline-flex items-center rounded-md border text-xs font-mono tabular-nums transition-colors ${
                    checked
                      ? 'border-netflix bg-netflix/15 text-ink-primary'
                      : 'border-border-subtle bg-canvas text-ink-muted'
                  }`}
                >
                  <label className="inline-flex items-center gap-2 px-2.5 py-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={isRunning}
                      onChange={() => toggleSize(size)}
                      className="accent-netflix w-3.5 h-3.5 cursor-pointer"
                    />
                    {size.toLocaleString('id-ID')}
                  </label>
                  {isCustom && !isRunning && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomSize(size)}
                      className="min-w-[28px] min-h-[28px] flex items-center justify-center rounded-r text-ink-subtle hover:text-ink-primary hover:bg-surface-hover cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70"
                      aria-label={`Hapus ukuran ${size}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Custom Size + Order + Run */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 items-end">
          {/* Custom Size Input */}
          <div className="space-y-1.5">
            <label
              htmlFor="custom-size-input"
              className="block text-[11px] font-medium uppercase tracking-wider text-ink-muted"
            >
              Tambah Ukuran Kustom
            </label>
            <div className="flex items-center gap-2">
              <input
                id="custom-size-input"
                type="number"
                min={10}
                max={100000}
                placeholder="mis. 15000 atau 20000"
                value={customSizeInput}
                disabled={isRunning}
                onChange={(e) => setCustomSizeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomSize();
                  }
                }}
                className="flex-1 min-w-0 h-[38px] rounded-md border border-border-subtle bg-canvas px-3 font-mono text-xs text-ink-primary placeholder:text-ink-subtle focus:border-netflix focus:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70 disabled:opacity-50"
              />
              <button
                type="button"
                disabled={isRunning || !customSizeInput.trim()}
                onClick={handleAddCustomSize}
                className="inline-flex h-[38px] items-center gap-1 rounded-md border border-border-subtle bg-canvas hover:bg-surface-hover disabled:opacity-40 px-3 text-xs font-medium text-ink-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah
              </button>
            </div>
          </div>

          {/* Target Order */}
          <div className="space-y-1.5">
            <label
              htmlFor="benchmark-order"
              className="block text-[11px] font-medium uppercase tracking-wider text-ink-muted"
            >
              Arah Pengurutan Target
            </label>
            <div className="relative">
              <select
                id="benchmark-order"
                value={order}
                disabled={isRunning}
                onChange={(e) => setOrder(e.target.value as SortOrder)}
                className="w-full h-[38px] appearance-none rounded-md border border-border-subtle bg-canvas pl-3 pr-9 text-xs text-ink-primary focus:border-netflix focus:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70 disabled:opacity-50 cursor-pointer"
              >
                <option value="desc">Terbaru → Terlama (DESC)</option>
                <option value="asc">Terlama → Terbaru (ASC)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-ink-muted pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Run / Cancel Button */}
          <div className="flex items-end">
            {isRunning ? (
              <button
                type="button"
                onClick={handleCancelBenchmark}
                className="w-full h-[38px] inline-flex items-center justify-center gap-2 rounded-md border border-netflix/60 bg-netflix/15 hover:bg-netflix/25 px-4 text-xs font-semibold text-[#DC2626] dark:text-[#FF6B73] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Batalkan Benchmark
              </button>
            ) : (
              <button
                type="button"
                disabled={dataset.length === 0 || selectedSizes.length < 2}
                onClick={handleRunBenchmark}
                className="w-full h-[38px] inline-flex items-center justify-center gap-2 rounded-md bg-netflix hover:bg-netflix-hover disabled:opacity-40 disabled:cursor-not-allowed px-4 text-xs font-semibold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Jalankan Benchmark (3 Skenario)
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        {isRunning && progress && (
          <div className="rounded-md border border-border-subtle bg-canvas p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-ink-primary">
                <Activity className="w-3.5 h-3.5 text-netflix" />
                <span>
                  {SCENARIO_META[progress.currentScenario].shortLabel} ·{' '}
                  <span className="font-mono">
                    n = {progress.currentSize.toLocaleString('id-ID')}
                  </span>{' '}
                  · {progress.currentAlgorithm}
                </span>
              </div>
              <span className="font-mono text-ink-muted tabular-nums">
                {progress.completedSteps}/{progress.totalSteps} ({progressPercent}%)
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Progres benchmark"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1.5 w-full rounded-full bg-active-pill overflow-hidden"
            >
              <div
                className="h-full bg-netflix transition-all duration-150 motion-reduce:transition-none"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-md border border-netflix/40 bg-netflix/10 px-3.5 py-2.5 text-xs text-[#B91C1C] dark:text-[#FCA5A5]"
          >
            {errorMessage}
          </div>
        )}
      </section>

      {/* Results & Charts */}
      {results ? (
        <section className="space-y-5">
          {/* Scenario Selector + Copy Markdown */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div
              role="group"
              aria-label="Pilih skenario benchmark"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-border-subtle bg-surface p-1"
            >
              {SCENARIOS.map((sc) => (
                <button
                  key={sc}
                  type="button"
                  aria-pressed={activeScenario === sc}
                  onClick={() => setActiveScenario(sc)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70 ${
                    activeScenario === sc
                      ? 'bg-netflix text-white'
                      : 'text-ink-muted hover:text-ink-primary'
                  }`}
                >
                  {SCENARIO_META[sc].label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="sr-only" aria-live="polite">
                {copiedMode ? 'Tabel Markdown berhasil disalin ke clipboard.' : ''}
              </span>
              <button
                type="button"
                onClick={() => handleCopyMarkdown('active')}
                className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-surface hover:bg-surface-hover px-3 py-1.5 text-xs font-medium text-ink-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70"
              >
                {copiedMode === 'active' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Tersalin (Skenario Ini)
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-ink-muted" />
                    Copy Tabel Skenario Ini
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleCopyMarkdown('all')}
                className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-surface hover:bg-surface-hover px-3 py-1.5 text-xs font-medium text-ink-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70"
              >
                {copiedMode === 'all' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Semua Tabel Tersalin!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-netflix" />
                    Copy Tabel Markdown (Semua)
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="text-xs text-ink-muted">
            {SCENARIO_META[activeScenario].description}
          </p>

          {/* 2 Line Charts */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <BenchmarkChart
              title="Running Time vs Ukuran Data (n)"
              subtitle={SCENARIO_META[activeScenario].label}
              yAxisLabel="Waktu Eksekusi (ms)"
              metric="time"
              points={activePoints}
              exportFileName={`running-time-${activeScenario}-case.png`}
              theme={theme}
            />

            <BenchmarkChart
              title="Jumlah Perbandingan vs Ukuran Data (n)"
              subtitle={SCENARIO_META[activeScenario].label}
              yAxisLabel="Jumlah Perbandingan"
              metric="comparisons"
              points={activePoints}
              exportFileName={`comparisons-${activeScenario}-case.png`}
              theme={theme}
            />
          </div>

          {/* Numeric Summary Table */}
          <div className="rounded-lg border border-border-subtle bg-surface overflow-hidden">
            <div className="px-4 py-3 border-b border-border-subtle flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Tabel Ringkasan — {SCENARIO_META[activeScenario].label}
              </h3>
              <span className="font-mono text-[11px] text-ink-subtle">
                Order: {lastRunOrder.toUpperCase()}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border-subtle bg-surface-alt text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                    <th className="py-2.5 pl-4 pr-3">Ukuran (n)</th>
                    <th className="py-2.5 px-3 text-right">
                      Insertion Time (ms)
                    </th>
                    <th className="py-2.5 px-3 text-right">Merge Time (ms)</th>
                    <th className="py-2.5 px-3 text-right">
                      Insertion Comparisons
                    </th>
                    <th className="py-2.5 px-3 text-right">Merge Comparisons</th>
                    <th className="py-2.5 pl-3 pr-4 text-right">
                      Rasio (Ins / Mrg)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/70 font-mono text-xs tabular-nums">
                  {activePoints.map((pt) => {
                    const ratio =
                      pt.mergeTimeMs > 0
                        ? pt.insertionTimeMs / pt.mergeTimeMs
                        : 0;
                    return (
                      <tr
                        key={pt.size}
                        className="hover:bg-row-hover transition-colors"
                      >
                        <td className="py-2.5 pl-4 pr-3 font-semibold text-ink-primary">
                          {pt.size.toLocaleString('id-ID')}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#DC2626] dark:text-[#FF6B73]">
                          {pt.insertionTimeMs.toFixed(4)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#0284C7] dark:text-[#38BDF8]">
                          {pt.mergeTimeMs.toFixed(4)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-ink-secondary">
                          {pt.insertionComparisons.toLocaleString('id-ID')}
                        </td>
                        <td className="py-2.5 px-3 text-right text-ink-secondary">
                          {pt.mergeComparisons.toLocaleString('id-ID')}
                        </td>
                        <td className="py-2.5 pl-3 pr-4 text-right text-ink-muted">
                          {ratio > 0 ? `${ratio.toFixed(2)}x` : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-lg border border-dashed border-border-subtle bg-surface/50 p-10 text-center space-y-2">
          <p className="text-sm font-medium text-ink-secondary">
            Belum ada data benchmark
          </p>
          <p className="text-xs text-ink-subtle max-w-md mx-auto">
            Pilih ukuran data di atas lalu klik{' '}
            <span className="text-ink-primary">Jalankan Benchmark (3 Skenario)</span>{' '}
            untuk membandingkan waktu eksekusi dan jumlah perbandingan antara
            Insertion Sort dan Merge Sort secara otomatis.
          </p>
        </section>
      )}
    </div>
  );
}
