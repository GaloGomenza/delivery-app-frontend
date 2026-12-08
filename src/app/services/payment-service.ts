import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CheckoutPreference } from '../models/CheckoutPreference';
import { MercadoPagoStatus } from '../models/MercadoPagoStatus';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private http = inject(HttpClient);
  private url = 'api/v1/payments';

  getStatus(): Observable<MercadoPagoStatus> {
    return this.http.get<MercadoPagoStatus>(this.url + '/status');
  }

  createCheckout(orderId: number): Observable<CheckoutPreference> {
    return this.http.post<CheckoutPreference>(this.url + '/checkout/' + orderId, {});
  }
}
