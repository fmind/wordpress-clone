import { promises as fs } from 'fs';
import * as path from 'path';
import { Post } from '../models/post.model';

const dataFile = path.resolve(process.cwd(), 'data/posts.json');

export class PostService {
  private async readPosts(): Promise<Post[]> {
    try {
      const data = await fs.readFile(dataFile, 'utf8');
      return JSON.parse(data) as Post[];
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  private async writePosts(posts: Post[]): Promise<void> {
    const tempFile = `${dataFile}.tmp`;
    await fs.writeFile(tempFile, JSON.stringify(posts, null, 2), 'utf8');
    await fs.rename(tempFile, dataFile);
  }

  async getAllPosts(): Promise<Post[]> {
    return this.readPosts();
  }

  async getPostBySlug(slug: string): Promise<Post | undefined> {
    const posts = await this.readPosts();
    return posts.find((post) => post.slug === slug);
  }

  async createPost(post: Post): Promise<Post> {
    const posts = await this.readPosts();
    if (posts.some((p) => p.slug === post.slug)) {
      throw new Error(`Post with slug "${post.slug}" already exists`);
    }
    posts.push(post);
    await this.writePosts(posts);
    return post;
  }

  async updatePost(slug: string, updatedPost: Partial<Post>): Promise<Post | undefined> {
    const posts = await this.readPosts();
    const index = posts.findIndex((post) => post.slug === slug);
    if (index === -1) {
      return undefined;
    }
    const newPost = { ...posts[index], ...updatedPost, slug: slug }; // Ensure slug isn't changed arbitrarily without checking, but let's keep it simple
    posts[index] = newPost;
    await this.writePosts(posts);
    return newPost;
  }

  async deletePost(slug: string): Promise<boolean> {
    const posts = await this.readPosts();
    const filteredPosts = posts.filter((post) => post.slug !== slug);
    if (posts.length === filteredPosts.length) {
      return false; // Not found
    }
    await this.writePosts(filteredPosts);
    return true;
  }
}

export const postService = new PostService();
