export interface NetflixShow {
  id: string;
  title: string;
  release_year: number;
  type: string;
  listed_in: string;
  rating: string;
  duration: string;
}

export type SortOrder = 'asc' | 'desc';

export type AlgorithmId = 'insertion' | 'merge';

export type ScenarioType = 'best' | 'average' | 'worst';

export interface SortResult {
  sortedData: NetflixShow[];
  executionTimeMs: number;
  comparisons: number;
}

export interface ComplexityProfile {
  best: string;
  average: string;
  worst: string;
  space: string;
}

export interface BenchmarkPoint {
  size: number;
  insertionTimeMs: number;
  insertionComparisons: number;
  mergeTimeMs: number;
  mergeComparisons: number;
}

export type BenchmarkResultsByScenario = Record<ScenarioType, BenchmarkPoint[]>;

export interface BenchmarkProgress {
  completedSteps: number;
  totalSteps: number;
  currentScenario: ScenarioType;
  currentSize: number;
  currentAlgorithm: string;
}

export interface BenchmarkWorkerRequest {
  type: 'RUN_BENCHMARK';
  dataset: NetflixShow[];
  sizes: number[];
  order: SortOrder;
}

export type BenchmarkWorkerResponse =
  | {
      type: 'PROGRESS';
      payload: BenchmarkProgress;
    }
  | {
      type: 'COMPLETE';
      payload: BenchmarkResultsByScenario;
    }
  | {
      type: 'ERROR';
      payload: string;
    };

export interface DatasetLoadResult {
  data: NetflixShow[];
  totalRowsRead: number;
  skippedRows: number;
  sourceLabel: string;
}
