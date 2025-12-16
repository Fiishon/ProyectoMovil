import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private router = inject(Router);
  
  // Asegúrate de que tu backend Laravel esté corriendo en este puerto
  private baseUrl = 'http://localhost:8000/api';

  constructor() {}

  // --- Ayudante para Headers con Token ---
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  private handleError(error: any) {
    if (error.status === 401) {
      // Si el token expiró o es inválido
      localStorage.removeItem('token');
      // Redirigir al login (opcional, mejor hacerlo en el componente)
    }
    return throwError(() => error);
  }

  // --- Autenticación ---

  register(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/register`, data);
  }

  login(credentials: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/login`, credentials);
  }

  logout(): Observable<any> {
    return this.http.post(`${this.baseUrl}/logout`, {}, { headers: this.getHeaders() });
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  getUserRole(): string | null {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    try {
        const user = JSON.parse(userStr);
        return user.rol;
    } catch (e) {
        return null;
    }
  }

  // --- Contenido (Materias, Unidades, etc.) ---

  getLenguajes(): Observable<any> {
    return this.http.get(`${this.baseUrl}/lenguajes`, { headers: this.getHeaders() });
  }

  getMaterias(): Observable<any> {
    return this.http.get(`${this.baseUrl}/materias`, { headers: this.getHeaders() });
  }

  getUnidades(materiaId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/materias/${materiaId}/unidades`, { headers: this.getHeaders() });
  }

  getSubtemas(unidadId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/unidades/${unidadId}/subtemas`, { headers: this.getHeaders() });
  }

  // --- IA y Ejercicios ---

  explicarTema(subtemaId: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/ia/explicar`, { subtema_id: subtemaId }, { headers: this.getHeaders() });
  }

  evaluarEjercicio(ejercicioId: number, codigo: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/ia/evaluar`, { ejercicio_id: ejercicioId, codigo_usuario: codigo }, { headers: this.getHeaders() });
  }

  // --- Progreso ---
  
  getProgreso(): Observable<any> {
    return this.http.get(`${this.baseUrl}/progreso`, { headers: this.getHeaders() });
  }
}