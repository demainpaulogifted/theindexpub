import { getPublishedArticles, getAllBrands } from "../lib/articles";
import { getCategories, getPages, getSiteSettings } from "../lib/site";

export const revalidate = 3600;

export default async function sitemap() {
  const [articles, categories, pages, settings, brands] = await Promise.all([
    getPublishedArticles(1000),
    getCategories(),
    getPages(),
    getSiteSettings(),
    getAllBrands(),
  ]);

  const siteUrl = (
    settings?.site_url ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://theindex.name.ng"
  ).replace(/\/+$/, "");

  const now = new Date();

  return [
    {
      url: siteUrl,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    ...articles.map((article) => ({
      url: `${siteUrl}/article/${article.slug}`,
      lastModified: new Date(article.updated_at || article.published_at || now),
      changeFrequency: "weekly",
      priority: 0.8,
    })),
    ...brands.map((brand) => ({
      url: `${siteUrl}/brand/${brand.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.65,
    })),
    ...categories.map((category) => ({
      url: `${siteUrl}/category/${category.slug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.7,
    })),
    ...pages.map((page) => ({
      url: `${siteUrl}/page/${page.slug}`,
      lastModified: new Date(page.updated_at || now),
      changeFrequency: "monthly",
      priority: 0.5,
    })),
  ];
}
