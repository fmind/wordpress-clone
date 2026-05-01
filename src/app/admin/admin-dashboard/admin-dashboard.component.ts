import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AdminService, Post } from '../../core/services/admin.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {
  posts: Post[] = [];
  feedbackMessage: string | null = null;
  feedbackType: 'success' | 'error' = 'success';

  constructor(
    private adminService: AdminService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadPosts();
  }

  loadPosts() {
    this.adminService.getPosts().subscribe({
      next: (data) => this.posts = data,
      error: (err) => this.showFeedback('Failed to load posts', 'error')
    });
  }

  deletePost(slug: string) {
    if (confirm(`Are you sure you want to delete post '${slug}'?`)) {
      this.adminService.deletePost(slug).subscribe({
        next: () => {
          this.posts = this.posts.filter(p => p.slug !== slug);
          this.showFeedback('Post deleted successfully!', 'success');
        },
        error: (err) => this.showFeedback(err.error?.error || 'Failed to delete post', 'error')
      });
    }
  }

  logout() {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/login']);
    });
  }

  showFeedback(msg: string, type: 'success' | 'error') {
    this.feedbackMessage = msg;
    this.feedbackType = type;
    setTimeout(() => this.feedbackMessage = null, 3000);
  }
}
