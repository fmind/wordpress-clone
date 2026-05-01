import { type LoaderFunctionArgs } from "react-router";
import { Link, useLoaderData } from "react-router";
import { PostForm } from "~/components/PostForm";
import { getPost, type Post } from "~/db.server";

export async function loader({ params }: LoaderFunctionArgs) {
  if (!params.slug) {
    throw new Response("Not Found", { status: 404 });
  }

  const post = getPost(params.slug);
  if (!post) {
    throw new Response("Not Found", { status: 404 });
  }

  return post;
}

export default function EditPost() {
  const post = useLoaderData<Post>();

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-6">
        <Link to="/admin" className="text-indigo-600 hover:text-indigo-900">
          &larr; Back to Admin
        </Link>
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Edit Post</h1>
      <PostForm initialData={post} isEditing />
    </div>
  );
}