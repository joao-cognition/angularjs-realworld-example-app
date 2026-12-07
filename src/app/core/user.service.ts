import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, defer, map, of, tap } from 'rxjs';
import { AppConstants } from './app.constants';
import { JwtService } from './jwt.service';
import { User } from './models';

export type AuthType = 'login' | 'register';

export interface UserUpdate {
  email?: string;
  username?: string;
  bio?: string | null;
  image?: string | null;
  password?: string;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly jwt = inject(JwtService);

  private readonly currentUser = signal<User | null>(null);
  readonly current = this.currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUser() !== null);

  attemptAuth(
    type: AuthType,
    credentials: { username?: string; email: string; password: string },
  ): Observable<User> {
    const route = type === 'login' ? '/login' : '';
    return this.http
      .post<{ user: User }>(`${AppConstants.api}/users${route}`, { user: credentials })
      .pipe(
        map((res) => res.user),
        tap((user) => this.setAuth(user)),
      );
  }

  update(fields: UserUpdate): Observable<User> {
    return defer(() => {
      const sentToken = this.jwt.get();
      return this.http.put<{ user: User }>(`${AppConstants.api}/user`, { user: fields }).pipe(
        map((res) => res.user),
        // Ignore the response if this session ended (logout or another sign-in, in any tab) meanwhile.
        tap((user) => {
          if (sentToken && this.jwt.get() === sentToken) this.setAuth(user);
        }),
      );
    });
  }

  logout(): void {
    this.currentUser.set(null);
    this.jwt.destroy();
  }

  /** Resolves to whether the stored JWT (if any) belongs to a valid session. */
  verifyAuth(): Observable<boolean> {
    if (!this.jwt.get()) {
      return of(false);
    }
    if (this.currentUser()) {
      return of(true);
    }
    return this.http.get<{ user: User }>(`${AppConstants.api}/user`).pipe(
      map((res) => {
        this.currentUser.set(res.user);
        return true;
      }),
      catchError(() => {
        this.jwt.destroy();
        return of(false);
      }),
    );
  }

  private setAuth(user: User): void {
    if (user.token) {
      this.jwt.save(user.token);
    }
    this.currentUser.set(user);
  }
}
