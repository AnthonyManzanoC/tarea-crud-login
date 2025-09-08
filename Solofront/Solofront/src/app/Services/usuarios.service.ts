import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';

export interface IUsuario {
  id?: number;
  nombre: string;
  correo: string;
  pwd?: string; // evita mostrarla
}

export interface IRol {
  id: number;
  nombre: string;
}

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private readonly rutaAPI = 'https://localhost:7112/api/Usuarios';

  constructor(private http: HttpClient) {}

  // LOGIN (igual que tenías)
  login(email: string, password: string): Observable<any> {
    return this.http
      .post(
        `${this.rutaAPI}/login`,
        { email, password, pwd: password }, // compatibilidad
        { withCredentials: true }
      )
      .pipe(catchError(this.manejoErrores));
  }

  private manejoErrores(error: HttpErrorResponse) {
    const msg = error.error?.message || error.statusText || 'Error de red';
    return throwError(() => new Error(msg));
  }

  // LISTAR
  todos(): Observable<IUsuario[]> {
    return this.http
      .get<IUsuario[]>(this.rutaAPI, { withCredentials: true })
      .pipe(catchError(this.manejoErrores));
  }

  // ELIMINAR
  eliminar(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.rutaAPI}/${id}`, { withCredentials: true })
      .pipe(catchError(this.manejoErrores));
  }

  // CREAR
  crear(usuario: IUsuario): Observable<IUsuario> {
    return this.http
      .post<IUsuario>(this.rutaAPI, usuario /* , { withCredentials: true } */)
      .pipe(catchError(this.manejoErrores));
  }

  // ====== NUEVO: ROLES ======
  // GET /api/Roles (tu controlador Roles ya existe)
  getRoles(): Observable<IRol[]> {
    return this.http
      .get<IRol[]>('https://localhost:7112/api/Roles', { withCredentials: true })
      .pipe(catchError(this.manejoErrores));
  }

  // GET /api/Usuarios/{id}/roles  → [1,2,3]
  getRolesDeUsuario(userId: number): Observable<number[]> {
    return this.http
      .get<number[]>(`${this.rutaAPI}/${userId}/roles`, { withCredentials: true })
      .pipe(catchError(this.manejoErrores));
  }

  // POST /api/Usuarios/{id}/roles  body: { roles: [1,3] }
  setRolesDeUsuario(userId: number, roleIds: number[]): Observable<any> {
    return this.http
      .post(`${this.rutaAPI}/${userId}/roles`, { roles: roleIds }, { withCredentials: true })
      .pipe(catchError(this.manejoErrores));
  }
}
