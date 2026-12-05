import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService, type UsuarioMunicipal } from '../../services/auth.service';

@Component({
  selector: 'app-usuarios',
  template: `
    <h2>Usuarios registrados</h2>
    @if (cargando()) {
      <p role="status">Cargando usuarios…</p>
    } @else if (error()) {
      <p role="alert">{{ error() }}</p>
      <button type="button" (click)="cargar()">Reintentar</button>
    } @else {
      <ul>
        @for (usuario of usuarios(); track usuario.id) {
          <li>{{ usuario.name }}</li>
        } @empty {
          <li>Aún no hay usuarios registrados.</li>
        }
      </ul>
    }
  `,
})
export class UsuariosComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly usuarios = signal<UsuarioMunicipal[]>([]);
  readonly cargando = signal(false);
  readonly error = signal('');

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.error.set('');
    this.cargando.set(true);
    this.auth.listarUsuarios().pipe(finalize(() => this.cargando.set(false))).subscribe({
      next: (usuarios) => this.usuarios.set(usuarios),
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.auth.invalidarSesion();
          void this.router.navigate(['/login']);
          return;
        }
        if (error instanceof HttpErrorResponse && error.status === 403) {
          void this.router.navigate(['/reportes']);
          return;
        }
        this.error.set('No se pudo cargar la lista de usuarios.');
      },
    });
  }
}
