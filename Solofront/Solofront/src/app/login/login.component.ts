import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { AuthService } from '../Services/auth.service';

declare const Swal: any;

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  loading = false;

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    const payload = this.form.value as { email: string; password: string };

    this.auth.login(payload).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.ok) {
          Swal.fire('Bienvenido', res.nombre ?? 'Usuario', 'success');
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/';
          this.router.navigateByUrl(returnUrl);
        } else {
          Swal.fire('Login', res.message ?? 'Credenciales inválidas', 'error');
        }
      },
      error: (err) => {
        this.loading = false;
        Swal.fire('Login', err?.error?.message ?? 'Error en login', 'error');
      },
    });
  }
}
