import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, Observable, of, switchMap, tap } from 'rxjs';

export interface DatosLogin {
  email: string;
  password: string;
}

export interface DatosRegistro extends DatosLogin {
  name: string;
}

interface Sesion {
  id: string;
  isMunicipal: boolean;
}

export interface UsuarioMunicipal {
  id: string;
  name: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly sesion = signal<Sesion | null>(null);

  readonly userId = computed(() => this.sesion()?.id ?? null);
  readonly esMunicipal = computed(() => this.sesion()?.isMunicipal ?? false);

  registrar(datos: DatosRegistro): Observable<UsuarioMunicipal> {
    return this.http.post<UsuarioMunicipal>('/api/auth/register', {
      ...datos,
      email: datos.email.trim(),
      isNotificationEnabled: false,
    });
  }

  iniciarSesion(datos: DatosLogin): Observable<Sesion> {
    return this.http.post('/api/auth/login', { ...datos, email: datos.email.trim() }).pipe(
      switchMap(() => this.consultarSesion()),
    );
  }

  restaurarSesion(): Observable<Sesion | null> {
    return this.consultarSesion().pipe(
      catchError(() => {
        this.invalidarSesion();
        return of(null);
      }),
    );
  }

  cerrarSesion(): Observable<void> {
    return this.http.post<void>('/api/auth/logout', {}).pipe(
      tap(() => this.invalidarSesion()),
    );
  }

  invalidarSesion(): void {
    this.sesion.set(null);
  }

  listarUsuarios(): Observable<UsuarioMunicipal[]> {
    return this.http.get<UsuarioMunicipal[]>('/api/users');
  }

  private consultarSesion(): Observable<Sesion> {
    return this.http.get<Sesion>('/api/auth/session', { timeout: 5000 }).pipe(
      tap((sesion) => this.sesion.set(sesion)),
    );
  }
}
