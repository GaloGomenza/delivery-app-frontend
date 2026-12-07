import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../service/auth-service';

export const roleAdministratorGuardFn = () => {

    const authService = inject(AuthService);
    const router = inject(Router);

    if (
        authService.isUserLogged() &&
        authService.loggedUser()?.role === 'ROLE_ADMINISTRATOR'
    ) {
        return true;
    }

    router.navigateByUrl(
        authService.isUserLogged() ? 'home' : 'login'
    );

    return false;
};