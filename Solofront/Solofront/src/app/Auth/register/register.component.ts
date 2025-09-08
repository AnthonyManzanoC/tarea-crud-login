import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UsuariosService } from '../../Services/usuarios.service';

declare const Swal: any;

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private srv = inject(UsuariosService);
  private router = inject(Router);

  form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    correo: ['', [Validators.required, Validators.email]],
    pwd: ['', [Validators.required, Validators.minLength(4)]],
  });

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const payload = this.form.value as any;

    this.srv.crear(payload).subscribe({
      next: () => {
        Swal.fire('Usuarios', 'Usuario registrado', 'success');
        // navega a la lista (como hace el profe)
        this.router.navigate(['/admin/admin']);
      },
      error: () => Swal.fire('Usuarios', 'No se pudo registrar', 'error'),
    });
  }
}
