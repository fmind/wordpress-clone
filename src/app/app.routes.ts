import { Routes } from '@angular/router';
import { PostComponent } from './posts/post.component';

export const routes: Routes = [
  { path: 'posts/:slug', component: PostComponent }
];
