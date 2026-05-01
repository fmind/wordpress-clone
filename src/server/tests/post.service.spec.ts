import { PostService } from '../services/post.service';
import { promises as fs } from 'fs';
import * as path from 'path';
import { Post } from '../models/post.model';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('fs', () => ({
  promises: {
    readFile: vi.fn(),
    writeFile: vi.fn(),
    rename: vi.fn(),
  },
}));

describe('PostService', () => {
  let postService: PostService;
  const mockPosts: Post[] = [
    { slug: 'post-1', title: 'Post 1', body: 'Body 1', date: '2023-01-01' },
    { slug: 'post-2', title: 'Post 2', body: 'Body 2', date: '2023-01-02' },
  ];

  beforeEach(() => {
    postService = new PostService();
    vi.clearAllMocks();
  });

  describe('getAllPosts', () => {
    it('should return an empty array if the file does not exist', async () => {
      vi.mocked(fs.readFile).mockRejectedValue({ code: 'ENOENT' });
      const posts = await postService.getAllPosts();
      expect(posts).toEqual([]);
    });

    it('should return the parsed posts from the file', async () => {
      vi.mocked(fs.readFile).mockResolvedValue(JSON.stringify(mockPosts));
      const posts = await postService.getAllPosts();
      expect(posts).toEqual(mockPosts);
    });
  });

  describe('getPostBySlug', () => {
    it('should return undefined if the post is not found', async () => {
      vi.mocked(fs.readFile).mockResolvedValue(JSON.stringify(mockPosts));
      const post = await postService.getPostBySlug('non-existent');
      expect(post).toBeUndefined();
    });

    it('should return the post if found', async () => {
      vi.mocked(fs.readFile).mockResolvedValue(JSON.stringify(mockPosts));
      const post = await postService.getPostBySlug('post-1');
      expect(post).toEqual(mockPosts[0]);
    });
  });

  describe('createPost', () => {
    it('should create a new post and write it to the file', async () => {
      vi.mocked(fs.readFile).mockResolvedValue(JSON.stringify(mockPosts));
      const newPost: Post = { slug: 'post-3', title: 'Post 3', body: 'Body 3', date: '2023-01-03' };

      const createdPost = await postService.createPost(newPost);

      expect(createdPost).toEqual(newPost);
      expect(fs.writeFile).toHaveBeenCalled();
      expect(fs.rename).toHaveBeenCalled();

      const writeCall = vi.mocked(fs.writeFile).mock.calls[0];
      const writtenPosts = JSON.parse(writeCall[1] as string);
      expect(writtenPosts).toHaveLength(3);
      expect(writtenPosts[2]).toEqual(newPost);
    });

    it('should throw an error if a post with the same slug already exists', async () => {
      vi.mocked(fs.readFile).mockResolvedValue(JSON.stringify(mockPosts));
      const duplicatePost: Post = { slug: 'post-1', title: 'Duplicate', body: 'Body', date: '2023-01-03' };

      await expect(postService.createPost(duplicatePost)).rejects.toThrow('already exists');
    });
  });

  describe('updatePost', () => {
    it('should update an existing post', async () => {
      vi.mocked(fs.readFile).mockResolvedValue(JSON.stringify(mockPosts));

      const updatedPost = await postService.updatePost('post-1', { title: 'Updated Title' });

      expect(updatedPost?.title).toBe('Updated Title');
      expect(updatedPost?.slug).toBe('post-1');
      expect(fs.writeFile).toHaveBeenCalled();
    });

    it('should return undefined if the post to update does not exist', async () => {
      vi.mocked(fs.readFile).mockResolvedValue(JSON.stringify(mockPosts));

      const updatedPost = await postService.updatePost('non-existent', { title: 'Updated Title' });

      expect(updatedPost).toBeUndefined();
      expect(fs.writeFile).not.toHaveBeenCalled();
    });
  });

  describe('deletePost', () => {
    it('should delete an existing post', async () => {
      vi.mocked(fs.readFile).mockResolvedValue(JSON.stringify(mockPosts));

      const result = await postService.deletePost('post-1');

      expect(result).toBe(true);
      expect(fs.writeFile).toHaveBeenCalled();

      const writeCall = vi.mocked(fs.writeFile).mock.calls[0];
      const writtenPosts = JSON.parse(writeCall[1] as string);
      expect(writtenPosts).toHaveLength(1);
      expect(writtenPosts[0].slug).toBe('post-2');
    });

    it('should return false if the post to delete does not exist', async () => {
      vi.mocked(fs.readFile).mockResolvedValue(JSON.stringify(mockPosts));

      const result = await postService.deletePost('non-existent');

      expect(result).toBe(false);
      expect(fs.writeFile).not.toHaveBeenCalled();
    });
  });
});
