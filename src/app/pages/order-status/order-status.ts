import { UpdateOrderLocationRequest } from './../../models/UpdateOrderLocationRequest';
import { AfterViewInit, Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService } from '../../services/order-service';
import { UpdateOrderStatusRequest } from '../../models/UpdateOrderStatusRequest';
import { AuthService } from '../../auth/service/auth-service';
import { Icon, LeafletMap, Marker, TileLayer } from 'leaflet';
import { StoreService } from '../../services/store-service';
import { ComplaintService } from '../../services/complaint-service';
import { COMPLAINT_REASONS, ComplaintReason } from '../../models/Complaint';

@Component({
  selector: 'app-order-status',
  imports: [RouterLink, FormsModule],
  templateUrl: './order-status.html',
  styleUrl: './order-status.css',
})
export class OrderStatusPage implements OnInit, AfterViewInit, OnDestroy {

  route = inject(ActivatedRoute);
  orderService = inject(OrderService);
  authService = inject(AuthService);
  storeService = inject(StoreService);
  private complaintService = inject(ComplaintService);

  orderId: number = 0;
  refreshId: number | null = null;

  private map!: any;
  private orderMarker: Marker | undefined;
  private customerMarker: Marker | undefined;
  private storeMarker: Marker | undefined;

  private areCustomerCoordsSet = false;
  private customerLatitude: number | null = null;
  private customerLongitude: number | null = null;
  private areStoreCoordsSet = false;
  private storeLatitude: number | null = null;
  private storeLongitude: number | null = null;
  private orderLatitude: number | null = null;
  private orderLongitude: number | null = null;

  steps: string[] = ['PENDING', 'CONFIRMED', 'CONFIRMED_ASSIGNED', 'DISPATCHED', 'COMPLETED'];

  // Estado del modal de reclamo / ayuda
  readonly complaintReasons = COMPLAINT_REASONS;
  modalReclamoAbierto = signal(false);
  complaintReason = signal<ComplaintReason>('ORDER_NOT_DELIVERED');
  complaintDescription = signal('');
  complaintEmail = signal('');
  enviandoReclamo = signal(false);
  errorReclamo = signal<string | null>(null);
  mensajeReclamo = signal<string | null>(null);

  ngOnInit(): void {
    this.orderService.order.set(null);

    this.orderId = Number(this.route.snapshot.params['id']);

    if (isNaN(this.orderId) || this.orderId <= 0) {
      this.orderService.error.set('El ID del pedido no es válido.');
      return;
    }

    if (this.authService.loggedUser()?.role === 'ROLE_RIDER') {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          () => {
            // solamente verificando que esté activa la geolocalización
          },
          () => {
            alert('No se pudo obtener la geolocalizacion.\nPara poder realizar envios activa la geolocalizacion en tu navegador o dispostivo');
          }
        );
      } else {
        alert('Geolocalizacion no soportada por el navegador\nPara poder realizar envios activa la geolocalizacion en tu navegador o dispostivo');
      }
    }

    this.orderService.getOrderById(this.orderId);
    this.updateMap();
    this.updateOrderCoords();

    this.refreshId = window.setInterval(() => {
      this.orderService.getOrderById(this.orderId);
      this.updateMap();
      this.updateOrderCoords();
    }, 4000);
  }

  ngAfterViewInit(): void {
    const order = this.orderService.order();
    if (order != null) {
      this.initMap(-38.00042, -57.5562);
    } else {
      window.setTimeout(() => {
        this.initMap(-38.00042, -57.5562);
      }, 3000);
    }
  }

  private updateMap() {
    const order = this.orderService.order();

    if (order != null &&
      order.latitude != undefined &&
      order.longitude != undefined) {

      this.orderLatitude = order.latitude;
      this.orderLongitude = order.longitude;

      if (!this.areStoreCoordsSet) {
        if (order.status === 'COMPLETED' || order.status === 'CANCELLED') {
          this.storeLatitude = order.latitude;
          this.storeLongitude = order.longitude;
          this.areStoreCoordsSet = true;
        } else {
          this.storeService.getStoreById(order.storeId).subscribe({
            next: (store) => {
              this.storeLatitude = store.latitude;
              this.storeLongitude = store.longitude;
              this.areStoreCoordsSet = true;
            },
            error: (e) => console.log(e),
          });
        }
      }
    }

    if (this.areCustomerCoordsSet == false &&
      order != null &&
      order.customerLatitude != undefined &&
      order.customerLongitude != undefined) {

      this.customerLatitude = order.customerLatitude;
      this.customerLongitude = order.customerLongitude;
      this.areCustomerCoordsSet = true;
    }

    if (order != null &&
      (order.status === 'COMPLETED' || order.status === 'CANCELLED') &&
      this.refreshId !== null) {

      window.clearInterval(this.refreshId);
      this.refreshId = null;
    }

    this.setMarkers();
  }

  private initMap(latitude: number, longitude: number) {
    this.map = new LeafletMap('mapOrder').setView([latitude, longitude], 10);

    new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(this.map);
  }

  private setMarkers() {
    const orderIcon = new Icon({
      iconUrl: '/assets/maps/order-marker-icon.png',
      iconSize: [64, 80],
    });
    const customerIcon = new Icon({
      iconUrl: '/assets/maps/customer-marker-icon.png',
      iconSize: [64, 80],
    });
    const storeIcon = new Icon({
      iconUrl: '/assets/maps/store-marker-icon.png',
      iconSize: [64, 80],
    });

    if (this.orderLatitude != null && this.orderLongitude != null && this.orderService.order()?.status == 'DISPATCHED') {
      const orderCoords: [number, number] = [this.orderLatitude, this.orderLongitude];

      if (this.orderMarker) {
        this.orderMarker.remove();
        this.orderMarker = new Marker(orderCoords, {
          icon: orderIcon,
          draggable: false,
        }).addTo(this.map);
      } else {
        this.orderMarker = new Marker(orderCoords, {
          icon: orderIcon,
          draggable: false,
        }).addTo(this.map);
      }
      this.map.setView(orderCoords, 18);
    }

    if (this.customerLatitude != null && this.customerLongitude != null) {
      const customerCoords: [number, number] = [this.customerLatitude, this.customerLongitude];

      if (this.customerMarker) {
        this.customerMarker = new Marker(customerCoords);
      } else {
        this.customerMarker = new Marker(customerCoords, {
          icon: customerIcon,
          draggable: false,
        }).addTo(this.map);
      }
    }

    if (this.storeLatitude != null && this.storeLongitude != null && (
      this.orderService.order()?.status == 'PENDING' || 
      this.orderService.order()?.status == 'CONFIRMED' ||
      this.orderService.order()?.status == 'CONFIRMED_ASSIGNED'
      )
    ) {
      const storeCoords: [number, number] = [this.storeLatitude, this.storeLongitude];

      if (this.storeMarker) {
        this.storeMarker = new Marker(storeCoords);
      } else {
        this.storeMarker = new Marker(storeCoords, {
          icon: storeIcon,
          draggable: false,
        }).addTo(this.map);
      }
      this.map.setView(storeCoords, 18);
    }
  }

  private updateOrderCoords() {
    if (this.authService.loggedUser()?.role === 'ROLE_RIDER' && this.orderService.order()?.status == 'DISPATCHED') {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const updateOrderLocationRequest: UpdateOrderLocationRequest = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            };
            console.log('latitude:' + position.coords.latitude, 'longitude:' + position.coords.longitude);
            this.orderService.updateOrderLocation(this.orderId, updateOrderLocationRequest);
          },
          () => {
            alert('No se pudo obtener la geolocalizacion.\nPara poder realizar envios activa la geolocalizacion en tu navegador o dispostivo');
          }
        );
      } else {
        alert('Geolocalizacion no soportada por el navegador\nPara poder realizar envios activa la geolocalizacion en tu navegador o dispostivo');
      }
    }
  }

  ngOnDestroy(): void {
    if (this.refreshId != null) {
      window.clearInterval(this.refreshId);
    }
  }

  getRutaVolver(): (string | number)[] {
    const role = this.authService.loggedUser()?.role;
    const order = this.orderService.order();

    if (role === 'ROLE_MERCHANT') {
      return order?.storeId ? ['/orders/store', order.storeId] : ['/store/list'];
    }

    if (role === 'ROLE_RIDER') {
      return order?.status === 'PENDING'
        ? ['/orders/unassigned']
        : ['/orders/my-orders'];
    }

    return ['/orders/my-orders'];
  }

  isStepDone(step: string): boolean {
    const order = this.orderService.order();

    if (order == null) {
      return false;
    } else if (order.status == 'CANCELLED') {
      return step == 'PENDING';
    }

    return this.steps.indexOf(step) <= this.steps.indexOf(order.status);
  }

  isStepCurrent(step: string): boolean {
    return this.orderService.order()?.status == step;
  }

  getStatusLabel(): string {
    const order = this.orderService.order();

    if (order == null) {
      return '';
    }

    return this.getStepLabel(order.status);
  }

  getStatusMessage(): string {
    const order = this.orderService.order();

    if (order == null) {
      return '';
    }

    switch (order.status) {
      case 'PENDING':
        if (this.authService.loggedUser()?.role === 'ROLE_MERCHANT') {
          return '¡Nuevo pedido! Acéptelo o rechácelo.';
        } else {
          return 'Tu pedido está pendiente de confirmación.';
        }

      case 'CONFIRMED':
        if (this.authService.loggedUser()?.role === 'ROLE_MERCHANT') {
          return 'Confirmaste el pedido. Buscando repartidor...';
        } else if (this.authService.loggedUser()?.role === 'ROLE_RIDER') {
          return 'Pedido buscando repartidor. ¿Desea tomarlo?';
        } else {
          return 'El comercio confirmó tu pedido y está en preparación. Esperando que un repartidor lo tome...';
        }

      case 'CONFIRMED_ASSIGNED':
        if (this.authService.loggedUser()?.role === 'ROLE_MERCHANT') {
          return 'Un repartidor ha tomado el pedido. Entregáselo cuando esté listo.';
        } else if (this.authService.loggedUser()?.role === 'ROLE_RIDER') {
          return 'Dirígete al comercio. Te entregarán el pedido cuando esté listo';
        } else {
          return 'Tu pedido está en preparación. El repartidor lo está esperando.';
        }

      case 'DISPATCHED':
        if (this.authService.loggedUser()?.role === 'ROLE_MERCHANT') {
          return 'Esperando que el repartidor entregue el pedido...';
        } else if (this.authService.loggedUser()?.role === 'ROLE_RIDER') {
          return 'Recibiste el pedido. Entregalo en el domicilio del cliente.';
        } else {
          return '¡Tu pedido está en camino! Por favor confirmá cuando llegue.';
        }

      case 'COMPLETED':
        if (this.authService.loggedUser()?.role === 'ROLE_MERCHANT') {
          return '¡El cliente ha recibido el pedido!';
        } else if (this.authService.loggedUser()?.role === 'ROLE_RIDER') {
          return '¡Pedido finalizado!';
        } else {
          return 'Has recibido tu pedido. ¡A disfrutar!';
        }

      case 'CANCELLED':
        if (this.authService.loggedUser()?.role === 'ROLE_MERCHANT') {
          return 'Has cancelado el pedido.';
        } else {
          return 'El pedido fue rechazado por el comercio.';
        }

      default:
        return '';
    }
  }

  getPaymentLabel(): string {
    const order = this.orderService.order();

    if (order == null) {
      return '';
    }

    switch (order.paymentType) {
      case 'EFECTIVO':
        return 'Efectivo';
      case 'TRANSFERENCIA':
        return 'Transferencia';
      case 'PAGODIGITAL':
        return 'Pago digital';
      default:
        return order.paymentType;
    }
  }

  getStepLabel(step: string): string {
    switch (step) {
      case 'PENDING':
        return 'Pendiente';
      case 'CONFIRMED':
        return 'Confirmado';
      case 'CONFIRMED_ASSIGNED':
        return 'Repartidor asignado';
      case 'DISPATCHED':
        return 'En camino';
      case 'COMPLETED':
        return 'Entregado';
      case 'CANCELLED':
        return 'Cancelado';
      default:
        return step;
    }
  }

  confirmOrder(orderId: number | undefined) {
    const updateOrderStatusRequest: UpdateOrderStatusRequest = { status: 'CONFIRMED' };
    if (orderId) {
      this.orderService.updateOrderStatus(orderId, updateOrderStatusRequest);
    }
  }

  cancelOrder(orderId: number | undefined) {
    const updateOrderStatusRequest: UpdateOrderStatusRequest = { status: 'CANCELLED' };
    if (orderId) {
      this.orderService.updateOrderStatus(orderId, updateOrderStatusRequest);
    }
  }

  dispatchOrder(orderId: number | undefined) {
    const updateOrderStatusRequest: UpdateOrderStatusRequest = { status: 'DISPATCHED' };
    if (orderId) {
      this.orderService.updateOrderStatus(orderId, updateOrderStatusRequest);
    }
  }

  completeOrder(orderId: number | undefined) {
    const updateOrderStatusRequest: UpdateOrderStatusRequest = { status: 'COMPLETED' };
    if (orderId) {
      this.orderService.updateOrderStatus(orderId, updateOrderStatusRequest);
    }
  }

  // --- Reclamos / Necesito ayuda ---
  abrirModalReclamo(): void {
    const order = this.orderService.order();
    if (!order) return;

    this.complaintReason.set(
      order.status === 'CANCELLED' ? 'UNJUSTIFIED_CANCELLATION' : 'ORDER_NOT_DELIVERED'
    );
    this.complaintDescription.set('');
    this.complaintEmail.set(this.authService.loggedUser()?.email ?? '');
    this.errorReclamo.set(null);
    this.modalReclamoAbierto.set(true);
  }

  cerrarModalReclamo(): void {
    this.modalReclamoAbierto.set(false);
  }

  esEmailValido(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  enviarReclamo(): void {
    const order = this.orderService.order();
    if (!order?.id) return;

    const description = this.complaintDescription().trim();
    const contactEmail = this.complaintEmail().trim();

    if (!description || !this.esEmailValido(contactEmail)) return;

    this.enviandoReclamo.set(true);
    this.errorReclamo.set(null);

    this.complaintService
      .createComplaint(order.id, {
        reason: this.complaintReason(),
        description,
        contactEmail,
      })
      .subscribe({
        next: () => {
          this.enviandoReclamo.set(false);
          this.cerrarModalReclamo();
          this.mensajeReclamo.set(
            `Tu solicitud de ayuda fue enviada. Te responderemos a ${contactEmail}.`
          );

          this.orderService.order.update((current) =>
            current ? { ...current, hasComplaint: true, complaintStatus: 'OPEN' } : null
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