import { Component, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent {
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  userName: string = 'Usuario'; // Valor por defecto

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadUser();
    }
  }

  loadUser() {
    const userJson = localStorage.getItem('user');
    if (userJson) {
      try {
        const user = JSON.parse(userJson);
        // Asignamos el nombre. Si no existe, usamos un fallback.
        this.userName = user.nombre || user.name || 'Admin';
      } catch (e) {
        console.error('Error al leer usuario del storage', e);
      }
    }
  }

  logout() {
    // Aquí deberías limpiar el token
    localStorage.removeItem('token');
    // Y redirigir al login
    this.router.navigate(['/login']);
  }
}