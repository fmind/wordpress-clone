import { NextResponse } from 'next/server';

const posts = [
  {
    slug: 'first-post',
    title: 'First Post',
    excerpt: 'This is the first post.',
    date: '2023-01-01',
    body: '## Welcome\n\nThis is the body of the first post.'
  },
  {
    slug: 'second-post',
    title: 'Second Post',
    excerpt: 'This is the second post.',
    date: '2023-01-02',
    body: '## Hello Again\n\nThis is the body of the second post.'
  }
];

export async function GET() {
  return NextResponse.json(posts);
}
