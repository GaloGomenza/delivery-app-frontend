import { Component, HostListener, inject, OnInit, signal } from '@angular/core';
import { Store } from '../../models/Store';
import { StoreService, Ubicacion } from '../../services/store-service';
import { Ubicacion_provisoria } from '../../models/Ubicacion_Provisoria';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../services/product-service';
import { AuthService } from '../../auth/service/auth-service';
import { Product } from '../../models/Product';
import { CurrencyPipe } from '@angular/common';
import { CartService } from '../../services/cart-service';
import { StoreReviews } from '../store-reviews/store-reviews';
import { DeliveryAddressService } from '../../services/delivery-address-service';

@Component({
  selector: 'app-store-detail',
  imports: [RouterLink, CurrencyPipe, StoreReviews],
  templateUrl: './store-detail.html',
  styleUrl: './store-detail.css',
})
export class StoreDetail implements OnInit {

  private service = inject(StoreService);
  private productService = inject(ProductService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private deliveryAddressService = inject(DeliveryAddressService);
  authService = inject(AuthService);
  cartService = inject(CartService)

  storeId = Number(this.route.snapshot.params['id']);
  esComerciante = this.authService.loggedUser()?.role === 'ROLE_MERCHANT';
  esConsumidor = this.authService.loggedUser()?.role === 'ROLE_CONSUMER';
  store = signal<Store | null>(null);
  products = signal<Product[]>([]);
  page = signal(0);
  totalPages = signal(0);
  totalElements = signal(0);
  cargandoProductos = signal(false);
  errorProductos = signal<string | null>(null);
  mensajeCarrito = signal<string | null>(null);
  confirmandoBorrado = signal(false);
  eliminando = signal(false);
  ubicacion: Ubicacion | undefined = undefined;

  ngOnInit(): void {
    this.service.getStoreById(this.storeId).subscribe({
      next: (info) => this.store.set(info),
      error: (e) => console.log(e),
    });

    if (this.esConsumidor) {

      const deliveryAddress = this.deliveryAddressService.getCurrentDeliveryAddress();
      if (deliveryAddress != null) {
        this.ubicacion = {
          latitude: deliveryAddress.latitude,
          longitude: deliveryAddress.longitude,
          distance: 10000,
        };
        this.cargarProductos();

      } else {
        alert('Para poder continuar con la compra debes tener al menos una direccion de envio.');
        this.router.navigateByUrl('home');
      }
      /* if (navigator.geolocation) {
         navigator.geolocation.getCurrentPosition(
           (position) => {
             // 1. Si el navegador da permiso, usa las coordenadas reales
             this.ubicacion = {
               latitude: position.coords.latitude,
               longitude: position.coords.longitude,
               distance: 10000,
             };
             this.cargarProductos();
           },
           () => {
             // 2. Fallback: si rechaza o falla el GPS, usa la provisoria y carga igual
             this.ubicacion = Ubicacion_provisoria;
             this.cargarProductos();
           }
         );
       } else {
         // 3. Fallback: si el navegador no soporta geolocalización, usa la provisoria
         this.ubicacion = Ubicacion_provisoria;
         this.cargarProductos();
       }*/
    } else {
      this.cargarProductos();
    }
  }

  cargarProductos(): void {
    this.cargandoProductos.set(true);
    this.errorProductos.set(null);

    this.productService
      .getProducts(
        {
          page: this.page(),
          size: 10,
          sortBy: 'name',
          direction: 'asc'
        },
        {
          storeId: this.storeId,
          status: this.esConsumidor ? 'AVAILABLE' : '',
          location: this.esConsumidor ? this.ubicacion : undefined,
        }
      )
      .subscribe({
        next: (res) => {
          this.products.set(res.content);
          this.totalPages.set(res.totalPages);
          this.totalElements.set(res.totalElements);
          this.cargandoProductos.set(false);
        },
        error: (e) => {
          console.log(e);
          this.errorProductos.set('No se pudieron cargar los productos');
          this.cargandoProductos.set(false);
        }
      });
  }

  agregarAlCarrito(product: Product): void {
    const currentStore = this.store();

    if (!currentStore) {
      return;
    }

    if (product.stock <= 0) {
      this.mensajeCarrito.set(`No hay stock disponible de ${product.name}.`);
      return;
    }

    if (this.cantidadEnCarrito(product.id) >= product.stock) {
      this.mensajeCarrito.set(
        `Alcanzaste el stock máximo disponible (${product.stock}) para ${product.name}.`
      );
      return;
    }

    const added = this.cartService.addProduct(product, currentStore);

    if (!added) {
      this.mensajeCarrito.set(
        'Ya tenés un carrito de otro comercio. Finalizalo o cancelalo antes de comprar en este comercio.'
      );
      return;
    }

    this.mensajeCarrito.set(`${product.name} agregado al carrito`);
  }

  cantidadEnCarrito(productId: number): number {
    const cart = this.cartService.cart();
    if (!cart || cart.storeId !== this.storeId) {
      return 0;
    }
    return cart.items.find((item) => item.product.id === productId)?.quantity ?? 0;
  }

  decrementarProducto(product: Product): void {
    const actual = this.cantidadEnCarrito(product.id);
    this.cartService.updateQuantity(product.id, actual - 1);
    this.mensajeCarrito.set(null);
  }

  abrirCarrito(): void {
    this.router.navigate(['/cart']);
  }

  irAPagina(p: number): void {
    this.page.set(p);
    this.cargarProductos();
  }

  pedirConfirmacionBorrado(): void {
    this.confirmandoBorrado.set(true);
  }

  cancelarBorrado(): void {
    this.confirmandoBorrado.set(false);
  }

  borrarStore(): void {
    this.eliminando.set(true);

    this.service.deleteStore(this.storeId).subscribe({
      next: () => {
        alert('Comercio eliminado');
        this.router.navigate(['/store/list']);
      },
      error: (e) => {
        console.log(e);
        this.eliminando.set(false);
        this.confirmandoBorrado.set(false);
        alert("El comercio no se puede eliminar")
      }
    });
  }

  @HostListener('window:beforeunload', ['$event'])
  advertirAlCerrar(event: BeforeUnloadEvent): void {

    const currentCart = this.cartService.cart();

    if (currentCart && currentCart.storeId === this.storeId) {
      event.preventDefault();
      event.returnValue = '';
    }
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }
}
