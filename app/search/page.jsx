"use client";

import { useState } from "react";
import Link from "next/link";
import ArticleImage from "../../components/ArticleImage";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  async function searchArticles(event) {
    event.preventDefault();
    const value = query.trim();

    if (!value) {
      setResults([]);
      setSearched(false);
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(value)}`);
      if (!response.ok) throw new Error("Search request failed");
      const data = await response.json();
      setResults(data.articles || []);
    } catch (error) {
      console.error("Search failed:", error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="articles-section">
      <div className="container">
        <p className="hero-label">THE INDEX</p>
        <h1 className="section-heading">Search articles and brands</h1>

        <form
          onSubmit={searchArticles}
          role="search"
          style={{ display: "flex", gap: 10, marginBottom: 40 }}
        >
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search topics, companies and brands..."
            aria-label="Search articles, topics and brands"
            style={{
              flex: 1,
              minWidth: 0,
              padding: "14px 16px",
              border: "1px solid #ddd",
              borderRadius: 12,
            }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "14px 20px",
              border: 0,
              borderRadius: 12,
              background: "#111",
              color: "#fff",
              cursor: loading ? "wait" : "pointer",
            }}
          >
            Search
          </button>
        </form>

        {loading && <p role="status" style={{ color: "#666" }}>Searching...</p>}

        {!loading && searched && results.length === 0 && (
          <p style={{ color: "#666" }}>No matching articles found. Try another search.</p>
        )}

        {results.length > 0 && (
          <div className="article-grid">
            {results.map((article) => (
              <article className="article-card" key={article.id}>
                {article.featured_image ? (
                  <ArticleImage
                    src={article.featured_image}
                    alt={article.featured_image_alt || article.title}
                  />
                ) : (
                  <div className="article-image" aria-hidden="true" />
                )}

                {article.categories?.length > 0 && (
                  <div className="article-categories" style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                    marginBottom: 10,
                  }}>
                    {article.categories.map((category) => (
                      <Link
                        key={category.id || category.slug}
                        href={`/category/${category.slug}`}
                        className="article-category"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                )}

                {article.brands?.length > 0 && (
                  <div style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                    marginBottom: 10,
                  }}>
                    {article.brands.map((brand) => (
                      <Link
                        key={brand.slug}
                        href={`/brand/${brand.slug}`}
                        className="article-category"
                      >
                        {brand.name}
                      </Link>
                    ))}
                  </div>
                )}

                <h2>
                  <Link href={`/article/${article.slug}`}>{article.title}</Link>
                </h2>

                {article.excerpt && (
                  <p className="article-excerpt">{article.excerpt}</p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
