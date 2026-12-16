import { useEffect, useMemo, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  type ChartOptions,
  type Plugin,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Download } from 'lucide-react';
import type { BenchmarkPoint } from '../types/netflix';
import type { ThemeMode } from '../hooks/useTheme';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface BenchmarkChartProps {
  title: string;
  subtitle: string;
  yAxisLabel: string;
  metric: 'time' | 'comparisons';
  points: BenchmarkPoint[];
  exportFileName: string;
  theme: ThemeMode;
}

export function BenchmarkChart({
  title,
  subtitle,
  yAxisLabel,
  metric,
  points,
  exportFileName,
  theme,
}: BenchmarkChartProps) {
  const chartRef = useRef<ChartJS<'line'> | null>(null);
  const themeRef = useRef<ThemeMode>(theme);
  themeRef.current = theme;

  const isDark = theme === 'dark';
  const mergeColor = isDark ? '#38BDF8' : '#0284C7';
  const gridColor = isDark ? '#262626' : '#E4E4E7';
  const tickColor = isDark ? '#A3A3A3' : '#52525B';

  const canvasBackgroundPlugin = useMemo<Plugin<'line'>>(
    () => ({
      id: 'canvasBackground',
      beforeDraw: (chart) => {
        const { ctx, width, height } = chart;
        ctx.save();
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillStyle = themeRef.current === 'dark' ? '#141414' : '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      },
    }),
    []
  );

  useEffect(() => {
    chartRef.current?.update();
  }, [theme]);

  const data = useMemo(() => {
    const labels = points.map((p) => p.size.toLocaleString('id-ID'));
    const insertionValues = points.map((p) =>
      metric === 'time' ? Number(p.insertionTimeMs.toFixed(4)) : p.insertionComparisons
    );
    const mergeValues = points.map((p) =>
      metric === 'time' ? Number(p.mergeTimeMs.toFixed(4)) : p.mergeComparisons
    );

    return {
      labels,
      datasets: [
        {
          label: 'Insertion Sort (Iteratif)',
          data: insertionValues,
          borderColor: '#E50914',
          backgroundColor: '#E50914',
          borderWidth: 2,
          pointRadius: 3.5,
          pointHoverRadius: 5.5,
          tension: 0.2,
        },
        {
          label: 'Merge Sort (Rekursif)',
          data: mergeValues,
          borderColor: mergeColor,
          backgroundColor: mergeColor,
          borderWidth: 2,
          pointRadius: 3.5,
          pointHoverRadius: 5.5,
          tension: 0.2,
        },
      ],
    };
  }, [points, metric, mergeColor]);

  const options = useMemo<ChartOptions<'line'>>(
    () => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    layout: {
      padding: {
        top: 12,
        right: 16,
        bottom: 8,
        left: 8,
      },
    },
    plugins: {
      title: {
        display: false,
        text: `${title} — ${subtitle}`,
        align: 'start',
        color: isDark ? '#E5E5E5' : '#111827',
        font: {
          family: 'Inter, sans-serif',
          size: 13,
          weight: 600,
        },
        padding: {
          bottom: 14,
        },
      },
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          color: isDark ? '#D4D4D4' : '#374151',
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 8,
          boxHeight: 8,
          font: {
            family: 'Inter, sans-serif',
            size: 11,
          },
        },
      },
      tooltip: {
        backgroundColor: isDark ? '#0A0A0A' : '#FFFFFF',
        titleColor: isDark ? '#F5F5F5' : '#111827',
        bodyColor: isDark ? '#D4D4D4' : '#374151',
        borderColor: gridColor,
        borderWidth: 1,
        padding: 10,
        titleFont: {
          family: 'JetBrains Mono, monospace',
          size: 12,
        },
        bodyFont: {
          family: 'JetBrains Mono, monospace',
          size: 11,
        },
        callbacks: {
          title: (items) => `n = ${items[0]?.label ?? ''}`,
          label: (ctx) => {
            const val = ctx.parsed.y ?? 0;
            const formatted =
              metric === 'time'
                ? `${val.toFixed(4)} ms`
                : `${Math.round(val).toLocaleString('id-ID')} ops`;
            return ` ${ctx.dataset.label}: ${formatted}`;
          },
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Ukuran Data (n)',
          color: tickColor,
          font: {
            family: 'Inter, sans-serif',
            size: 11,
            weight: 500,
          },
        },
        ticks: {
          color: tickColor,
          font: {
            family: 'JetBrains Mono, monospace',
            size: 11,
          },
        },
        grid: {
          color: gridColor,
        },
        border: {
          color: gridColor,
        },
      },
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: yAxisLabel,
          color: tickColor,
          font: {
            family: 'Inter, sans-serif',
            size: 11,
            weight: 500,
          },
        },
        ticks: {
          color: tickColor,
          font: {
            family: 'JetBrains Mono, monospace',
            size: 11,
          },
          callback: (value) => {
            const num = Number(value);
            if (metric === 'time') {
              return `${num} ms`;
            }
            if (num >= 1_000_000) {
              return `${(num / 1_000_000).toFixed(1)}M`;
            }
            if (num >= 1_000) {
              return `${(num / 1_000).toFixed(0)}k`;
            }
            return String(num);
          },
        },
        grid: {
          color: gridColor,
        },
        border: {
          color: gridColor,
        },
      },
    },
  }), [title, subtitle, yAxisLabel, metric, isDark, gridColor, tickColor]);

  const handleDownloadPng = () => {
    const chart = chartRef.current;
    if (!chart) return;

    const titlePlugin = chart.options.plugins?.title;
    if (titlePlugin) {
      titlePlugin.display = true;
      chart.update('none');
    }

    const dataUrl = chart.toBase64Image('image/png', 1);

    if (titlePlugin) {
      titlePlugin.display = false;
      chart.update('none');
    }

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = exportFileName;
    link.click();
  };

  return (
    <div className="rounded-lg border border-border-subtle bg-surface p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-ink-primary">{title}</h3>
          <p className="text-xs text-ink-subtle">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={handleDownloadPng}
          className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-canvas hover:bg-surface-hover hover:border-border-hover px-3 py-1.5 text-xs font-medium text-ink-primary transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-netflix/70"
        >
          <Download className="w-3.5 h-3.5 text-ink-muted" />
          Download Grafik (PNG)
        </button>
      </div>

      <div className="h-[320px] sm:h-[360px] w-full rounded border border-border-subtle/60 bg-surface p-2">
        <Line
          ref={chartRef}
          data={data}
          options={options}
          plugins={[canvasBackgroundPlugin]}
        />
      </div>
    </div>
  );
}
