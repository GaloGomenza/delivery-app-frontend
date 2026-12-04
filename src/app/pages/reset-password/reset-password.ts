import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../auth/service/auth-service';

@Component({
    selector: 'app-reset-password',
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './reset-password.html',
    styleUrl: './reset-password.css'
})
export class ResetPassword implements OnInit {

    private route = inject(ActivatedRoute);
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);

    public state = signal<
        'validating' | 'valid' | 'invalid' | 'success'
    >('validating');

    public loading = signal(false);
    public message = signal<string | null>(null);
    public error = signal<string | null>(null);

    private token: string | null = null;

    formulario = this.fb.nonNullable.group({
        newPassword: ['', [
            Validators.required,
            Validators.minLength(6),
            Validators.maxLength(20)
        ]],
        confirmPassword: ['', [
            Validators.required
        ]]
    });

    ngOnInit(): void {

        this.token = this.route.snapshot.queryParamMap.get('token');

        if (!this.token) {
            this.state.set('invalid');
            this.message.set(
                'El enlace de recuperación no es válido o no contiene un token.'
            );
            return;
        }

        this.authService.validateResetToken(this.token).subscribe({

            next: () => {
                this.state.set('valid');
            },

            error: (err) => {

                this.state.set('invalid');

                this.message.set(
                    err.error?.message ??
                    'El enlace de recuperación no es válido o ha expirado.'
                );
            }
        });
    }

    restablecerPassword(): void {

        if (
            this.formulario.invalid ||
            this.loading() ||
            this.state() !== 'valid' ||
            !this.token
        ) {
            this.formulario.markAllAsTouched();
            return;
        }

        const newPassword = this.formulario.controls.newPassword.value;
        const confirmPassword = this.formulario.controls.confirmPassword.value;

        if (newPassword !== confirmPassword) {
            this.error.set('Las contraseñas no coinciden.');
            return;
        }

        this.loading.set(true);
        this.error.set(null);

        this.authService.resetPassword(
            this.token,
            newPassword
        ).subscribe({

            next: (response) => {

                this.message.set(response.message);
                this.state.set('success');
                this.loading.set(false);
            },

            error: (err) => {

                this.error.set(
                    err.error?.message ??
                    'No se pudo restablecer la contraseña.'
                );

                this.loading.set(false);
            }
        });
    }
}