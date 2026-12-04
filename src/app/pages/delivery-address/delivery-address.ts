import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../auth/service/auth-service';
import { EnvioGeocode } from '../../components/envio-geocode/envio-geocode';
import { EnvioMap } from '../../components/envio-map/envio-map';
import { DeliveryAddressService } from '../../services/delivery-address-service';

@Component({
  selector: 'app-delivery-address',
  imports: [EnvioGeocode, EnvioMap],
  providers: [DeliveryAddressService],
  styleUrl: './delivery-address.css',
  templateUrl: './delivery-address.html',
})
export class DeliveryAddress {

  private authService = inject(AuthService);
  private deliveryAddressService = inject(DeliveryAddressService);


}
