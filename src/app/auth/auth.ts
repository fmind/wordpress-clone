import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private http = inject(HttpClient);

  checkStatus(): Observable<boolean> {
    return this.http.get<{success: boolean}>('/api/auth/check').pipe(
      map(response => response.success),
      catchError(() => of(false))
    );
  }
}
