import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IProducto } from '../interfases/iproducto';
import { ProductoService } from '../Services/producto.service';

declare const Swal: any;

@Component({
  selector: 'app-producto',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './producto.component.html',
  styleUrls: ['./producto.component.css'],
})
export class ProductoComponent {
  lista_productos$!: IProducto[];

  constructor(private productoSrv: ProductoService) {}

  ngOnInit() { this.cargarTabla(); }

  cargarTabla() {
    this.productoSrv.todos().subscribe((prods) => {
      this.lista_productos$ = prods;
    });
  }

  eliminarProducto(id: number) {
    Swal.fire({
      title: 'Productos',
      text: '¿Está seguro que desea eliminar este producto?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#838688ff',
      confirmButtonText: 'Eliminar'
    }).then((r: any) => {
      if (r.isConfirmed) {
        this.productoSrv.eliminar(id).subscribe({
          next: () => {
            this.cargarTabla();
            Swal.fire('Eliminado', 'El producto fue eliminado', 'success');
          },
          error: () => Swal.fire('Productos', 'No se pudo eliminar', 'error')
        });
      }
    });
  }
}
