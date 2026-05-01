import { type RouteConfig, index, route, prefix } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  ...prefix("api", [
    route("posts", "routes/api/posts.ts"),
    route("posts/:slug", "routes/api/posts.$slug.ts"),
  ]),
  ...prefix("admin", [
    index("routes/admin/index.tsx"),
    route("new", "routes/admin/new.tsx"),
    route("edit/:slug", "routes/admin/edit.$slug.tsx"),
  ])
] satisfies RouteConfig;
