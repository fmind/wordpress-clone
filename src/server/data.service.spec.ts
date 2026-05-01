import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ServerDataService, Post } from './data.service';
import * as fs from 'fs/promises';
import * as path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data/posts.json');
const TEMP_FILE = path.join(process.cwd(), 'data/posts.json.tmp');

describe('ServerDataService', () => {
  let service: ServerDataService;

  const dummyPost: Post = {
    slug: 'test-post',
    title: 'Test Post',
    body: 'Test Body',
    date: '2023-10-27T00:00:00Z'
  };

  beforeEach(async () => {
    // Reset posts.json before each test
    await fs.writeFile(DATA_FILE, '[]', 'utf-8');
    service = new ServerDataService();
  });

  afterEach(async () => {
    // Clean up files
    try {
      await fs.unlink(DATA_FILE);
    } catch(e) {}
    try {
      await fs.unlink(TEMP_FILE);
    } catch(e) {}
  });

  it('should initialize with empty posts if file is empty', async () => {
    const posts = await service.getPosts();
    expect(posts).toEqual([]);
  });

  it('should initialize with empty posts if file does not exist', async () => {
    await fs.unlink(DATA_FILE);
    const posts = await service.getPosts();
    expect(posts).toEqual([]);
  });

  it('should create and retrieve a post', async () => {
    await service.createPost(dummyPost);

    const posts = await service.getPosts();
    expect(posts.length).toBe(1);
    expect(posts[0]).toEqual(dummyPost);

    const post = await service.getPost('test-post');
    expect(post).toEqual(dummyPost);
  });

  it('should throw an error if creating a duplicate post', async () => {
    await service.createPost(dummyPost);
    await expect(service.createPost(dummyPost)).rejects.toThrow('Post with slug test-post already exists');
  });

  it('should update an existing post', async () => {
    await service.createPost(dummyPost);

    const updatedPost = { ...dummyPost, title: 'Updated Title' };
    const result = await service.updatePost('test-post', updatedPost);

    expect(result).toEqual(updatedPost);

    const post = await service.getPost('test-post');
    expect(post).toEqual(updatedPost);
  });

  it('should return undefined when updating a non-existent post', async () => {
    const result = await service.updatePost('non-existent', dummyPost);
    expect(result).toBeUndefined();
  });

  it('should delete an existing post', async () => {
    await service.createPost(dummyPost);

    const result = await service.deletePost('test-post');
    expect(result).toBe(true);

    const posts = await service.getPosts();
    expect(posts.length).toBe(0);
  });

  it('should return false when deleting a non-existent post', async () => {
    const result = await service.deletePost('non-existent');
    expect(result).toBe(false);
  });
});