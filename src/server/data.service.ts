import * as fs from 'fs/promises';
import * as path from 'path';

export interface Post {
  slug: string;
  title: string;
  body: string;
  date: string;
}

const DATA_FILE = path.join(process.cwd(), 'data/posts.json');
const TEMP_FILE = path.join(process.cwd(), 'data/posts.json.tmp');

export class ServerDataService {
  private fileLock: Promise<void> = Promise.resolve();

  async getPosts(): Promise<Post[]> {
    try {
      const data = await fs.readFile(DATA_FILE, 'utf-8');
      return JSON.parse(data) as Post[];
    } catch (e: any) {
      if (e.code === 'ENOENT') {
        return [];
      }
      throw e;
    }
  }

  async getPost(slug: string): Promise<Post | undefined> {
    const posts = await this.getPosts();
    return posts.find((p) => p.slug === slug);
  }

  async savePosts(posts: Post[]): Promise<void> {
    const json = JSON.stringify(posts, null, 2);

    // Simple queuing to prevent concurrent writes corrupting data or hitting race conditions
    const op = this.fileLock.then(async () => {
      await fs.writeFile(TEMP_FILE, json, 'utf-8');
      await fs.rename(TEMP_FILE, DATA_FILE);
    });

    // Catch errors so the lock chain is not permanently broken
    this.fileLock = op.catch(() => {});

    return op;
  }

  async createPost(post: Post): Promise<Post> {
    const posts = await this.getPosts();
    if (posts.find((p) => p.slug === post.slug)) {
      throw new Error(`Post with slug ${post.slug} already exists`);
    }
    posts.push(post);
    await this.savePosts(posts);
    return post;
  }

  async updatePost(slug: string, post: Post): Promise<Post | undefined> {
    const posts = await this.getPosts();
    const index = posts.findIndex((p) => p.slug === slug);
    if (index === -1) {
      return undefined;
    }
    posts[index] = post;
    await this.savePosts(posts);
    return post;
  }

  async deletePost(slug: string): Promise<boolean> {
    const posts = await this.getPosts();
    const index = posts.findIndex((p) => p.slug === slug);
    if (index === -1) {
      return false;
    }
    posts.splice(index, 1);
    await this.savePosts(posts);
    return true;
  }
}

export const serverDataService = new ServerDataService();
