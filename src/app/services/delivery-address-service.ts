import { Injectable, signal } from '@angular/core';

@Injectable()
export class DeliveryAddressService {

  address = signal<String | null>(null);
  latitude = signal<number | null>(null);
  longitude = signal<number | null>(null);
}
