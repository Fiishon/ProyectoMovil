import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  // Importamos RouterOutlet para poder usarlo en el template
  imports: [CommonModule, RouterOutlet],
  template: `
    <!-- Aquí es donde Angular cargará tus páginas (Login, Dashboard, etc.) -->
    <router-outlet></router-outlet>
  `,
  styles: [] // Sin estilos globales por ahora
})
export class App {
  title = 'Plataforma Educativa';
}