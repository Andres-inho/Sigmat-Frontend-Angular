import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService, AppUser } from '../../core/services/auth.service';
import { PermissionsService } from '../../core/services/permissions.service';

interface DashboardStats {
  kpis: Record<string, number>;
  stockCritico: StockItem[];
  usuariosMorosos: MorosoItem[];
  materialesNoDevueltos: any[];
  materialesSolicitados: any[];
  incidenciasTipo: any[];
}

interface StockItem {
  id: string;
  nombre: string;
  stock_actual: number;
  stock_minimo: number;
}

interface MorosoItem {
  id: string;
  nombres: string;
  apellidos: string;
  cantidad: number;
}

interface KpiCard {
  key: string;
  label: string;
  color: string;
  bg: string;
  icon: string;
  alert?: boolean;
}

const KPI_CARDS: KpiCard[] = [
  { key: 'total_materiales',             label: 'Materiales',             color: '#39a900', bg: 'rgba(57,169,0,0.08)',    icon: 'pi-box' },
  { key: 'total_prestamos_activos',      label: 'Préstamos activos',      color: '#3b82f6', bg: 'rgba(59,130,246,0.08)',  icon: 'pi-sort-alt' },
  { key: 'total_prestamos_vencidos',     label: 'Préstamos vencidos',     color: '#ef4444', bg: 'rgba(239,68,68,0.08)',   icon: 'pi-exclamation-circle', alert: true },
  { key: 'total_solicitudes_pendientes', label: 'Solicitudes pendientes', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', icon: 'pi-file' },
  { key: 'total_incidencias_activas',    label: 'Incidencias activas',    color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)', icon: 'pi-exclamation-triangle' },
  { key: 'total_lotes_stock_critico',    label: 'Stock crítico',          color: '#ef4444', bg: 'rgba(239,68,68,0.08)',  icon: 'pi-chart-bar', alert: true },
];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  user: AppUser | null = null;
  stats: DashboardStats | null = null;
  loadingStats = true;
  statsError = '';
  readonly kpiCards = KPI_CARDS;

  constructor(
    private readonly auth: AuthService,
    private readonly http: HttpClient,
    readonly perms: PermissionsService,
  ) {}

  ngOnInit(): void {
    this.user = this.auth.getUser();
    this.http.get<DashboardStats>('http://localhost:3000/api/dashboard/stats').subscribe({
      next: data => { this.stats = data; this.loadingStats = false; },
      error: () => { this.statsError = 'No se pudieron cargar las estadísticas'; this.loadingStats = false; },
    });
  }

  get greeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'Buenos días';
    if (h < 18) return 'Buenas tardes';
    return 'Buenas noches';
  }

  kpiValue(key: string): number {
    return this.stats?.kpis?.[key] ?? 0;
  }

  isAlert(card: KpiCard): boolean {
    return !!(card.alert && this.kpiValue(card.key) > 0);
  }

  skeletonRows = [1, 2, 3];
}
