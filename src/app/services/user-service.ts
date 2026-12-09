import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { User, UserUpdateRequest } from '../models/User';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PageQuery, PaginationResult } from '../models/Pagination';

export interface UserFilter {
    id?: number | null;
    name?: string;
    lastName?: string;
    email?: string;
    role?: string;
    emailVerified?: boolean | null;
}

@Service()
export class UserService {
    private http = inject(HttpClient);
    private apiMyProfileUrl = "api/v1/users/me";

    public user = signal<User | null>(null);

    getMyProfile() {
        this.http.get<User>(this.apiMyProfileUrl).subscribe({
            next: (data) => {
                this.user.set(data);
            },
            error: (err) => {
                console.log("error en my profile");
            }

        })
    }

    updateMyProfile(data: UserUpdateRequest, onSaved: () => void, onError: (mensaje: string) => void) {
        this.http.patch<User>(this.apiMyProfileUrl, data).subscribe({
            next: (user) => {
                this.user.set(user);
                onSaved();
            },
            error: (err) => {
                onError(this.getErrorMessage(err.status));
            }
        })
    }

    getErrorMessage(status: number): string {
        switch (status) {
            case 400:
                return 'Revisa los datos ingresados.';
            case 401:
            case 403:
                return 'La sesión expiró, vuelve a iniciar sesión.';
            case 404:
                return 'No se encontró el usuario.';
            default:
                return 'No se pudo guardar el perfil.';
        }
    }

    getUsers(
        query: PageQuery,
        filter: UserFilter
    ): Observable<PaginationResult<User>> {

        let params = new HttpParams()
            .set('page', query.page)
            .set('size', query.size)
            .set('sortBy', query.sortBy)
            .set('direction', query.direction);

        if (filter.id != null) params = params.set('id', filter.id);
        if (filter.name?.trim()) params = params.set('name', filter.name.trim());
        if (filter.lastName?.trim()) params = params.set('lastName', filter.lastName.trim());
        if (filter.email?.trim()) params = params.set('email', filter.email.trim());
        if (filter.role) params = params.set('role', filter.role);

        if (filter.emailVerified != null) {
            params = params.set('emailVerified', filter.emailVerified);
        }

        return this.http.get<PaginationResult<User>>(
            'api/v1/users',
            { params }
        );
    }

    deleteUser(id: number): Observable<void> {
        return this.http.delete<void>(`api/v1/users/${id}`);
    }

    getPendingRiders(): Observable<User[]> {
        return this.http.get<User[]>('api/v1/users/riders/pending');
    }

    decideRiderApproval(
        id: number,
        approved: boolean
    ): Observable<User> {

        return this.http.patch<User>(
            `api/v1/users/riders/${id}/decision`,
            { approved }
        );
    }
}


