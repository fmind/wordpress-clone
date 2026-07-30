import { useFetcher } from "react-router";
import { useSearchParams } from "react-router";

interface PostFormProps {
  initialData?: {
    slug: string;
    title: string;
    markdown: string;
  };
  isEditing?: boolean;
}

export function PostForm({ initialData, isEditing = false }: PostFormProps) {
  const fetcher = useFetcher<{ error?: string }>();
  const [searchParams] = useSearchParams();
  const error = searchParams.get("error") || fetcher.data?.error;
  const isSubmitting = fetcher.state === "submitting";

  const actionUrl = isEditing ? `/api/posts/${initialData?.slug}` : "/api/posts";

  return (
    <fetcher.Form action={actionUrl} method={isEditing ? "put" : "post"} className="space-y-4 max-w-2xl">
      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-md">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="slug" className="block text-sm font-medium text-gray-700">
          Slug
        </label>
        <input
          type="text"
          id="slug"
          name="slug"
          defaultValue={initialData?.slug}
          disabled={isEditing}
          required
          pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
          title="Slug must contain only lowercase letters, numbers, and hyphens"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border disabled:bg-gray-100 disabled:text-gray-500"
        />
        {isEditing && (
          <p className="mt-1 text-xs text-gray-500">Slug cannot be changed when editing.</p>
        )}
      </div>

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Title
        </label>
        <input
          type="text"
          id="title"
          name="title"
          defaultValue={initialData?.title}
          required
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
        />
      </div>

      <div>
        <label htmlFor="markdown" className="block text-sm font-medium text-gray-700">
          Markdown Body
        </label>
        <textarea
          id="markdown"
          name="markdown"
          rows={10}
          defaultValue={initialData?.markdown}
          required
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border font-mono"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:bg-indigo-400"
        >
          {isSubmitting ? "Saving..." : isEditing ? "Update Post" : "Create Post"}
        </button>
      </div>
    </fetcher.Form>
  );
}