import { Routes } from '@angular/router';

import { ClienteComponent } from './cliente/cliente.component';
import { NuevoClienteComponent } from './cliente/nuevo-cliente/nuevo-cliente.component';

import { UsuariosComponent } from './Administracion/usuarios/usuarios.component';
import { RolesComponent } from './Administracion/roles/roles.component';
import { AccesosComponent } from './Administracion/accesos/accesos.component';

import { LoginComponent } from './login/login.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  // Home → lista de clientes
  { path: '', component: ClienteComponent, pathMatch: 'full' },

  // Clientes
  { path: 'nuevo-cliente', component: NuevoClienteComponent },
  { path: 'editar-cliente/:parametro', component: NuevoClienteComponent },
 // login
  { path: 'login', loadComponent: () => import('./login/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./register/register.component').then(m => m.RegisterComponent) },

  // Productos (lazy)
  {
    path: 'productos',
    loadComponent: () => import('./producto/producto.component').then(m => m.ProductoComponent),
  },
  {
    path: 'productos/nuevo',
    loadComponent: () => import('./producto/nuevo-producto/nuevo-producto.component')
      .then(m => m.NuevoProductoComponent),
  },
  {
    path: 'productos/editar/:parametro',
    loadComponent: () => import('./producto/nuevo-producto/nuevo-producto.component')
      .then(m => m.NuevoProductoComponent),
  },

  // Administración
  {
    path: 'admin',
    children: [
      { path: 'admin', component: UsuariosComponent },
      { path: 'roles', component: RolesComponent },
      { path: 'accesos', component: AccesosComponent },
    ],
  },
 // Register (nuevo usuario)
  {
    path: 'register',
    loadComponent: () => import('./Auth/register/register.component').then(m => m.RegisterComponent),
  },
   // comodín → login
  { path: '**', redirectTo: 'login' },
];