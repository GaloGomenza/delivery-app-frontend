import { AfterViewInit, Component, inject, OnDestroy } from '@angular/core';
import { Icon, LeafletMap, Marker, TileLayer } from 'leaflet';
import { DeliveryAddress, DeliveryAddressService } from '../../services/delivery-address-service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-envio-map',
  styleUrl: './envio-map.css',
  templateUrl: './envio-map.html',
})
export class EnvioMap implements AfterViewInit, OnDestroy{
  
  private deliveryAddressService = inject(DeliveryAddressService);
  private fb = inject(FormBuilder);

  private map!: any;
  private userMarker: Marker | undefined;

  private formulario = this.fb.nonNullable.group(
    {
    addtionalAddress: ['', [Validators.maxLength(20)]],
    }
  )

  ngAfterViewInit(): void {
    const latitude = this.deliveryAddressService.latitude();
    const longitude = this.deliveryAddressService.longitude();

    if (latitude != null && longitude != null ) {
      this.initMap(latitude, longitude);
      this.setLocationOnMap(latitude, longitude);
    }
  }

  private initMap(latitude: number, longitude: number) {
      this.map = new LeafletMap('map').setView([latitude, longitude], 13);
  
      new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(this.map);
    }

  setLocationOnMap(latitude: number, longitude: number) {
  
        const myIcon = new Icon({
          iconUrl: '/assets/maps/customer-marker-icon.png',
          iconSize: [25, 41]
        })
        if (this.userMarker) {
            this.userMarker = new Marker([latitude, longitude]);
        } else {
            this.userMarker = new Marker([latitude, longitude], {
              icon: myIcon,
              draggable: true
            })
              .addTo(this.map);
   
            this.userMarker.on('dragend', (event) => {
              const marker = event.target;
              const position = marker.getLatLng();
              marker.setLatLng(position).openPopup();
              this.map.setView(position, 19);
              this.deliveryAddressService.latitude.set(position.lat);
              this.deliveryAddressService.longitude.set(position.lng);
            })
        }
  
          this.map.setView([latitude, longitude], 19);
        
  
    }

  guardar(){

    const addressOriginal = String(this.deliveryAddressService.address() || "");
    const latitude = this.deliveryAddressService.latitude();
    const longitude = this.deliveryAddressService.longitude();
    if (latitude == null || longitude == null) {
      return;
    }
    const addressAditional = this.formulario.controls['addtionalAddress'].value;
    const posicionComa = addressOriginal?.indexOf(",");
    let addressFinal;

    if(posicionComa != -1 && addressAditional.trim() != ""){
      addressFinal =  addressOriginal.slice(0, posicionComa) + ' # ' + addressAditional.trim()
       + addressOriginal.slice(posicionComa);

    }else{
      addressFinal = addressOriginal;
    }
    let isDefault = false;
    if (this.deliveryAddressService.deliveryAddresses()?.length == 0){
      isDefault = true;
    }
    const deliveryAddress: DeliveryAddress = {
      address: addressFinal,
      latitude,
      longitude,
      isDefault: isDefault
    }
    this.deliveryAddressService.createDeliveryAddress(deliveryAddress);
    this.deliveryAddressService.setCurrentDeliveryAddress(deliveryAddress);
    //console.log(addressFinal);
    //console.log('Lat: ' + this.deliveryAddressService.latitude() + ', Lgn: ' + this.deliveryAddressService.longitude());
    this.deliveryAddressService.address.set(null);
    this.deliveryAddressService.latitude.set(null);
    this.deliveryAddressService.longitude.set(null);
  
  }

  cancelar(){
    this.deliveryAddressService.address.set(null);
    this.deliveryAddressService.latitude.set(null);
    this.deliveryAddressService.longitude.set(null);
  }


  ngOnDestroy(): void {
    this.map?.remove();
  }


}
