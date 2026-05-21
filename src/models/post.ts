export interface Post {
  id: string;
  title: string;
  content: string;
  author: string;
  createdAt: Date;
  updatedAt: Date;
}

export class PostModel {
  private posts: Post[] = [];

  public getAll(): Post[] {
    return this.posts;
  }

  public getById(id: string): Post | undefined {
    return this.posts.find(post => post.id === id);
  }

  public create(post: Omit<Post, 'id' | 'createdAt' | 'updatedAt'>): Post {
    const newPost: Post = {
      ...post,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.posts.push(newPost);
    return newPost;
  }

  public seed(posts: Post[]): void {
      this.posts = posts;
  }
}
