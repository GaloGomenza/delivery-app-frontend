import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PageQuery, PaginationResult } from '../models/Pagination';
import {
  CreateReviewRequest,
  Review,
  StoreReviewSummary,
} from '../models/Review';

export interface ReviewFilter {
  rating?: number | null;
  dateFrom?: string;
  dateTo?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ReviewService {
  private http = inject(HttpClient);
  private apiUrl = 'api/v1/reviews';

  createReview(body: CreateReviewRequest): Observable<Review> {
    return this.http.post<Review>(this.apiUrl, body);
  }

getReviewsByStore(
  storeId: number,
  query: PageQuery,
  filter?: ReviewFilter
): Observable<PaginationResult<Review>> {
  let params = new HttpParams()
    .set('page', query.page)
    .set('size', query.size)
    .set('sortBy', query.sortBy)
    .set('direction', query.direction);

  if (filter?.rating != null) params = params.set('rating', filter.rating);
  if (filter?.dateFrom) params = params.set('dateFrom', filter.dateFrom);
  if (filter?.dateTo) params = params.set('dateTo', filter.dateTo);

  return this.http.get<PaginationResult<Review>>(`${this.apiUrl}/store/${storeId}`, { params });
}

  getStoreSummary(storeId: number): Observable<StoreReviewSummary> {
    return this.http.get<StoreReviewSummary>(`${this.apiUrl}/store/${storeId}/summary`);
  }

  getMyReviews(query: PageQuery): Observable<PaginationResult<Review>> {
    const params = new HttpParams()
      .set('page', query.page)
      .set('size', query.size)
      .set('sortBy', query.sortBy)
      .set('direction', query.direction);

    return this.http.get<PaginationResult<Review>>(`${this.apiUrl}/my-reviews`, { params });
  }
}

