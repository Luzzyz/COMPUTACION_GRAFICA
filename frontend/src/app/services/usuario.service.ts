import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import { API_URL } from '../api.config';
import {
  Usuario,
  UsuarioCreate,
  UsuarioUpdate,
} from '../models/usuario.model';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${API_URL}/usuarios`;

  createUsuario(usuario: UsuarioCreate): Observable<Usuario> {
    return this.http.post<Usuario>(this.endpoint, usuario);
  }

  listarUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.endpoint);
  }

  obtenerUsuario(identificacion: string): Observable<Usuario> {
    return this.http.get<Usuario>(
      `${this.endpoint}/${encodeURIComponent(identificacion)}`,
    );
  }

  actualizarUsuario(
    identificacion: string,
    cambios: UsuarioUpdate,
  ): Observable<Usuario> {
    return this.http.put<Usuario>(
      `${this.endpoint}/${encodeURIComponent(identificacion)}`,
      cambios,
    );
  }

  eliminarUsuario(identificacion: string): Observable<void> {
    return this.http.delete<void>(
      `${this.endpoint}/${encodeURIComponent(identificacion)}`,
    );
  }

  cambiarEstado(identificacion: string, estado: boolean): Observable<Usuario> {
    return this.http.patch<Usuario>(
      `${this.endpoint}/${encodeURIComponent(identificacion)}/estado`,
      { estado },
    );
  }
}
