import { Link, useLoaderData, useFetcher } from "react-router";
import { getPosts, type Post } from "~/db.server";

export async function loader() {
  const posts = getPosts();
  return posts;
}

export default function AdminDashboard() {
  const posts = useLoaderData<Post[]>();
  const fetcher = useFetcher();

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <Link
          to="/admin/new"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Create Post
        </Link>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {posts.length === 0 ? (
            <li className="px-4 py-8 text-center text-gray-500">
              No posts found. Create one to get started!
            </li>
          ) : (
            posts.map((post) => (
              <li key={post.slug}>
                <div className="px-4 py-4 flex items-center sm:px-6">
                  <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between">
                    <div className="truncate">
                      <div className="flex text-sm">
                        <p className="font-medium text-indigo-600 truncate">{post.title}</p>
                        <p className="ml-1 flex-shrink-0 font-normal text-gray-500">
                          ({post.slug})
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="ml-5 flex-shrink-0 flex gap-2">
                    <Link
                      to={`/admin/edit/${post.slug}`}
                      className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Edit
                    </Link>
                    <fetcher.Form
                      action={`/api/posts/${post.slug}`}
                      method="delete"
                      onSubmit={(e) => {
                        if (!confirm("Are you sure you want to delete this post?")) {
                          e.preventDefault();
                        }
                      }}
                    >
                      <button
                        type="submit"
                        className="px-3 py-1 border border-red-300 rounded-md text-sm font-medium text-red-700 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </fetcher.Form>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}