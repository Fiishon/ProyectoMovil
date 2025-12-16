import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './usuario.html',
  styleUrls: ['./usuario.css']
})
export class UsersComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private cd = inject(ChangeDetectorRef);

  private apiUrl = 'http://localhost:8000/api';

  users: any[] = [];
  filteredUsers: any[] = [];
  
  isLoading = false;
  searchTerm: string = '';

  // Estados de UI (Modal y Notificaciones)
  showModal = false;
  isEditing = false;
  editingId: number | null = null;
  modalTitle = '';

  notification = { show: false, message: '', type: 'success' };
  showDeleteModal = false;
  itemToDeleteId: number | null = null;

  userForm: FormGroup = this.fb.group({
    nombre: ['', Validators.required],
    apellido_paterno: ['', Validators.required],
    apellido_materno: [''], 
    correo: ['', [Validators.required, Validators.email]],
    contraseña: [''], 
    rol: ['estudiante', Validators.required]
  });

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      // Pequeño delay para asegurar estabilidad en dev
      setTimeout(() => {
         this.loadUsers();
      }, 50);
    }
  }

  getHeaders() {
    let token = '';
    if (isPlatformBrowser(this.platformId)) {
      token = localStorage.getItem('token') || '';
    }
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      })
    };
  }

  handleAuthError() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
    }
    this.router.navigate(['/login']);
  }

  showNotification(message: string, type: 'success' | 'error' = 'success') {
    this.notification = { show: true, message, type };
    this.cd.detectChanges(); // Forzar actualización para mostrar
    setTimeout(() => {
      this.notification.show = false;
      this.cd.detectChanges(); // Forzar actualización para ocultar
    }, 3000);
  }

  // --- CARGA DE DATOS ---

  loadUsers() {
    this.isLoading = true;
    this.cd.detectChanges(); // Mostrar spinner

    console.log('📡 Iniciando petición de usuarios...');

    this.http.get<any>(`${this.apiUrl}/users`, this.getHeaders()).subscribe({
      next: (res) => {
        const data = res.data || res; 
        const rawUsers = Array.isArray(data) ? data : [];
        
        console.log(`✅ ${rawUsers.length} Usuarios recibidos.`);

        this.users = rawUsers.map((u: any) => ({
            ...u,
            nombre: u.nombre || u.name || '---',
            apellido_paterno: u.apellido_paterno || '',
            apellido_materno: u.apellido_materno || '',
            correo: u.correo || u.email || '---',
            rol: (u.rol || 'estudiante').toLowerCase() 
        }));

        // CRUCIAL: Crear nueva referencia para que el HTML detecte el cambio
        this.filteredUsers = [...this.users]; 
        
        this.isLoading = false;
        
        // Forzamos manualmente la actualización de la vista
        this.cd.markForCheck(); 
        this.cd.detectChanges(); 
      },
      error: (err) => {
        console.error('❌ Error carga:', err);
        this.isLoading = false;
        this.cd.detectChanges();

        if (err.status === 401) this.handleAuthError();
        else if (err.status === 500) this.showNotification('Error del Servidor (500).', 'error');
        else this.showNotification('No se pudieron cargar los usuarios.', 'error');
      }
    });
  }

  onSearch(event: any) {
    this.searchTerm = event.target.value.toLowerCase();
    
    if (!this.searchTerm) {
        this.filteredUsers = [...this.users];
    } else {
        this.filteredUsers = this.users.filter(u => 
            u.nombre.toLowerCase().includes(this.searchTerm) || 
            u.correo.toLowerCase().includes(this.searchTerm) ||
            (u.apellido_paterno && u.apellido_paterno.toLowerCase().includes(this.searchTerm))
        );
    }
    this.cd.detectChanges(); // Actualizar vista tras filtrar
  }

  // --- CRUD ---

  saveUser() {
    if (this.userForm.valid) {
      const formVal = this.userForm.value;
      
      const data: any = {
        nombre: formVal.nombre,
        apellido_paterno: formVal.apellido_paterno,
        apellido_materno: formVal.apellido_materno,
        correo: formVal.correo,
        rol: formVal.rol
      };

      if (!this.isEditing && !formVal.contraseña) {
        this.showNotification('La contraseña es obligatoria.', 'error');
        return;
      }

      if (formVal.contraseña) {
        data.contraseña = formVal.contraseña;
      }

      let request$;
      if (this.isEditing && this.editingId) {
        request$ = this.http.put(`${this.apiUrl}/users/${this.editingId}`, data, this.getHeaders());
      } else {
        request$ = this.http.post(`${this.apiUrl}/users`, data, this.getHeaders());
      }

      request$.subscribe({
        next: () => {
          this.showNotification(
            this.isEditing ? 'Usuario actualizado' : 'Usuario registrado',
            'success'
          );
          this.closeModal();
          this.loadUsers();
        },
        error: (err) => {
          console.error('Error save:', err);
          if (err.status === 401) this.handleAuthError();
          else if (err.status === 422) {
             const errors = err.error.errors ? Object.values(err.error.errors).flat().join('\n') : err.error.message;
             this.showNotification(`Error: ${errors}`, 'error');
          } else {
             this.showNotification('Error al guardar.', 'error');
          }
        }
      });
    } else {
        this.userForm.markAllAsTouched();
    }
  }

  confirmDelete(id: number, event: Event) {
    event.stopPropagation();
    this.itemToDeleteId = id;
    this.showDeleteModal = true;
  }

  deleteUser() {
    if (!this.itemToDeleteId) return;

    this.http.delete(`${this.apiUrl}/users/${this.itemToDeleteId}`, this.getHeaders()).subscribe({
      next: () => {
        this.showNotification('Usuario eliminado', 'success');
        this.loadUsers();
        this.closeDeleteModal();
      },
      error: (err) => {
        if (err.status === 401) this.handleAuthError();
        else this.showNotification('No se pudo eliminar.', 'error');
        this.closeDeleteModal();
      }
    });
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.itemToDeleteId = null;
  }

  // --- GESTIÓN DEL MODAL ---

  openAddModal() {
    this.isEditing = false;
    this.editingId = null;
    this.modalTitle = 'Registrar Nuevo Usuario';
    this.userForm.reset({ rol: 'estudiante' });
    this.showModal = true;
  }

  openEditModal(user: any) {
    this.isEditing = true;
    this.editingId = user.id;
    this.modalTitle = 'Editar Usuario';
    
    this.userForm.patchValue({
      nombre: user.nombre,
      apellido_paterno: user.apellido_paterno,
      apellido_materno: user.apellido_materno,
      correo: user.correo,
      rol: (user.rol || 'estudiante').toLowerCase(),
      contraseña: ''
    });
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.userForm.reset();
  }
}