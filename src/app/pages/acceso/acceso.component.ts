import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, Observable } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { mensajeDeApi } from '../../services/error-api';

@Component({
  selector: 'app-acceso',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './acceso.component.html',
  styleUrl: './acceso.component.scss',
})
export class AccesoComponent {
  private readonly ruta = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);

  readonly esRegistro = this.ruta.snapshot.data['registro'] === true;
  readonly recienRegistrado = this.ruta.snapshot.queryParamMap.get('registro') === 'ok';
  readonly vieneDeReportar = this.ruta.snapshot.queryParamMap.get('motivo') === 'reportar';
  readonly error = signal('');
  readonly enviando = signal(false);

  readonly formulario = this.fb.nonNullable.group({
    name: ['', this.esRegistro ? [Validators.required, Validators.pattern(/\S/)] : []],
    email: ['', [Validators.required, Validators.email]],
    password: ['', this.esRegistro ? [Validators.required, Validators.minLength(6)] : Validators.required],
  });

  enviar(): void {
    if (this.enviando()) return;
    this.error.set('');

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.error.set(this.esRegistro
        ? 'Revisa tus datos. La contrase�a debe tener al menos seis caracteres.'
        : 'Revisa el correo y la contrase�a.');
      return;
    }

    const datos = this.formulario.getRawValue();
    const solicitud: Observable<unknown> = this.esRegistro
      ? this.auth.registrar({ ...datos, name: datos.name.trim() })
      : this.auth.iniciarSesion({ email: datos.email, password: datos.password });

    this.enviando.set(true);
    solicitud.pipe(finalize(() => this.enviando.set(false))).subscribe({
      next: () => {
        if (this.esRegistro) {
          const motivo = this.vieneDeReportar ? 'reportar' : undefined;
          void this.router.navigate(['/login'], { queryParams: { registro: 'ok', motivo } });
        } else {
          void this.router.navigate([this.vieneDeReportar ? '/reportar-fuga' : '/reportes']);
        }
      },
      error: (error: unknown) => this.error.set(mensajeDeApi(error, 'No se pudo completar la solicitud.')),
    });
  }
}
