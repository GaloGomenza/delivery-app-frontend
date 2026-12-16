
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { User } from '../../../models/User';
import { StoreCreationRequest } from '../../../models/Store';
import { UserService } from '../../../services/user-service';
import { StoreService } from '../../../services/store-service';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-admin-approval-list',
    imports: [CommonModule, RouterLink],
    templateUrl: './admin-approval-list.html',
    styleUrl: './admin-approval-list.css'
})
export class AdminApprovalList implements OnInit {

    private userService = inject(UserService);
    private storeService = inject(StoreService);

    riders = signal<User[]>([]);
    storeRequests = signal<StoreCreationRequest[]>([]);

    loading = signal(false);
    processing = signal<string | null>(null);
    error = signal<string | null>(null);
    mensaje = signal<string | null>(null);

    ngOnInit(): void {
        this.cargar();
    }

    cargar(): void {

        this.loading.set(true);
        this.error.set(null);

        this.userService.getPendingRiders().subscribe({
            next: data => {
                this.riders.set(data);
            },
            error: err => {
                console.error(err);
                this.error.set('No se pudieron cargar las solicitudes de repartidores.');
            }
        });

        this.storeService.getPendingCreationRequests().subscribe({
            next: data => {
                this.storeRequests.set(data);
                this.loading.set(false);
            },
            error: err => {
                console.error(err);
                this.error.set('No se pudieron cargar las solicitudes de comercios.');
                this.loading.set(false);
            }
        });
    }

    decidirRepartidor(user: User, approved: boolean): void {

        const accion = approved ? 'aprobar' : 'rechazar';

        if (!confirm(`¿Estás seguro de que querés ${accion} la solicitud de ${user.name} ${user.lastName}?`)) {
            return;
        }

        this.processing.set(`rider-${user.id}`);
        this.error.set(null);
        this.mensaje.set(null);

        this.userService.decideRiderApproval(user.id, approved).subscribe({
            next: () => {
                this.processing.set(null);
                this.mensaje.set(
                    approved
                        ? 'Cuenta de repartidor aprobada.'
                        : 'Solicitud de repartidor rechazada.'
                );
                this.cargar();
            },
            error: err => {
                console.error(err);
                this.processing.set(null);
                this.error.set(
                    err.error?.message ?? 'No se pudo resolver la solicitud.'
                );
            }
        });
    }

    decidirComercio(
        request: StoreCreationRequest,
        approved: boolean
    ): void {

        const accion = approved ? 'aprobar' : 'rechazar';

        if (!confirm(`¿Estás seguro de que querés ${accion} la solicitud del comercio "${request.name}"?`)) {
            return;
        }

        this.processing.set(`store-${request.id}`);
        this.error.set(null);
        this.mensaje.set(null);

        this.storeService.decideCreationRequest(
            request.id,
            approved
        ).subscribe({
            next: () => {
                this.processing.set(null);
                this.mensaje.set(
                    approved
                        ? 'Comercio aprobado y creado correctamente.'
                        : 'Solicitud de comercio rechazada.'
                );
                this.cargar();
            },
            error: err => {
                console.error(err);
                this.processing.set(null);
                this.error.set(
                    err.error?.message ?? 'No se pudo resolver la solicitud.'
                );
            }
        });
    }
}
