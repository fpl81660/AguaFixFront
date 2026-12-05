import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { ReportsService, type Reporte } from '../../services/reports.service';

@Component({
  selector: 'app-lista-reportes',
  imports: [DatePipe],
  templateUrl: './lista-reportes.component.html',
  styleUrl: './lista-reportes.component.scss',
})
export class ListaReportesComponent implements OnInit {
  private readonly reportsService = inject(ReportsService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly reportes = signal<Reporte[]>([]);
  readonly cargando = signal(false);
  readonly error = signal('');

  readonly severidades: Record<string, string> = {
    low: 'Baja',
    medium: 'Media',
    high: 'Alta',
    baja: 'Baja',
    media: 'Media',
    alta: 'Alta',
  };

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.reportsService.listar().pipe(finalize(() => this.cargando.set(false))).subscribe({
      next: (reportes) => this.reportes.set(reportes),
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.auth.invalidarSesion();
          void this.router.navigate(['/login']);
          return;
        }
        this.error.set('No se pudieron cargar los reportes.');
      },
    });
  }
}
