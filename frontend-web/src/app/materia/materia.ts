import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

// Interfaces
export interface Lenguaje {
  id: number;
  nombre: string;
  color_hex?: string;
}

export interface Materia {
  id: number;
  nombre: string;
  descripcion?: string;
  imagen?: string;
  lenguaje_id: number;
  // Campos opcionales para robustez
  lenguajeId?: number;
  id_lenguaje?: number;
}

@Component({
  selector: 'app-materia',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './materia.html',
  styleUrls: ['./materia.css']
})
export class MateriaComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);
  private cd = inject(ChangeDetectorRef); 
  
  private apiUrl = 'http://localhost:8000/api'; 

  materias: Materia[] = [];
  lenguajes: Lenguaje[] = [];
  isLoading = false;
  
  // Estados de UI
  showModal = false;
  isEditing = false;
  modalTitle = '';

  // --- NUEVO: Notificaciones y Modal Borrado ---
  notification = { show: false, message: '', type: 'success' };
  showDeleteModal = false;
  itemToDeleteId: number | null = null;
  
  materiaForm: FormGroup;

  constructor() {
    this.materiaForm = this.fb.group({
      id: [null],
      nombre: ['', [Validators.required]],
      descripcion: [''],
      lenguaje_id: [null, [Validators.required]]
    });
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadData();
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
  loadData() {
    this.isLoading = true;
    
    // 1. Lenguajes
    this.http.get<any>(`${this.apiUrl}/lenguajes`, this.getHeaders()).subscribe({
      next: (res) => {
        const data = res.data || res;
        this.lenguajes = Array.isArray(data) ? data : [];
        this.cd.detectChanges();

        // 2. Materias
        this.fetchMaterias();
      },
      error: (err) => {
        console.error('❌ Error lenguajes:', err);
        if (err.status === 401) this.handleAuthError();
        this.fetchMaterias(); // Intentar cargar materias de todos modos
      }
    });
  }

  fetchMaterias() {
    this.http.get<any>(`${this.apiUrl}/materias`, this.getHeaders()).subscribe({
      next: (res) => {
        const data = res.data || res;
        this.materias = Array.isArray(data) ? data : [];
        console.log(`✅ ${this.materias.length} Materias cargadas.`);
        
        this.isLoading = false;
        this.cd.detectChanges(); 
      },
      error: (err) => {
        console.error('❌ Error materias:', err);
        this.isLoading = false;
        this.cd.detectChanges(); 
        
        if (err.status === 401) this.handleAuthError();
      }
    });
  }

  // Helpers visuales
  getNombreLenguaje(id: number | string): string {
    if (!this.lenguajes || this.lenguajes.length === 0) return 'Cargando...';
    if (id === null || id === undefined) return '---';
    const lang = this.lenguajes.find(l => String(l.id) === String(id));
    return lang ? lang.nombre : `Desconocido (ID: ${id})`;
  }

  getColorLenguaje(id: number | string): string {
    if (!this.lenguajes) return '#e0e0e0';
    const lang = this.lenguajes.find(l => String(l.id) === String(id));
    return lang?.color_hex || '#e0e0e0';
  }

  // --- CRUD ---

  saveMateria() {
    if (this.materiaForm.invalid) {
      this.materiaForm.markAllAsTouched();
      return;
    }

    const materiaData = this.materiaForm.value;
    materiaData.lenguaje_id = Number(materiaData.lenguaje_id);

    let request$;
    if (this.isEditing) {
      request$ = this.http.put(`${this.apiUrl}/materias/${materiaData.id}`, materiaData, this.getHeaders());
    } else {
      request$ = this.http.post(`${this.apiUrl}/materias`, materiaData, this.getHeaders());
    }

    request$.subscribe({
      next: () => {
        this.closeModal();
        this.fetchMaterias();
        this.showNotification(
          this.isEditing ? 'Materia actualizada correctamente' : 'Materia creada con éxito',
          'success'
        );
      },
      error: (err) => {
        console.error('Error save:', err);
        if (err.status === 401) this.handleAuthError();
        else this.showNotification('Error al guardar la materia.', 'error');
      }
    });
  }

  // 1. Abrir modal de borrado
  deleteMateria(id: number) {
    this.itemToDeleteId = id;
    this.showDeleteModal = true;
  }

  // 2. Confirmar borrado
  confirmDelete() {
    if (!this.itemToDeleteId) return;

    this.http.delete(`${this.apiUrl}/materias/${this.itemToDeleteId}`, this.getHeaders()).subscribe({
      next: () => {
        this.showNotification('Materia eliminada correctamente', 'success');
        this.fetchMaterias();
        this.closeDeleteModal();
      },
      error: (err) => {
        console.error('Error delete:', err);
        if (err.status === 401) this.handleAuthError();
        else this.showNotification('No se pudo eliminar la materia.', 'error');
        this.closeDeleteModal();
      }
    });
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.itemToDeleteId = null;
  }

  // --- UI Modal ---
  openAddModal() {
    this.isEditing = false;
    this.modalTitle = 'Nueva Materia';
    this.materiaForm.reset();
    if (this.lenguajes.length > 0) {
      this.materiaForm.patchValue({ lenguaje_id: this.lenguajes[0].id });
    }
    this.showModal = true;
  }

  openEditModal(materia: Materia) {
    this.isEditing = true;
    this.modalTitle = 'Editar Materia';
    this.materiaForm.patchValue({
      id: materia.id,
      nombre: materia.nombre,
      descripcion: materia.descripcion,
      lenguaje_id: materia.lenguaje_id
    });
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }
}