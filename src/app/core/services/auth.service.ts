import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

interface LoginResponse {
  access_token: string;
}

export interface AppUser {
  id: string;
  correo: string;
  id_rol: string;
  nombres: string;
  apellidos: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = 'http://localhost:3000/api';

  constructor(private readonly http: HttpClient) {}

  login(correo: string, contrasena: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, {
      correo,
      contrasena,
    });
  }

  saveSession(token: string): void {
    const [, payload] = token.split('.');
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    const user: AppUser = {
      id: decoded.sub,
      correo: decoded.correo,
      id_rol: decoded.id_rol,
      nombres: decoded.nombres,
      apellidos: decoded.apellidos,
    };
    localStorage.setItem('access_token', token);
    localStorage.setItem('user', JSON.stringify(user));
  }

  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  getUser(): AppUser | null {
    const raw = localStorage.getItem('user');
    return raw ? (JSON.parse(raw) as AppUser) : null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
  }

  solicitarReset(correo: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/auth/solicitar-reset`, { correo });
  }

  resetearContrasena(correo: string, codigo: string, nueva_contrasena: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/auth/resetear-contrasena`, {
      correo,
      codigo,
      nueva_contrasena,
    });
  }
}
