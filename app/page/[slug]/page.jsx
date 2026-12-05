import { notFound } from "next/navigation";
import SiteChrome from "../../../components/SiteChrome";
import {
  getSiteSettings,
  getCategories,
  getPages,
  getSocialLinks,
  getPageBySlug,
} from "../../../lib/site";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const [page, settings] = await Promise.all([
    getPageBySlug(params.slug),
    getSiteSettings(),
  ]);

  const siteName = settings?.site_name || "THE INDEX";

  if (!page) return { title: `Page not found | ${siteName}` };

  return {
    title: page.meta_title || `${page.title} | ${siteName}`,
    description:
      page.meta_description ||
      settings?.meta_description ||
      settings?.blog_description ||
      settings?.tagline ||
      `Read ${page.title} on ${siteName}.`,
    alternates: { canonical: `/page/${page.slug}` },
    robots: page.no_index ? { index: false, follow: false } : undefined,
  };
}

export default async function CustomPage({ params }) {
  const [page, settings, categories, pages, socialLinks] = await Promise.all([
    getPageBySlug(params.slug),
    getSiteSettings(),
    getCategories(),
    getPages(),
    getSocialLinks(),
  ]);

  if (!page) notFound();

  return (
    <SiteChrome
      siteName={settings?.site_name || "THE INDEX"}
      description={settings?.blog_description || settings?.tagline || settings?.meta_description || ""}
      categories={categories}
      pages={pages}
      socialLinks={socialLinks}
    >
      <main className="article-page">
        <div className="container">
          <header className="article-header">
            <h1>{page.title}</h1>
          </header>
          <article
            className="article-content"
            dangerouslySetInnerHTML={{ __html: page.content_html || "" }}
          />
        </div>
      </main>
    </SiteChrome>
  );
}
