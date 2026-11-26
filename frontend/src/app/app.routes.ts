import { Routes } from '@angular/router';

import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.component').then((module) => module.LoginComponent),
  },
  {
    path: 'registro',
    loadComponent: () =>
      import('./registro/registro.component').then(
        (module) => module.RegistroComponent,
      ),
  },
  {
    path: 'gestion-usuarios',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./gestion-usuarios/gestion-usuarios.component').then(
        (module) => module.GestionUsuariosComponent,
      ),
  },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' },
];
