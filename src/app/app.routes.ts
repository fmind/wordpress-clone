import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./home.component').then(m => m.HomeComponent) },
  { path: 'admin', loadComponent: () => import('./admin.component').then(m => m.AdminComponent) },
  { path: 'posts/:slug', loadComponent: () => import('./post.component').then(m => m.PostComponent) },
];
