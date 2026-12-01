import { DatePipe } from '@angular/common';
import { Component, effect, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageQuery } from '../../models/Pagination';
import { Review, StoreReviewSummary } from '../../models/Review';
import { ReviewService } from '../../services/review-service';

@Component({
  selector: 'app-store-reviews',
  imports: [FormsModule, DatePipe],
  templateUrl: './store-reviews.html',
  styleUrl: './store-reviews.css',
})
export class StoreReviews {
  private reviewService = inject(ReviewService);

  storeId = input.required<number>();

  reviews = signal<Review[]>([]);
  summary = signal<StoreReviewSummary | null>(null);

  // Paginación y ordenamiento
  page = signal(0);
  size = signal(5);
  sortBy = signal<'createdAt' | 'rating'>('createdAt');
  direction = signal<'asc' | 'desc'>('desc');
  totalPages = signal(0);
  totalElements = signal(0);

  // Filtros
  selectedRating = signal<number | null>(null);
  dateFrom = signal('');
  dateTo = signal('');

  loading = signal(false);
  error = signal<string | null>(null);

  readonly stars = [1, 2, 3, 4, 5];
  protected readonly Math = Math;

  constructor() {
    effect(() => {
      const id = this.storeId();
      if (id) {
        this.page.set(0);
        this.cargarResumen(id);
        this.cargarResenas();
      }
    });
  }

  cargarResumen(id: number): void {
    this.reviewService.getStoreSummary(id).subscribe({
      next: (res) => this.summary.set(res),
      error: (err) => console.log(err),
    });
  }

  cargarResenas(): void {
    this.loading.set(true);
    this.error.set(null);

    const query: PageQuery = {
      page: this.page(),
      size: this.size(),
      sortBy: this.sortBy(),
      direction: this.direction(),
    };

    this.reviewService
      .getReviewsByStore(this.storeId(), query, {
        rating: this.selectedRating(),
        dateFrom: this.dateFrom(),
        dateTo: this.dateTo(),
      })
      .subscribe({
        next: (res) => {
          this.reviews.set(res.content);
          this.totalPages.set(res.totalPages);
          this.totalElements.set(res.totalElements);
          this.loading.set(false);
        },
        error: (err) => {
          console.log(err);
          this.error.set('No se pudieron cargar las reseñas');
          this.loading.set(false);
        },
      });
  }

  filtrarPorPuntaje(rating: number | null): void {
    this.selectedRating.set(rating);
    this.page.set(0);
    this.cargarResenas();
  }

  aplicarFiltroFecha(): void {
    this.page.set(0);
    this.cargarResenas();
  }

  limpiarFiltros(): void {
    this.selectedRating.set(null);
    this.dateFrom.set('');
    this.dateTo.set('');
    this.sortBy.set('createdAt');
    this.direction.set('desc');
    this.page.set(0);
    this.cargarResenas();
  }

  cambiarOrden(opcion: string): void {
    const [campo, dir] = opcion.split('-') as ['createdAt' | 'rating', 'asc' | 'desc'];
    this.sortBy.set(campo);
    this.direction.set(dir);
    this.page.set(0);
    this.cargarResenas();
  }

  irAPagina(p: number): void {
    this.page.set(p);
    this.cargarResenas();
  }
}