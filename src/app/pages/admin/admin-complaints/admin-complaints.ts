import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ComplaintResponse, ComplaintStatus } from '../../../models/Complaint';
import { ComplaintService } from '../../../services/complaint-service';

@Component({
  selector: 'app-admin-complaints',
  imports: [DatePipe, FormsModule, RouterLink],
  templateUrl: './admin-complaints.html',
  styleUrl: './admin-complaints.css',
})
export class AdminComplaints implements OnInit {
  private complaintService = inject(ComplaintService);

  complaints = signal<ComplaintResponse[]>([]);
  statusFilter = signal<'' | ComplaintStatus>('');
  page = signal(0);
  size = signal(10);
  totalPages = signal(0);
  totalElements = signal(0);

  loading = signal(false);
  error = signal<string | null>(null);
  mensajeExito = signal<string | null>(null);

  // Modal de respuesta
  reclamoAResponder = signal<ComplaintResponse | null>(null);
  adminResponseText = signal('');
  enviandoRespuesta = signal(false);
  errorModal = signal<string | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.error.set(null);

    this.complaintService
      .getAdminComplaints({
        status: this.statusFilter() || undefined,
        page: this.page(),
        size: this.size(),
        sortBy: 'createdAt',
        direction: 'desc',
      })
      .subscribe({
        next: (res) => {
          this.complaints.set(res.content);
          this.totalPages.set(res.totalPages);
          this.totalElements.set(res.totalElements);
          this.loading.set(false);
        },
        error: (err) => {
          console.log(err);
          this.error.set('No se pudieron cargar los reclamos');
          this.loading.set(false);
        },
      });
  }

  onFilterChange(status: '' | ComplaintStatus): void {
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

  abrirModalResponder(complaint: ComplaintResponse): void {
    this.reclamoAResponder.set(complaint);
    this.adminResponseText.set('');
    this.errorModal.set(null);
  }

  cerrarModalResponder(): void {
    this.reclamoAResponder.set(null);
  }

  enviarRespuesta(): void {
    const reclamo = this.reclamoAResponder();
    const respuesta = this.adminResponseText().trim();
    if (!reclamo || !respuesta) return;

    this.enviandoRespuesta.set(true);
    this.errorModal.set(null);

    this.complaintService
      .resolveComplaint(reclamo.id, { adminResponse: respuesta })
      .subscribe({
        next: (updated) => {
          this.enviandoRespuesta.set(false);
          this.cerrarModalResponder();
          this.mensajeExito.set(
            `Respuesta enviada por correo a ${updated.contactEmail} y reclamo #${updated.id} marcado como resuelto.`
          );

          this.complaints.update((lista) =>
            lista.map((c) => (c.id === updated.id ? updated : c))
          );
        },
        error: (err) => {
          console.log(err);
          this.enviandoRespuesta.set(false);
          this.errorModal.set(
            err?.error?.message || 'No se pudo enviar la respuesta'
          );
        },
      });
  }
}