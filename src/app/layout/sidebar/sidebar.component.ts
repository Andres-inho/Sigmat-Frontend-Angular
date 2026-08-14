import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { PermissionsService } from '../../core/services/permissions.service';

interface NavItem {
  label: string;
  path: string;
  icon: string;
  module: string | null;
}

interface NavGroup {
  section: string | null;
  sectionModule: string | null;
  items: NavItem[];
}

const NAV: NavGroup[] = [
  {
    section: null,
    sectionModule: null,
    items: [{ label: 'Dashboard', path: '/dashboard', icon: 'pi-th-large', module: null }],
  },
  {
    section: 'Estructura',
    sectionModule: 'administracion',
    items: [
      { label: 'Centros',   path: '/estructura/centros',   icon: 'pi-building',    module: null },
      { label: 'Sedes',     path: '/estructura/sedes',     icon: 'pi-map-marker',  module: null },
      { label: 'Áreas',     path: '/estructura/areas',     icon: 'pi-folder-open', module: null },
      { label: 'Programas', path: '/estructura/programas', icon: 'pi-book',        module: null },
      { label: 'Fichas',    path: '/estructura/fichas',    icon: 'pi-clipboard',   module: null },
    ],
  },
  {
    section: 'Administración',
    sectionModule: 'administracion',
    items: [
      { label: 'Usuarios', path: '/admin/usuarios', icon: 'pi-users',  module: 'administracion' },
      { label: 'Roles',    path: '/admin/roles',    icon: 'pi-shield', module: 'administracion' },
    ],
  },
  {
    section: 'Inventario',
    sectionModule: 'inventario',
    items: [
      { label: 'Materiales',  path: '/inventario/materiales',  icon: 'pi-box',        module: 'inventario' },
      { label: 'Lotes',       path: '/inventario/lotes',       icon: 'pi-server',     module: 'inventario' },
      { label: 'Unidades',    path: '/inventario/unidades',    icon: 'pi-wrench',     module: 'inventario' },
      { label: 'Ubicaciones', path: '/inventario/ubicaciones', icon: 'pi-map-marker', module: 'inventario' },
    ],
  },
  {
    section: 'Movimientos',
    sectionModule: 'movimientos',
    items: [
      { label: 'Solicitudes', path: '/movimientos/solicitudes', icon: 'pi-file',     module: 'movimientos' },
      { label: 'Préstamos',   path: '/movimientos/prestamos',   icon: 'pi-sort-alt', module: 'movimientos' },
    ],
  },
  {
    section: 'Control y Seguimiento',
    sectionModule: 'control',
    items: [
      { label: 'Traslados',   path: '/control/traslados',   icon: 'pi-share-alt',            module: 'control' },
      { label: 'Incidencias', path: '/control/incidencias', icon: 'pi-exclamation-triangle',  module: 'control' },
      { label: 'Kardex',      path: '/control/kardex',      icon: 'pi-chart-line',            module: 'control' },
    ],
  },
  {
    section: 'Reportes',
    sectionModule: null,
    items: [{ label: 'Reportes PDF', path: '/reportes', icon: 'pi-print', module: null }],
  },
];

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  @Input() isOpen = true;
  readonly nav = NAV;
  openSections: Record<string, boolean> = {};

  constructor(readonly perms: PermissionsService) {}

  sectionVisible(mod: string | null): boolean {
    if (!mod) return true;
    return this.perms.hasPermission(mod);
  }

  visibleItems(items: NavItem[]): NavItem[] {
    return items.filter(it => !it.module || this.perms.hasPermission(it.module));
  }

  toggleSection(section: string): void {
    this.openSections[section] = this.openSections[section] !== false ? false : true;
  }

  isExpanded(section: string): boolean {
    return this.openSections[section] !== false;
  }
}
