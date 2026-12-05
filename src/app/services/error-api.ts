import { HttpErrorResponse } from '@angular/common/http';

export function mensajeDeApi(error: unknown, respaldo: string): string {
  if (!(error instanceof HttpErrorResponse) || error.status < 400 || error.status >= 500) {
    return respaldo;
  }
  const mensaje: unknown = error.error?.message;
  if (typeof mensaje === 'string' && mensaje) return mensaje;
  if (Array.isArray(mensaje)) {
    return mensaje.filter((texto) => typeof texto === 'string').join(' ') || respaldo;
  }
  return respaldo;
}
