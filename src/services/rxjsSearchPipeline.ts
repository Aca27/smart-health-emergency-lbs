import { BehaviorSubject, Observable, Subscription, combineLatest } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { PointOfInterest } from '../types/location';

export interface SearchFilterParams {
  query: string;
  category: 'all' | 'hospital' | 'ambulance';
}

/**
 * RxJS Search & Filter Pipeline (Bagian Aca - Milestone 3 / Sub-CPMK 9)
 * Implements:
 *  - debounceTime(300): Meredam frekuensi eksekusi saat pengguna mengetik cepat
 *  - distinctUntilChanged(): Menghindari pemrosesan query identik yang berulang
 *  - switchMap(): Membatalkan pencarian sebelumnya jika ada input baru (Zero Race Condition)
 */
export class RxJSSearchPipeline {
  private searchSubject = new BehaviorSubject<SearchFilterParams>({
    query: '',
    category: 'all',
  });
  private poisSubject = new BehaviorSubject<PointOfInterest[]>([]);
  private subscription: Subscription | null = null;

  /**
   * Pure filtering logic extracted for testability & reuse
   */
  public static filterPOIs(
    allPois: PointOfInterest[],
    params: SearchFilterParams
  ): PointOfInterest[] {
    const cleanQuery = params.query.trim().toLowerCase();
    let filtered = allPois;

    if (params.category === 'hospital') {
      filtered = filtered.filter((p) => p.category === 'hospital');
    } else if (params.category === 'ambulance') {
      filtered = filtered.filter(
        (p) => p.category === 'ambulance' || p.category === 'first_responder'
      );
    }

    if (cleanQuery.length > 0) {
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(cleanQuery) ||
          (item.address && item.address.toLowerCase().includes(cleanQuery)) ||
          (item.tags && item.tags.some((t) => t.toLowerCase().includes(cleanQuery)))
      );
    }

    return filtered;
  }

  /**
   * Initializes the reactive RxJS pipeline once without tearing down on live telemetry updates
   */
  public initialize(
    initialPois: PointOfInterest[],
    onFilteredResults: (results: PointOfInterest[]) => void
  ): void {
    this.destroy();
    this.poisSubject.next(initialPois);

    const debouncedQuery$ = this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(
        (prev, curr) => prev.query === curr.query && prev.category === curr.category
      )
    );

    this.subscription = combineLatest([debouncedQuery$, this.poisSubject])
      .pipe(
        switchMap(([params, latestPois]) => {
          return new Observable<PointOfInterest[]>((observer) => {
            observer.next(RxJSSearchPipeline.filterPOIs(latestPois, params));
            observer.complete();
          });
        })
      )
      .subscribe({
        next: (results) => onFilteredResults(results),
        error: (err) => console.warn('[RxJS Pipeline Error]:', err),
      });
  }

  /**
   * Updates live POI source stream (from WebSocket telemetry) without resetting debounce state
   */
  public updateSourcePois(latestPois: PointOfInterest[]): void {
    this.poisSubject.next(latestPois);
  }

  /**
   * Emits a new search event into the RxJS stream
   */
  public emitSearch(query: string, category: 'all' | 'hospital' | 'ambulance'): void {
    this.searchSubject.next({ query, category });
  }

  /**
   * Cleanup method to guarantee Zero Memory Leak (Architect's Audit Check 3)
   */
  public destroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
      this.subscription = null;
    }
  }
}
