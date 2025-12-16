import { Component, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http'; 

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  // Inyecciones directas
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private cd = inject(ChangeDetectorRef); // Para actualizar la vista con el Toast

  private apiUrl = 'http://localhost:8000/api/login'; 

  loginForm: FormGroup;
  isLoading: boolean = false;

  // Estado para Notificación Toast
  notification = { show: false, message: '', type: 'success' };

  constructor() {
    this.loginForm = this.fb.group({
      correo: ['', [Validators.required, Validators.email]], 
      contraseña: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  // Método para mostrar notificaciones
  showNotification(message: string, type: 'success' | 'error' = 'success') {
    this.notification = { show: true, message, type };
    this.cd.detectChanges();
    
    // Ocultar automáticamente después de 3 segundos
    setTimeout(() => {
      this.notification.show = false;
      this.cd.detectChanges();
    }, 3000);
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    // Enviamos los datos tal cual están en el formulario.
    const credentials = this.loginForm.value;

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });

    this.http.post<any>(this.apiUrl, credentials, { headers }).subscribe({
      next: (res) => {
        // Validación de Rol
        if (res.user && res.user.rol !== 'admin') {
          this.showNotification('No tienes permisos de administrador.', 'error');
          this.isLoading = false;
          return; 
        }

        const token = res.access_token || res.token;
        
        if (token && isPlatformBrowser(this.platformId)) {
          localStorage.setItem('token', token);
          
          if (res.user) {
            localStorage.setItem('user', JSON.stringify(res.user));
          }
          
          // Mensaje de éxito bonito
          const nombre = res.user.nombre || 'Administrador';
          this.showNotification(`¡Bienvenido de nuevo, ${nombre}!`, 'success');
          
          // Pequeño delay para que se vea el toast antes de redirigir
          setTimeout(() => {
             this.router.navigate(['/dashboard']); 
          }, 1500);

        } else {
          this.showNotification('El servidor no devolvió un token válido.', 'error');
          this.isLoading = false;
        }
      },
      error: (err) => {
        console.error('Error de login:', err);
        this.isLoading = false;

        if (err.status === 401) {
          this.showNotification('Correo o contraseña incorrectos.', 'error');
        } else if (err.status === 422) {
          const msg = err.error?.message || 'Datos inválidos.';
          this.showNotification(msg, 'error');
        } else {
          this.showNotification('Error de conexión con el servidor.', 'error');
        }
      }
    });
  }
}