import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, isPlatformServer } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { marked } from 'marked';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { makeStateKey, TransferState } from '@angular/core';
import { PLATFORM_ID } from '@angular/core';
import { firstValueFrom } from 'rxjs';

interface Post {
  slug: string;
  title: string;
  body: string;
  date: string;
}

const POST_KEY = makeStateKey<Post | null>('POST_DATA');

@Component({
  selector: 'app-post',
  standalone: true,
  imports: [CommonModule],
  template: `
    <article *ngIf="post(); else loadingOrError" class="max-w-3xl mx-auto p-4">
      <h1 class="text-4xl font-bold mb-4">{{ post()?.title }}</h1>
      <div class="text-gray-500 mb-8" *ngIf="post()?.date">
        {{ post()?.date | date:'longDate' }}
      </div>
      <div class="prose lg:prose-xl" [innerHTML]="renderedContent()"></div>
    </article>
    <ng-template #loadingOrError>
      <div class="max-w-3xl mx-auto p-4 text-center text-gray-500">
        {{ error() ? error() : 'Loading...' }}
      </div>
    </ng-template>
  `
})
export class PostComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);
  private sanitizer = inject(DomSanitizer);
  private transferState = inject(TransferState);
  private platformId = inject(PLATFORM_ID);

  post = signal<Post | null>(null);
  error = signal<string | null>(null);
  renderedContent = signal<string>('');

  async ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (!slug) {
      this.error.set('Invalid post slug');
      return;
    }

    const stateKey = makeStateKey<Post>(`POST_DATA_${slug}`);

    if (this.transferState.hasKey(stateKey)) {
      const data = this.transferState.get(stateKey, null);
      if (data) {
        this.post.set(data);
        await this.parseMarkdown(data.body || '');
      }
    } else {
      try {
        // use relative path or full domain during SSR
        // ng serve usually runs on 4200, SSR on 4000. For ng serve we can just use relative paths when SSR is configured with fetch.
        // Angular 17+ with provideHttpClient(withFetch()) naturally works with relative URLs!
        const url = `/api/posts/${slug}`;

        const data = await firstValueFrom(this.http.get<Post>(url));
        if (isPlatformServer(this.platformId)) {
          this.transferState.set(stateKey, data);
        }
        this.post.set(data);
        await this.parseMarkdown(data.body || '');
      } catch (err) {
        console.error(err);
        this.error.set('Post not found');
      }
    }
  }

  private async parseMarkdown(content: string) {
    const parsed = await marked(content);
    // Bind to [innerHTML] will automatically invoke Angular's sanitizer
    this.renderedContent.set(parsed as string);
  }
}
