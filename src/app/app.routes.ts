import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

const soloDocente = { canActivate: [roleGuard], data: { roles: ['docente'] } };

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./features/auth/login/login').then((m) => m.Login) },
  { path: 'register', loadComponent: () => import('./features/auth/register/register').then((m) => m.Register) },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./features/dashboard/layout/layout').then((m) => m.Layout),
    children: [
      { path: '', loadComponent: () => import('./features/dashboard/pages/home/home').then((m) => m.Home) },
      { path: 'planeaciones', ...soloDocente, loadComponent: () => import('./features/pages/planeaciones/planeacion-list/planeacion-list').then((m) => m.PlaneacionList) },
      { path: 'planeaciones/new', ...soloDocente, loadComponent: () => import('./features/pages/planeaciones/planeacion-form/planeacion-form').then((m) => m.PlaneacionForm) },
      { path: 'planeaciones/edit/:id', ...soloDocente, loadComponent: () => import('./features/pages/planeaciones/planeacion-form/planeacion-form').then((m) => m.PlaneacionForm) },
      { path: 'agenda', ...soloDocente, loadComponent: () => import('./features/pages/agenda/agenda').then((m) => m.Agenda) },
      { path: 'grupos', ...soloDocente, loadComponent: () => import('./features/pages/grupos/grupos').then((m) => m.Grupos) },
      { path: 'asignaturas', ...soloDocente, loadComponent: () => import('./features/pages/asignaturas/asignaturas').then((m) => m.Asignaturas) },
      { path: 'etiquetas', ...soloDocente, loadComponent: () => import('./features/pages/etiquetas/etiquetas').then((m) => m.Etiquetas) },
      { path: 'configuracion', ...soloDocente, loadComponent: () => import('./features/pages/configuracion/configuracion').then((m) => m.ConfiguracionPage) },
      {
        path: 'usuarios',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        loadComponent: () => import('./features/pages/usuarios/usuarios').then((m) => m.Usuarios)
      }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
