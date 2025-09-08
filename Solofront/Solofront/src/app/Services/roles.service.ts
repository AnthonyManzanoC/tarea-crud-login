import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';

export interface IRol {
  id?: number;
  nombre: string;
  descripcion?: string;
}

@Injectable({ providedIn: 'root' })
export class RolesService {
  private readonly rutaAPI = 'https://localhost:7112/api/Roles';

  constructor(private http: HttpClient) {}

  private manejoErrores(error: HttpErrorResponse) {
    const msg = error.error?.message || error.statusText || 'Error de red';
    return throwError(() => new Error(msg));
  }

  todos(): Observable<IRol[]> {
    return this.http.get<IRol[]>(this.rutaAPI, { withCredentials: true })
      .pipe(catchError(this.manejoErrores));
  }

  guardar(rol: IRol): Observable<IRol> {
    return this.http.post<IRol>(this.rutaAPI, rol, { withCredentials: true })
      .pipe(catchError(this.manejoErrores));
  }

  actualizar(rol: IRol): Observable<IRol> {
    return this.http.put<IRol>(`${this.rutaAPI}/${rol.id}`, rol, { withCredentials: true })
      .pipe(catchError(this.manejoErrores));
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.rutaAPI}/${id}`, { withCredentials: true })
      .pipe(catchError(this.manejoErrores));
  }
}
