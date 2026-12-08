import { Component, inject, OnInit, signal } from '@angular/core';
import { AuthService } from '../../auth/service/auth-service';
import { EnvioGeocode } from '../../components/envio-geocode/envio-geocode';
import { EnvioMap } from '../../components/envio-map/envio-map';
import { DeliveryAddress as DeliveryAddressModel, DeliveryAddressService } from '../../services/delivery-address-service';

@Component({
  selector: 'app-delivery-address',
  imports: [EnvioGeocode, EnvioMap],
  providers: [DeliveryAddressService],
  styleUrl: './delivery-address.css',
  templateUrl: './delivery-address.html',
})
export class DeliveryAddress implements OnInit {

  private authService = inject(AuthService);
  private deliveryAddressService = inject(DeliveryAddressService);

  ngOnInit(): void {
    this.deliveryAddressService.getDeliveryAddresses();
  }

  cambiarDireccionEnvio(deliveryAddress: DeliveryAddressModel){
    this.deliveryAddressService.setCurrentDeliveryAddress(deliveryAddress);

  }

  establecerDireccionPorDefecto(deliveryAddress: DeliveryAddressModel){
    if (deliveryAddress.id == null) return;
    this.deliveryAddressService.setDeliveryAddressAsDefault(deliveryAddress.id);
   }

  eliminarDireccionEnvio(deliveryAddress: DeliveryAddressModel){
    if (deliveryAddress.id == null) return;
    this.deliveryAddressService.deleteDeliveryAddress(deliveryAddress.id);
  }

}
