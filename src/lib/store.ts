export interface Post {
  slug: string;
  title: string;
  bodyMarkdown: string;
}

export const posts: Post[] = [
  {
    slug: 'hello-world',
    title: 'Hello World',
    bodyMarkdown: '# Hello World\n\nThis is my first post!',
  },
  {
    slug: 'another-post',
    title: 'Another Post',
    bodyMarkdown: 'This is another post.',
  },
];

export function getPosts(): Post[] {
  return posts;
}

export function getPost(slug: string): Post | undefined {
  return posts.find((post) => post.slug === slug);
}

export function createPost(post: Post): Post {
  posts.push(post);
  return post;
}

export function updatePost(slug: string, post: Partial<Post>): Post | undefined {
  const index = posts.findIndex((p) => p.slug === slug);
  if (index === -1) {
    return undefined;
  }
  posts[index] = { ...posts[index], ...post };
  return posts[index];
}

export function deletePost(slug: string): boolean {
  const index = posts.findIndex((p) => p.slug === slug);
  if (index === -1) {
    return false;
  }
  posts.splice(index, 1);
  return true;
}
