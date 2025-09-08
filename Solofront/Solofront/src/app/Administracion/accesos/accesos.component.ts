import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AccesosService, IAcceso } from '../../Services/accesos.service';

declare const Swal: any;

@Component({
  selector: 'app-accesos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './accesos.component.html',
  styleUrl: './accesos.component.css',
})
export class AccesosComponent {
  lista: IAcceso[] = [];
  edit: IAcceso = { nombre: '', descripcion: '' };
  editMode = false;

  constructor(private srv: AccesosService) {}

  ngOnInit() { this.load(); }

  load() {
    this.srv.todos().subscribe({
      next: r => this.lista = r,
      error: () => Swal.fire('Accesos', 'No se pudo cargar', 'error')
    });
  }

  nuevo() { this.edit = { nombre:'', descripcion:'' }; this.editMode = true; }
  editar(a: IAcceso) { this.edit = { ...a }; this.editMode = true; }
  cancelar() { this.editMode = false; this.edit = { nombre:'', descripcion:'' }; }

  guardar() {
    if (!this.edit.nombre?.trim()) { Swal.fire('Accesos','Nombre requerido','warning'); return; }
    const op = this.edit.id ? this.srv.actualizar(this.edit) : this.srv.guardar(this.edit);
    op.subscribe({
      next: () => { this.load(); this.cancelar(); Swal.fire('Accesos','Guardado','success'); },
      error: () => Swal.fire('Accesos','Error al guardar','error')
    });
  }

  eliminar(id: number) {
    Swal.fire({title:'Accesos', text:'¿Eliminar acceso?', icon:'question', showCancelButton:true})
      .then((r:any) => {
        if (r.isConfirmed) {
          this.srv.eliminar(id).subscribe({
            next: () => { this.load(); Swal.fire('Accesos','Eliminado','success'); },
            error: () => Swal.fire('Accesos','No se pudo eliminar','error')
          });
        }
      });
  }
}
