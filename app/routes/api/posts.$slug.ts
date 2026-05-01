import { redirect, type ActionFunctionArgs } from "react-router";
import { getPost, updatePost, deletePost } from "~/db.server";

export async function loader({ params }: { params: { slug: string } }) {
  const post = getPost(params.slug);
  if (!post) {
    throw new Response("Not Found", { status: 404 });
  }
  return Response.json(post);
}

export async function action({ request, params }: ActionFunctionArgs) {
  const slug = params.slug;
  if (!slug) {
    return Response.json({ error: "Missing slug" }, { status: 400 });
  }

  if (request.method === "PUT") {
    const formData = await request.formData();
    const title = formData.get("title");
    const markdown = formData.get("markdown");

    if (
      typeof title !== "string" || title.length === 0 ||
      typeof markdown !== "string" || markdown.length === 0
    ) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }

    try {
      updatePost(slug, { title, markdown });
      return redirect("/admin");
    } catch (e) {
      return Response.json({ error: "Failed to update post" }, { status: 400 });
    }
  }

  if (request.method === "DELETE") {
    try {
      deletePost(slug);
      return redirect("/admin");
    } catch (e) {
      return Response.json({ error: "Failed to delete post" }, { status: 400 });
    }
  }

  return Response.json({ error: "Method not allowed" }, { status: 405 });
}