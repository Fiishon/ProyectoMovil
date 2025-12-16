import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class ContentService {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  
  // Asegúrate de usar la misma IP que pusiste en allowed_origins
  private apiUrl = 'http://127.0.0.1:8000/api'; 

  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('token');
      if (token) {
        headers = headers.set('Authorization', `Bearer ${token}`);
      }
    }
    return headers;
  }

  // GETS Simples (El backend ya devuelve array puro)
  getLenguajes(): Observable<any[]> { return this.http.get<any[]>(`${this.apiUrl}/lenguajes`, { headers: this.getHeaders() }); }
  getMaterias(): Observable<any[]> { return this.http.get<any[]>(`${this.apiUrl}/materias`, { headers: this.getHeaders() }); }
  getUnidadesPorMateria(id: number) { return this.http.get<any[]>(`${this.apiUrl}/materias/${id}/unidades`, { headers: this.getHeaders() }); }
  getSubtemasPorUnidad(id: number) { return this.http.get<any[]>(`${this.apiUrl}/unidades/${id}/subtemas`, { headers: this.getHeaders() }); }
  getTeorias() { return this.http.get<any[]>(`${this.apiUrl}/teorias`, { headers: this.getHeaders() }); }
  getEjercicios() { return this.http.get<any[]>(`${this.apiUrl}/ejercicios`, { headers: this.getHeaders() }); }

  // CREATES
  createMateria(data: any) { return this.http.post(`${this.apiUrl}/materias`, data, { headers: this.getHeaders() }); }
  createUnidad(data: any) { return this.http.post(`${this.apiUrl}/unidades`, data, { headers: this.getHeaders() }); }
  createSubtema(data: any) { return this.http.post(`${this.apiUrl}/subtemas`, data, { headers: this.getHeaders() }); }
  createTeoria(data: any) { return this.http.post(`${this.apiUrl}/teorias`, data, { headers: this.getHeaders() }); }
  createEjercicio(data: any) { return this.http.post(`${this.apiUrl}/ejercicios`, data, { headers: this.getHeaders() }); }

  // UPDATES
  updateMateria(id: number, data: any) { return this.http.put(`${this.apiUrl}/materias/${id}`, data, { headers: this.getHeaders() }); }
  updateUnidad(id: number, data: any) { return this.http.put(`${this.apiUrl}/unidades/${id}`, data, { headers: this.getHeaders() }); }
  updateSubtema(id: number, data: any) { return this.http.put(`${this.apiUrl}/subtemas/${id}`, data, { headers: this.getHeaders() }); }
  updateTeoria(id: number, data: any) { return this.http.put(`${this.apiUrl}/teorias/${id}`, data, { headers: this.getHeaders() }); }
  updateEjercicio(id: number, data: any) { return this.http.put(`${this.apiUrl}/ejercicios/${id}`, data, { headers: this.getHeaders() }); }

  // DELETES
  deleteMateria(id: number) { return this.http.delete(`${this.apiUrl}/materias/${id}`, { headers: this.getHeaders() }); }
  deleteUnidad(id: number) { return this.http.delete(`${this.apiUrl}/unidades/${id}`, { headers: this.getHeaders() }); }
  deleteSubtema(id: number) { return this.http.delete(`${this.apiUrl}/subtemas/${id}`, { headers: this.getHeaders() }); }
  deleteTeoria(id: number) { return this.http.delete(`${this.apiUrl}/teorias/${id}`, { headers: this.getHeaders() }); }
  deleteEjercicio(id: number) { return this.http.delete(`${this.apiUrl}/ejercicios/${id}`, { headers: this.getHeaders() }); }

  // LOGIN
  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials);
  }
}