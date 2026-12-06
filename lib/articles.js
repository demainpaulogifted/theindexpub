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

function slugify(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function normalizeBrand(brand) {
  if (typeof brand === "string") {
    const name = brand.trim();
    return name ? { name, slug: slugify(name), aliases: [] } : null;
  }

  if (!brand || typeof brand !== "object") return null;

  const name = String(brand.name || brand.title || "").trim();
  if (!name) return null;

  const aliases = Array.isArray(brand.aliases)
    ? brand.aliases.map((item) => String(item).trim()).filter(Boolean)
    : [];

  return {
    ...brand,
    name,
    slug: slugify(brand.slug || name),
    aliases,
  };
}

function normalizePost(post) {
  const categories = Array.isArray(post.categories) ? post.categories : [];
  const brands = Array.isArray(post.brands)
    ? post.brands.map(normalizeBrand).filter(Boolean)
    : [];

  return {
    ...post,
    content: post.content_html || "",
    meta_title: post.seo_title || null,
    categories,
    brands,
    category_ids: post.category_ids || categories.map((category) => category.id),
    featured_image_alt: post.featured_image_alt || post.title || "",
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

export async function getAllBrands() {
  const brands = new Map();

  for (const article of publishedArticles()) {
    for (const brand of article.brands) {
      const existing = brands.get(brand.slug);

      if (existing) {
        existing.articleCount += 1;
        existing.aliases = [...new Set([...existing.aliases, ...brand.aliases])];
      } else {
        brands.set(brand.slug, {
          name: brand.name,
          slug: brand.slug,
          aliases: [...brand.aliases],
          articleCount: 1,
        });
      }
    }
  }

  return [...brands.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export async function getArticlesByBrand(slug, limit = 1000) {
  return publishedArticles()
    .filter((article) =>
      article.brands.some((brand) => brand.slug === slug)
    )
    .slice(0, limit);
}
