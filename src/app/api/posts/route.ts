import { NextResponse } from 'next/server';
import { getPosts, createPost, getPost } from '@/lib/store';

export async function GET() {
  const posts = getPosts();
  return NextResponse.json(posts);
}

export async function POST(request: Request) {
  try {
    const data = await request.json();

    // Basic validation
    if (!data.slug || !data.title || !data.bodyMarkdown) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check for unique slug
    if (getPost(data.slug)) {
      return NextResponse.json(
        { error: 'Slug already exists' },
        { status: 400 }
      );
    }

    const newPost = createPost({
      slug: data.slug,
      title: data.title,
      bodyMarkdown: data.bodyMarkdown,
    });

    return NextResponse.json(newPost, { status: 201 });
  } catch (error: unknown) {
    console.error(error);
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}
