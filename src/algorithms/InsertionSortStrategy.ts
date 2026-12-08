import type {
  AlgorithmId,
  ComplexityProfile,
  NetflixShow,
  SortOrder,
  SortResult,
} from '../types/netflix';
import type { SortStrategy } from './SortStrategy';

/**
 * Implementasi Insertion Sort secara murni ITERATIF.
 * Tidak menggunakan Array.prototype.sort() atau library pihak ketiga.
 * Pengukuran waktu dengan performance.now() HANYA mencakup blok algoritma pengurutan.
 */
export class InsertionSortStrategy implements SortStrategy {
  public readonly id: AlgorithmId = 'insertion';
  public readonly name = 'Insertion Sort';
  public readonly paradigm = 'Iteratif' as const;
  public readonly complexity: ComplexityProfile = {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
  };

  public sort(data: NetflixShow[], order: SortOrder): SortResult {
    // Cloning dilakukan SEBELUM pengukuran waktu agar tidak mengotori metrik algoritma
    const arr: NetflixShow[] = data.slice();
    const n = arr.length;
    let comparisons = 0;

    const startTime = performance.now();

    for (let i = 1; i < n; i++) {
      const key = arr[i];
      const keyYear = key.release_year;
      let j = i - 1;

      while (j >= 0) {
        comparisons++;
        const shouldShift =
          order === 'asc'
            ? arr[j].release_year > keyYear
            : arr[j].release_year < keyYear;

        if (shouldShift) {
          arr[j + 1] = arr[j];
          j--;
        } else {
          break;
        }
      }

      arr[j + 1] = key;
    }

    const endTime = performance.now();

    return {
      sortedData: arr,
      executionTimeMs: endTime - startTime,
      comparisons,
    };
  }
}
