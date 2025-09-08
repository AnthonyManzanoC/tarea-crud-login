import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UsuariosService, IUsuario, IRol } from '../../Services/usuarios.service';
import { forkJoin } from 'rxjs';

declare const Swal: any;

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.css',
})
export class UsuariosComponent {
  lista: IUsuario[] = [];

  // ===== NUEVO: estado de roles =====
  rolesOpen = false;
  usuarioSel: IUsuario | null = null;
  roles: IRol[] = [];
  rolesAsignados = new Set<number>();
  guardandoRoles = false;

  constructor(private srv: UsuariosService) {}

  ngOnInit() { this.load(); }

  load() {
    this.srv.todos().subscribe({
      next: r => this.lista = r,
      error: () => Swal.fire('Usuarios', 'No se pudo cargar', 'error')
    });
  }

  eliminar(id: number) {
    Swal.fire({title:'Usuarios', text:'¿Eliminar usuario?', icon:'question', showCancelButton:true})
      .then((r:any) => {
        if (r.isConfirmed) {
          this.srv.eliminar(id).subscribe({
            next: () => { this.load(); Swal.fire('Usuarios', 'Eliminado', 'success'); },
            error: () => Swal.fire('Usuarios', 'No se pudo eliminar', 'error')
          });
        }
      });
  }

  // ===== NUEVO: abrir/gestionar roles =====
  abrirRoles(u: IUsuario) {
    this.usuarioSel = u;
    this.rolesOpen = true;

    forkJoin({
      todos: this.srv.getRoles(),
      delUsuario: this.srv.getRolesDeUsuario(u.id!)
    }).subscribe({
      next: ({ todos, delUsuario }) => {
        this.roles = todos;
        this.rolesAsignados = new Set(delUsuario);
      },
      error: () => {
        this.roles = [];
        this.rolesAsignados.clear();
        Swal.fire('Roles', 'No se pudieron cargar los roles', 'error');
      }
    });
  }

  toggleRol(rid: number, checked: boolean) {
    if (checked) this.rolesAsignados.add(rid);
    else this.rolesAsignados.delete(rid);
  }

  guardarRoles() {
    if (!this.usuarioSel) return;
    this.guardandoRoles = true;
    const ids = Array.from(this.rolesAsignados);

    this.srv.setRolesDeUsuario(this.usuarioSel.id!, ids).subscribe({
      next: () => {
        this.guardandoRoles = false;
        this.cerrarPanel();
        Swal.fire('Roles', 'Roles actualizados', 'success');
      },
      error: () => {
        this.guardandoRoles = false;
        Swal.fire('Roles', 'No se pudo guardar', 'error');
      }
    });
  }

  cerrarPanel() {
    this.rolesOpen = false;
    this.usuarioSel = null;
    this.roles = [];
    this.rolesAsignados.clear();
  }
}
