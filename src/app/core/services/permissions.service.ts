import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PermissionsService {
  private readonly apiUrl = 'http://localhost:3000/api';
  private readonly modules = signal<string[]>([]);
  private loaded = false;
  readonly loading = signal(false);
  readonly moduleList = computed(() => this.modules());

  constructor(private readonly http: HttpClient) {}

  async load(): Promise<void> {
    if (this.loaded) return;
    this.loading.set(true);
    try {
      const data = await firstValueFrom(
        this.http.get<{ modulos: string[] }>(`${this.apiUrl}/auth/permisos`),
      );
      this.modules.set(data.modulos ?? []);
      this.loaded = true;
    } catch {
      this.modules.set([]);
    } finally {
      this.loading.set(false);
    }
  }

  hasPermission(module: string): boolean {
    return this.modules().includes(module);
  }

  hasAnyPermission(mods: string[]): boolean {
    return mods.some(m => this.modules().includes(m));
  }

  clear(): void {
    this.modules.set([]);
    this.loaded = false;
  }
}
