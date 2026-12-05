import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnDestroy, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { mensajeDeApi } from '../../services/error-api';
import { ReportsService } from '../../services/reports.service';

@Component({
  selector: 'app-reportar-fuga',
  imports: [ReactiveFormsModule],
  templateUrl: './reportar-fuga.component.html',
  styleUrl: './reportar-fuga.component.scss',
})
export class ReportarFugaComponent implements OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly reportsService = inject(ReportsService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly formulario = this.fb.nonNullable.group({
    address: ['', [Validators.required, Validators.pattern(/\S/)]],
    description: ['', [Validators.required, Validators.pattern(/\S/)]],
    severity: ['', Validators.required],
    reporterPhone: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(20)]],
  });

  readonly vistaPrevia = signal('');
  readonly error = signal('');
  readonly guardando = signal(false);
  private foto: File | null = null;

  seleccionarFoto(input: HTMLInputElement): void {
    this.liberarVistaPrevia();
    this.foto = null;
    this.error.set('');

    const archivo = input.files?.[0];
    if (!archivo) return;

    if (!['image/jpeg', 'image/png'].includes(archivo.type) || archivo.size > 5 * 1024 * 1024) {
      this.error.set('Adjunta una foto JPEG o PNG de hasta 5 MB.');
      input.value = '';
      return;
    }

    this.foto = archivo;
    this.vistaPrevia.set(URL.createObjectURL(archivo));
  }

  guardar(): void {
    if (this.guardando()) return;
    this.error.set('');
    this.formulario.markAllAsTouched();

    if (this.formulario.invalid || !this.foto) {
      this.error.set('Completa los cuatro campos y adjunta una foto de la fuga.');
      return;
    }

    const datos = this.formulario.getRawValue();

    this.guardando.set(true);
    this.reportsService.crear({
      address: datos.address.trim(),
      description: datos.description.trim(),
      severity: datos.severity,
      reporterPhone: datos.reporterPhone.trim(),
      photo: this.foto,
    }).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => { void this.router.navigate(['/reportes']); },
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.auth.invalidarSesion();
          void this.router.navigate(['/login'], { queryParams: { motivo: 'reportar' } });
          return;
        }
        this.error.set(mensajeDeApi(error, 'No se pudo enviar el reporte. Int�ntalo de nuevo.'));
      },
    });
  }

  ngOnDestroy(): void {
    this.liberarVistaPrevia();
  }

  private liberarVistaPrevia(): void {
    const url = this.vistaPrevia();
    if (url) {
      URL.revokeObjectURL(url);
      this.vistaPrevia.set('');
    }
  }
}
