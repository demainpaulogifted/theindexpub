import { notFound } from "next/navigation";
import Link from "next/link";
import SiteChrome from "../../../components/SiteChrome";
import ArticleImage from "../../../components/ArticleImage";
import {
  getSiteSettings,
  getCategories,
  getPages,
  getSocialLinks,
} from "../../../lib/site";
import {
  getAllBrands,
  getArticlesByBrand,
} from "../../../lib/articles";

export const revalidate = 300;

export async function generateStaticParams() {
  const brands = await getAllBrands();
  return brands.map((brand) => ({ slug: brand.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [brands, articles] = await Promise.all([
    getAllBrands(),
    getArticlesByBrand(slug, 1),
  ]);

  const brand = brands.find((item) => item.slug === slug);
  if (!brand || !articles.length) return { title: "Brand | THE INDEX" };

  return {
    title: `${brand.name} | THE INDEX`,
    description: `News, analysis, stories and articles about ${brand.name} on THE INDEX.`,
    alternates: { canonical: `/brand/${brand.slug}` },
    openGraph: {
      title: `${brand.name} | THE INDEX`,
      description: `Explore articles about ${brand.name} on THE INDEX.`,
      type: "website",
    },
  };
}

export default async function BrandPage({ params }) {
  const { slug } = await params;

  const [
    settings,
    categories,
    pages,
    socialLinks,
    brands,
    articles,
  ] = await Promise.all([
    getSiteSettings(),
    getCategories(),
    getPages(),
    getSocialLinks(),
    getAllBrands(),
    getArticlesByBrand(slug),
  ]);

  const brand = brands.find((item) => item.slug === slug);
  if (!brand) notFound();

  return (
    <SiteChrome
      siteName={settings?.site_name || "THE INDEX"}
      description={settings?.blog_description || settings?.tagline || ""}
      categories={categories}
      pages={pages}
      socialLinks={socialLinks}
    >
      <main className="articles-section">
        <div className="container">
          <p className="hero-label">Brand discovery</p>
          <h1 className="section-heading">{brand.name}</h1>
          <p className="article-excerpt" style={{ marginBottom: 32 }}>
            Explore reporting, insights and stories related to {brand.name}.
          </p>

          {articles.length === 0 ? (
            <p>No published articles about this brand yet.</p>
          ) : (
            <div className="article-grid">
              {articles.map((article) => (
                <article className="article-card" key={article.id}>
                  {article.featured_image && (
                    <ArticleImage
                      src={article.featured_image}
                      alt={article.featured_image_alt || article.title}
                    />
                  )}

                  <div className="article-category">{brand.name}</div>
                  <h2>
                    <Link href={`/article/${article.slug}`}>
                      {article.title}
                    </Link>
                  </h2>
                  {article.excerpt && (
                    <p className="article-excerpt">{article.excerpt}</p>
                  )}
                  {article.published_at && (
                    <time className="article-date" dateTime={article.published_at}>
                      {new Date(article.published_at).toLocaleDateString()}
                    </time>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
    </SiteChrome>
  );
}
