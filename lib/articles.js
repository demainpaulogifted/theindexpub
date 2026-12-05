import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.join(process.cwd(), "content");

function readJsonFiles(folder) {
  const dir = path.join(CONTENT_DIR, folder);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((file) => file.endsWith(".json"))
    .map((file) => JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")));
}

function normalizePost(post) {
  const categories = Array.isArray(post.categories) ? post.categories : [];
  return {
    ...post,
    content: post.content_html || "",
    meta_title: post.seo_title || null,
    categories,
    category_ids: post.category_ids || categories.map((category) => category.id),
  };
}

function publishedArticles() {
  return readJsonFiles("articles")
    .filter((post) => post.status === "PUBLISHED" && post.no_index !== true)
    .map(normalizePost)
    .sort((a, b) => new Date(b.published_at || 0) - new Date(a.published_at || 0));
}

export async function getPublishedArticles(limit = 30) {
  return publishedArticles().slice(0, limit);
}

export async function getArticleBySlug(slug) {
  return publishedArticles().find((post) => post.slug === slug) || null;
}

export async function getArticlesByCategory(slug, limit = 30) {
  return publishedArticles()
    .filter((post) => post.categories.some((category) => category.slug === slug))
    .slice(0, limit);
}
