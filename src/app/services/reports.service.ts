import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface Reporte {
  id: number;
  address: string;
  description: string;
  severity: string;
  reporterPhone: string;
  createdAt: string;
  photoUrl: string | null;
  repairPhotoUrl: string | null;
}

export interface NuevoReporte {
  address: string;
  description: string;
  severity: string;
  reporterPhone: string;
  photo: File;
}

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private readonly http = inject(HttpClient);

  crear(datos: NuevoReporte): Observable<Reporte> {
    const formulario = new FormData();
    formulario.append('address', datos.address);
    formulario.append('description', datos.description);
    formulario.append('severity', datos.severity);
    formulario.append('reporterPhone', datos.reporterPhone);
    formulario.append('photo', datos.photo);
    return this.http.post<Reporte>('/api/reports', formulario);
  }

  listar(): Observable<Reporte[]> {
    return this.http.get<Reporte[]>('/api/reports');
  }
}
