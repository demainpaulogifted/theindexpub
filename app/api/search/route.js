import { NextResponse } from "next/server";
import { getPublishedArticles } from "../../../lib/articles";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim().toLowerCase();

  if (!query) {
    return NextResponse.json({ articles: [] });
  }

  const articles = await getPublishedArticles(1000);
  const results = articles
    .filter((article) =>
      [article.title, article.excerpt, article.content_html]
        .some((value) => (value || "").toLowerCase().includes(query))
    )
    .slice(0, 30)
    .map(({ id, title, slug, excerpt, featured_image, published_at, categories }) => ({
      id, title, slug, excerpt, featured_image, published_at, categories,
    }));

  return NextResponse.json({ articles: results });
}
