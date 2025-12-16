import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-unidades',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './unidad.html',
  styleUrls: ['./unidad.css']
})
export class UnidadesComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private cd = inject(ChangeDetectorRef);

  private apiUrl = 'http://localhost:8000/api';

  materias: any[] = [];
  unidades: any[] = [];
  selectedMateriaId: number | null = null;
  
  // Estado del Modal Edición
  showModal = false;
  isEditing = false;
  editingId: number | null = null;
  modalTitle = '';
  
  // Estado UI
  isLoading = false;

  // --- NUEVO: Notificaciones y Modal Borrado ---
  notification = { show: false, message: '', type: 'success' };
  showDeleteModal = false;
  itemToDeleteId: number | null = null;

  unidadForm: FormGroup = this.fb.group({
    nombre: ['', Validators.required],
    orden: [1, [Validators.required, Validators.min(1)]],
    descripcion: ['']
  });

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadMaterias();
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

  // --- NOTIFICACIONES ---
  showNotification(message: string, type: 'success' | 'error' = 'success') {
    this.notification = { show: true, message, type };
    setTimeout(() => {
      this.notification.show = false;
      this.cd.detectChanges();
    }, 3000);
    this.cd.detectChanges();
  }

  // --- CARGA DE DATOS ---

  loadMaterias() {
    this.isLoading = true;
    this.http.get<any>(`${this.apiUrl}/materias`, this.getHeaders()).subscribe({
      next: (res) => {
        const data = res.data || res;
        this.materias = Array.isArray(data) ? data : [];
        this.isLoading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 401) this.handleAuthError();
      }
    });
  }

  onMateriaChange(event: any) {
    const id = event.target.value;
    if (id && id !== "") {
      this.selectedMateriaId = +id;
      this.loadUnidades();
    } else {
      this.selectedMateriaId = null;
      this.unidades = [];
    }
  }

  loadUnidades() {
    if (!this.selectedMateriaId) return;

    this.isLoading = true;
    this.http.get<any>(`${this.apiUrl}/materias/${this.selectedMateriaId}`, this.getHeaders()).subscribe({
      next: (res) => {
        const rawUnidades = res.unidades || [];
        this.unidades = rawUnidades.map((u: any) => ({
            ...u,
            nombre: u.nombre || u.titulo || '--- Sin Nombre ---',
            orden: u.orden || 0,
            descripcion: u.descripcion || ''
        }));
        this.unidades.sort((a, b) => a.orden - b.orden);
        this.isLoading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 401) this.handleAuthError();
        else this.showNotification('Error al cargar las unidades.', 'error');
      }
    });
  }

  // --- CRUD ---

  saveUnidad() {
    if (this.unidadForm.valid && this.selectedMateriaId) {
      const formValue = this.unidadForm.value;
      const data = { 
        materia_id: this.selectedMateriaId,
        nombre: formValue.nombre,
        orden: formValue.orden,
        descripcion: formValue.descripcion
      };
      
      let request$;
      if (this.isEditing && this.editingId) {
        request$ = this.http.put(`${this.apiUrl}/unidades/${this.editingId}`, data, this.getHeaders());
      } else {
        request$ = this.http.post(`${this.apiUrl}/unidades`, data, this.getHeaders());
      }

      request$.subscribe({
        next: () => {
          this.showNotification(
            this.isEditing ? 'Unidad actualizada correctamente' : 'Unidad creada correctamente',
            'success'
          );
          this.closeModal();
          this.loadUnidades(); 
        },
        error: (err) => {
          console.error('Error save:', err);
          if (err.status === 401) this.handleAuthError();
          else this.showNotification('Error al guardar. Verifica los datos.', 'error');
        }
      });
    } else {
      this.unidadForm.markAllAsTouched();
    }
  }

  // 1. Abrir Modal de Borrado
  confirmDelete(id: number, event: Event) {
    event.stopPropagation();
    this.itemToDeleteId = id;
    this.showDeleteModal = true;
  }

  // 2. Confirmar y Borrar
  deleteUnidad() {
    if (!this.itemToDeleteId) return;

    this.http.delete(`${this.apiUrl}/unidades/${this.itemToDeleteId}`, this.getHeaders()).subscribe({
      next: () => {
        this.showNotification('Unidad eliminada correctamente', 'success');
        this.loadUnidades();
        this.closeDeleteModal();
      },
      error: (err) => {
        console.error('Error delete:', err);
        if (err.status === 401) this.handleAuthError();
        else this.showNotification('No se pudo eliminar la unidad.', 'error');
        this.closeDeleteModal();
      }
    });
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.itemToDeleteId = null;
  }

  // --- GESTIÓN DEL MODAL EDICIÓN ---

  openAddModal() {
    this.isEditing = false;
    this.editingId = null;
    this.modalTitle = 'Nueva Unidad';
    const maxOrden = this.unidades.length > 0 ? Math.max(...this.unidades.map(u => u.orden)) : 0;
    this.unidadForm.reset({ nombre: '', orden: maxOrden + 1, descripcion: '' });
    this.showModal = true;
  }

  openEditModal(unidad: any) {
    this.isEditing = true;
    this.editingId = unidad.id;
    this.modalTitle = 'Editar Unidad';
    this.unidadForm.patchValue({
      nombre: unidad.nombre,
      orden: unidad.orden,
      descripcion: unidad.descripcion
    });
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.unidadForm.reset();
  }
}