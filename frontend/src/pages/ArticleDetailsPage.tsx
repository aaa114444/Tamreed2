import { resolveApiUrl } from "../services/apiClient";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  BookOpen,
} from "lucide-react";

import TopStrip from "../components/layout/TopStrip";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import FloatingContactButtons from "../components/layout/FloatingContactButtons";

import { getPublishedArticle } from "../services/articleService";
import type { ArticleResponse } from "../types/article";

function setMetaTag(
  attribute: "name" | "property",
  key: string,
  content: string
) {
  let tag = document.head.querySelector(
    `meta[${attribute}="${key}"]`
  ) as HTMLMetaElement | null;

  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }

  tag.content = content;
}

function setCanonical(url: string) {
  let link = document.head.querySelector(
    'link[rel="canonical"]'
  ) as HTMLLinkElement | null;

  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }

  link.href = url;
}

export default function ArticleDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { i18n } = useTranslation();
  const isArabic = i18n.language.startsWith("ar");

  const [article, setArticle] = useState<ArticleResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadArticle() {
      if (!slug) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(false);
        setNotFound(false);
        setArticle(null);

        const result = await getPublishedArticle(slug);

        if (active) {
          setArticle(result);
        }
      } catch (requestError) {
        if (!active) return;

        setArticle(null);

        if (
          typeof requestError === "object" &&
          requestError !== null &&
          "status" in requestError &&
          (requestError as { status: number }).status === 404
        ) {
          setNotFound(true);
        } else {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadArticle();

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!article) return;

    const title = isArabic
      ? article.seoTitleAr || article.titleAr || article.title
      : article.seoTitle || article.title;

    const description = isArabic
      ? article.seoDescriptionAr || article.excerptAr || article.excerpt
      : article.seoDescription || article.excerpt;

    const canonicalUrl =
      `${window.location.origin}/articles/${encodeURIComponent(article.slug)}`;

    const imageUrl = article.coverImageUrl
      ? resolveApiUrl(article.coverImageUrl)
      : `${window.location.origin}/care-plus-logo.png`;

    document.title = title;

    setMetaTag("name", "description", description);
    setMetaTag("name", "robots", "index, follow");

    setMetaTag("property", "og:type", "article");
    setMetaTag("property", "og:title", title);
    setMetaTag("property", "og:description", description);
    setMetaTag("property", "og:url", canonicalUrl);
    setMetaTag("property", "og:image", imageUrl);

    setMetaTag("name", "twitter:card", "summary_large_image");
    setMetaTag("name", "twitter:title", title);
    setMetaTag("name", "twitter:description", description);
    setMetaTag("name", "twitter:image", imageUrl);

    setCanonical(canonicalUrl);
  }, [article, isArabic]);

  const formatDate = (value: string) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  };

  const title = article
    ? isArabic
      ? article.titleAr || article.title
      : article.title
    : "";

  const content = article
    ? isArabic
      ? article.contentAr || article.content
      : article.content
    : "";

  const excerpt = article
    ? isArabic
      ? article.excerptAr || article.excerpt
      : article.excerpt
    : "";

  const backArrow = isArabic
    ? <ArrowRight size={17} />
    : <ArrowLeft size={17} />;

  return (
    <div className="site-shell">
      <TopStrip />
      <Header />

      <main
        className="article-details-page"
        dir={isArabic ? "rtl" : "ltr"}
      >
        <div className="container article-details-container">
          <Link to="/articles" className="article-back-link">
            {backArrow}
            {isArabic ? "العودة إلى المقالات" : "Back to articles"}
          </Link>

          {loading && (
            <div className="articles-state">
              {isArabic ? "جارٍ تحميل المقال..." : "Loading article..."}
            </div>
          )}

          {!loading && notFound && (
            <div className="articles-state">
              <BookOpen size={38} />
              <h1>
                {isArabic ? "المقال غير موجود" : "Article not found"}
              </h1>
              <p>
                {isArabic
                  ? "قد يكون هذا المقال غير منشور أو لم يعد متاحًا."
                  : "This article may be unpublished or is no longer available."}
              </p>
              <Link to="/articles" className="button button-dark">
                {isArabic ? "تصفح المقالات" : "Browse articles"}
              </Link>
            </div>
          )}

          {!loading && error && (
            <div className="articles-state articles-error">
              <h1>
                {isArabic
                  ? "تعذر تحميل هذا المقال"
                  : "Unable to load this article"}
              </h1>
              <p>
                {isArabic
                  ? "يرجى المحاولة مرة أخرى لاحقًا."
                  : "Please try again later."}
              </p>
              <Link to="/articles" className="button button-dark">
                {isArabic ? "العودة إلى المقالات" : "Back to articles"}
              </Link>
            </div>
          )}

          {!loading && !error && !notFound && article && (
            <article className="article-detail">
              <header className="article-detail-header">
                <span className="articles-eyebrow">
                  <BookOpen size={16} />
                  {isArabic
                    ? "مكتبة كير بلس الصحية"
                    : "CARE PLUS HEALTH LIBRARY"}
                </span>

                <h1>{title}</h1>

                {excerpt && (
                  <p className="article-detail-excerpt">
                    {excerpt}
                  </p>
                )}

                {(article.publishedAtUtc || article.createdAtUtc) && (
                  <div className="article-detail-date">
                    <CalendarDays size={16} />
                    {formatDate(
                      article.publishedAtUtc || article.createdAtUtc
                    )}
                  </div>
                )}
              </header>

              {article.coverImageUrl && (
                <div className="article-detail-cover">
                  <img src={resolveApiUrl(article.coverImageUrl)} alt={title} />

                  <span className="article-image-watermark">
                    <img src="/care-plus-logo.png" alt="Care Plus" />
                  </span>
                </div>
              )}

              <div className="article-detail-content article-markdown">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {content}
                </ReactMarkdown>
              </div>

              <div className="article-detail-footer">
                <Link to="/articles" className="article-read-more">
                  {backArrow}
                  {isArabic
                    ? "اكتشف المزيد من المقالات"
                    : "Explore more articles"}
                </Link>
              </div>
            </article>
          )}
        </div>
      </main>

      <Footer />
      <FloatingContactButtons />
    </div>
  );
}
