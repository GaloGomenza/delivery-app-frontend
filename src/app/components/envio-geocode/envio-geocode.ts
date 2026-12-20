import { Component, inject } from '@angular/core';
import { GeocodeService, NominatimResult } from '../../services/geocode-service';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, filter, switchMap, tap } from 'rxjs';
import { CommonModule } from '@angular/common';
import { DeliveryAddressService } from '../../services/delivery-address-service';


@Component({
  imports: [CommonModule, ReactiveFormsModule],
  selector: 'app-envio-geocode',
  styleUrl: './envio-geocode.css',
  templateUrl: './envio-geocode.html',
})
export class EnvioGeocode {

  private nominatim = inject(GeocodeService);
  private deliveryAddressService = inject(DeliveryAddressService);
  searchControl = new FormControl('');
  results: NominatimResult[] = [];
  buscando = false;

  constructor() {
    this.searchControl.valueChanges.pipe(
      debounceTime(500), // Wait 500ms after typing stops
      distinctUntilChanged(),
      filter((value): value is string => !!value && value.length > 2),
      tap(() => this.buscando = true),
      switchMap(query => this.nominatim.search(query + ' Argentina'))
    ).subscribe({
      next: data => {
        this.results = data;
        this.buscando = false;
      },
      error: () => {
        this.buscando = false;
      }
    });
  }


private formatearDireccion(item: NominatimResult): string {
  const addr = item.address;
  if (!addr) return item.display_name;

  const calle = addr.road || addr.pedestrian || addr.footway || "";
  const numero = addr.house_number || "";
  const ciudad = addr.city || addr.town || addr.village || addr.municipality || "";
  const provincia = addr.state || "";
  const pais = addr.country || "";

  const calleYNumero = [calle, numero].filter(Boolean).join(" ");
  const formateada = [calleYNumero, ciudad, provincia, pais].filter(Boolean).join(", ");

  return formateada || item.display_name;
}

selectPlace(place: NominatimResult) {
    let direccionFormateada = this.formatearDireccion(place);
    if (place.lat != undefined && place.lon != undefined){
    this.deliveryAddressService.address.set(direccionFormateada);
    this.deliveryAddressService.latitude.set(Number(place.lat));
    this.deliveryAddressService.longitude.set(Number(place.lon));
    }
    
}





}
