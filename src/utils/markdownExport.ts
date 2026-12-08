import type {
  BenchmarkResultsByScenario,
  ScenarioType,
  SortOrder,
} from '../types/netflix';
import { SCENARIO_META } from './datasetGenerator';

function formatMs(ms: number): string {
  return ms.toFixed(4);
}

function formatInt(n: number): string {
  return n.toLocaleString('en-US');
}

function buildScenarioTable(
  scenario: ScenarioType,
  results: BenchmarkResultsByScenario
): string {
  const points = results[scenario];
  const header = `### ${SCENARIO_META[scenario].label}`;
  const tableHead = [
    '| Ukuran Data (n) | Insertion Sort Time (ms) | Merge Sort Time (ms) | Insertion Comparisons | Merge Comparisons | Rasio Waktu (Ins / Mrg) |',
    '|---:|---:|---:|---:|---:|---:|',
  ].join('\n');

  const rows = points.map((p) => {
    const ratio =
      p.mergeTimeMs > 0 ? `${(p.insertionTimeMs / p.mergeTimeMs).toFixed(2)}x` : '-';
    return `| ${formatInt(p.size)} | ${formatMs(p.insertionTimeMs)} | ${formatMs(p.mergeTimeMs)} | ${formatInt(p.insertionComparisons)} | ${formatInt(p.mergeComparisons)} | ${ratio} |`;
  });

  return `${header}\n\n${tableHead}\n${rows.join('\n')}`;
}

export function generateBenchmarkMarkdown(
  results: BenchmarkResultsByScenario,
  order: SortOrder,
  activeScenarioOnly?: ScenarioType
): string {
  const orderLabel =
    order === 'desc' ? 'Terbaru → Terlama (DESC)' : 'Terlama → Terbaru (ASC)';

  if (activeScenarioOnly) {
    return [
      `## Hasil Benchmark — ${orderLabel}`,
      '',
      buildScenarioTable(activeScenarioOnly, results),
    ].join('\n');
  }

  const scenarios: ScenarioType[] = ['best', 'average', 'worst'];
  const sections = scenarios.map((sc) => buildScenarioTable(sc, results));

  return [
    `## Hasil Benchmark — ${orderLabel}`,
    '',
    ...sections.flatMap((section) => [section, '']),
  ]
    .join('\n')
    .trim();
}
