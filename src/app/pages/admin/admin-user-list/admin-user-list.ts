import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PageQuery } from '../../../models/Pagination';
import { User } from '../../../models/User';
import { UserFilter, UserService } from '../../../services/user-service';

@Component({
    selector: 'app-admin-user-list',
    imports: [FormsModule, RouterLink],
    templateUrl: './admin-user-list.html'
})
export class AdminUserList implements OnInit {

    private userService = inject(UserService);

    users = signal<User[]>([]);

    page = signal(0);
    size = signal(10);
    sortBy = signal('id');
    direction = signal<'asc' | 'desc'>('asc');

    totalPages = signal(0);
    totalElements = signal(0);

    loading = signal(false);
    error = signal<string | null>(null);

    filtro: UserFilter = {
        id: null,
        name: '',
        lastName: '',
        email: '',
        role: '',
        emailVerified: null
    };

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {

        this.loading.set(true);
        this.error.set(null);

        const query: PageQuery = {
            page: this.page(),
            size: this.size(),
            sortBy: this.sortBy(),
            direction: this.direction()
        };

        this.userService.getUsers(query, this.filtro).subscribe({

            next: (res) => {
                this.users.set(res.content);
                this.totalPages.set(res.totalPages);
                this.totalElements.set(res.totalElements);
                this.loading.set(false);
            },

            error: (err) => {
                console.error(err);
                this.error.set('No se pudieron cargar los usuarios.');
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
            lastName: '',
            email: '',
            role: '',
            emailVerified: null
        };

        this.aplicarFiltros();
    }

    ordenar(columna: string): void {

        if (this.sortBy() === columna) {
            this.direction.update(d => d === 'asc' ? 'desc' : 'asc');
        } else {
            this.sortBy.set(columna);
            this.direction.set('asc');
        }

        this.page.set(0);
        this.cargar();
    }

    flecha(columna: string): string {
        if (this.sortBy() !== columna) return '';
        return this.direction() === 'asc' ? ' ↑' : ' ↓';
    }

    irAPagina(p: number): void {
        this.page.set(p);
        this.cargar();
    }
}