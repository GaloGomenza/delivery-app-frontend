import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal, OnInit } from '@angular/core';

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

  address = signal<String | null>(null);
  latitude = signal<number | null>(null);
  longitude = signal<number | null>(null);

  deliveryAddresses = signal<DeliveryAddress[] | null>(null);

  currentDeliveryAddress = signal<DeliveryAddress | null>(null);

  error = signal<String | null>(null);

  private http = inject(HttpClient);
  private apiUrl = 'api/v1/users/me/delivery-address';

  constructor() {
    const currentDeliveryAddress = this.getCurrentDeliveryAddress();
    if (currentDeliveryAddress == null) {
      this.http.get<DeliveryAddress[]>(this.apiUrl).subscribe({
        next: (data) => {
          for (let index = 0; index < data.length; index++) {
            const element = data[index];
            if (element.isDefault) {
              this.setCurrentDeliveryAddress(element);
            }
          }
        },
        error: (err) => {
          console.log('error en delivery addresses');
        }
      })
    }
    else {
      this.currentDeliveryAddress.set(currentDeliveryAddress);
    }
  }




  getDeliveryAddresses() {
    this.http.get<DeliveryAddress[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.deliveryAddresses.set(data);
        /*if (this.deliveryAddresses.length == 0) {
          this.removeCurrentDeliveryAddress();
        }
        let existsCurrentDeliveryAddress = false;
        */

        for (let index = 0; index < data.length; index++) {
            const element = data[index];
            if (element.isDefault) {
              this.setCurrentDeliveryAddress(element);
            }
        }
        /*for (let index = 0; index < data.length; index++) {
          const element = data[index];
          if (element.id == this.getCurrentDeliveryAddress()?.id) {
            existsCurrentDeliveryAddress = true;
          } */
        /*
        }
        if (!existsCurrentDeliveryAddress) {
          this.updateCurrentDeliveryAddressToDefault();
        }*/
      },
      error: (err) => {
        console.log('error en delivery addresses');
      }
    })
  }

  createDeliveryAddress(body: DeliveryAddress) {
    this.http.post<DeliveryAddress>(this.apiUrl, body).subscribe({
      next: (data) => {
        this.getDeliveryAddresses();
      },
      error: (err) => {
        console.log('error creating delivery address');
      }
    })
  }

  deleteDeliveryAddress(id: number) {
    this.http.delete<void>(this.apiUrl + '/' + id).subscribe({
      next: (data) => {
        this.getDeliveryAddresses();

      },
      error: (err) => {
        console.log('error deleting delivery address');
      }
    })
  }

  setDeliveryAddressAsDefault(id: number) {
    this.http.patch<DeliveryAddress>(this.apiUrl + '/' + id, '').subscribe({
      next: (data) => {
        this.getDeliveryAddresses();
      },
      error: (err) => {
        console.log('error deleting delivery address');
      }
    })
  }


  updateCurrentDeliveryAddressToDefault() {
    this.removeCurrentDeliveryAddress();

    const data = this.deliveryAddresses();
    if (data != null) {
      for (let index = 0; index < data.length; index++) {
        const element = data[index];
        if (element.isDefault) {
          this.setCurrentDeliveryAddress(element);
        }
      }
    }
  }


  setCurrentDeliveryAddress(deliveryAddress: DeliveryAddress) {
    sessionStorage.setItem('currentDeliveryAddress', JSON.stringify(deliveryAddress));
  }

  getCurrentDeliveryAddress(): DeliveryAddress | null {
    let storedValue = sessionStorage.getItem('currentDeliveryAddress');
    if (storedValue == null) {
      return null;
    }
    return JSON.parse(storedValue);
  }

  removeCurrentDeliveryAddress() {
    sessionStorage.removeItem('currentDeliveryAddress');
  }



}
