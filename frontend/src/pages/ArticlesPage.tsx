import { resolveApiUrl } from "../services/apiClient";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowUpLeft, ArrowUpRight, BookOpen, CalendarDays } from "lucide-react";

import TopStrip from "../components/layout/TopStrip";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import FloatingContactButtons from "../components/layout/FloatingContactButtons";

import { getPublishedArticles } from "../services/articleService";
import type { ArticleResponse } from "../types/article";

export default function ArticlesPage() {
  const { i18n } = useTranslation();
  const isArabic = i18n.language.startsWith("ar");
  const Arrow = isArabic ? ArrowUpLeft : ArrowUpRight;

  const [articles, setArticles] = useState<ArticleResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadArticles() {
      try {
        setLoading(true);
        setError(false);

        const result = await getPublishedArticles();

        if (active) {
          setArticles(Array.isArray(result) ? result : []);
        }
      } catch {
        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadArticles();

    return () => {
      active = false;
    };
  }, []);

  const formatDate = (value: string) => {
    if (!value) return "";

    return new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(value));
  };

  return (
    <div className="site-shell">
      <TopStrip />
      <Header />

      <main className="articles-page" dir={isArabic ? "rtl" : "ltr"}>
        <section className="articles-hero">
          <div className="container">
            <span className="articles-eyebrow">
              <BookOpen size={16} />
              {isArabic ? "مكتبة كير بلس الصحية" : "CARE PLUS HEALTH LIBRARY"}
            </span>

            <h1>
              {isArabic ? "معلومات صحية لحياة أفضل" : "Health insights for better living"}
            </h1>

            <p>
              {isArabic
                ? "اكتشف مقالات مفيدة ونصائح عملية ومعلومات صحية لك ولعائلتك."
                : "Explore helpful articles, practical advice, and healthcare insights for you and your family."}
            </p>
          </div>
        </section>

        <section className="articles-content">
          <div className="container">
            {loading && (
              <div className="articles-state">
                {isArabic ? "جارٍ تحميل المقالات..." : "Loading articles..."}
              </div>
            )}

            {!loading && error && (
              <div className="articles-state articles-error">
                <h2>
                  {isArabic
                    ? "تعذر تحميل المقالات"
                    : "Unable to load articles"}
                </h2>
                <p>
                  {isArabic
                    ? "يرجى المحاولة مرة أخرى لاحقًا."
                    : "Please try again later."}
                </p>
                <button
                  className="button button-dark"
                  onClick={() => window.location.reload()}
                >
                  {isArabic ? "إعادة المحاولة" : "Try again"}
                </button>
              </div>
            )}

            {!loading && !error && articles.length === 0 && (
              <div className="articles-state">
                <BookOpen size={34} />
                <h2>
                  {isArabic
                    ? "لا توجد مقالات منشورة حتى الآن"
                    : "No articles published yet"}
                </h2>
                <p>
                  {isArabic
                    ? "ستظهر المقالات الجديدة هنا قريبًا."
                    : "New articles will appear here soon."}
                </p>
              </div>
            )}

            {!loading && !error && articles.length > 0 && (
              <div className="articles-grid">
                {articles.map((article) => {
                  const title = isArabic
                    ? article.titleAr || article.title
                    : article.title;

                  const excerpt = isArabic
                    ? article.excerptAr || article.excerpt
                    : article.excerpt;

                  const publishedDate =
                    article.publishedAtUtc || article.createdAtUtc;

                  return (
                    <article className="article-card" key={article.id}>
                      <Link
                        to={`/articles/${encodeURIComponent(article.slug)}`}
                        className="article-card-image"
                        aria-label={title}
                      >
                        {article.coverImageUrl ? (
                          <img
                            src={resolveApiUrl(article.coverImageUrl)}
                            alt={title}
                            loading="lazy"
                          />
                        ) : (
                          <div className="article-image-placeholder">
                            <BookOpen size={42} />
                          </div>
                        )}

                        <span className="article-image-watermark">
                          <img src="/care-plus-logo.png" alt="Care Plus" />
                        </span>
                      </Link>

                      <div className="article-card-body">
                        {publishedDate && (
                          <span className="article-date">
                            <CalendarDays size={14} />
                            {formatDate(publishedDate)}
                          </span>
                        )}

                        <h2>
                          <Link
                            to={`/articles/${encodeURIComponent(article.slug)}`}
                          >
                            {title}
                          </Link>
                        </h2>

                        {excerpt && <p>{excerpt}</p>}

                        <Link
                          to={`/articles/${encodeURIComponent(article.slug)}`}
                          className="article-read-more"
                        >
                          {isArabic ? "اقرأ المقال" : "Read article"}
                          <Arrow size={16} />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
      <FloatingContactButtons />
    </div>
  );
}
