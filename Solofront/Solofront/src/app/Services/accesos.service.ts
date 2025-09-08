import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';

export interface IAcceso {
  id?: number;
  nombre: string;        // p.ej. "CLIENTES_LISTAR"
  descripcion?: string;  // texto amigable
}

@Injectable({ providedIn: 'root' })
export class AccesosService {
  private readonly rutaAPI = 'https://localhost:7112/api/Accesos';

  constructor(private http: HttpClient) {}

  private manejoErrores(error: HttpErrorResponse) {
    const msg = error.error?.message || error.statusText || 'Error de red';
    return throwError(() => new Error(msg));
  }

  todos(): Observable<IAcceso[]> {
    return this.http.get<IAcceso[]>(this.rutaAPI, { withCredentials: true })
      .pipe(catchError(this.manejoErrores));
  }

  guardar(a: IAcceso): Observable<IAcceso> {
    return this.http.post<IAcceso>(this.rutaAPI, a, { withCredentials: true })
      .pipe(catchError(this.manejoErrores));
  }

  actualizar(a: IAcceso): Observable<IAcceso> {
    return this.http.put<IAcceso>(`${this.rutaAPI}/${a.id}`, a, { withCredentials: true })
      .pipe(catchError(this.manejoErrores));
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.rutaAPI}/${id}`, { withCredentials: true })
      .pipe(catchError(this.manejoErrores));
  }
}
