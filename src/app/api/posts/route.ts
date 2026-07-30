import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export interface Post {
  slug: string;
  title: string;
  body: string;
}

const dataFilePath = path.join(process.cwd(), 'src', 'data', 'posts.json');

async function getPosts(): Promise<Post[]> {
  try {
    const data = await fs.readFile(dataFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // If file doesn't exist, return empty array
    return [];
  }
}

async function savePosts(posts: Post[]) {
  await fs.writeFile(dataFilePath, JSON.stringify(posts, null, 2));
}

export async function GET() {
  const posts = await getPosts();
  return NextResponse.json(posts);
}

export async function POST(request: Request) {
  try {
    const newPost: Post = await request.json();

    if (!newPost.slug || !newPost.title || !newPost.body) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const posts = await getPosts();

    if (posts.some(p => p.slug === newPost.slug)) {
      return NextResponse.json({ error: 'Slug must be unique' }, { status: 400 });
    }

    posts.push(newPost);
    await savePosts(posts);

    return NextResponse.json(newPost, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
