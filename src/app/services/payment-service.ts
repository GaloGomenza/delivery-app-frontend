import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MercadoPagoStatus } from '../models/MercadoPagoStatus';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private http = inject(HttpClient);
  private url = 'api/v1/payments/status';

  getStatus(): Observable<MercadoPagoStatus> {
    return this.http.get<MercadoPagoStatus>(this.url);
  }
}
