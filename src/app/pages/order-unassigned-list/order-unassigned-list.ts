import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { OrderResponse } from '../../models/OrderResponse';
import { OrderSortBy, PageQuery } from '../../models/Pagination';
import { OrderService } from '../../services/order-service';

@Component({
  imports: [RouterLink, FormsModule],
  selector: 'app-order-unassigned-list',
  styleUrl: './order-unassigned-list.css',
  templateUrl: './order-unassigned-list.html',
})
export class OrderUnassignedList implements OnInit {
  private orderService = inject(OrderService);

  orders = signal<OrderResponse[]>([]);
  page = signal(0);
  size = signal(10);
  sortBy = signal<OrderSortBy>('id');
  direction = signal<'asc' | 'desc'>('desc');
  search = signal('');

  totalPages = signal(0);
  totalElements = signal(0);
  loading = signal(false);
  error = signal<string | null>(null);

  private timer?: ReturnType<typeof setTimeout>;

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

    this.orderService.getUnassignedOrders(query, this.search()).subscribe({
      next: (res) => {
        this.orders.set(res.content);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: (err) => {
        console.log(err);
        this.error.set('No se pudieron cargar los pedidos sin asignar');
        this.loading.set(false);
      },
    });
  }

  onSearchChange(valor: string): void {
    this.search.set(valor);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.page.set(0);
      this.cargar();
    }, 300);
  }

  limpiarFiltro(): void {
    clearTimeout(this.timer);
    this.search.set('');
    this.page.set(0);
    this.cargar();
  }

  irAPagina(p: number): void {
    if (p >= 0 && p < this.totalPages()) {
      this.page.set(p);
      this.cargar();
    }
  }
}