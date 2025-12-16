import { Routes } from '@angular/router';
import { LoginComponent } from './login/login';
import { LenguajeComponent } from './lenguaje/lenguaje';
import { DashboardComponent } from './dashboard/dashboard';
import { MateriaComponent } from './materia/materia';
import { UnidadesComponent } from './unidad/unidad';
import { SubtemasComponent } from './subtema/subtema';
import { TeoriasComponent } from './teoria/teoria';
import { UsersComponent } from './usuario/usuario';
import { EjerciciosComponent } from './ejercicio/ejercicio';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: 'login', component: LoginComponent},
    { path: 'dashboard', component: DashboardComponent },
    { path: 'admin/lenguajes', component: LenguajeComponent },
    { path: 'admin/materias', component: MateriaComponent },
    { path: 'admin/unidades', component: UnidadesComponent},
    { path: 'admin/subtemas', component: SubtemasComponent },
    { path: 'admin/teorias', component: TeoriasComponent},
    { path: 'admin/usuarios', component: UsersComponent },
    { path: 'admin/ejercicios', component: EjerciciosComponent },
];
