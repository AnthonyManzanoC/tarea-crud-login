import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RolesService, IRol } from '../../Services/roles.service';

declare const Swal: any;

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './roles.component.html',
  styleUrl: './roles.component.css',
})
export class RolesComponent {
  lista: IRol[] = [];
  edit: IRol = { nombre: '', descripcion: '' };
  editMode = false;

  constructor(private srv: RolesService) {}

  ngOnInit() { this.load(); }

  load() {
    this.srv.todos().subscribe({
      next: r => this.lista = r,
      error: () => Swal.fire('Roles', 'No se pudo cargar', 'error')
    });
  }

  nuevo() {
    this.edit = { nombre: '', descripcion: '' };
    this.editMode = true;
  }

  editar(r: IRol) {
    this.edit = { ...r };
    this.editMode = true;
  }

  cancelar() {
    this.editMode = false;
    this.edit = { nombre: '', descripcion: '' };
  }

  guardar() {
    if (!this.edit.nombre?.trim()) {
      Swal.fire('Roles', 'Nombre requerido', 'warning');
      return;
    }
    const op = this.edit.id ? this.srv.actualizar(this.edit) : this.srv.guardar(this.edit);
    op.subscribe({
      next: () => { this.load(); this.cancelar(); Swal.fire('Roles', 'Guardado', 'success'); },
      error: () => Swal.fire('Roles', 'Error al guardar', 'error')
    });
  }

  eliminar(id: number) {
    Swal.fire({title:'Roles', text:'¿Eliminar rol?', icon:'question', showCancelButton:true})
      .then((r:any) => {
        if (r.isConfirmed) {
          this.srv.eliminar(id).subscribe({
            next: () => { this.load(); Swal.fire('Roles', 'Eliminado', 'success'); },
            error: () => Swal.fire('Roles', 'No se pudo eliminar', 'error')
          });
        }
      });
  }
}
