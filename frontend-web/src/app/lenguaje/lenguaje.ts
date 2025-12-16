import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';

export interface Lenguaje {
  id: number;
  nombre: string;
  color_hex?: string;
  icono?: string;
}

@Component({
  selector: 'app-lenguaje',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './lenguaje.html',
  styleUrls: ['./lenguaje.css']
})
export class LenguajeComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);
  private cd = inject(ChangeDetectorRef);
  
  private apiUrl = 'http://localhost:8000/api'; 

  lenguajes: Lenguaje[] = [];
  isLoading = false;
  
  // Estados de UI
  showModal = false;
  isEditing = false;
  editingId: number | null = null;
  modalTitle = '';

  // Notificaciones & Modal Borrado
  notification = { show: false, message: '', type: 'success' };
  showDeleteModal = false;
  itemToDeleteId: number | null = null;
  
  lenguajeForm: FormGroup = this.fb.group({
    nombre: ['', [Validators.required]],
    color_hex: ['#3498db'] // Color por defecto
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.fetchLenguajes();
    }
  }

  // 1. HEADERS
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

  // 2. NOTIFICACIONES
  showNotification(message: string, type: 'success' | 'error' = 'success') {
    this.notification = { show: true, message, type };
    setTimeout(() => {
      this.notification.show = false;
      this.cd.detectChanges();
    }, 3000);
    this.cd.detectChanges();
  }

  // 3. CARGA DE DATOS
  fetchLenguajes() {
    this.isLoading = true;
    console.log('📡 Cargando lenguajes...');

    this.http.get<any>(`${this.apiUrl}/lenguajes`, this.getHeaders()).subscribe({
      next: (response) => {
        const data = response.data || response;
        this.lenguajes = Array.isArray(data) ? data : [];
        console.log(`✅ ${this.lenguajes.length} Lenguajes cargados.`);
        
        this.isLoading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('❌ Error al cargar lenguajes:', err);
        this.isLoading = false;
        if (err.status === 401) this.handleAuthError();
        this.cd.detectChanges();
      }
    });
  }

  // 4. GUARDAR
  saveLenguaje() {
    if (this.lenguajeForm.invalid) {
      this.lenguajeForm.markAllAsTouched();
      return;
    }

    const lenguajeData = this.lenguajeForm.value;
    console.log('💾 Guardando lenguaje:', lenguajeData);
    
    let request$;
    if (this.isEditing && this.editingId) {
      request$ = this.http.put(`${this.apiUrl}/lenguajes/${this.editingId}`, lenguajeData, this.getHeaders());
    } else {
      request$ = this.http.post(`${this.apiUrl}/lenguajes`, lenguajeData, this.getHeaders());
    }

    request$.subscribe({
      next: () => {
        this.closeModal();
        this.fetchLenguajes();
        this.showNotification(
          this.isEditing ? 'Lenguaje actualizado correctamente' : 'Lenguaje creado con éxito',
          'success'
        );
      },
      error: (err) => {
        console.error('Error save:', err);
        if (err.status === 401) this.handleAuthError();
        else this.showNotification('Error al guardar. Verifica los datos.', 'error');
      }
    });
  }

  // 5. BORRADO CON MODAL
  confirmDelete(id: number) {
    this.itemToDeleteId = id;
    this.showDeleteModal = true;
  }

  deleteLenguaje() {
    if (!this.itemToDeleteId) return;

    this.http.delete(`${this.apiUrl}/lenguajes/${this.itemToDeleteId}`, this.getHeaders()).subscribe({
      next: () => {
        this.showNotification('Lenguaje eliminado correctamente', 'success');
        this.fetchLenguajes();
        this.closeDeleteModal();
      },
      error: (err) => {
        console.error('Error delete:', err);
        if (err.status === 401) this.handleAuthError();
        else this.showNotification('No se pudo eliminar el lenguaje.', 'error');
        this.closeDeleteModal();
      }
    });
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.itemToDeleteId = null;
  }

  // 6. GESTIÓN DEL MODAL EDICIÓN
  openAddModal() {
    this.isEditing = false;
    this.editingId = null;
    this.modalTitle = 'Nuevo Lenguaje';
    this.lenguajeForm.reset({ color_hex: '#3498db' }); 
    this.showModal = true;
  }

  openEditModal(lenguaje: Lenguaje) {
    this.isEditing = true;
    this.editingId = lenguaje.id;
    this.modalTitle = 'Editar Lenguaje';
    this.lenguajeForm.patchValue({
      nombre: lenguaje.nombre,
      color_hex: lenguaje.color_hex
    });
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.lenguajeForm.reset();
  }
}