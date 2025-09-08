import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../Services/auth.service';

declare const Swal: any;

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]],
    confirm: ['', [Validators.required]],
  });

  get passMatch() {
    const { password, confirm } = this.form.value as any;
    return password === confirm;
  }

  loading = false;

  submit() {
    if (this.form.invalid || !this.passMatch) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    const { nombre, email, password } = this.form.value as any;

    this.auth.register({ nombre, email, password }).subscribe({
      next: () => {
        // (opción A) Autologin inmediato
        this.auth.login({ email, password }).subscribe({
          next: (res) => {
            this.loading = false;
            if (res.ok) {
              Swal.fire('¡Listo!', 'Cuenta creada e inicio de sesión correcto', 'success');
              this.router.navigate(['/productos']);
            } else {
              Swal.fire('Registro', 'Cuenta creada. Inicia sesión.', 'info');
              this.router.navigate(['/login']);
            }
          },
          error: () => {
            this.loading = false;
            Swal.fire('Registro', 'Cuenta creada. Inicia sesión.', 'info');
            this.router.navigate(['/login']);
          }
        });
      },
      error: (err) => {
        this.loading = false;
        Swal.fire('Registro', err?.error?.message ?? 'No se pudo registrar', 'error');
      }
    });
  }
}
