import { useRef } from 'react';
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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const darkCanvasBackgroundPlugin: Plugin<'line'> = {
  id: 'darkCanvasBackground',
  beforeDraw: (chart) => {
    const { ctx, width, height } = chart;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = '#141414';
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  },
};

interface BenchmarkChartProps {
  title: string;
  subtitle: string;
  yAxisLabel: string;
  metric: 'time' | 'comparisons';
  points: BenchmarkPoint[];
  exportFileName: string;
}

export function BenchmarkChart({
  title,
  subtitle,
  yAxisLabel,
  metric,
  points,
  exportFileName,
}: BenchmarkChartProps) {
  const chartRef = useRef<ChartJS<'line'> | null>(null);

  const labels = points.map((p) => p.size.toLocaleString('id-ID'));

  const insertionValues = points.map((p) =>
    metric === 'time' ? Number(p.insertionTimeMs.toFixed(4)) : p.insertionComparisons
  );
  const mergeValues = points.map((p) =>
    metric === 'time' ? Number(p.mergeTimeMs.toFixed(4)) : p.mergeComparisons
  );

  const data = {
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
        borderColor: '#38BDF8',
        backgroundColor: '#38BDF8',
        borderWidth: 2,
        pointRadius: 3.5,
        pointHoverRadius: 5.5,
        tension: 0.2,
      },
    ],
  };

  const options: ChartOptions<'line'> = {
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
        display: true,
        text: `${title} — ${subtitle}`,
        align: 'start',
        color: '#E5E5E5',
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
          color: '#D4D4D4',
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
        backgroundColor: '#0A0A0A',
        titleColor: '#F5F5F5',
        bodyColor: '#D4D4D4',
        borderColor: '#262626',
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
          color: '#A3A3A3',
          font: {
            family: 'Inter, sans-serif',
            size: 11,
            weight: 500,
          },
        },
        ticks: {
          color: '#A3A3A3',
          font: {
            family: 'JetBrains Mono, monospace',
            size: 11,
          },
        },
        grid: {
          color: '#262626',
        },
        border: {
          color: '#262626',
        },
      },
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: yAxisLabel,
          color: '#A3A3A3',
          font: {
            family: 'Inter, sans-serif',
            size: 11,
            weight: 500,
          },
        },
        ticks: {
          color: '#A3A3A3',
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
          color: '#262626',
        },
        border: {
          color: '#262626',
        },
      },
    },
  };

  const handleDownloadPng = () => {
    const chart = chartRef.current;
    if (!chart) return;
    const dataUrl = chart.toBase64Image('image/png', 1);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = exportFileName;
    link.click();
  };

  return (
    <div className="rounded-lg border border-[#262626] bg-[#141414] p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#F5F5F5]">{title}</h3>
          <p className="text-xs text-[#737373]">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={handleDownloadPng}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#262626] bg-[#0A0A0A] hover:bg-[#1E1E1E] hover:border-[#3A3A3A] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] transition-colors cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-[#A3A3A3]" />
          Download Grafik (PNG)
        </button>
      </div>

      <div className="h-[320px] sm:h-[360px] w-full rounded border border-[#262626]/60 bg-[#141414] p-2">
        <Line
          ref={chartRef}
          data={data}
          options={options}
          plugins={[darkCanvasBackgroundPlugin]}
        />
      </div>
    </div>
  );
}
