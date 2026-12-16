import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PageQuery, StoreSortBy } from '../../../models/Pagination';
import { Store } from '../../../models/Store';
import { StoreService } from '../../../services/store-service';

@Component({
    selector: 'app-admin-store-list',
    imports: [FormsModule, RouterLink],
    templateUrl: './admin-store-list.html',
    styleUrl: './admin-store-list.css'
})
export class AdminStoreList implements OnInit {

    private storeService = inject(StoreService);

    stores = signal<Store[]>([]);

    page = signal(0);
    size = signal(10);
    sortBy = signal<StoreSortBy>('id');
    direction = signal<'asc' | 'desc'>('asc');
    eliminandoId = signal<number | null>(null);

    totalPages = signal(0);
    totalElements = signal(0);

    loading = signal(false);
    error = signal<string | null>(null);

    filtro = {
        id: null as number | null,
        name: '',
        address: '',
        ownerId: null as number | null
    };

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {

        this.loading.set(true);
        this.error.set(null);

        const query: PageQuery<StoreSortBy> = {
            page: this.page(),
            size: this.size(),
            sortBy: this.sortBy(),
            direction: this.direction()
        };

        this.storeService.getStores(query, this.filtro).subscribe({

            next: (res) => {
                this.stores.set(res.content);
                this.totalPages.set(res.totalPages);
                this.totalElements.set(res.totalElements);
                this.loading.set(false);
            },

            error: (err) => {
                console.error(err);
                this.error.set('No se pudieron cargar los comercios.');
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
            address: '',
            ownerId: null
        };

        this.aplicarFiltros();
    }

    ordenar(columna: StoreSortBy): void {

        if (this.sortBy() === columna) {
            this.direction.update(d => d === 'asc' ? 'desc' : 'asc');
        } else {
            this.sortBy.set(columna);
            this.direction.set('asc');
        }

        this.page.set(0);
        this.cargar();
    }

    flecha(columna: StoreSortBy): string {
        if (this.sortBy() !== columna) return '';
        return this.direction() === 'asc' ? ' ↑' : ' ↓';
    }

    irAPagina(p: number): void {
        this.page.set(p);
        this.cargar();
    }

    eliminarComercio(store: Store): void {

    const confirmado = confirm(
        `¿Estás seguro de que querés eliminar el comercio "${store.name}"?`
    );

    if (!confirmado) return;

    this.eliminandoId.set(store.id);
    this.error.set(null);

    this.storeService.deleteStore(store.id).subscribe({

        next: () => {
            this.eliminandoId.set(null);
            this.cargar();
        },

        error: (err) => {
            this.eliminandoId.set(null);

            this.error.set(
                err?.error?.detail ||
                err?.error?.message ||
                'No se pudo eliminar el comercio.'
            );
        }
    });
}
}