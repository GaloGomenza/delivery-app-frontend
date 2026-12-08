import { Component, inject, OnInit, signal } from '@angular/core';
import { AuthService } from '../../auth/service/auth-service';
import { Router, RouterLink } from '@angular/router';
import { StoreService } from '../../services/store-service';
import { PaymentService } from '../../services/payment-service';
import { PageQuery, StoreSortBy } from '../../models/Pagination';
import { Store } from '../../models/Store';
import { DeliveryAddressService } from '../../services/delivery-address-service';


@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  authService = inject(AuthService);
  deliveryAddressService = inject(DeliveryAddressService);
  private storeService = inject(StoreService);
  private paymentService = inject(PaymentService);
  private router = inject(Router);

  stores = signal<Store[]>([]);
  error = signal<string | null>(null);

  mercadoPagoEstado = signal<'conectado' | 'error' | null>(null);
  mercadoPagoDetalle = signal('');

  ngOnInit(): void {
    this.cargar();

    if (this.authService.loggedUser()?.role == 'ROLE_ADMINISTRATOR') {
      this.cargarMercadoPago();
    }
  }

  cargar(): void {

    const rol = this.authService.loggedUser()?.role;

    const query: PageQuery<StoreSortBy> = {
      page: 0,
      size: 25,
      sortBy: 'name',
      direction: 'asc',
    }

    if (rol === 'ROLE_MERCHANT') {
      const request = this.storeService.getMyStores(query, {});

      request.subscribe({
        next: (res) => {
          this.stores.set(res.content);

        },
        error: (err) => {
          console.log(err);
          this.error.set('No se pudieron cargar las tiendas');

        },
      });

    }

    if (rol === 'ROLE_CONSUMER') {
      this.deliveryAddressService.getDeliveryAddresses();
    }
  }

  cargarMercadoPago(): void {
    this.paymentService.getStatus().subscribe({
      next: (status) => {
        if (status.connected) {
          this.mercadoPagoEstado.set('conectado');
          this.mercadoPagoDetalle.set(status.email ?? '');
        } else {
          this.mercadoPagoEstado.set('error');
          this.mercadoPagoDetalle.set(status.message ?? 'No se pudo conectar');
        }
      },
      error: () => {
        this.mercadoPagoEstado.set('error');
        this.mercadoPagoDetalle.set('No se pudo consultar el estado');
      },
    });
  }

  onNavigate(id: string): void {
    if (id) {
      this.router.navigateByUrl('/orders/store/' + id);
    }
  }


}
