import { Component, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

const DURACION_CODIGO = 15 * 60; // 15 minutos en segundos
const ESPERA_REENVIO  = 60;      // segundos antes de mostrar "Reenviar"

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule, RouterModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
})
export class ForgotPasswordComponent implements OnDestroy {
  paso: 1 | 2 = 1;
  correo        = '';
  codigo        = '';
  nuevaContrasena = '';
  confirmar       = '';
  showPassword    = false;
  showConfirm     = false;
  loading         = false;
  loadingReenvio  = false;
  error           = '';
  exito           = false;
  segundos        = DURACION_CODIGO;

  private intervalo: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly authService: AuthService) {}

  ngOnDestroy(): void {
    this.limpiarIntervalo();
  }

  // ── Getters computados ────────────────────────────────────────────────────

  get codigoExpirado(): boolean {
    return this.segundos === 0;
  }

  get puedeReenviar(): boolean {
    return this.segundos <= DURACION_CODIGO - ESPERA_REENVIO;
  }

  get tiempoFormateado(): string {
    const m = Math.floor(this.segundos / 60).toString().padStart(2, '0');
    const s = (this.segundos % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  get colorTimer(): string {
    if (this.segundos <= 0) return '#DC2626';
    if (this.segundos <= 120) return '#EA580C';
    return '#39A900';
  }

  get bgTimer(): string {
    if (this.codigoExpirado) return '#FEF2F2';
    if (this.segundos <= 120) return '#FFF7ED';
    return '#F0FDF4';
  }

  get borderTimer(): string {
    if (this.codigoExpirado) return '#FECACA';
    if (this.segundos <= 120) return '#FED7AA';
    return '#BBF7D0';
  }

  // ── Timer ─────────────────────────────────────────────────────────────────

  private limpiarIntervalo(): void {
    if (this.intervalo) {
      clearInterval(this.intervalo);
      this.intervalo = null;
    }
  }

  private iniciarContador(): void {
    this.limpiarIntervalo();
    this.segundos = DURACION_CODIGO;
    this.intervalo = setInterval(() => {
      if (this.segundos > 0) {
        this.segundos--;
      } else {
        this.limpiarIntervalo();
      }
    }, 1000);
  }

  // ── Handlers ──────────────────────────────────────────────────────────────

  async solicitarReset(e: Event): Promise<void> {
    e.preventDefault();
    if (!this.correo) { this.error = 'Ingresa tu correo electrónico.'; return; }
    this.loading = true;
    this.error   = '';
    try {
      await firstValueFrom(this.authService.solicitarReset(this.correo));
      this.paso = 2;
      this.iniciarContador();
    } catch (err: any) {
      this.error = err?.error?.message ?? 'No se encontró una cuenta con ese correo.';
    } finally {
      this.loading = false;
    }
  }

  async reenviarCodigo(): Promise<void> {
    this.loadingReenvio = true;
    this.error          = '';
    try {
      await firstValueFrom(this.authService.solicitarReset(this.correo));
      this.codigo = '';
      this.iniciarContador();
    } catch (err: any) {
      this.error = err?.error?.message ?? 'No se pudo reenviar el código.';
    } finally {
      this.loadingReenvio = false;
    }
  }

  async resetearContrasena(e: Event): Promise<void> {
    e.preventDefault();
    if (this.codigoExpirado)                         { this.error = 'El código ha expirado. Reenvía uno nuevo.'; return; }
    if (!this.codigo || this.codigo.length !== 6)    { this.error = 'Ingresa el código de 6 dígitos.'; return; }
    if (!this.nuevaContrasena || this.nuevaContrasena.length < 8) { this.error = 'La contraseña debe tener al menos 8 caracteres.'; return; }
    if (this.nuevaContrasena !== this.confirmar)     { this.error = 'Las contraseñas no coinciden.'; return; }
    this.loading = true;
    this.error   = '';
    try {
      await firstValueFrom(
        this.authService.resetearContrasena(this.correo, this.codigo, this.nuevaContrasena),
      );
      this.limpiarIntervalo();
      this.exito = true;
    } catch (err: any) {
      this.error = err?.error?.message ?? 'El código es inválido o ha expirado.';
    } finally {
      this.loading = false;
    }
  }

  volverAlPaso1(): void {
    this.paso   = 1;
    this.error  = '';
    this.codigo = '';
    this.limpiarIntervalo();
  }

  filtrarCodigo(event: Event): void {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/\D/g, '').slice(0, 6);
    this.codigo = input.value;
  }
}
