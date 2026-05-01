import { NextResponse } from 'next/server';
import { getPost, updatePost, deletePost } from '@/lib/store';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const post = getPost(slug);

  if (!post) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json(post);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const data = await request.json();

    // Basic validation
    if (!data.slug || !data.title || !data.bodyMarkdown) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if updating to a new slug that already exists
    if (data.slug !== slug && getPost(data.slug)) {
      return NextResponse.json(
        { error: 'New slug already exists' },
        { status: 400 }
      );
    }

    const updatedPost = updatePost(slug, {
      slug: data.slug,
      title: data.title,
      bodyMarkdown: data.bodyMarkdown,
    });

    if (!updatedPost) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json(updatedPost);
  } catch (error: unknown) {
    console.error(error);
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const success = deletePost(slug);

  if (!success) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
