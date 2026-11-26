import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { tap, type Observable } from 'rxjs';

import { API_URL } from '../api.config';
import { TokenResponse, UsuarioLogin } from '../models/usuario.model';

const TOKEN_STORAGE_KEY = 'access_token';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);

  login(credentials: UsuarioLogin): Observable<TokenResponse> {
    return this.http
      .post<TokenResponse>(`${API_URL}/login`, credentials)
      .pipe(tap(({ access_token }) => localStorage.setItem(TOKEN_STORAGE_KEY, access_token)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  }

  hasValidToken(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }

    try {
      const parts = token.split('.');
      if (parts.length !== 3 || parts.some((part) => part.length === 0)) {
        return false;
      }

      const header = this.decodeTokenPart(parts[0]);
      const payload = this.decodeTokenPart(parts[1]);
      const now = Math.floor(Date.now() / 1000);
      return (
        typeof header['alg'] === 'string' &&
        header['alg'].length > 0 &&
        typeof payload['sub'] === 'string' &&
        payload['sub'].length > 0 &&
        typeof payload['exp'] === 'number' &&
        Number.isFinite(payload['exp']) &&
        payload['exp'] > now &&
        (payload['nbf'] === undefined ||
          (typeof payload['nbf'] === 'number' &&
            Number.isFinite(payload['nbf']) &&
            payload['nbf'] <= now))
      );
    } catch {
      return false;
    }
  }

  private decodeTokenPart(part: string): Record<string, unknown> {
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const bytes = Uint8Array.from(atob(paddedBase64), (character) =>
      character.charCodeAt(0),
    );
    const decoded: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (typeof decoded !== 'object' || decoded === null || Array.isArray(decoded)) {
      throw new Error('JWT part must be a JSON object.');
    }
    return decoded as Record<string, unknown>;
  }
}
