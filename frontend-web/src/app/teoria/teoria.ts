import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-teorias',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './teoria.html',
  styleUrls: ['./teoria.css']
})
export class TeoriasComponent implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private cd = inject(ChangeDetectorRef);

  private apiUrl = 'http://localhost:8000/api';

  materias: any[] = [];
  unidades: any[] = [];
  subtemas: any[] = [];
  teorias: any[] = []; 

  selectedMateriaId: number | null = null;
  selectedUnidadId: number | null = null;
  selectedSubtemaId: number | null = null;
  
  teoriaExistente: any = null;
  isEditing = false;
  isLoading = false;

  // Notificaciones & Modal
  notification = { show: false, message: '', type: 'success' };
  showDeleteModal = false;

  teoriaForm: FormGroup = this.fb.group({
    contenido: ['', Validators.required],
    video_url: [''] 
  });

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadMaterias();
      this.loadTeorias();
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
    setTimeout(() => {
      this.notification.show = false;
      this.cd.detectChanges();
    }, 3000);
    this.cd.detectChanges();
  }

  // ... (loadMaterias, onMateriaChange, loadTeorias, onSubtemaChange, etc. se mantienen) ...
  // Solo muestro los cambios en onSubmit y deleteTeoria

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

  loadTeorias() {
    this.isLoading = true;
    this.http.get<any>(`${this.apiUrl}/teorias`, this.getHeaders()).subscribe({
      next: (res) => {
        const data = res.data || res;
        const rawTeorias = Array.isArray(data) ? data : [];
        this.teorias = rawTeorias.map((t: any) => ({
            ...t,
            contenido: t.contenido ? String(t.contenido) : '', 
            video_url: t.video_url ? String(t.video_url) : ''
        }));
        this.isLoading = false;
        if (this.selectedSubtemaId) this.checkExistingTeoria();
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
    this.resetSelection(1);
    if (this.selectedMateriaId) {
      this.http.get<any>(`${this.apiUrl}/materias/${this.selectedMateriaId}`, this.getHeaders()).subscribe({
        next: (res) => {
          const rawUnidades = res.unidades || [];
          this.unidades = rawUnidades.map((u: any) => ({ ...u, titulo: u.titulo || u.nombre || '---' }));
          this.cd.detectChanges();
        }
      });
    }
  }

  onUnidadChange(event: any) {
    const id = event.target.value;
    this.selectedUnidadId = id ? +id : null;
    this.resetSelection(2);
    if (this.selectedUnidadId) {
      const unidad = this.unidades.find(u => u.id == this.selectedUnidadId);
      if (unidad) {
        this.subtemas = (unidad.subtemas || []).map((s: any) => ({ ...s, titulo: s.titulo || s.nombre || '---' }));
      }
    }
    this.cd.detectChanges();
  }

  onSubtemaChange(event: any) {
    const id = event.target.value;
    this.selectedSubtemaId = id ? +id : null;
    this.checkExistingTeoria();
  }

  checkExistingTeoria() {
    this.isEditing = false;
    this.teoriaForm.reset();
    if (this.selectedSubtemaId) {
      const found = this.teorias.find(t => t.subtema_id == this.selectedSubtemaId);
      if (found) {
          this.teoriaExistente = { ...found, contenido: found.contenido || '', video_url: found.video_url || '' };
      } else {
          this.teoriaExistente = null;
      }
    } else {
      this.teoriaExistente = null;
    }
    this.cd.detectChanges();
  }

  onSubmit() {
    if (this.teoriaForm.valid && this.selectedSubtemaId) {
      const formValue = this.teoriaForm.value;
      const data = {
        subtema_id: this.selectedSubtemaId,
        contenido: formValue.contenido,
        video_url: formValue.video_url
      };

      let request$;
      if (this.isEditing && this.teoriaExistente) {
        request$ = this.http.put(`${this.apiUrl}/teorias/${this.teoriaExistente.id}`, data, this.getHeaders());
      } else {
        request$ = this.http.post(`${this.apiUrl}/teorias`, data, this.getHeaders());
      }

      request$.subscribe({
        next: () => {
          this.showNotification(this.isEditing ? 'Teoría actualizada' : 'Teoría creada', 'success');
          this.loadTeorias(); 
          this.isEditing = false; 
        },
        error: (err) => {
          if (err.status === 401) this.handleAuthError();
          else this.showNotification('Error al guardar.', 'error');
        }
      });
    }
  }

  activarEdicion() {
    if (this.teoriaExistente) {
      this.isEditing = true;
      this.teoriaForm.patchValue({
        contenido: this.teoriaExistente.contenido,
        video_url: this.teoriaExistente.video_url
      });
      setTimeout(() => {
          const formElement = document.querySelector('.form-section');
          formElement?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }

  cancelarEdicion() {
    this.isEditing = false;
    this.teoriaForm.reset();
  }

  // 1. Abrir Modal
  confirmDelete() {
    this.showDeleteModal = true;
  }

  // 2. Confirmar borrado
  deleteTeoria() {
    if (!this.teoriaExistente) return;

    this.http.delete(`${this.apiUrl}/teorias/${this.teoriaExistente.id}`, this.getHeaders()).subscribe({
      next: () => {
        this.showNotification('Teoría eliminada', 'success');
        this.loadTeorias();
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
  }

  resetSelection(level: number) {
    if (level <= 1) {
      this.unidades = [];
      this.selectedUnidadId = null;
    }
    if (level <= 2) {
      this.subtemas = [];
      this.selectedSubtemaId = null;
      this.teoriaExistente = null;
      this.isEditing = false;
    }
  }
}