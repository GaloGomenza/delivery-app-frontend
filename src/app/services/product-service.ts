import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PageQuery, PaginationResult } from '../models/Pagination';
import { Product, ProductRequest, ProductStatus } from '../models/Product';
import { Ubicacion } from './store-service';

export interface ProductFilter {
  id?: number | null;
  name?: string;
  description?: string;
  status?: ProductStatus | '';
  storeId?: number | null;
  priceMin?: number | null;
  priceMax?: number | null;
  stockMin?: number | null;
  stockMax?: number | null;
  location?: Ubicacion;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private http = inject(HttpClient);
  private apiUrl = 'api/v1/products';

  getProducts(query: PageQuery, filter: ProductFilter): Observable<PaginationResult<Product>> {
    let params = new HttpParams()
      .set('page', query.page)
      .set('size', query.size)
      .set('sortBy', query.sortBy)
      .set('direction', query.direction);

    if (filter.name?.trim()) params = params.set('name', filter.name.trim());
    if (filter.status) params = params.set('status', filter.status);
    if (filter.storeId != null) params = params.set('storeId', filter.storeId);
    if (filter.location) {
      params = params
        .set('latitude', filter.location.latitude)
        .set('longitude', filter.location.longitude)
        .set('distance', filter.location.distance);
    }
    if (filter.id != null) params = params.set('id', filter.id);
    if (filter.description?.trim()) params = params.set('description', filter.description.trim());

    if (filter.priceMin != null) params = params.set('priceMin', filter.priceMin);
    if (filter.priceMax != null) params = params.set('priceMax', filter.priceMax);

    if (filter.stockMin != null) params = params.set('stockMin', filter.stockMin);
    if (filter.stockMax != null) params = params.set('stockMax', filter.stockMax);

    return this.http.get<PaginationResult<Product>>(this.apiUrl, { params });
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  createProduct(body: ProductRequest): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, body);
  }

  updateProduct(id: number, body: ProductRequest): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${id}`, body);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Basic upload returning the parsed JSON response
  uploadProductFile(file: File, idProducto: number, extraFields?: Record<string, string>): Observable<unknown> {
    const formData = new FormData();
    formData.append('file', file, file.name);

    if (extraFields) {
      Object.entries(extraFields).forEach(([key, value]) => {
        formData.append(key, value);
      });
    }

    return this.http.post(this.apiUrl + "/"+ idProducto +"/imageUpload" , formData);
  }

}