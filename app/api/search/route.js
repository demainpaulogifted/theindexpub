import { NextResponse } from "next/server";
import { getPublishedArticles } from "../../../lib/articles";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim().toLowerCase();

  if (!query) return NextResponse.json({ articles: [] });

  const articles = await getPublishedArticles(1000);

  const results = articles
    .map((article) => {
      const matchedBrands = article.brands.filter((brand) =>
        [brand.name, brand.slug, ...(brand.aliases || [])]
          .some((value) => String(value).toLowerCase().includes(query))
      );

      const matchedCategories = article.categories.filter((category) =>
        [category.name, category.slug]
          .some((value) => String(value || "").toLowerCase().includes(query))
      );

      const textMatch = [
        article.title,
        article.excerpt,
        article.content_html,
      ].some((value) => (value || "").toLowerCase().includes(query));

      return { article, matchedBrands, matchedCategories, textMatch };
    })
    .filter((item) =>
      item.textMatch || item.matchedBrands.length || item.matchedCategories.length
    )
    .slice(0, 30)
    .map(({ article, matchedBrands }) => ({
      id: article.id,
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      featured_image: article.featured_image,
      featured_image_alt: article.featured_image_alt,
      published_at: article.published_at,
      categories: article.categories,
      brands: article.brands,
      matched_brands: matchedBrands.map(({ name, slug }) => ({ name, slug })),
    }));

  return NextResponse.json({ articles: results });
}
