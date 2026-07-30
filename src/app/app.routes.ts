import { Routes } from '@angular/router';
import { adminAuthGuard } from './core/guards/admin-auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./login/login.component').then(m => m.LoginComponent) },
  { path: 'admin', loadComponent: () => import('./admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent), canActivate: [adminAuthGuard] },
  { path: 'admin/new', loadComponent: () => import('./admin/create-post/create-post.component').then(m => m.CreatePostComponent), canActivate: [adminAuthGuard] },
  { path: 'admin/edit/:slug', loadComponent: () => import('./admin/edit-post/edit-post.component').then(m => m.EditPostComponent), canActivate: [adminAuthGuard] },
  { path: '', redirectTo: '/login', pathMatch: 'full' }
];
