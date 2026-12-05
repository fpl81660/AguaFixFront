import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from './services/auth.service';

@Component({
  imports: [RouterLink, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly cerrandoSesion = signal(false);
  readonly errorSesion = signal('');

  cerrarSesion(): void {
    if (this.cerrandoSesion()) return;
    this.cerrandoSesion.set(true);
    this.errorSesion.set('');
    this.auth.cerrarSesion().pipe(finalize(() => this.cerrandoSesion.set(false))).subscribe({
      next: () => { void this.router.navigate(['/login']); },
      error: () => this.errorSesion.set('No se pudo cerrar la sesi�n. Int�ntalo de nuevo.'),
    });
  }
}
