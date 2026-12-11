import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ComplaintPageResponse,
  ComplaintResponse,
  ComplaintStatus,
  CreateComplaintRequest,
  ResolveComplaintRequest,
} from '../models/Complaint';

@Injectable({
  providedIn: 'root',
})
export class ComplaintService {
  private http = inject(HttpClient);

  createComplaint(
    orderId: number,
    payload: CreateComplaintRequest
  ): Observable<ComplaintResponse> {
    return this.http.post<ComplaintResponse>(
      `api/v1/orders/${orderId}/complaints`,
      payload
    );
  }

  getAdminComplaints(query: {
    status?: ComplaintStatus;
    page: number;
    size: number;
    sortBy?: string;
    direction?: 'asc' | 'desc';
  }): Observable<ComplaintPageResponse> {
    let params = new HttpParams()
      .set('page', query.page)
      .set('size', query.size)
      .set('sortBy', query.sortBy ?? 'createdAt')
      .set('direction', query.direction ?? 'desc');

    if (query.status) {
      params = params.set('status', query.status);
    }

    return this.http.get<ComplaintPageResponse>('api/v1/admin/complaints', {
      params,
    });
  }

  resolveComplaint(
    id: number,
    payload: ResolveComplaintRequest
  ): Observable<ComplaintResponse> {
    return this.http.patch<ComplaintResponse>(
      `api/v1/admin/complaints/${id}/resolve`,
      payload
    );
  }
}