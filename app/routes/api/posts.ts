import { redirect, type ActionFunctionArgs } from "react-router";
import { getPosts, createPost } from "~/db.server";

export async function loader() {
  const posts = getPosts();
  return Response.json(posts);
}

export async function action({ request }: ActionFunctionArgs) {
  if (request.method === "POST") {
    const formData = await request.formData();
    const slug = formData.get("slug");
    const title = formData.get("title");
    const markdown = formData.get("markdown");

    if (
      typeof slug !== "string" || slug.length === 0 ||
      typeof title !== "string" || title.length === 0 ||
      typeof markdown !== "string" || markdown.length === 0
    ) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }

    try {
      createPost({ slug, title, markdown });
      return redirect("/admin");
    } catch (e) {
      return Response.json({ error: "Failed to create post. Slug might already exist." }, { status: 400 });
    }
  }

  return Response.json({ error: "Method not allowed" }, { status: 405 });
}