import type {
  AlgorithmId,
  ComplexityProfile,
  NetflixShow,
  SortOrder,
  SortResult,
} from '../types/netflix';

/**
 * Kontrak seragam Strategy Pattern untuk seluruh algoritma pengurutan katalog Netflix.
 */
export interface SortStrategy {
  readonly id: AlgorithmId;
  readonly name: string;
  readonly paradigm: 'Iteratif' | 'Rekursif';
  readonly complexity: ComplexityProfile;
  sort(data: NetflixShow[], order: SortOrder): SortResult;
}
