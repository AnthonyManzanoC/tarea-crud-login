import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProductoService } from '../../Services/producto.service';
import { IProducto } from '../../interfases/iproducto';

declare const Swal: any;

@Component({
  selector: 'app-nuevo-producto',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './nuevo-producto.component.html',
  styleUrls: ['./nuevo-producto.component.css'],
})
export class NuevoProductoComponent implements OnInit {
  private fb = inject(FormBuilder);
  private srv = inject(ProductoService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  titulo_formulario = 'Registro de nuevo producto';
  esEdicion = false;
  idActual: number | null = null;

  form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    categoria: ['', [Validators.required]],
    precio: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe(pm => {
      const p = pm.get('parametro'); // usamos el MISMO nombre que ya usas en Cliente
      if (p) {
        this.esEdicion = true;
        this.idActual = +p;
        this.titulo_formulario = 'Actualizar datos de producto';
        this.srv.unProducto(this.idActual).subscribe(prod => this.form.patchValue(prod));
      }
    });
  }

  guardar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const payload = this.form.value as IProducto;

    Swal.fire({
      title: this.esEdicion ? '¿Actualizar producto?' : '¿Guardar producto?',
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: this.esEdicion ? 'Actualizar' : 'Guardar',
      denyButtonText: 'Cancelar',
      icon: 'question',
    }).then((r: any) => {
      if (!r.isConfirmed) {
        if (r.isDenied) Swal.fire('Productos', 'Operación cancelada', 'info');
        return;
      }

      if (this.esEdicion && this.idActual) {
        payload.id = this.idActual;
        this.srv.actualizar(payload).subscribe({
          next: () => {
            Swal.fire('Productos', 'Se actualizó con éxito', 'success');
            this.router.navigate(['/productos']);
          },
          error: () => Swal.fire('Productos', 'Error al actualizar', 'error')
        });
      } else {
        this.srv.guardar(payload).subscribe({
          next: () => {
            Swal.fire('Productos', 'Se guardó con éxito', 'success');
            this.router.navigate(['/productos']);
          },
          error: () => Swal.fire('Productos', 'Error al guardar', 'error')
        });
      }
    });
  }
}
