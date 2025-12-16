import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-subtemas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './subtema.html',
  styleUrls: ['./subtema.css']
})
export class SubtemasComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private cd = inject(ChangeDetectorRef);

  private apiUrl = 'http://localhost:8000/api';

  materias: any[] = [];
  unidades: any[] = [];
  subtemas: any[] = [];
  
  selectedMateriaId: number | null = null;
  selectedUnidadId: number | null = null;
  
  // Estado del Modal Edición
  showModal = false;
  isEditing = false;
  editingId: number | null = null;
  modalTitle = '';
  
  // Estados UI
  isLoading = false;

  // --- NUEVO: Notificaciones y Modal Borrado ---
  notification = { show: false, message: '', type: 'success' };
  showDeleteModal = false;
  itemToDeleteId: number | null = null;

  subtemaForm: FormGroup = this.fb.group({
    nombre: ['', Validators.required],
    orden: [1, [Validators.required, Validators.min(1)]]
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
    this.selectedMateriaId = id ? +id : null;
    
    this.unidades = [];
    this.subtemas = [];
    this.selectedUnidadId = null;

    if (this.selectedMateriaId) {
      this.loadUnidades(this.selectedMateriaId);
    }
  }

  loadUnidades(materiaId: number) {
    this.http.get<any>(`${this.apiUrl}/materias/${materiaId}`, this.getHeaders()).subscribe({
      next: (res) => {
        const rawUnidades = res.unidades || [];
        this.unidades = rawUnidades.map((u: any) => ({
          ...u,
          nombre: u.nombre || u.titulo || '---'
        }));
        this.cd.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  onUnidadChange(event: any) {
    const id = event.target.value;
    this.selectedUnidadId = id ? +id : null;
    this.refreshSubtemasView();
  }

  refreshSubtemasView() {
    this.subtemas = [];
    
    if (this.selectedUnidadId) {
      const unidad = this.unidades.find(u => u.id == this.selectedUnidadId);
      
      if (unidad && unidad.subtemas && unidad.subtemas.length > 0) {
        this.mapAndSetSubtemas(unidad.subtemas);
      } else {
        this.http.get<any>(`${this.apiUrl}/unidades/${this.selectedUnidadId}`, this.getHeaders()).subscribe({
             next: (res) => {
                 const data = res.subtemas || [];
                 this.mapAndSetSubtemas(data);
             },
             error: () => {
                 this.subtemas = [];
                 this.cd.detectChanges();
             }
        });
      }
    } else {
        this.cd.detectChanges();
    }
  }

  mapAndSetSubtemas(rawSubtemas: any[]) {
    this.subtemas = rawSubtemas.map((s: any) => ({
      ...s,
      nombre: s.nombre || s.titulo || '--- Sin Nombre ---',
      orden: s.orden || 0
    }));
    
    this.subtemas.sort((a, b) => a.orden - b.orden);
    this.cd.detectChanges();
  }

  // --- CRUD ---

  saveSubtema() {
    if (this.subtemaForm.valid && this.selectedUnidadId) {
      const formValue = this.subtemaForm.value;
      const data = { 
        unidad_id: this.selectedUnidadId,
        nombre: formValue.nombre,
        orden: formValue.orden
      };
      
      let request$;
      if (this.isEditing && this.editingId) {
        request$ = this.http.put(`${this.apiUrl}/subtemas/${this.editingId}`, data, this.getHeaders());
      } else {
        request$ = this.http.post(`${this.apiUrl}/subtemas`, data, this.getHeaders());
      }

      request$.subscribe({
        next: () => {
          this.showNotification(
            this.isEditing ? 'Subtema actualizado correctamente' : 'Subtema creado con éxito',
            'success'
          );
          this.closeModal();
          this.refreshSubtemasFromApi(); 
        },
        error: (err) => {
          console.error('Error save:', err);
          if (err.status === 401) this.handleAuthError();
          else this.showNotification('Error al guardar. Verifica los datos.', 'error');
        }
      });
    } else {
      this.subtemaForm.markAllAsTouched();
    }
  }

  refreshSubtemasFromApi() {
      if (!this.selectedUnidadId) return;
      
      this.http.get<any>(`${this.apiUrl}/unidades/${this.selectedUnidadId}`, this.getHeaders()).subscribe({
          next: (res) => {
              const data = res.subtemas || [];
              this.mapAndSetSubtemas(data);
          }
      });
  }

  // 1. Abrir modal borrado
  deleteSubtema(id: number, event: Event) {
    event.stopPropagation();
    this.itemToDeleteId = id;
    this.showDeleteModal = true;
  }

  // 2. Confirmar borrado
  confirmDelete() {
    if (!this.itemToDeleteId) return;

    this.http.delete(`${this.apiUrl}/subtemas/${this.itemToDeleteId}`, this.getHeaders()).subscribe({
      next: () => {
         this.showNotification('Subtema eliminado correctamente', 'success');
         this.refreshSubtemasFromApi();
         this.closeDeleteModal();
      },
      error: (err) => {
        console.error('Error delete:', err);
        if (err.status === 401) this.handleAuthError();
        else this.showNotification('No se pudo eliminar el subtema.', 'error');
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
    this.modalTitle = 'Nuevo Subtema';
    
    const maxOrden = this.subtemas.length > 0 ? Math.max(...this.subtemas.map(s => s.orden)) : 0;

    this.subtemaForm.reset({
      nombre: '',
      orden: maxOrden + 1
    });
    
    this.showModal = true;
  }

  openEditModal(subtema: any) {
    this.isEditing = true;
    this.editingId = subtema.id;
    this.modalTitle = 'Editar Subtema';
    
    this.subtemaForm.patchValue({
      nombre: subtema.nombre,
      orden: subtema.orden
    });
    
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.subtemaForm.reset();
  }
}