import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  // Asegúrate de que este puerto coincida con tu "php artisan serve"
  private apiUrl = 'http://localhost:8000/api'; 

  constructor() { }

  // Método para iniciar sesión
  login(credentials: { correo: string; contraseña: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        // 1. VALIDACIÓN DE ROL: Si no es admin, lanzamos error y NO guardamos token
        if (response.user.rol !== 'admin') {
            throw new Error('No tienes permisos de administrador.');
        }

        // 2. Si pasa la validación, guardamos la sesión
        if (response.access_token) {
          localStorage.setItem('token', response.access_token);
          localStorage.setItem('user', JSON.stringify(response.user));
        }
      })
    );
  }

  // Método para cerrar sesión
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }

  // Obtener el token actual
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // Verificar si está logueado
  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}