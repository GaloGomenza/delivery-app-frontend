
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { PageQuery } from '../../../models/Pagination';
import { Product } from '../../../models/Product';
import { ProductService } from '../../../services/product-service';
import { CurrencyPipe } from '@angular/common';
import { Ubicacion } from '../../../services/store-service';
import { DeliveryAddressService } from '../../../services/delivery-address-service';

type ProductSortBy = 'id' | 'name' | 'price';

@Component({
  selector: 'app-consumer-product-list',
  imports: [RouterLink, FormsModule, CurrencyPipe],
  templateUrl: './consumer-product-list.html',
  styleUrl: './consumer-product-list.css',
})
export class ConsumerProductList implements OnInit {
  private productService = inject(ProductService);
  private deliveryAddressService = inject(DeliveryAddressService);
  private router = inject(Router);

  products = signal<Product[]>([]);

  page = signal(0);
  size = signal(12);
  sortBy = signal<ProductSortBy>('name');
  direction = signal<'asc' | 'desc'>('asc');
  ubicacion: Ubicacion | null = null;

  search = signal('');
  totalPages = signal(0);
  totalElements = signal(0);

  loading = signal(false);
  error = signal<string | null>(null);

  private timer?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {

    const deliveryAddress = this.deliveryAddressService.getCurrentDeliveryAddress();
    if (deliveryAddress != null){
       this.ubicacion = {
          latitude: deliveryAddress.latitude,
          longitude: deliveryAddress.longitude,
          distance: 10000
        };
        this.cargarProductos();
    } else{
       alert('Para poder visualizar productos debes tener al menos una direccion de envio.');
       this.router.navigateByUrl('home');
  
    }

    /*

    if (navigator.geolocation) {

      navigator.geolocation.getCurrentPosition((position) => {

        const coords: [number, number] = [position.coords.latitude, position.coords.longitude];
        this.ubicacion = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          distance: 10000
        };

        this.cargarProductos();

      }, () => {
        alert('No se pudo obtener la geolocalizacion.\nPara poder visualizar productos activa la geolocalizacion en tu navegador o dispostivo');
      }

      )
    } else {
      alert('Geolocalizacion no soportada por el navegador\nPara poder visualizar productos activa la geolocalizacion en tu navegador o dispostivo');
    }

    */

  }

  cargarProductos(): void {
    this.loading.set(true);
    this.error.set(null);

    const query: PageQuery = {
      page: this.page(),
      size: this.size(),
      sortBy: this.sortBy(),
      direction: this.direction(),
    };
    if (this.ubicacion) {
      this.productService
        .getProducts(query, {
          name: this.search(),
          status: 'AVAILABLE',
          location: this.ubicacion,
        })
        .pipe(finalize(() => this.loading.set(false)))
        .subscribe({
          next: (res) => {
            this.products.set(res.content);
            this.totalPages.set(res.totalPages);
            this.totalElements.set(res.totalElements);
          },
          error: (err) => {
            console.error(err);
            this.error.set('No se pudieron cargar los productos.');
          },
        });
    }
  }

  buscar(value: string): void {
    this.search.set(value);

    clearTimeout(this.timer);

    this.timer = setTimeout(() => {
      this.page.set(0);
      this.cargarProductos();
    }, 300);
  }

  ordenar(col: ProductSortBy): void {
    if (this.sortBy() === col) {
      this.direction.update((d) => d === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortBy.set(col);
      this.direction.set('asc');
    }

    this.page.set(0);
    this.cargarProductos();
  }

  flecha(col: ProductSortBy): string {
    if (this.sortBy() !== col) return '';

    return this.direction() === 'asc' ? ' ↑' : ' ↓';
  }

  irAPagina(p: number): void {
    this.page.set(p);
    this.cargarProductos();
  }
}
