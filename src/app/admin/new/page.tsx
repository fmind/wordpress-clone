import PostForm from '@/components/PostForm';
import Link from 'next/link';

export default function NewPostPage() {
  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <Link href="/admin" className="text-indigo-600 hover:text-indigo-800">
          &larr; Back to Dashboard
        </Link>
      </div>
      <h1 className="text-2xl font-bold mb-4">Create New Post</h1>
      <PostForm />
    </div>
  );
}
