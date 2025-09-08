import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { IProducto } from '../interfases/iproducto';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  // Si usas proxy Angular, cambia a: private readonly rutaAPI = '/api/Productos';
  private readonly rutaAPI = 'https://localhost:7112/api/Productos';

  constructor(private http: HttpClient) {}

  private manejoErrores(error: HttpErrorResponse) {
    const msg = error.error?.message || error.statusText || 'Error de red';
    return throwError(() => new Error(msg));
  }

  // LISTAR
  todos(): Observable<IProducto[]> {
    return this.http.get<IProducto[]>(this.rutaAPI).pipe(catchError(this.manejoErrores));
  }

  // UNO
  unProducto(id: number): Observable<IProducto> {
    return this.http.get<IProducto>(`${this.rutaAPI}/${id}`).pipe(catchError(this.manejoErrores));
  }

  // CREAR
  guardar(producto: IProducto): Observable<IProducto> {
    return this.http.post<IProducto>(this.rutaAPI, producto).pipe(catchError(this.manejoErrores));
  }

  // ACTUALIZAR
  actualizar(producto: IProducto): Observable<void> {
    return this.http.put<void>(`${this.rutaAPI}/${producto.id}`, producto).pipe(catchError(this.manejoErrores));
  }

  // ELIMINAR
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.rutaAPI}/${id}`).pipe(catchError(this.manejoErrores));
  }
}
