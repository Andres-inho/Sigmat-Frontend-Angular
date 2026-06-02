import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { permissionGuard } from './core/guards/permission.guard';

const placeholder = () =>
  import('./pages/placeholder/placeholder.component').then(m => m.PlaceholderComponent);

export const routes: Routes = [
  // ── Public ──────────────────────────────────────────────────────────────────
  {
    path: 'login',
    loadComponent: () =>
      import('./auth/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent),
  },

  // ── Protected (AppLayout shell) ──────────────────────────────────────────────
  {
    path: '',
    loadComponent: () =>
      import('./layout/app-layout/app-layout.component').then(m => m.AppLayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

      // Dashboard — always visible
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
      },

      // Reportes — always visible
      { path: 'reportes', loadComponent: placeholder },

      // Estructura (requiere módulo administracion)
      { path: 'estructura/centros',   canActivate: [permissionGuard('administracion')], loadComponent: placeholder },
      { path: 'estructura/sedes',     canActivate: [permissionGuard('administracion')], loadComponent: placeholder },
      { path: 'estructura/areas',     canActivate: [permissionGuard('administracion')], loadComponent: placeholder },
      { path: 'estructura/programas', canActivate: [permissionGuard('administracion')], loadComponent: placeholder },
      { path: 'estructura/fichas',    canActivate: [permissionGuard('administracion')], loadComponent: placeholder },

      // Administración (requiere módulo administracion)
      { path: 'admin/usuarios', canActivate: [permissionGuard('administracion')], loadComponent: placeholder },
      { path: 'admin/roles',    canActivate: [permissionGuard('administracion')], loadComponent: placeholder },

      // Inventario (requiere módulo inventario)
      { path: 'inventario/materiales',  canActivate: [permissionGuard('inventario')], loadComponent: placeholder },
      { path: 'inventario/lotes',       canActivate: [permissionGuard('inventario')], loadComponent: placeholder },
      { path: 'inventario/unidades',    canActivate: [permissionGuard('inventario')], loadComponent: placeholder },
      { path: 'inventario/ubicaciones', canActivate: [permissionGuard('inventario')], loadComponent: placeholder },

      // Movimientos (requiere módulo movimientos)
      { path: 'movimientos/solicitudes', canActivate: [permissionGuard('movimientos')], loadComponent: placeholder },
      { path: 'movimientos/prestamos',   canActivate: [permissionGuard('movimientos')], loadComponent: placeholder },

      // Control y Seguimiento (requiere módulo control)
      { path: 'control/traslados',   canActivate: [permissionGuard('control')], loadComponent: placeholder },
      { path: 'control/incidencias', canActivate: [permissionGuard('control')], loadComponent: placeholder },
      { path: 'control/kardex',      canActivate: [permissionGuard('control')], loadComponent: placeholder },
    ],
  },

  // ── Fallback ─────────────────────────────────────────────────────────────────
  { path: '**', redirectTo: '' },
];
