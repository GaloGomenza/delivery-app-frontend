import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../auth/service/auth-service';
import {
  COMPLAINT_REASONS,
  ComplaintReason,
} from '../../models/Complaint';
import { OrderResponse } from '../../models/OrderResponse';
import { OrderSortBy, PageQuery } from '../../models/Pagination';
import { ComplaintService } from '../../services/complaint-service';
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
  private complaintService = inject(ComplaintService);
  private authService = inject(AuthService);

  esConsumidor = computed(() => this.authService.loggedUser()?.role === 'ROLE_CONSUMER');
  readonly complaintReasons = COMPLAINT_REASONS;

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

  // Estado del modal de reseña
  pedidoAResenar = signal<OrderResponse | null>(null);
  rating = signal(5);
  hoverRating = signal(0);
  comment = signal('');
  enviandoResena = signal(false);
  errorResena = signal<string | null>(null);
  mensajeResena = signal<string | null>(null);

  // Estado del modal de reclamo / ayuda
  pedidoAReclamar = signal<OrderResponse | null>(null);
  complaintReason = signal<ComplaintReason>('ORDER_NOT_DELIVERED');
  complaintDescription = signal('');
  complaintEmail = signal('');
  enviandoReclamo = signal(false);
  errorReclamo = signal<string | null>(null);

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

  // --- Reseñas ---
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

  // --- Reclamos / Necesito ayuda ---
  abrirModalReclamo(order: OrderResponse): void {
    this.pedidoAReclamar.set(order);
    this.complaintReason.set(
      order.status === 'CANCELLED' ? 'UNJUSTIFIED_CANCELLATION' : 'ORDER_NOT_DELIVERED'
    );
    this.complaintDescription.set('');
    this.complaintEmail.set(this.authService.loggedUser()?.email ?? '');
    this.errorReclamo.set(null);
  }

  cerrarModalReclamo(): void {
    this.pedidoAReclamar.set(null);
  }

  esEmailValido(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  enviarReclamo(): void {
    const pedido = this.pedidoAReclamar();
    if (!pedido?.id) return;

    const description = this.complaintDescription().trim();
    const contactEmail = this.complaintEmail().trim();

    if (!description || !this.esEmailValido(contactEmail)) return;

    this.enviandoReclamo.set(true);
    this.errorReclamo.set(null);

    this.complaintService
      .createComplaint(pedido.id, {
        reason: this.complaintReason(),
        description,
        contactEmail,
      })
      .subscribe({
        next: () => {
          this.enviandoReclamo.set(false);
          this.cerrarModalReclamo();
          this.mensajeResena.set(
            `Tu solicitud de ayuda para el pedido #${pedido.id} fue enviada. Te responderemos a ${contactEmail}.`
          );

          this.orders.update((lista) =>
            lista.map((o) =>
              o.id === pedido.id
                ? { ...o, hasComplaint: true, complaintStatus: 'OPEN' }
                : o
            )
          );
        },
        error: (err) => {
          console.log(err);
          this.enviandoReclamo.set(false);
          this.errorReclamo.set(
            err?.error?.message || 'No se pudo enviar tu solicitud de ayuda'
          );
        },
      });
  }
}