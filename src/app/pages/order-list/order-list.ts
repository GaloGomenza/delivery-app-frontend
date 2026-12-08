import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../auth/service/auth-service';
import { OrderResponse } from '../../models/OrderResponse';
import { OrderSortBy, PageQuery } from '../../models/Pagination';
import { OrderService } from '../../services/order-service';
import { ReviewService } from '../../services/review-service';

@Component({
  selector: 'app-order-list',
  imports: [RouterLink, FormsModule],
  templateUrl: './order-list.html',
  styleUrl: './order-list.css',
})
export class OrderList implements OnInit {
  private orderService = inject(OrderService);
  private reviewService = inject(ReviewService);
  private authService = inject(AuthService);

  esConsumidor = computed(() => this.authService.loggedUser()?.role === 'ROLE_CONSUMER');

  orders = signal<OrderResponse[]>([]);
  page = signal(0);
  size = signal(10);
  sortBy = signal<OrderSortBy>('id');
  direction = signal<'asc' | 'desc'>('desc');
  statusFilter = signal('');
  totalPages = signal(0);
  totalElements = signal(0);

  loading = signal(false);
  error = signal<string | null>(null);

  pedidoAResenar = signal<OrderResponse | null>(null);
  rating = signal(5);
  hoverRating = signal(0);
  comment = signal('');
  enviandoResena = signal(false);
  errorResena = signal<string | null>(null);
  mensajeResena = signal<string | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.error.set(null);

    const query: PageQuery<OrderSortBy> = {
      page: this.page(),
      size: this.size(),
      sortBy: this.sortBy(),
      direction: this.direction(),
    };

    this.orderService
      .getAllOrders(query, {
        status: this.statusFilter() || undefined,
      })
      .subscribe({
        next: (res) => {
          this.orders.set(res.content);
          this.totalPages.set(res.totalPages);
          this.totalElements.set(res.totalElements);
          this.loading.set(false);
        },
        error: (err) => {
          console.log(err);
          this.error.set('No se pudieron cargar los pedidos');
          this.loading.set(false);
        },
      });
  }

  onStatusFilterChange(status: string): void {
    this.statusFilter.set(status);
    this.page.set(0);
    this.cargar();
  }

  irAPagina(p: number): void {
    if (p >= 0 && p < this.totalPages()) {
      this.page.set(p);
      this.cargar();
    }
  }

  abrirModalResena(order: OrderResponse): void {
    this.pedidoAResenar.set(order);
    this.rating.set(5);
    this.hoverRating.set(0);
    this.comment.set('');
    this.errorResena.set(null);
  }

  cerrarModalResena(): void {
    this.pedidoAResenar.set(null);
  }

  enviarResena(): void {
    const pedido = this.pedidoAResenar();
    if (!pedido?.id) return;

    this.enviandoResena.set(true);
    this.errorResena.set(null);

    this.reviewService
      .createReview({
        orderId: pedido.id,
        rating: this.rating(),
        comment: this.comment().trim() || undefined,
      })
      .subscribe({
        next: () => {
          this.enviandoResena.set(false);
          this.cerrarModalResena();
          this.mensajeResena.set(
            `¡Gracias! Tu reseña para ${pedido.storeName || 'el comercio'} fue publicada.`
          );

          this.orders.update((lista) =>
            lista.map((o) => (o.id === pedido.id ? { ...o, reviewed: true } : o))
          );
        },
        error: (err) => {
          console.log(err);
          this.enviandoResena.set(false);
          this.errorResena.set(err?.error?.message || 'No se pudo enviar la reseña');
        },
      });
  }
}