import { marked } from 'marked';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';

interface Post {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  body: string;
}

async function getPost(slug: string): Promise<Post | null> {
  const headersList = await headers();
  const host = headersList.get('host') || 'localhost:3000';
  const url = `http://${host}/api/posts/${slug}`;

  const res = await fetch(url, { cache: 'no-store' });

  if (!res.ok) {
    if (res.status === 404) {
      return null;
    }
    throw new Error(`Failed to fetch post: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export default async function PostDetail({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const post = await getPost(resolvedParams.slug);

  if (!post) {
      notFound();
  }

  const htmlContent = marked.parse(post.body);

  return (
    <article className="max-w-3xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-4">{post.title}</h1>
      <div className="text-gray-500 mb-8">{post.date}</div>
      <div className="prose lg:prose-xl" dangerouslySetInnerHTML={{ __html: htmlContent }} />
    </article>
  );
}
