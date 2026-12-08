import { MergeSortStrategy } from '../algorithms/MergeSortStrategy';
import type { NetflixShow, ScenarioType, SortOrder } from '../types/netflix';

const helperMergeSort = new MergeSortStrategy();

/**
 * Mengacak array in-place menggunakan algoritma Fisher-Yates (Durstenfeld) shuffle.
 */
export function fisherYatesShuffle<T>(items: T[]): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
  }
  return arr;
}

/**
 * Menyiapkan array uji berukuran targetSize dari dataset asli:
 * - Jika targetSize <= dataset.length: sampling acak tanpa pengembalian.
 * - Jika targetSize > dataset.length: bootstrap/duplikasi dari data asli.
 */
export function prepareSampleData(
  dataset: NetflixShow[],
  targetSize: number
): NetflixShow[] {
  if (dataset.length === 0 || targetSize <= 0) {
    return [];
  }

  if (targetSize <= dataset.length) {
    const shuffled = fisherYatesShuffle(dataset);
    return shuffled.slice(0, targetSize);
  }

  // Bootstrap / duplikasi dari dataset asli
  const result: NetflixShow[] = new Array<NetflixShow>(targetSize);
  const baseLength = dataset.length;
  let cycle = 0;
  let idx = 0;

  while (idx < targetSize) {
    const shuffledCycle = fisherYatesShuffle(dataset);
    for (let i = 0; i < baseLength && idx < targetSize; i++) {
      const item = shuffledCycle[i];
      result[idx] =
        cycle === 0
          ? item
          : {
              ...item,
              id: `${item.id}-b${cycle}-${idx}`,
            };
      idx++;
    }
    cycle++;
  }

  return result;
}

/**
 * Menghasilkan dataset uji sesuai 3 skenario analisis kompleksitas:
 * 1. best (Hampir Terurut): terurut sesuai targetOrder, lalu ~3% elemen terakhir diacak/dipertukarkan.
 * 2. average (Acak): diacak penuh dengan Fisher-Yates shuffle.
 * 3. worst (Terurut Terbalik): diurutkan berlawanan arah dari targetOrder.
 */
export function generateScenarioData(
  baseData: NetflixShow[],
  scenario: ScenarioType,
  targetOrder: SortOrder
): NetflixShow[] {
  if (baseData.length <= 1) {
    return baseData.slice();
  }

  if (scenario === 'average') {
    return fisherYatesShuffle(baseData);
  }

  if (scenario === 'worst') {
    const oppositeOrder: SortOrder = targetOrder === 'asc' ? 'desc' : 'asc';
    return helperMergeSort.sort(baseData, oppositeOrder).sortedData;
  }

  // Best Case (Hampir Terurut): terurut sesuai targetOrder, lalu ~3% elemen akhir diberi gangguan
  const sorted = helperMergeSort.sort(baseData, targetOrder).sortedData;
  const n = sorted.length;
  const tailCount = Math.max(1, Math.min(Math.round(n * 0.03), n));
  const tailStart = n - tailCount;

  // Ambil elemen acak dari keseluruhan rentang untuk ditempatkan di bagian akhir (mensimulasikan ~3% data baru masuk)
  for (let i = tailStart; i < n; i++) {
    const randomSourceIdx = Math.floor(Math.random() * n);
    const temp = sorted[i];
    sorted[i] = sorted[randomSourceIdx];
    sorted[randomSourceIdx] = temp;
  }

  return sorted;
}

export const SCENARIO_META: Record<
  ScenarioType,
  { label: string; shortLabel: string; description: string }
> = {
  best: {
    label: 'Best Case (Hampir Terurut)',
    shortLabel: 'Best Case',
    description:
      'Data sudah terurut sesuai target, lalu ~3% data baru ditambahkan/diacak di bagian akhir.',
  },
  average: {
    label: 'Average Case (Acak)',
    shortLabel: 'Average Case',
    description:
      'Urutan data diacak sepenuhnya menggunakan algoritma Fisher-Yates shuffle.',
  },
  worst: {
    label: 'Worst Case (Terurut Terbalik)',
    shortLabel: 'Worst Case',
    description:
      'Data diurutkan berlawanan arah dari target urutan yang diminta.',
  },
};
