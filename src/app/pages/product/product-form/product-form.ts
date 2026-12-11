import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductRequest, ProductStatus } from '../../../models/Product';
import { Store } from '../../../models/Store';
import { ProductService } from '../../../services/product-service';
import { StoreService } from '../../../services/store-service';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-product-form',
  styleUrl: './product-form.css',
  templateUrl: './product-form.html',
})
export class ProductForm implements OnInit {
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
 
  storeId = Number(this.route.snapshot.paramMap.get('storeId'));
  id = signal<number | null>(null);
  guardando = signal(false);
  error = signal<string | null>(null);

  private archivoSeleccionado: File | null = null;
 
  formulario = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(40)]],
    price: [
      null as number | null,
      [
        Validators.required,
        Validators.min(0.01),
        Validators.max(999999.99),
        Validators.pattern(/^\d+(\.\d{1,2})?$/),
      ],
    ],
    description: ['', [Validators.required, Validators.maxLength(200)]],
    imageURL: ['', [Validators.maxLength(250)]],
    stock: [
      null as number | null, 
      [
        Validators.required, 
        Validators.min(0), 
        Validators.pattern(/^\d+$/) 
      ]
    ],
    status: ['AVAILABLE' as ProductStatus, Validators.required],
  });
 
  ngOnInit(): void {
  const productId = this.route.snapshot.paramMap.get('productId');

  this.formulario.controls.stock.valueChanges.subscribe((valor) => {
      if (valor === null || (valor as unknown) === '') {
        return;
      }

      const stockNum = Number(valor);
      if (stockNum === 0) {
        this.formulario.controls.status.setValue('UNAVAILABLE');
      } else if (stockNum > 0) {
        this.formulario.controls.status.setValue('AVAILABLE');
      }
    });

  if (productId) {
    this.id.set(Number(productId));

    this.productService.getProduct(this.id()!).subscribe({
      next: (p) => {
        this.formulario.patchValue({
          name: p.name,
          price: p.price,
          description: p.description,
          imageURL: p.imageURL ?? '',
          stock: p.stock,
          status: p.status,
        },
            { emitEvent: false },
      );
      },
      error: (err) => {
        console.log(err);
        this.error.set('No se pudo cargar el producto');
      },
    });
  }
}
 
  mensaje(campo: string): string | null {
  const c = this.formulario.get(campo);

  if (!c?.errors || !(c.touched || c.dirty)) {
    return null;
  }

  const e = c.errors;

  if (e['required']) {
    return 'El campo es requerido';
  }

  if (e['minlength']) {
    return `Debe tener al menos ${e['minlength'].requiredLength} caracteres`;
  }

  if (e['maxlength']) {
    return `Debe tener como máximo ${e['maxlength'].requiredLength} caracteres`;
  }

  if (e['min']) {
    return campo === 'stock'
      ? 'El stock no puede ser negativo'
      : 'El precio debe ser mayor a 0';
  }

  if (e['max']) {
    return 'El precio no puede superar 999999,99';
  }

  if (e['pattern']) {
    return campo === 'stock'
      ? 'El stock debe ser un número entero'
      : 'Usá hasta 2 decimales';
  }

  return 'Valor inválido';
}
 
  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    this.error.set(null);
 
    const v = this.formulario.getRawValue();
    const body: ProductRequest = {
      name: v.name!.trim(),
      price: Number(v.price),
      description: v.description!.trim(),
      imageURL: v.imageURL?.trim() || null,
      stock: Number(v.stock),
      status: v.status!,
      storeId: this.storeId,
    };
 
    const request = this.id()
      ? this.productService.updateProduct(this.id()!, body)
      : this.productService.createProduct(body);
 
    request.subscribe({
      next: (product) => {
        this.subirImagen(product.id);
        this.router.navigate(['/store', this.storeId, 'products']);
      },
      error: (err) => {
        console.log(err);
        this.guardando.set(false);
        this.error.set(
          err.status === 404
            ? 'El comercio no existe o no te pertenece'
            : 'No se pudo guardar el producto',
        );
      },
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.archivoSeleccionado = input.files?.[0] ?? null;
  }

  subirImagen(idProducto: number): void {
    if (!this.archivoSeleccionado) {
      console.warn('No se seleccionó ningún archivo');
      return;
    }

    this.productService.uploadProductFile(this.archivoSeleccionado, idProducto).subscribe({
      next: (res) => {
          this.archivoSeleccionado = null;
      },
      error: (err) => {
        console.error('Error al subir la imagen:', err);
      }
    });
  }



}