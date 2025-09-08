import { Component, OnInit, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { AuthService } from '../Services/auth.service';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
})
export class MenuComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  // sesión
  nombre: string | null = null;
  loading = true;
  cerrando = false;

  // menú responsive
  menuOpen = false;

  // dropdowns controlados por Angular
  pagesOpen = false;
  userOpen  = false;

  ngOnInit(): void {
    // se hidrata la cookie y se suscribe al nombre reactivo (del AuthService)
    this.auth.nombre$.pipe(takeUntil(this.destroy$)).subscribe(n => this.nombre = n);
    this.auth.hydrateSession()
      .pipe(takeUntil(this.destroy$))
      .subscribe({ next: () => this.loading = false, error: () => this.loading = false });

    // cerrar colapso al navegar
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd), takeUntil(this.destroy$))
      .subscribe(() => this.menuOpen = false);
  }

  ngOnDestroy() {
    this.destroy$.next(); this.destroy$.complete();
  }

  toggleMenu() { this.menuOpen = !this.menuOpen; }
  closeMenu()  { this.menuOpen = false; }

  togglePages() { this.pagesOpen = !this.pagesOpen; }
  toggleUser()  { this.userOpen  = !this.userOpen; }

  salir() {
    if (this.cerrando) return;
    this.cerrando = true;
    this.auth.logout().subscribe({
      next: () => { this.cerrando = false; this.router.navigate(['/login']); },
      error: () => { this.cerrando = false; this.router.navigate(['/login']); }
    });
  }

  get iniciales(): string {
    if (!this.nombre) return '';
    const p = this.nombre.trim().split(/\s+/);
    return ((p[0]?.[0] ?? '') + (p[1]?.[0] ?? '')).toUpperCase();
  }

  // cierra dropdowns al hacer clic fuera
  @HostListener('document:click', ['$event'])
  onDocClick(ev: MouseEvent) {
    const target = ev.target as HTMLElement;
    const isToggle = target.closest('[data-toggle="pages"]') || target.closest('[data-toggle="user"]');
    const isMenu   = target.closest('.dropdown-menu');
    if (!isToggle && !isMenu) {
      this.pagesOpen = false;
      this.userOpen  = false;
    }
  }

  // cierra con ESC
  @HostListener('document:keydown.escape')
  onEsc() {
    this.pagesOpen = false;
    this.userOpen  = false;
  }
}
