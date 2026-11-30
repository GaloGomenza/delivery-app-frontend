import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms'; // 1. Importar FormsModule
import { RouterLink } from '@angular/router';
import { OrderResponse } from '../../models/OrderResponse';
import { OrderService } from '../../services/order-service';
import { ReviewService } from '../../services/review-service'; // 1. Importar ReviewService

@Component({
  selector: 'app-order-list',
  imports: [RouterLink, FormsModule], // 2. Agregar FormsModule acá
  templateUrl: './order-list.html',
  styleUrl: './order-list.css',
})
export class OrderList implements OnInit {
  // 3. Inyectar los servicios (orderService queda público porque lo usás en el HTML)
  orderService = inject(OrderService);
  private reviewService = inject(ReviewService);

  // 4. Señales para manejar el modal de reseña y las estrellas
  pedidoAResenar = signal<OrderResponse | null>(null);
  rating = signal(5);
  hoverRating = signal(0);
  comment = signal('');
  enviandoResena = signal(false);
  errorResena = signal<string | null>(null);
  mensajeResena = signal<string | null>(null);

  ngOnInit(): void {
    // Mantené acá la línea que ya tenías para cargar tus pedidos
  }

  // 5. Métodos para abrir, cerrar y enviar la reseña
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
          this.mensajeResena.set(`¡Gracias! Tu reseña para el pedido #${pedido.id} fue publicada.`);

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