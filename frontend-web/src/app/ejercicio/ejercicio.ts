import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-ejercicios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './ejercicio.html',
  styleUrls: ['./ejercicio.css']
})
export class EjerciciosComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private cd = inject(ChangeDetectorRef);

  private apiUrl = 'http://localhost:8000/api';

  // Datos
  materias: any[] = [];
  unidades: any[] = [];
  subtemas: any[] = [];
  allEjercicios: any[] = [];
  ejerciciosFiltrados: any[] = [];

  // Selecciones
  selectedMateriaId: number | null = null;
  selectedUnidadId: number | null = null;
  selectedSubtemaId: number | null = null;

  // Estados de UI
  isEditing = false;
  editingId: number | null = null;
  isLoading = false;

  // --- NUEVO: Estado para Notificaciones (Toasts) ---
  notification = { show: false, message: '', type: 'success' }; // type: 'success' | 'error'

  // --- NUEVO: Estado para Modal de Confirmación de Borrado ---
  showDeleteModal = false;
  itemToDeleteId: number | null = null;

  ejercicioForm: FormGroup = this.fb.group({
    titulo: ['', Validators.required],
    dificultad: ['facil', Validators.required],
    descripcion: ['', Validators.required],
    starter_code: ['']
  });

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadMaterias();
      this.loadEjercicios();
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

  // --- NOTIFICACIONES PERSONALIZADAS ---
  showNotification(message: string, type: 'success' | 'error' = 'success') {
    this.notification = { show: true, message, type };
    // Ocultar automáticamente después de 3 segundos
    setTimeout(() => {
      this.notification.show = false;
      this.cd.detectChanges();
    }, 3000);
    this.cd.detectChanges();
  }

  // --- CARGA DE DATOS ---

  loadMaterias() {
    this.http.get<any>(`${this.apiUrl}/materias`, this.getHeaders()).subscribe({
      next: (res) => {
        const data = res.data || res;
        this.materias = Array.isArray(data) ? data : [];
        this.cd.detectChanges();
      },
      error: (err) => { if (err.status === 401) this.handleAuthError(); }
    });
  }

  onMateriaChange(event: any) {
    const id = event.target.value;
    this.selectedMateriaId = id ? +id : null;
    this.unidades = [];
    this.subtemas = [];
    this.selectedUnidadId = null;
    this.selectedSubtemaId = null;
    this.ejerciciosFiltrados = [];

    if (this.selectedMateriaId) {
      this.http.get<any>(`${this.apiUrl}/materias/${this.selectedMateriaId}`, this.getHeaders()).subscribe({
        next: (res) => {
          this.unidades = res.unidades || [];
          this.cd.detectChanges();
        },
        error: (err) => console.error(err)
      });
    }
  }

  onUnidadChange(event: any) {
    const id = event.target.value;
    this.selectedUnidadId = id ? +id : null;
    this.subtemas = [];
    this.selectedSubtemaId = null;
    this.ejerciciosFiltrados = [];

    if (this.selectedUnidadId) {
      const unidad = this.unidades.find(u => u.id == this.selectedUnidadId);
      if (unidad) {
        this.subtemas = (unidad.subtemas || []).map((s: any) => ({
          ...s,
          titulo: s.titulo || s.nombre || '---'
        }));
      }
    }
    this.cd.detectChanges();
  }

  onSubtemaChange(event: any) {
    const id = event.target.value;
    this.selectedSubtemaId = id ? +id : null;
    this.filterEjercicios();
  }

  loadEjercicios() {
    this.isLoading = true;
    this.http.get<any>(`${this.apiUrl}/ejercicios`, this.getHeaders()).subscribe({
      next: (res) => {
        const data = res.data || res;
        this.allEjercicios = Array.isArray(data) ? data : [];
        this.isLoading = false;
        if (this.selectedSubtemaId) this.filterEjercicios();
        this.cd.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 401) this.handleAuthError();
      }
    });
  }

  filterEjercicios() {
    if (this.selectedSubtemaId) {
      this.ejerciciosFiltrados = this.allEjercicios.filter(ex => ex.subtema_id == this.selectedSubtemaId);
    } else {
      this.ejerciciosFiltrados = [];
    }
    this.cd.detectChanges();
  }

  // --- CRUD ---

  onSubmit() {
    if (this.ejercicioForm.valid && this.selectedSubtemaId) {
      const formVal = this.ejercicioForm.value;
      const data = {
        subtema_id: this.selectedSubtemaId,
        titulo: formVal.titulo,
        dificultad: formVal.dificultad,
        descripcion: formVal.descripcion,
        starter_code: formVal.starter_code
      };

      let request$;
      if (this.isEditing && this.editingId) {
        request$ = this.http.put(`${this.apiUrl}/ejercicios/${this.editingId}`, data, this.getHeaders());
      } else {
        request$ = this.http.post(`${this.apiUrl}/ejercicios`, data, this.getHeaders());
      }

      request$.subscribe({
        next: () => {
          this.showNotification(
            this.isEditing ? 'Ejercicio actualizado correctamente' : 'Ejercicio creado con éxito', 
            'success'
          );
          this.loadEjercicios(); 
          this.resetForm();
        },
        error: (err) => {
          if (err.status === 401) this.handleAuthError();
          else this.showNotification('Error al guardar. Verifica los datos.', 'error');
        }
      });
    }
  }

  editEjercicio(ex: any) {
    this.isEditing = true;
    this.editingId = ex.id;
    this.ejercicioForm.patchValue({
      titulo: ex.titulo || ex.nombre,
      dificultad: ex.dificultad,
      descripcion: ex.descripcion,
      starter_code: ex.starter_code
    });
    
    setTimeout(() => {
        const formEl = document.querySelector('.form-section');
        formEl?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  // --- LOGICA DE BORRADO CON MODAL ---

  // 1. Abrir modal
  deleteEjercicio(id: number) {
    this.itemToDeleteId = id;
    this.showDeleteModal = true;
  }

  // 2. Confirmar borrado
  confirmDelete() {
    if (this.itemToDeleteId) {
      this.http.delete(`${this.apiUrl}/ejercicios/${this.itemToDeleteId}`, this.getHeaders()).subscribe({
        next: () => {
          this.showNotification('Ejercicio eliminado correctamente', 'success');
          this.loadEjercicios();
          this.closeDeleteModal();
        },
        error: (err) => {
          if (err.status === 401) this.handleAuthError();
          else this.showNotification('No se pudo eliminar el ejercicio.', 'error');
          this.closeDeleteModal();
        }
      });
    }
  }

  // 3. Cancelar / Cerrar
  closeDeleteModal() {
    this.showDeleteModal = false;
    this.itemToDeleteId = null;
  }

  resetForm() {
    this.isEditing = false;
    this.editingId = null;
    this.ejercicioForm.reset();
    this.ejercicioForm.get('dificultad')?.setValue('facil');
  }
}