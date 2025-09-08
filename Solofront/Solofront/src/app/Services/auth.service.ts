import { IRegistro } from '../interfases/iregistro';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Ilogin } from '../interfases/ilogin';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly rutaAPI = 'https://localhost:7112/api/Usuarios';

  // ▼ Estado reactivo del nombre del usuario (para que el menú se actualice solo)
  private nombreSubject = new BehaviorSubject<string | null>(null);
  nombre$ = this.nombreSubject.asObservable();

  constructor(private http: HttpClient) {}

  /** Llama al backend para verificar cookie de sesión y actualizar el nombre */
  hydrateSession(): Observable<boolean> {
    return this.session().pipe(
      tap(res => this.nombreSubject.next(res.ok ? (res.nombre ?? null) : null)),
      map(res => !!res.ok),
      catchError(() => {
        this.nombreSubject.next(null);
        return of(false);
      })
    );
  }

  /** LOGIN: setea cookie y actualiza nombre reactivo */
  login(data: Ilogin): Observable<{ ok: boolean; nombre?: string; message?: string }> {
    return this.http.post<{ ok: boolean; nombre?: string; message?: string }>(
      `${this.rutaAPI}/login`,
      data,
      { withCredentials: true }
    ).pipe(
      tap(res => {
        if (res.ok) this.nombreSubject.next(res.nombre ?? null);
      })
    );
  }

  /** SESSION: valida cookie */
  session(): Observable<{ ok: boolean; nombre?: string }> {
    return this.http.get<{ ok: boolean; nombre?: string }>(
      `${this.rutaAPI}/session`,
      { withCredentials: true }
    );
  }

  /** LOGOUT: borra cookie y limpia nombre reactivo */
  logout(): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(
      `${this.rutaAPI}/logout`,
      {},
      { withCredentials: true }
    ).pipe(
      tap(() => this.nombreSubject.next(null))
    );
  }

register(data: IRegistro) {
  // El backend espera { nombre, correo, pwd }
  const body = { nombre: data.nombre, correo: data.email, pwd: data.password };
  return this.http.post<{ id: number; nombre: string; correo: string }>(
    'https://localhost:7112/api/Usuarios',
    body,
    { withCredentials: true } // opcional aquí; la cookie se setea en /login
  );

}}