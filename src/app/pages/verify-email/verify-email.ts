
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../auth/service/auth-service';

@Component({
    selector: 'app-verify-email',
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './verify-email.html',
    styleUrl: './verify-email.css'
})
export class VerifyEmail implements OnInit {

    private route = inject(ActivatedRoute);
    private fb = inject(FormBuilder);

    public authService = inject(AuthService);

    public state = signal<
        'pending' | 'verifying' | 'verified' | 'error'
    >('pending');

    public message = signal<string | null>(null);
    public enviando = false;

    formulario = this.fb.nonNullable.group({
        email: [
            this.route.snapshot.queryParamMap.get('email') ?? '',
            [Validators.required, Validators.email]
        ]
    });

    ngOnInit(): void {

        const token = this.route.snapshot.queryParamMap.get('token');

        if (token) {
            this.verify(token);
        }
    }

    verify(token: string): void {

        this.state.set('verifying');

        this.authService.verifyEmail(token).subscribe({

            next: (response) => {

                this.state.set('verified');

                this.message.set(response.message);
            },

            error: (err) => {

                this.state.set('error');

                this.message.set(
                    err.error?.message ??
                    'No se pudo verificar el correo electrónico.'
                );
            }
        });
    }

    resendEmail(): void {

        if (this.formulario.invalid) {
            this.formulario.markAllAsTouched();
            return;
        }

        const email = this.formulario.controls.email.value.trim();

        this.enviando = true;

        this.authService.resendVerification(email).subscribe({

            next: (response) => {

                this.enviando = false;
                this.message.set(response.message);
            },

            error: (err) => {

                this.enviando = false;
                this.message.set(
                    err.error?.message ??
                    'No se pudo reenviar el correo.'
                );
            }
        });
    }
}
