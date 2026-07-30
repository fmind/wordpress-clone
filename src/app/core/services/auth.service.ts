import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = '/api';

  constructor(private http: HttpClient) { }

  login(password: string): Observable<{success?: boolean; error?: string}> {
    return this.http.post<{success?: boolean}>(`${this.apiUrl}/login`, { password }).pipe(
      tap((res) => {
        if (res.success && typeof window !== 'undefined') {
          localStorage.setItem('isLoggedIn', 'true');
        }
      }),
      catchError(err => {
        return of({ error: err.error?.error || 'Login failed' });
      })
    );
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout`, {}).pipe(
      tap(() => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('isLoggedIn');
        }
      })
    );
  }

  // A simple endpoint check could be used here to determine authentication state if needed,
  // but we can assume cookie validation handles actual protection, and 401s redirect.
}
