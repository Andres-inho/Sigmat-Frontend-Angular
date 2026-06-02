import {
  Component, ElementRef, EventEmitter, HostListener,
  OnDestroy, OnInit, Output,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { filter, Subscription } from 'rxjs';
import { AuthService, AppUser } from '../../core/services/auth.service';
import { PermissionsService } from '../../core/services/permissions.service';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard':               'Dashboard',
  '/estructura/centros':      'Centros',
  '/estructura/sedes':        'Sedes',
  '/estructura/areas':        'Áreas',
  '/estructura/programas':    'Programas',
  '/estructura/fichas':       'Fichas',
  '/admin/usuarios':          'Usuarios',
  '/admin/roles':             'Roles',
  '/inventario/materiales':   'Materiales',
  '/inventario/lotes':        'Lotes',
  '/inventario/unidades':     'Unidades',
  '/inventario/ubicaciones':  'Ubicaciones',
  '/movimientos/solicitudes': 'Solicitudes',
  '/movimientos/prestamos':   'Préstamos',
  '/control/traslados':       'Traslados',
  '/control/incidencias':     'Incidencias',
  '/control/kardex':          'Kardex',
  '/reportes':                'Reportes',
};

const SECTION_LABELS: Record<string, string> = {
  '/estructura':  'Estructura',
  '/admin':       'Administración',
  '/inventario':  'Inventario',
  '/movimientos': 'Movimientos',
  '/control':     'Control y Seguimiento',
};

const ROL_CONFIG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  'Administrador':    { label: 'Administrador', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
  'Instructor':       { label: 'Instructor',     color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  'InstructorBodega': { label: 'Instr. Bodega',  color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4' },
  'Aprendiz':         { label: 'Aprendiz',       color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
};

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss',
})
export class TopbarComponent implements OnInit, OnDestroy {
  @Output() menuToggle = new EventEmitter<void>();

  user: AppUser | null = null;
  rolNombre: string | null = null;
  currentPath = '/dashboard';
  dropdownOpen = false;
  dropdownClosing = false;

  private routerSub?: Subscription;

  constructor(
    private readonly router: Router,
    private readonly auth: AuthService,
    private readonly http: HttpClient,
    private readonly perms: PermissionsService,
    private readonly el: ElementRef,
  ) {}

  ngOnInit(): void {
    this.user = this.auth.getUser();
    this.currentPath = this.router.url.split('?')[0];

    this.routerSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(e => { this.currentPath = e.urlAfterRedirects.split('?')[0]; });

    if (this.user?.id_rol) {
      this.http.get<{ id: string; nombre: string }[]>(`http://localhost:3000/api/rol`).subscribe({
        next: roles => {
          const rol = roles.find(r => r.id === this.user!.id_rol);
          if (rol) this.rolNombre = rol.nombre;
        },
        error: () => {},
      });
    }
  }

  ngOnDestroy(): void {
    this.routerSub?.unsubscribe();
  }

  get title(): string { return PAGE_TITLES[this.currentPath] ?? 'SIGMAT'; }

  get section(): string | null {
    const seg = '/' + this.currentPath.split('/')[1];
    return SECTION_LABELS[seg] ?? null;
  }

  get initials(): string {
    const n = this.user?.nombres ?? '';
    if (n) return n.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 3);
    return (this.user?.correo ?? 'U').slice(0, 2).toUpperCase();
  }

  get shortName(): string { return this.user?.nombres || this.user?.correo || ''; }

  get fullName(): string {
    const n = this.user?.nombres, a = this.user?.apellidos;
    return n && a ? `${n} ${a}` : n || this.user?.correo || '';
  }

  get correo(): string { return this.user?.correo ?? ''; }
  get rolCfg() { return this.rolNombre ? (ROL_CONFIG[this.rolNombre] ?? null) : null; }
  get rolColor(): string { return this.rolCfg?.color ?? '#39a900'; }
  get showDropdown(): boolean { return this.dropdownOpen || this.dropdownClosing; }

  openDropdown(): void { this.dropdownOpen = true; this.dropdownClosing = false; }

  closeDropdown(): void {
    this.dropdownClosing = true;
    setTimeout(() => { this.dropdownOpen = false; this.dropdownClosing = false; }, 180);
  }

  toggleDropdown(): void { this.dropdownOpen ? this.closeDropdown() : this.openDropdown(); }

  @HostListener('document:mousedown', ['$event'])
  onDocumentClick(e: MouseEvent): void {
    if (this.dropdownOpen && !this.el.nativeElement.contains(e.target)) {
      this.closeDropdown();
    }
  }

  handleLogout(): void {
    this.closeDropdown();
    setTimeout(() => {
      this.auth.logout();
      this.perms.clear();
      this.router.navigate(['/login'], { replaceUrl: true });
    }, 180);
  }
}
