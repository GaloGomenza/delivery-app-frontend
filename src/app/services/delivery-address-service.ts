import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';

export interface DeliveryAddress {
  id?: number;
  address: string;
  latitude: number;
  longitude: number;
  isDefault: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class DeliveryAddressService {
  address = signal<string | null>(null);
  latitude = signal<number | null>(null);
  longitude = signal<number | null>(null);

  deliveryAddresses = signal<DeliveryAddress[] | null>(null);
  currentDeliveryAddress = signal<DeliveryAddress | null>(null);
  error = signal<string | null>(null);

  activeAddress = computed<DeliveryAddress | null>(() => {
    const current = this.currentDeliveryAddress();
    if (current) return current;

    const list = this.deliveryAddresses();
    if (list && list.length > 0) {
      return list.find((a) => a.isDefault) ?? list[0];
    }

    return null;
  });

  private http = inject(HttpClient);
  private apiUrl = 'api/v1/users/me/delivery-address';

  constructor() {
    const stored = this.getCurrentDeliveryAddress();
    if (stored != null) {
      this.currentDeliveryAddress.set(stored);
    }
  }

  getDeliveryAddresses(): void {
    this.http.get<DeliveryAddress[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.error.set(null);
        this.deliveryAddresses.set(data);

        if (data.length === 0) {
          this.removeCurrentDeliveryAddress();
          return;
        }

        const current = this.currentDeliveryAddress() ?? this.getCurrentDeliveryAddress();
        const existingCurrent = current
          ? data.find((item) => item.id === current.id)
          : undefined;

        if (existingCurrent) {
          this.setCurrentDeliveryAddress(existingCurrent);
        } else {
          const defaultAddress = data.find((item) => item.isDefault) ?? data[0];
          this.setCurrentDeliveryAddress(defaultAddress);
        }
      },
      error: () => {
        console.log('error en delivery addresses');
      },
    });
  }

  createDeliveryAddress(body: DeliveryAddress): void {

    this.error.set(null);

    this.http.post<DeliveryAddress>(this.apiUrl, body).subscribe({

        next: (created) => {

            this.setCurrentDeliveryAddress(created);

            this.address.set(null);
            this.latitude.set(null);
            this.longitude.set(null);

            this.getDeliveryAddresses();
        },

        error: (err) => {

            this.error.set(
                err.error?.message ??
                'No se pudo guardar la dirección.'
            );
        }
    });
}

  deleteDeliveryAddress(id: number): void {
    this.http.delete<void>(`${this.apiUrl}/${id}`).subscribe({
      next: () => {
        if (this.currentDeliveryAddress()?.id === id) {
          this.removeCurrentDeliveryAddress();
        }
        this.getDeliveryAddresses();
      },
      error: () => {
        console.log('error deleting delivery address');
      },
    });
  }

  setDeliveryAddressAsDefault(id: number): void {
    this.http.patch<DeliveryAddress>(`${this.apiUrl}/${id}`, '').subscribe({
      next: (updated) => {
        if (updated) {
          this.setCurrentDeliveryAddress(updated);
        }
        this.getDeliveryAddresses();
      },
      error: () => {
        console.log('error setting default delivery address');
      },
    });
  }

  setCurrentDeliveryAddress(deliveryAddress: DeliveryAddress): void {
    sessionStorage.setItem('currentDeliveryAddress', JSON.stringify(deliveryAddress));
    this.currentDeliveryAddress.set(deliveryAddress);
  }

  getCurrentDeliveryAddress(): DeliveryAddress | null {
    const storedValue = sessionStorage.getItem('currentDeliveryAddress');
    if (storedValue == null) {
      return null;
    }
    return JSON.parse(storedValue);
  }

  removeCurrentDeliveryAddress(): void {
    sessionStorage.removeItem('currentDeliveryAddress');
    this.currentDeliveryAddress.set(null);
  }

  clearAddresses(): void {
    this.removeCurrentDeliveryAddress();
    this.deliveryAddresses.set(null);
    this.address.set(null);
    this.latitude.set(null);
    this.longitude.set(null);
    this.error.set(null);
  }
}