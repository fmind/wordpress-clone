import Link from 'next/link';
import { headers } from 'next/headers';

export const dynamic = 'force-dynamic';

interface Post {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  body: string;
}

async function getPosts(): Promise<Post[]> {
  const headersList = await headers();
  const host = headersList.get('host') || 'localhost:3000';
  const url = `http://${host}/api/posts`;

  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to fetch data: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

export default async function Home() {
  const posts = await getPosts();

  return (
    <main className="max-w-3xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">Blog Posts</h1>
      <ul className="space-y-6">
        {posts.map((post) => (
          <li key={post.slug} className="border p-6 rounded-lg shadow-sm">
            <h2 className="text-2xl font-semibold mb-2">
              <Link href={`/posts/${post.slug}`} className="text-blue-600 hover:underline">
                {post.title}
              </Link>
            </h2>
            <div className="text-gray-500 text-sm mb-4">{post.date}</div>
            <p className="text-gray-700">{post.excerpt}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
