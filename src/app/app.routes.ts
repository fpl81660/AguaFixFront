import { Routes } from '@angular/router';
import { ListaReportesComponent } from './pages/lista-reportes/lista-reportes.component';
import { ReportarFugaComponent } from './pages/reportar-fuga/reportar-fuga.component';
import { AccesoComponent } from './pages/acceso/acceso.component';
import { municipalGuard, sesionGuard } from './guards/sesion.guard';
import { UsuariosComponent } from './pages/usuarios/usuarios.component';

export const routes: Routes = [
  { path: '', redirectTo: 'reportes', pathMatch: 'full' },
  { path: 'reportes', component: ListaReportesComponent, canActivate: [sesionGuard], title: 'Reportes | AguaFix' },
  { path: 'reportar-fuga', component: ReportarFugaComponent, canActivate: [sesionGuard], title: 'Reportar fuga | AguaFix', },
  { path: 'registro', component: AccesoComponent, data: { registro: true }, title: 'Registro | AguaFix' },
  { path: 'login', component: AccesoComponent, data: { registro: false }, title: 'Iniciar sesi�n | AguaFix' },
  { path: 'usuarios', component: UsuariosComponent, canActivate: [sesionGuard, municipalGuard], title: 'Usuarios | AguaFix' },
  { path: '**', redirectTo: 'reportes' },
];
