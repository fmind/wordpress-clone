import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PostComponent } from './post.component';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { makeStateKey, TransferState } from '@angular/core';

describe('PostComponent', () => {
  let component: PostComponent;
  let fixture: ComponentFixture<PostComponent>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => 'test-post'
              }
            }
          }
        },
        TransferState
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PostComponent);
    component = fixture.componentInstance;
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should fetch and render post details', async () => {
    fixture.detectChanges(); // triggers ngOnInit

    const req = httpTestingController.expectOne('/api/posts/test-post');
    expect(req.request.method).toEqual('GET');

    req.flush({
      slug: 'test-post',
      title: 'My Test Post',
      body: '**Hello** World',
      date: '2024-05-01T09:00:00.000Z'
    });

    // We wait for the macro task (the parseMarkdown is async due to await marked)
    await new Promise(resolve => setTimeout(resolve, 0));
    // Another tick might be needed because of the dynamic import of DOMPurify
    await new Promise(resolve => setTimeout(resolve, 0));
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('My Test Post');
    expect(compiled.querySelector('.prose')?.innerHTML).toContain('<strong>Hello</strong> World');

    // Simple check that date is rendered. It will be formatted using the date pipe.
    expect(compiled.textContent).toContain('May 1, 2024');
  });

  it('should handle missing slug gracefully', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [PostComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => null
              }
            }
          }
        },
        TransferState
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PostComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.error()).toBe('Invalid post slug');
  });

  it('should handle API error gracefully', async () => {
    fixture.detectChanges();

    const req = httpTestingController.expectOne('/api/posts/test-post');
    req.flush('Not Found', { status: 404, statusText: 'Not Found' });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.error()).toBe('Post not found');
  });
});
