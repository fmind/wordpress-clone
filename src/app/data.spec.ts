import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { Data, Post } from './data';

describe('Data Service', () => {
  let service: Data;
  let httpTestingController: HttpTestingController;

  const dummyPost: Post = {
    slug: 'hello-world',
    title: 'Hello World',
    body: 'This is a test post',
    date: '2023-10-27T00:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [Data, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(Data);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all posts', () => {
    const mockPosts: Post[] = [dummyPost];

    service.getPosts().subscribe((posts) => {
      expect(posts.length).toBe(1);
      expect(posts).toEqual(mockPosts);
    });

    const req = httpTestingController.expectOne('/api/posts');
    expect(req.request.method).toBe('GET');
    req.flush(mockPosts);
  });

  it('should get a single post by slug', () => {
    service.getPost('hello-world').subscribe((post) => {
      expect(post).toEqual(dummyPost);
    });

    const req = httpTestingController.expectOne('/api/posts/hello-world');
    expect(req.request.method).toBe('GET');
    req.flush(dummyPost);
  });

  it('should create a post', () => {
    service.createPost(dummyPost).subscribe((post) => {
      expect(post).toEqual(dummyPost);
    });

    const req = httpTestingController.expectOne('/api/posts');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dummyPost);
    req.flush(dummyPost);
  });

  it('should update a post', () => {
    service.updatePost('hello-world', dummyPost).subscribe((post) => {
      expect(post).toEqual(dummyPost);
    });

    const req = httpTestingController.expectOne('/api/posts/hello-world');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(dummyPost);
    req.flush(dummyPost);
  });

  it('should delete a post', () => {
    service.deletePost('hello-world').subscribe(() => {
      expect(true).toBe(true);
    });

    const req = httpTestingController.expectOne('/api/posts/hello-world');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
