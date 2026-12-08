import { LoggedUser } from './../models/LoggedUser';
import { inject, Injectable, signal } from "@angular/core";
import { TokenService } from "./token-service";
import { HttpClient } from "@angular/common/http";
import { AuthSuccessResponse } from "../dtos/authSuccessResponse";
import { LoginRequest } from "../dtos/loginRequest";
import { RegisterRequest } from "../dtos/registerRequest";
import { Router } from '@angular/router';
import { UserService } from '../../services/user-service';
import { DeliveryAddressService } from '../../services/delivery-address-service';
import { Observable } from 'rxjs';
import { MessageResponse } from '../dtos/messageResponse';

@Injectable({
    providedIn: 'root',
})
export class AuthService {

    private tokenService = inject(TokenService);
    private userService = inject(UserService);
    private deliveryAddressService = inject(DeliveryAddressService);
    private http = inject(HttpClient);
    private apiRegisterUrl = "api/v1/auth/register";
    private apiLoginUrl = "api/v1/auth/login";
    private apiVerifyEmailUrl = "api/v1/auth/verify-email";
    private apiResendVerificationUrl = "api/v1/auth/resend-verification";
    private apiForgotPasswordUrl = "api/v1/auth/forgot-password";
    private apiValidateResetTokenUrl = "api/v1/auth/validate-reset-token";
    private apiResetPasswordUrl = "api/v1/auth/reset-password";
    private router = inject(Router);

    public isUserLogged = signal<boolean>(false);
    public loggedUser = signal<LoggedUser | null>(null);
    public error = signal<string | null>(null);
    public needsEmailVerification = signal<boolean>(false);

    constructor() {
        const token = this.tokenService.getToken();
        if (token != null) {
            this.logUser(token);
        }
    }

    login(loginData: LoginRequest) {
        this.error.set(null);
        this.needsEmailVerification.set(false);

        this.http.post<AuthSuccessResponse>(
            this.apiLoginUrl,
            loginData
        ).subscribe({
            next: (data) => {
                this.tokenService.setToken(data.token);
                const token = this.tokenService.getToken();

                if (token != null) {
                    this.logUser(token);
                    this.router.navigateByUrl('home');
                    this.error.set(null);
                } else {
                    this.error.set("Error leyendo token");
                }
            },
            error: (err) => {
                console.log(err);

                if (err.error?.exception === 'EmailNotVerifiedException') {
                    this.needsEmailVerification.set(true);
                    this.error.set(
                        "Debés verificar tu correo electrónico antes de iniciar sesión."
                    );
                } else {
                    this.error.set(
                        err.error?.message ??
                        "No se pudo autenticar al usuario"
                    );
                }
            }
        });
    }

    register(registerData: RegisterRequest) {
        this.error.set(null);

        this.http.post<MessageResponse>(
            this.apiRegisterUrl,
            registerData
        ).subscribe({
            next: (data) => {
                this.tokenService.removeToken();
                this.router.navigate(
                    ['/verify-email'],
                    {
                        queryParams: {
                            email: data.email
                        }
                    }
                );
            },
            error: (err) => {
                console.log(err);
                this.error.set(
                    err.error?.message ??
                    "No se pudo registrar al usuario"
                );
            }
        });
    }

    verifyEmail(token: string): Observable<MessageResponse> {
        return this.http.post<MessageResponse>(
            this.apiVerifyEmailUrl,
            { token }
        );
    }

    resendVerification(email: string): Observable<MessageResponse> {
        return this.http.post<MessageResponse>(
            this.apiResendVerificationUrl,
            { email }
        );
    }

    deleteMyAccount() {
        this.http.delete<void>('api/v1/users/me').subscribe({
            next: () => {
                this.userService.user.set(null);
                this.error.set(null);
                this.logout();
            },
            error: () => {
                this.error.set('No se pudo eliminar la cuenta');
            }
        });
    }

    logout() {
        this.removeUserFromStorage();
        this.tokenService.removeToken();
        this.isUserLogged.set(false);
        this.loggedUser.set(null);
        this.deliveryAddressService.clearAddresses();
        sessionStorage.clear();
        this.router.navigateByUrl('');
    }

    public getLoggedUser() {
        return this.loggedUser;
    }

    private getUserFromStorage(): LoggedUser | null {
        const storedValue = sessionStorage.getItem('loggedUser');
        if (storedValue == null) {
            return null;
        }
        return JSON.parse(storedValue);
    }

    private setUserIntoStorage(loggedUser: LoggedUser) {
        sessionStorage.setItem('loggedUser', JSON.stringify(loggedUser));
    }

    private removeUserFromStorage() {
        sessionStorage.removeItem('loggedUser');
    }

    private logUser(token: string) {
        const decodedToken = this.tokenService.decodeToken(token);

        if (decodedToken != null) {
            const loggedUser: LoggedUser = {
                email: decodedToken.sub,
                role: decodedToken.authorities[0]
            };

            this.setUserIntoStorage(loggedUser);
            this.loggedUser.set(this.getUserFromStorage());
            this.isUserLogged.set(true);

            if (loggedUser.role !== 'ROLE_ADMINISTRATOR') {
                this.userService.getMyProfile();
            }

            if (loggedUser.role === 'ROLE_CONSUMER') {
                this.deliveryAddressService.getDeliveryAddresses();
            }
        }
    }

    forgotPassword(email: string): Observable<MessageResponse> {
        return this.http.post<MessageResponse>(
            this.apiForgotPasswordUrl,
            { email }
        );
    }

    validateResetToken(token: string): Observable<MessageResponse> {
        return this.http.post<MessageResponse>(
            this.apiValidateResetTokenUrl,
            { token }
        );
    }

    resetPassword(
        token: string,
        newPassword: string
    ): Observable<MessageResponse> {
        return this.http.post<MessageResponse>(
            this.apiResetPasswordUrl,
            { token, newPassword }
        );
    }
}