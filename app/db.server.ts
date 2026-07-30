import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

// Create db path in a place that persists
const dbPath = path.join(process.cwd(), "app.db");
const db = new Database(dbPath);

// Initialize table
db.exec(`
  CREATE TABLE IF NOT EXISTS posts (
    slug TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    markdown TEXT NOT NULL
  );
`);

export interface Post {
  slug: string;
  title: string;
  markdown: string;
}

export function getPosts(): Post[] {
  return db.prepare("SELECT * FROM posts").all() as Post[];
}

export function getPost(slug: string): Post | undefined {
  return db.prepare("SELECT * FROM posts WHERE slug = ?").get(slug) as Post | undefined;
}

export function createPost(post: Post) {
  return db.prepare("INSERT INTO posts (slug, title, markdown) VALUES (@slug, @title, @markdown)").run(post);
}

export function updatePost(slug: string, post: Omit<Post, "slug">) {
  return db.prepare("UPDATE posts SET title = @title, markdown = @markdown WHERE slug = @slug").run({ ...post, slug });
}

export function deletePost(slug: string) {
  return db.prepare("DELETE FROM posts WHERE slug = ?").run(slug);
}
