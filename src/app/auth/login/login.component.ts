import { Component } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  readonly form = new FormGroup({
    correo: new FormControl('', [Validators.required, Validators.email]),
    contrasena: new FormControl('', Validators.required),
  });

  loading = false;
  error = '';
  showPassword = false;

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {}

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.error = 'Por favor completa todos los campos.';
      return;
    }
    this.loading = true;
    this.error = '';
    try {
      const { correo, contrasena } = this.form.value;
      const result = await firstValueFrom(
        this.authService.login(correo!, contrasena!),
      );
      this.authService.saveSession(result.access_token);
      await this.router.navigate(['/dashboard']);
    } catch {
      this.error = 'Correo o contraseña incorrectos.';
    } finally {
      this.loading = false;
    }
  }
}
