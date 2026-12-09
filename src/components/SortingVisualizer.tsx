import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  StepForward,
} from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';
import type { NetflixShow, ScenarioType, SortOrder } from '../types/netflix';
import {
  SCENARIO_META,
  generateScenarioData,
  prepareSampleData,
} from '../utils/datasetGenerator';

interface SortingVisualizerProps {
  dataset: NetflixShow[];
  order: SortOrder;
  scenario: ScenarioType;
  theme: ThemeMode;
}

interface VisualFrame {
  years: number[];
  comparing: number[];
  moving: number[];
  range?: [number, number];
  sortedUpTo?: number;
  allSorted?: boolean;
  comparisons: number;
  status: string;
  done: boolean;
}

const SAMPLE_SIZE_OPTIONS = [30, 80, 120];
const DEFAULT_SAMPLE_COUNT = 80;
const SPEED_OPTIONS = [
  { label: '1x', stepsPerTick: 1 },
  { label: '5x', stepsPerTick: 5 },
  { label: '10x', stepsPerTick: 10 },
  { label: '20x', stepsPerTick: 20 },
];
const TICK_INTERVAL_MS = 20;

function buildInsertionFrames(
  initialYears: number[],
  order: SortOrder
): VisualFrame[] {
  const arr = initialYears.slice();
  const n = arr.length;
  const frames: VisualFrame[] = [];
  let comparisons = 0;

  frames.push({
    years: arr.slice(),
    comparing: [],
    moving: [],
    sortedUpTo: n > 0 ? 1 : 0,
    comparisons: 0,
    status: 'Siap memulai Insertion Sort (Iteratif)',
    done: false,
  });

  for (let i = 1; i < n; i++) {
    const keyYear = arr[i];
    let j = i - 1;

    frames.push({
      years: arr.slice(),
      comparing: [i],
      moving: [],
      sortedUpTo: i,
      comparisons,
      status: `Ambil key: ${keyYear} (indeks ${i})`,
      done: false,
    });

    while (j >= 0) {
      comparisons++;
      const shouldShift =
        order === 'asc' ? arr[j] > keyYear : arr[j] < keyYear;

      frames.push({
        years: arr.slice(),
        comparing: [j, j + 1],
        moving: [],
        sortedUpTo: i,
        comparisons,
        status: `Bandingkan ${arr[j]} dengan key ${keyYear}`,
        done: false,
      });

      if (shouldShift) {
        arr[j + 1] = arr[j];
        arr[j] = keyYear;
        frames.push({
          years: arr.slice(),
          comparing: [],
          moving: [j, j + 1],
          sortedUpTo: i,
          comparisons,
          status: `Geser ${arr[j + 1]} ke kanan`,
          done: false,
        });
        j--;
      } else {
        break;
      }
    }

    arr[j + 1] = keyYear;
  }

  frames.push({
    years: arr.slice(),
    comparing: [],
    moving: [],
    allSorted: true,
    comparisons,
    status: `Selesai (${comparisons.toLocaleString('id-ID')} perbandingan)`,
    done: true,
  });

  return frames;
}

function buildMergeFrames(
  initialYears: number[],
  order: SortOrder
): VisualFrame[] {
  const arr = initialYears.slice();
  const n = arr.length;
  const frames: VisualFrame[] = [];
  let comparisons = 0;

  frames.push({
    years: arr.slice(),
    comparing: [],
    moving: [],
    comparisons: 0,
    status: 'Siap memulai Merge Sort (Rekursif)',
    done: false,
  });

  function mergeSort(left: number, right: number) {
    if (left >= right) return;
    const mid = left + Math.floor((right - left) / 2);

    frames.push({
      years: arr.slice(),
      comparing: [],
      moving: [],
      range: [left, right],
      comparisons,
      status: `Divide [${left}..${mid}] & [${mid + 1}..${right}]`,
      done: false,
    });

    mergeSort(left, mid);
    mergeSort(mid + 1, right);
    merge(left, mid, right);
  }

  function merge(left: number, mid: number, right: number) {
    const leftPart = arr.slice(left, mid + 1);
    const rightPart = arr.slice(mid + 1, right + 1);
    let i = 0;
    let j = 0;
    let k = left;
    const isFinalMerge = left === 0 && right === n - 1;

    while (i < leftPart.length && j < rightPart.length) {
      comparisons++;
      const takeLeft =
        order === 'asc'
          ? leftPart[i] <= rightPart[j]
          : leftPart[i] >= rightPart[j];

      frames.push({
        years: arr.slice(),
        comparing: [left + i, mid + 1 + j],
        moving: [],
        range: [left, right],
        sortedUpTo: isFinalMerge ? k : undefined,
        comparisons,
        status: `Merge [${left}..${right}]: ${leftPart[i]} vs ${rightPart[j]}`,
        done: false,
      });

      if (takeLeft) {
        arr[k] = leftPart[i];
        i++;
      } else {
        arr[k] = rightPart[j];
        j++;
      }

      frames.push({
        years: arr.slice(),
        comparing: [],
        moving: [k],
        range: [left, right],
        sortedUpTo: isFinalMerge ? k + 1 : undefined,
        comparisons,
        status: `Tempatkan ${arr[k]} ke indeks ${k}`,
        done: false,
      });
      k++;
    }

    while (i < leftPart.length) {
      arr[k] = leftPart[i];
      frames.push({
        years: arr.slice(),
        comparing: [],
        moving: [k],
        range: [left, right],
        sortedUpTo: isFinalMerge ? k + 1 : undefined,
        comparisons,
        status: `Salin sisa kiri (${arr[k]})`,
        done: false,
      });
      i++;
      k++;
    }

    while (j < rightPart.length) {
      arr[k] = rightPart[j];
      frames.push({
        years: arr.slice(),
        comparing: [],
        moving: [k],
        range: [left, right],
        sortedUpTo: isFinalMerge ? k + 1 : undefined,
        comparisons,
        status: `Salin sisa kanan (${arr[k]})`,
        done: false,
      });
      j++;
      k++;
    }
  }

  if (n > 1) {
    mergeSort(0, n - 1);
  }

  frames.push({
    years: arr.slice(),
    comparing: [],
    moving: [],
    allSorted: true,
    comparisons,
    status: `Selesai (${comparisons.toLocaleString('id-ID')} perbandingan)`,
    done: true,
  });

  return frames;
}

interface LineCanvasProps {
  frame: VisualFrame;
  minYear: number;
  maxYear: number;
  theme: ThemeMode;
}

function LineCanvas({ frame, minYear, maxYear, theme }: LineCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width === 0 || height === 0) return;

    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const n = frame.years.length;
    if (n === 0) return;

    const padX = 6;
    const padTop = 8;
    const padBottom = 4;
    const drawW = width - padX * 2;
    const drawH = height - padTop - padBottom;
    const slotW = drawW / n;
    const gap = n >= 80 ? 1 : 2;
    const barW = Math.max(1.5, slotW - gap);
    const span = Math.max(1, maxYear - minYear);

    const neutralColor = theme === 'dark' ? '#52525b' : '#a1a1aa';

    for (let idx = 0; idx < n; idx++) {
      const year = frame.years[idx];
      const norm = (year - minYear) / span;
      const barH = Math.max(4, (0.14 + norm * 0.86) * drawH);
      const x = padX + idx * slotW;
      const y = padTop + drawH - barH;

      const isSorted =
        frame.allSorted ||
        (frame.sortedUpTo !== undefined && idx < frame.sortedUpTo);
      const inRange =
        frame.range !== undefined &&
        idx >= frame.range[0] &&
        idx <= frame.range[1];
      const isMoving = frame.moving.includes(idx);
      const isComparing = frame.comparing.includes(idx);

      let color = neutralColor;
      if (isSorted) color = '#10b981';
      if (inRange && !isSorted) color = '#0ea5e9';
      if (isMoving) color = '#f59e0b';
      if (isComparing) color = '#E50914';

      ctx.fillStyle = color;
      ctx.fillRect(x, y, barW, barH);
    }
  }, [frame, minYear, maxYear, theme]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-36 rounded bg-surface border border-border-subtle/70 block"
    />
  );
}

export function SortingVisualizer({
  dataset,
  order,
  scenario,
  theme,
}: SortingVisualizerProps) {
  const [sampleCount, setSampleCount] = useState(DEFAULT_SAMPLE_COUNT);
  const [seed, setSeed] = useState(0);
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [stepsPerTick, setStepsPerTick] = useState(20);

  const baseYears = useMemo<number[]>(() => {
    if (dataset.length === 0) return [];
    const sampled = prepareSampleData(dataset, sampleCount);
    const prepared = generateScenarioData(sampled, scenario, order);
    return prepared.map((item) => item.release_year);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataset, order, scenario, sampleCount, seed]);

  const insertionFrames = useMemo(
    () => buildInsertionFrames(baseYears, order),
    [baseYears, order]
  );
  const mergeFrames = useMemo(
    () => buildMergeFrames(baseYears, order),
    [baseYears, order]
  );

  const maxFrames = Math.max(insertionFrames.length, mergeFrames.length, 1);
  const allDone = step >= maxFrames - 1;

  useEffect(() => {
    setStep(0);
    if (baseYears.length > 0) {
      setIsPlaying(true);
    }
  }, [baseYears]);

  useEffect(() => {
    if (!isPlaying || baseYears.length === 0) return;
    if (step >= maxFrames - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setStep((prev) => Math.min(prev + stepsPerTick, maxFrames - 1));
    }, TICK_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [isPlaying, step, maxFrames, stepsPerTick, baseYears.length]);

  const { minYear, maxYear } = useMemo(() => {
    if (baseYears.length === 0) return { minYear: 1990, maxYear: 2021 };
    let min = baseYears[0];
    let max = baseYears[0];
    for (const y of baseYears) {
      if (y < min) min = y;
      if (y > max) max = y;
    }
    return { minYear: min, maxYear: max };
  }, [baseYears]);

  const insertionFrame =
    insertionFrames[Math.min(step, insertionFrames.length - 1)];
  const mergeFrame = mergeFrames[Math.min(step, mergeFrames.length - 1)];

  const insertionFinishedAt = insertionFrames.length - 1;
  const mergeFinishedAt = mergeFrames.length - 1;

  const winner: 'insertion' | 'merge' | 'tie' | null =
    insertionFrame?.done || mergeFrame?.done
      ? insertionFinishedAt < mergeFinishedAt
        ? 'insertion'
        : mergeFinishedAt < insertionFinishedAt
          ? 'merge'
          : 'tie'
      : null;

  const handleTogglePlay = () => {
    if (allDone) {
      setStep(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStep(0);
  };

  const handleStep = () => {
    setIsPlaying(false);
    setStep((prev) => Math.min(prev + 1, maxFrames - 1));
  };

  const handleResample = () => {
    setSeed((prev) => prev + 1);
  };

  const renderAlgorithmPanel = (
    title: string,
    paradigm: string,
    complexityBadge: string,
    frame: VisualFrame | undefined,
    totalSteps: number,
    isWinner: boolean
  ) => {
    if (!frame) return null;
    const currentStep = Math.min(step, totalSteps - 1);

    return (
      <div className="rounded-md border border-border-subtle bg-canvas p-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <h4 className="text-xs font-semibold text-ink-primary">{title}</h4>
            <span className="rounded bg-surface border border-border-subtle px-1.5 py-0.5 text-[10px] font-mono text-ink-muted">
              {paradigm} · {complexityBadge}
            </span>
            {isWinner && (
              <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3 h-3" />
                Selesai duluan
              </span>
            )}
          </div>
          <div className="flex items-center gap-2.5 shrink-0 font-mono text-[11px] tabular-nums">
            <span className="text-ink-primary">
              {frame.comparisons.toLocaleString('id-ID')} cmp
            </span>
            <span className="text-ink-subtle text-[10px]">
              {currentStep}/{totalSteps - 1}
            </span>
          </div>
        </div>

        <LineCanvas
          frame={frame}
          minYear={minYear}
          maxYear={maxYear}
          theme={theme}
        />
      </div>
    );
  };

  return (
    <section className="rounded-lg border border-border-subtle bg-surface p-4 space-y-3.5">
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#E50914] shrink-0" />
            <h2 className="text-sm font-semibold text-ink-primary">
              Simulasi Visual: Iteratif vs Rekursif
            </h2>
            <span className="hidden sm:inline font-mono text-[11px] text-ink-subtle">
              · {sampleCount} data asli · {SCENARIO_META[scenario].shortLabel} ·{' '}
              {order === 'desc' ? 'DESC' : 'ASC'}
            </span>
          </div>
        </div>

        {/* Playback & Size Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            disabled={baseYears.length === 0}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#E50914] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#f40612] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Jeda
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                {allDone ? 'Putar Ulang' : 'Putar'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleStep}
            disabled={baseYears.length === 0 || allDone}
            title="Maju 1 langkah"
            className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:border-border-hover disabled:opacity-40 transition-colors cursor-pointer"
          >
            <StepForward className="w-3.5 h-3.5" />
            Step
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={baseYears.length === 0}
            title="Reset animasi ke awal"
            className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:border-border-hover disabled:opacity-40 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          <button
            type="button"
            onClick={handleResample}
            disabled={baseYears.length === 0}
            title="Ambil sampel acak baru dari dataset Netflix"
            className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:border-border-hover disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Acak
          </button>

          <div
            className="inline-flex rounded-md border border-border-subtle bg-canvas p-0.5"
            title="Jumlah garis sampel"
          >
            {SAMPLE_SIZE_OPTIONS.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setSampleCount(count)}
                className={`px-2 py-1 text-[11px] font-mono rounded transition-colors cursor-pointer ${
                  sampleCount === count
                    ? 'bg-active-pill text-ink-primary font-semibold'
                    : 'text-ink-muted hover:text-ink-primary'
                }`}
              >
                {count}
              </button>
            ))}
          </div>

          <div
            className="inline-flex rounded-md border border-border-subtle bg-canvas p-0.5"
            title="Kecepatan animasi"
          >
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setStepsPerTick(opt.stepsPerTick)}
                className={`px-2 py-1 text-[11px] font-mono rounded transition-colors cursor-pointer ${
                  stepsPerTick === opt.stepsPerTick
                    ? 'bg-active-pill text-ink-primary font-semibold'
                    : 'text-ink-muted hover:text-ink-primary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Side-by-side Panels */}
      {baseYears.length === 0 ? (
        <div className="h-36 rounded-md border border-dashed border-border-subtle flex items-center justify-center text-xs text-ink-subtle">
          Memuat sampel dataset Netflix untuk visualisasi...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {renderAlgorithmPanel(
            'Insertion Sort',
            'Iteratif',
            scenario === 'best' ? 'O(n)' : 'O(n²)',
            insertionFrame,
            insertionFrames.length,
            winner === 'insertion'
          )}
          {renderAlgorithmPanel(
            'Merge Sort',
            'Rekursif',
            'O(n log n)',
            mergeFrame,
            mergeFrames.length,
            winner === 'merge'
          )}
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-ink-muted pt-1">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#E50914]" />
          Dibandingkan / Key
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
          Digeser / Merge
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-sky-500/70" />
          Sub-array aktif (Divide)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
          Terurut
        </span>
      </div>
    </section>
  );
}
