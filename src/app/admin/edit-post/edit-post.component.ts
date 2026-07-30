import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { AdminService } from '../../core/services/admin.service';

@Component({
  selector: 'app-edit-post',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './edit-post.component.html',
  styleUrl: './edit-post.component.css'
})
export class EditPostComponent implements OnInit {
  postForm: FormGroup;
  feedbackMessage: string | null = null;
  feedbackType: 'success' | 'error' = 'success';
  isSubmitting = false;
  originalSlug: string = '';

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.postForm = this.fb.group({
      slug: [{value: '', disabled: true}],
      title: ['', Validators.required],
      body: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const slug = params.get('slug');
      if (slug) {
        this.originalSlug = slug;
        this.loadPost(slug);
      } else {
        this.router.navigate(['/admin']);
      }
    });
  }

  loadPost(slug: string) {
    this.adminService.getPost(slug).subscribe({
      next: (post) => {
        this.postForm.patchValue(post);
      },
      error: () => {
        this.showFeedback('Failed to load post', 'error');
        setTimeout(() => this.router.navigate(['/admin']), 1500);
      }
    });
  }

  onSubmit() {
    if (this.postForm.invalid) return;
    this.isSubmitting = true;

    // We only send title and body for updates, slug is immutable
    const { title, body } = this.postForm.getRawValue();

    this.adminService.updatePost(this.originalSlug, { title, body }).subscribe({
      next: () => {
        this.showFeedback('Post updated successfully!', 'success');
        this.isSubmitting = false;
      },
      error: (err) => {
        this.isSubmitting = false;
        this.showFeedback(err.error?.error || 'Failed to update post', 'error');
      }
    });
  }

  showFeedback(msg: string, type: 'success' | 'error') {
    this.feedbackMessage = msg;
    this.feedbackType = type;
    setTimeout(() => {
      this.feedbackMessage = null;
    }, 3000);
  }
}
