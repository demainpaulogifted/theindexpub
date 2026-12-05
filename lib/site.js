import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.join(process.cwd(), "content");

function readJson(file) {
  const fullPath = path.join(CONTENT_DIR, file);
  if (!fs.existsSync(fullPath)) return null;
  return JSON.parse(fs.readFileSync(fullPath, "utf8"));
}

function readFolder(folder) {
  const dir = path.join(CONTENT_DIR, folder);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((file) => file.endsWith(".json"))
    .map((file) => JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")));
}

export async function getSiteSettings() {
  return readJson("settings/site.json");
}

export async function getSocialLinks() {
  return [];
}

export async function getPageBySlug(slug) {
  return readFolder("pages").find(
    (page) => page.slug === slug && page.published === true
  ) || null;
}

export async function getPages() {
  return readFolder("pages")
    .filter((page) => page.published === true && page.no_index !== true)
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
}

export async function getCategories() {
  const categories = readFolder("categories");
  const articles = readFolder("articles").filter(
    (post) => post.status === "PUBLISHED" && post.no_index !== true
  );
  const activeIds = new Set(
    articles.flatMap((post) =>
      Array.isArray(post.category_ids) ? post.category_ids : []
    )
  );
  return categories
    .filter((category) => activeIds.has(category.id))
    .sort((a, b) => a.name.localeCompare(b.name));
}
