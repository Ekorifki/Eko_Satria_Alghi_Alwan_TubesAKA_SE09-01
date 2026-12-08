import type {
  AlgorithmId,
  ComplexityProfile,
  NetflixShow,
  SortOrder,
  SortResult,
} from '../types/netflix';
import type { SortStrategy } from './SortStrategy';

interface ComparisonCounter {
  count: number;
}

/**
 * Implementasi Merge Sort secara murni REKURSIF (Divide & Conquer).
 * Tidak menggunakan Array.prototype.sort() atau library pihak ketiga.
 * Pengukuran waktu dengan performance.now() HANYA mencakup blok algoritma pengurutan.
 */
export class MergeSortStrategy implements SortStrategy {
  public readonly id: AlgorithmId = 'merge';
  public readonly name = 'Merge Sort';
  public readonly paradigm = 'Rekursif' as const;
  public readonly complexity: ComplexityProfile = {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
  };

  public sort(data: NetflixShow[], order: SortOrder): SortResult {
    // Cloning dan alokasi buffer dilakukan SEBELUM pengukuran waktu
    const arr: NetflixShow[] = data.slice();
    const aux: NetflixShow[] = new Array<NetflixShow>(arr.length);
    const counter: ComparisonCounter = { count: 0 };

    const startTime = performance.now();

    if (arr.length > 1) {
      this.mergeSortRecursive(arr, aux, 0, arr.length - 1, order, counter);
    }

    const endTime = performance.now();

    return {
      sortedData: arr,
      executionTimeMs: endTime - startTime,
      comparisons: counter.count,
    };
  }

  private mergeSortRecursive(
    arr: NetflixShow[],
    aux: NetflixShow[],
    left: number,
    right: number,
    order: SortOrder,
    counter: ComparisonCounter
  ): void {
    if (left >= right) {
      return;
    }

    const mid = left + Math.floor((right - left) / 2);

    this.mergeSortRecursive(arr, aux, left, mid, order, counter);
    this.mergeSortRecursive(arr, aux, mid + 1, right, order, counter);
    this.merge(arr, aux, left, mid, right, order, counter);
  }

  private merge(
    arr: NetflixShow[],
    aux: NetflixShow[],
    left: number,
    mid: number,
    right: number,
    order: SortOrder,
    counter: ComparisonCounter
  ): void {
    for (let idx = left; idx <= right; idx++) {
      aux[idx] = arr[idx];
    }

    let i = left;
    let j = mid + 1;
    let k = left;

    while (i <= mid && j <= right) {
      counter.count++;
      const takeLeft =
        order === 'asc'
          ? aux[i].release_year <= aux[j].release_year
          : aux[i].release_year >= aux[j].release_year;

      if (takeLeft) {
        arr[k++] = aux[i++];
      } else {
        arr[k++] = aux[j++];
      }
    }

    while (i <= mid) {
      arr[k++] = aux[i++];
    }

    while (j <= right) {
      arr[k++] = aux[j++];
    }
  }
}
