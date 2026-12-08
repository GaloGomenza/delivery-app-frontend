import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

export interface NominatimResult {
  place_id: number;
  lat: string;
  lon: string;
  display_name: string;
  address?: {
    road?: string;
    pedestrian?: string;
    footway?: string;
    house_number?: string;
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    state?: string;
    country?: string;
    postcode?: string;
  };
}


@Service()
export class GeocodeService {

  private http = inject(HttpClient);
  private readonly baseUrl = 'https://nominatim.openstreetmap.org';

  // Forward Geocoding: Address/Place -> Coordinates
  search(query: string): Observable<NominatimResult[]> {
    const params = new HttpParams()
      .set('q', query)
      .set('format', 'json')
      .set('addressdetails', '1')
      .set('limit', '5');

    return this.http.get<NominatimResult[]>(`${this.baseUrl}/search`, { params });
  }

  // Reverse Geocoding: Coordinates -> Address
  reverse(lat: number, lon: number): Observable<NominatimResult> {
    const params = new HttpParams()
      .set('lat', lat.toString())
      .set('lon', lon.toString())
      .set('format', 'json');

    return this.http.get<NominatimResult>(`${this.baseUrl}/reverse`, { params });
  }

}
