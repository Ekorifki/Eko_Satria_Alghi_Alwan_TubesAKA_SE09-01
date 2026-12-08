import type { NetflixShow, SortOrder, SortResult } from '../types/netflix';
import type { SortStrategy } from './SortStrategy';

/**
 * Context class (Strategy Pattern) yang mengeksekusi pengurutan katalog
 * dan memungkinkan pergantian algoritma di runtime tanpa mengubah kode pemanggil.
 */
export class CatalogSorter {
  private strategy: SortStrategy;

  constructor(initialStrategy: SortStrategy) {
    this.strategy = initialStrategy;
  }

  public setStrategy(strategy: SortStrategy): void {
    this.strategy = strategy;
  }

  public getStrategy(): SortStrategy {
    return this.strategy;
  }

  public sort(data: NetflixShow[], order: SortOrder): SortResult {
    return this.strategy.sort(data, order);
  }
}
