import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-placeholder',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="placeholder-wrap">
      <div class="placeholder-icon-wrap">
        <i class="pi pi-wrench placeholder-icon"></i>
      </div>
      <h2 class="placeholder-title">Módulo en construcción</h2>
      <p class="placeholder-desc">
        Este módulo estará disponible próximamente.<br />El equipo lo está desarrollando.
      </p>
      <a routerLink="/dashboard" class="placeholder-back">← Volver al Dashboard</a>
    </div>
  `,
  styles: [`
    .placeholder-wrap {
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; min-height: 300px; gap: 16px; text-align: center;
    }
    .placeholder-icon-wrap {
      width: 56px; height: 56px; border-radius: 50%;
      background: #f0f8e8; display: flex; align-items: center; justify-content: center;
    }
    .placeholder-icon  { font-size: 24px; color: #39a900; }
    .placeholder-title { font-size: 18px; font-weight: 700; color: #111827; margin: 0; }
    .placeholder-desc  { font-size: 14px; color: #6b7280; margin: 0; max-width: 360px; line-height: 1.6; }
    .placeholder-back  {
      margin-top: 8px; font-size: 13.5px; color: #39a900;
      font-weight: 600; text-decoration: none;
      &:hover { text-decoration: underline; }
    }
  `],
})
export class PlaceholderComponent {}
