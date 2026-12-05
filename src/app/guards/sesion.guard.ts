import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const sesionGuard: CanActivateFn = (_, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.userId() !== null) {
    return true;
  }

  return router.createUrlTree(['/login'], {
    queryParams: { motivo: state.url.startsWith('/reportar-fuga') ? 'reportar' : 'reportes' },
  });
};

export const municipalGuard: CanActivateFn = () =>
  inject(AuthService).esMunicipal() || inject(Router).createUrlTree(['/reportes']);
