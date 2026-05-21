import { describe, it, expect, beforeEach } from 'vitest';
import { PostModel } from '../src/models/post.js';

describe('PostModel', () => {
  let postModel: PostModel;

  beforeEach(() => {
    postModel = new PostModel();
  });

  it('should create a new post', () => {
    const post = postModel.create({
      title: 'Hello World',
      content: 'This is my first post.',
      author: 'Admin',
    });

    expect(post.id).toBeDefined();
    expect(post.title).toBe('Hello World');
    expect(post.createdAt).toBeInstanceOf(Date);
  });

  it('should return all posts', () => {
    postModel.create({
      title: 'Test 1',
      content: 'Content 1',
      author: 'User 1',
    });

    const posts = postModel.getAll();
    expect(posts.length).toBe(1);
    expect(posts[0].title).toBe('Test 1');
  });

  it('should get a post by id', () => {
    const created = postModel.create({
      title: 'Test 2',
      content: 'Content 2',
      author: 'User 2',
    });

    const post = postModel.getById(created.id);
    expect(post).toBeDefined();
    expect(post?.id).toBe(created.id);
  });
});
