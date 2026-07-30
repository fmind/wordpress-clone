import { Link } from "react-router";
import { PostForm } from "~/components/PostForm";

export default function NewPost() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-6">
        <Link to="/admin" className="text-indigo-600 hover:text-indigo-900">
          &larr; Back to Admin
        </Link>
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Create New Post</h1>
      <PostForm />
    </div>
  );
}