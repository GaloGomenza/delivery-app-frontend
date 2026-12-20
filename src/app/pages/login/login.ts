import { Component, inject } from '@angular/core';
import { AuthService } from '../../auth/service/auth-service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LoginRequest } from '../../auth/dtos/loginRequest';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {

  public authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  enviandoReenvio = false;
  
  formulario = this.fb.nonNullable.group(
    {
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
    }
  )

  iniciarSesion(){

    let loginRequest: LoginRequest = {
      email: this.formulario.controls['email'].value.trim(),
      password: this.formulario.controls['password'].value
    }

    this.authService.login(loginRequest);

    if(this.authService.error() == null){
      //this.router.navigateByUrl('home');
    }
  }

  reenviarVerificacion() {

    const email = this.formulario.controls['email'].value.trim();

    if (!email || this.formulario.controls['email'].invalid) {
        this.formulario.controls['email'].markAsTouched();
        return;
    }

    this.enviandoReenvio = true;

    this.authService.resendVerification(email).subscribe({

        next: (response) => {
            this.enviandoReenvio = false;
            this.authService.error.set(response.message);
        },

        error: (err) => {
            this.enviandoReenvio = false;
            this.authService.error.set(
                err.error?.message ?? 'No se pudo reenviar el correo.'
            );
        }
    });
}

}
