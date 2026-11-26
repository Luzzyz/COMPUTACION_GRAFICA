import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';

import { AuthService } from './auth.service';

function createToken(payload: Record<string, unknown>): string {
  const encode = (value: object) =>
    btoa(JSON.stringify(value))
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });
    authService = TestBed.inject(AuthService);
    authService.logout();
  });

  it('accepts a structurally valid, unexpired token', () => {
    localStorage.setItem(
      'access_token',
      createToken({
        sub: '123',
        exp: Math.floor(Date.now() / 1000) + 60,
      }),
    );

    expect(authService.hasValidToken()).toBe(true);
  });

  it('rejects expired and malformed tokens', () => {
    localStorage.setItem(
      'access_token',
      createToken({
        sub: '123',
        exp: Math.floor(Date.now() / 1000) - 60,
      }),
    );
    expect(authService.hasValidToken()).toBe(false);

    localStorage.setItem('access_token', 'not-a-jwt');
    expect(authService.hasValidToken()).toBe(false);
  });

  it('rejects a missing token', () => {
    expect(authService.hasValidToken()).toBe(false);
  });
});
