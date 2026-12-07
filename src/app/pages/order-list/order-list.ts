import { Component, inject, computed, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms'; 
import { RouterLink } from '@angular/router';
import { OrderResponse } from '../../models/OrderResponse';
import { OrderService } from '../../services/order-service';
import { ReviewService } from '../../services/review-service'; 

@Component({
  selector: 'app-order-list',
  imports: [RouterLink, FormsModule], 
  templateUrl: './order-list.html',
  styleUrl: './order-list.css',
})
export class OrderList implements OnInit {
  orderService = inject(OrderService);
  private reviewService = inject(ReviewService);

  pedidoAResenar = signal<OrderResponse | null>(null);
  rating = signal(5);
  hoverRating = signal(0);
  comment = signal('');
  enviandoResena = signal(false);
  errorResena = signal<string | null>(null);
  mensajeResena = signal<string | null>(null);
  sortedOrders = computed(() =>
    [...this.orderService.orders()].sort((a, b) => (b.id ?? 0) - (a.id ?? 0))
  );

  ngOnInit(): void {
    this.orderService.getMyOrders();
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
          this.mensajeResena.set(`¡Gracias! Tu reseña para ${pedido.storeName || 'el comercio'} fue publicada.`);

          // Marca el pedido como reseñado en pantalla para ocultar el botón
          this.orderService.orders.update((lista) =>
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