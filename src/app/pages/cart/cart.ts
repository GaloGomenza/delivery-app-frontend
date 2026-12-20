import { Component, inject, HostListener, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { CartService } from '../../services/cart-service';
import { OrderService } from '../../services/order-service';
import { PaymentService } from '../../services/payment-service';
import { ProductService } from '../../services/product-service';

import { PaymentType } from '../../models/OrderEnums';
import { CreateOrderRequest } from '../../models/CreateOrderRequest';
import { DeliveryAddressService } from '../../services/delivery-address-service';

@Component({
  selector: 'app-cart',
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnInit{

  cartService = inject(CartService);

  private orderService = inject(OrderService);
  private paymentService = inject(PaymentService);
  private productService = inject(ProductService);
  private deliveryAddressService = inject(DeliveryAddressService);
  private router = inject(Router);

  direccion = '';
  paymentType: PaymentType | '' = '';
  private customerLatitude: number | null = null;
  private customerLongitude: number | null = null;
  private customerAddress: string | null = null;


  enviando = false;
  error = '';

  ngOnInit(): void {
   
    const deliveryAddress = this.deliveryAddressService.getCurrentDeliveryAddress();
      if (deliveryAddress != null){
        this.customerLatitude = deliveryAddress.latitude;
        this.customerLongitude = deliveryAddress.longitude;
        this.customerAddress = deliveryAddress.address;

    } else{
       alert('Para poder continuar con la compra debes tener al menos una direccion de envio.');
  
    }


    /*
    if (navigator.geolocation) {

    navigator.geolocation.getCurrentPosition((position) => {

      this.customerLatitude = position.coords.latitude;
      this.customerLongitude = position.coords.longitude;
      }, () => {
        alert('No se pudo obtener la geolocalizacion.\nPara poder realizar un pedido activa la geolocalizacion en tu navegador o dispostivo');
      }

      )
    } else {
      alert('Geolocalizacion no soportada por el navegador\nPara poder realizar un pedido activa la geolocalizacion en tu navegador o dispostivo');
    }*/
  }

  incrementar(productId: number): void {
    const item = this.cartService.cart()?.items.find(
      (item) => item.product.id === productId
    );

    if (item) {
      this.cartService.updateQuantity(productId, item.quantity + 1);
    }
  }

  decrementar(productId: number): void {
    const item = this.cartService.cart()?.items.find(
      (item) => item.product.id === productId
    );

    if (item) {
      this.cartService.updateQuantity(productId, item.quantity - 1);
      this.error = '';
    }
  }

  eliminar(productId: number): void {
    this.cartService.removeProduct(productId);
    this.error = '';
  }

  cancelarCarrito(): void {
    const confirmed = window.confirm(
      '¿Estás seguro de que querés cancelar el carrito? Se perderán todos los productos seleccionados.'
    );

    if (confirmed) {
      this.cartService.clear();
      this.router.navigate(['/store/list']);
    }
  }

  confirmarPedido(): void {
    const currentCart = this.cartService.cart();

    if (!currentCart || currentCart.items.length === 0) {
      return;
    }

    if (!this.paymentType) {
      return;
    }

    if(this.customerLatitude == null || this.customerLongitude == null){
      return;
    }

    const request: CreateOrderRequest = {
      customerAddress: this.customerAddress || undefined,
      customerLatitude: this.customerLatitude,
      customerLongitude: this.customerLongitude,
      paymentType: this.paymentType,
      items: currentCart.items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
    };

    this.enviando = true;
    this.error = '';

    this.orderService.createOrder(request).subscribe({
      next: (order) => {
        this.cartService.clear();

        if (this.paymentType === 'PAGODIGITAL') {
          this.iniciarPago(order.id);
          return;
        }

        this.enviando = false;
        this.router.navigate(['/orders', order.id]);
      },

      error: (err) => {
        console.error(err);

        this.error =
          err.error?.message ||
          (typeof err.error === 'string' ? err.error : null) ||
          'No se pudo confirmar la compra por falta de stock. Revisá las cantidades e intentá nuevamente.';

        this.enviando = false;

        // Actualiza el stock real de cada producto sin borrar las cantidades del carrito
        forkJoin(
          currentCart.items.map((item) =>
            this.productService.getProduct(item.product.id)
          )
        ).subscribe({
          next: (productosActualizados) =>
            this.cartService.syncProducts(productosActualizados),
          error: () => {},
        });
      },
    });
  }

  private iniciarPago(orderId: number): void {
    this.paymentService.createCheckout(orderId).subscribe({
      next: (preference) => {
        /*
          hay que usar el checkout normal (initPoint)
          la url legacy (sandbox.mercadopago.com.ar) tira "Oh, no, algo anduvo mal".
          si usamos credenciales de prueba, initPoint igualmente lleva al checkout de prueba
        */
        const url = preference.initPoint || preference.sandboxInitPoint;

        if (!url) {
          this.enviando = false;
          alert('El pedido se creó, pero Mercado Pago no devolvió un link de pago.');
          this.router.navigate(['/orders', orderId]);
          return;
        }

        window.location.href = url;
      },

      error: (err) => {
        console.error(err);

        const message =
          err.error?.message ||
          'El pedido se creó, pero no se pudo iniciar el pago con Mercado Pago.';

        this.enviando = false;
        alert(message);
        this.router.navigate(['/orders', orderId]);
      },
    });
  }

  @HostListener('window:pageshow')
  alVolverALaPagina(): void {
    this.enviando = false;
  }

  @HostListener('window:beforeunload', ['$event'])
  advertirAlCerrar(event: BeforeUnloadEvent): void {
    if (this.cartService.cart()) {
      event.preventDefault();
      event.returnValue = '';
    }
  }
}
