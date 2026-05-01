import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AdminService } from '../../core/services/admin.service';

@Component({
  selector: 'app-create-post',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './create-post.component.html',
  styleUrl: './create-post.component.css'
})
export class CreatePostComponent {
  postForm: FormGroup;
  feedbackMessage: string | null = null;
  feedbackType: 'success' | 'error' = 'success';
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private router: Router
  ) {
    this.postForm = this.fb.group({
      slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]],
      title: ['', Validators.required],
      body: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.postForm.invalid) return;
    this.isSubmitting = true;

    this.adminService.createPost(this.postForm.value).subscribe({
      next: () => {
        this.showFeedback('Post created successfully!', 'success');
        setTimeout(() => this.router.navigate(['/admin']), 1500);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.showFeedback(err.error?.error || 'Failed to create post', 'error');
      }
    });
  }

  showFeedback(msg: string, type: 'success' | 'error') {
    this.feedbackMessage = msg;
    this.feedbackType = type;
    setTimeout(() => {
      if (!this.isSubmitting || type === 'error') {
        this.feedbackMessage = null;
      }
    }, 3000);
  }
}
