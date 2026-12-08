import {
  CatalogSorter,
  InsertionSortStrategy,
  MergeSortStrategy,
} from '../algorithms';
import type {
  BenchmarkPoint,
  BenchmarkResultsByScenario,
  BenchmarkWorkerRequest,
  BenchmarkWorkerResponse,
  ScenarioType,
} from '../types/netflix';
import {
  generateScenarioData,
  prepareSampleData,
} from '../utils/datasetGenerator';

const SCENARIOS: ScenarioType[] = ['best', 'average', 'worst'];

function sortNumbersAscending(nums: number[]): number[] {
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

const workerSelf = self as unknown as {
  onmessage: ((event: MessageEvent<BenchmarkWorkerRequest>) => void) | null;
  postMessage: (message: BenchmarkWorkerResponse) => void;
};

workerSelf.onmessage = (event: MessageEvent<BenchmarkWorkerRequest>) => {
  const message = event.data;
  if (message.type !== 'RUN_BENCHMARK') {
    return;
  }

  try {
    const { dataset, sizes, order } = message;
    if (!dataset || dataset.length === 0) {
      const errMsg: BenchmarkWorkerResponse = {
        type: 'ERROR',
        payload: 'Dataset kosong. Muat atau unggah dataset Netflix terlebih dahulu.',
      };
      workerSelf.postMessage(errMsg);
      return;
    }

    const sortedSizes = sortNumbersAscending(sizes);
    const insertionStrategy = new InsertionSortStrategy();
    const mergeStrategy = new MergeSortStrategy();
    const sorter = new CatalogSorter(insertionStrategy);

    const totalSteps = SCENARIOS.length * sortedSizes.length * 2;
    let completedSteps = 0;

    const results: BenchmarkResultsByScenario = {
      best: [],
      average: [],
      worst: [],
    };

    for (const scenario of SCENARIOS) {
      const scenarioPoints: BenchmarkPoint[] = [];

      for (const size of sortedSizes) {
        const sample = prepareSampleData(dataset, size);
        const scenarioData = generateScenarioData(sample, scenario, order);

        // 1. Insertion Sort (Iteratif)
        sorter.setStrategy(insertionStrategy);
        const insertionRes = sorter.sort(scenarioData, order);
        completedSteps++;

        const insertionProgress: BenchmarkWorkerResponse = {
          type: 'PROGRESS',
          payload: {
            completedSteps,
            totalSteps,
            currentScenario: scenario,
            currentSize: size,
            currentAlgorithm: insertionStrategy.name,
          },
        };
        workerSelf.postMessage(insertionProgress);

        // 2. Merge Sort (Rekursif) — menggunakan input skenario yang identik
        sorter.setStrategy(mergeStrategy);
        const mergeRes = sorter.sort(scenarioData, order);
        completedSteps++;

        const mergeProgress: BenchmarkWorkerResponse = {
          type: 'PROGRESS',
          payload: {
            completedSteps,
            totalSteps,
            currentScenario: scenario,
            currentSize: size,
            currentAlgorithm: mergeStrategy.name,
          },
        };
        workerSelf.postMessage(mergeProgress);

        scenarioPoints.push({
          size,
          insertionTimeMs: insertionRes.executionTimeMs,
          insertionComparisons: insertionRes.comparisons,
          mergeTimeMs: mergeRes.executionTimeMs,
          mergeComparisons: mergeRes.comparisons,
        });
      }

      results[scenario] = scenarioPoints;
    }

    const completeMsg: BenchmarkWorkerResponse = {
      type: 'COMPLETE',
      payload: results,
    };
    workerSelf.postMessage(completeMsg);
  } catch (error) {
    const errMsg: BenchmarkWorkerResponse = {
      type: 'ERROR',
      payload:
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan tidak terduga saat menjalankan benchmark.',
    };
    workerSelf.postMessage(errMsg);
  }
};
