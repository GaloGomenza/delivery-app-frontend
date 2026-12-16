import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PageQuery, ProductSortBy } from '../../../models/Pagination';
import { Product, ProductStatus } from '../../../models/Product';
import { ProductService } from '../../../services/product-service';

@Component({
    selector: 'app-admin-product-list',
    imports: [FormsModule, RouterLink, CurrencyPipe],
    templateUrl: './admin-product-list.html',
    styleUrl: './admin-product-list.css'
})
export class AdminProductList implements OnInit {

    private productService = inject(ProductService);

    products = signal<Product[]>([]);

    page = signal(0);
    size = signal(10);
    sortBy = signal<ProductSortBy>('id');
    direction = signal<'asc' | 'desc'>('asc');
    eliminandoId = signal<number | null>(null);

    totalPages = signal(0);
    totalElements = signal(0);

    loading = signal(false);
    error = signal<string | null>(null);

    filtro = {
        id: null as number | null,
        name: '',
        description: '',
        status: '' as ProductStatus | '',
        storeId: null as number | null,
        priceMin: null as number | null,
        priceMax: null as number | null,
        stockMin: null as number | null,
        stockMax: null as number | null
    };

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {

        this.loading.set(true);
        this.error.set(null);

        const query: PageQuery<ProductSortBy> = {
            page: this.page(),
            size: this.size(),
            sortBy: this.sortBy(),
            direction: this.direction()
        };

        this.productService.getProducts(query, this.filtro).subscribe({

            next: (res) => {
                this.products.set(res.content);
                this.totalPages.set(res.totalPages);
                this.totalElements.set(res.totalElements);
                this.loading.set(false);
            },

            error: (err) => {
                console.error(err);
                this.error.set('No se pudieron cargar los productos.');
                this.loading.set(false);
            }
        });
    }

    aplicarFiltros(): void {
        this.page.set(0);
        this.cargar();
    }

    limpiarFiltros(): void {

        this.filtro = {
            id: null,
            name: '',
            description: '',
            status: '',
            storeId: null,
            priceMin: null,
            priceMax: null,
            stockMin: null,
            stockMax: null
        };

        this.aplicarFiltros();
    }

    ordenar(columna: ProductSortBy): void {

        if (this.sortBy() === columna) {
            this.direction.update(d => d === 'asc' ? 'desc' : 'asc');
        } else {
            this.sortBy.set(columna);
            this.direction.set('asc');
        }

        this.page.set(0);
        this.cargar();
    }

    flecha(columna: ProductSortBy): string {
        if (this.sortBy() !== columna) return '';
        return this.direction() === 'asc' ? ' ↑' : ' ↓';
    }

    irAPagina(p: number): void {
        this.page.set(p);
        this.cargar();
    }

    eliminarProducto(product: Product): void {

        const confirmado = confirm(
            `¿Estás seguro de que querés eliminar el producto "${product.name}"?`
        );

        if (!confirmado) return;

        this.eliminandoId.set(product.id);
        this.error.set(null);

        this.productService.deleteProduct(product.id).subscribe({

            next: () => {
                this.eliminandoId.set(null);
                this.cargar();
            },

            error: (err) => {
                this.eliminandoId.set(null);

                this.error.set(
                    err?.error?.detail ||
                    err?.error?.message ||
                    'No se pudo eliminar el producto.'
                );
            }
        });
    }
}