import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { Post } from '../route';

const dataFilePath = path.join(process.cwd(), 'src', 'data', 'posts.json');

async function getPosts(): Promise<Post[]> {
  try {
    const data = await fs.readFile(dataFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

async function savePosts(posts: Post[]) {
  await fs.writeFile(dataFilePath, JSON.stringify(posts, null, 2));
}

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const posts = await getPosts();
  const post = posts.find((p) => p.slug === slug);

  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }

  return NextResponse.json(post);
}

export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const updatedPost: Post = await request.json();

    if (!updatedPost.slug || !updatedPost.title || !updatedPost.body) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const posts = await getPosts();
    const index = posts.findIndex((p) => p.slug === slug);

    if (index === -1) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // If slug is changed, check for uniqueness
    if (slug !== updatedPost.slug && posts.some(p => p.slug === updatedPost.slug)) {
       return NextResponse.json({ error: 'New slug must be unique' }, { status: 400 });
    }

    posts[index] = updatedPost;
    await savePosts(posts);

    return NextResponse.json(updatedPost);
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const posts = await getPosts();
  const filteredPosts = posts.filter((p) => p.slug !== slug);

  if (posts.length === filteredPosts.length) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }

  await savePosts(filteredPosts);

  return new NextResponse(null, { status: 204 });
}
