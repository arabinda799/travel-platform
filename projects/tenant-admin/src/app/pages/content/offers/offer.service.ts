import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap, take } from 'rxjs';
import { ApiService } from 'admin-core';

export type OfferCategory = 'HOTEL' | 'FLIGHT' | 'VISA' | 'BOOKING';

export interface OfferItem {
  id: string;
  title: string;
  subtitle: string;
  couponCode: string;
  category: OfferCategory;
  imageUrl: string;
  validUntil: string;
  sortOrder: number;
  isActive: boolean;
  isTrending: boolean;
  status: 'Active' | 'Inactive';
  createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class OfferService {
  private readonly api = inject(ApiService);
  private readonly _offers = signal<OfferItem[]>([]);
  private readonly _loading = signal<boolean>(false);

  readonly offers = this._offers.asReadonly();
  readonly loading = this._loading.asReadonly();

  load(): void {
    this._loading.set(true);
    this.api.get<any>('/feature/offers/admin').pipe(take(1)).subscribe({
      next: (res) => {
        const list = Array.isArray(res) ? res : (res?.data ?? []);
        this._offers.set(list);
        this._loading.set(false);
      },
      error: () => {
        this._loading.set(false);
      },
    });
  }

  create(payload: Partial<OfferItem>): Observable<OfferItem> {
    return this.api.post<OfferItem>('/feature/offers/admin', payload).pipe(
      take(1),
      tap((created) => {
        this._offers.update((prev) => [created, ...prev]);
      }),
    );
  }

  update(id: string, payload: Partial<OfferItem>): Observable<OfferItem> {
    return this.api.patch<OfferItem>(`/feature/offers/admin/${id}`, payload).pipe(
      take(1),
      tap((updated) => {
        this._offers.update((prev) => prev.map((o) => (o.id === id ? updated : o)));
      }),
    );
  }

  delete(id: string): Observable<any> {
    return this.api.delete(`/feature/offers/admin/${id}`).pipe(
      take(1),
      tap(() => {
        this._offers.update((prev) => prev.filter((o) => o.id !== id));
      }),
    );
  }

  bulkUpdateStatus(ids: string[], status: 'Active' | 'Inactive'): Observable<any> {
    const isActive = status === 'Active';
    return this.api.patch('/feature/offers/admin/bulk-status', { ids, isActive }).pipe(
      take(1),
      tap(() => {
        this._offers.update((prev) =>
          prev.map((o) => (ids.includes(o.id) ? { ...o, isActive, status } : o)),
        );
      }),
    );
  }

  bulkDelete(ids: string[]): Observable<any> {
    return this.api.post('/feature/offers/admin/bulk-delete', { ids }).pipe(
      take(1),
      tap(() => {
        this._offers.update((prev) => prev.filter((o) => !ids.includes(o.id)));
      }),
    );
  }
}
