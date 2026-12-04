import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../auth/service/auth-service';

@Component({
    selector: 'app-forgot-password',
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './forgot-password.html',
    styleUrl: './forgot-password.css'
})
export class ForgotPassword {

    private fb = inject(FormBuilder);
    private authService = inject(AuthService);

    public loading = signal(false);
    public message = signal<string | null>(null);
    public error = signal<string | null>(null);
    public submitted = signal(false);

    formulario = this.fb.nonNullable.group({
        email: ['', [
            Validators.required,
            Validators.email,
            Validators.maxLength(40)
        ]]
    });

    solicitarRecuperacion(): void {

        if (this.formulario.invalid || this.loading()) {
            this.formulario.markAllAsTouched();
            return;
        }

        this.loading.set(true);
        this.message.set(null);
        this.error.set(null);

        const email = this.formulario.controls.email.value.trim();

        this.authService.forgotPassword(email).subscribe({

            next: (response) => {

                this.message.set(response.message);
                this.submitted.set(true);
                this.loading.set(false);
            },

            error: (err) => {

                this.error.set(
                    err.error?.message ??
                    'No se pudo procesar la solicitud. Intentá nuevamente.'
                );

                this.loading.set(false);
            }
        });
    }
}