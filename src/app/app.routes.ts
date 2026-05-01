import { Routes } from '@angular/router';
import { Admin } from './admin/admin';
import { Login } from './admin/login/login';
import { authGuard } from './auth/auth-guard';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'admin', component: Admin, canActivate: [authGuard] },
];
