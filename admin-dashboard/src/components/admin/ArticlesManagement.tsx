import { useCallback, useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  BookOpen,
  FileText,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Globe,
} from "lucide-react";
import {
  createArticle,
  deleteArticle,
  getAdminArticles,
  publishArticle,
  unpublishArticle,
  updateArticle,
} from "../../services/articleService";
import type {
  ArticleResponse,
  SaveArticleRequest,
} from "../../types/article";

type Language = "en" | "ar";

const emptyForm: SaveArticleRequest = {
  title: "",
  titleAr: "",
  slug: "",
  excerpt: "",
  excerptAr: "",
  content: "",
  contentAr: "",
  coverImageUrl: null,
  seoTitle: null,
  seoTitleAr: null,
  seoDescription: null,
  seoDescriptionAr: null,
};

function countWords(value: string): number {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function analyzeSeo(
  form: SaveArticleRequest,
  language: Language,
  keyword: string,
) {
  const title = language === "en" ? form.title : form.titleAr;
  const seoTitle =
    (language === "en" ? form.seoTitle : form.seoTitleAr) || title;
  const description =
    (language === "en"
      ? form.seoDescription
      : form.seoDescriptionAr) || "";
  const content =
    language === "en" ? form.content : form.contentAr;
  const normalizedKeyword = keyword.trim().toLowerCase();
  const slug = form.slug.toLowerCase();
  const plainText = content.replace(/[#*_[\]()>`-]/g, " ");
  const words = countWords(plainText);
  const headings = content.match(/^#{1,6}\s+.+$/gm) || [];
  const links = content.match(/\[[^\]]+\]\([^)]+\)/g) || [];
  const images = content.match(/!\[([^\]]*)\]\([^)]+\)/g) || [];
  const checks = [
    {
      label: "SEO title length (50�60 characters)",
      passed: seoTitle.length >= 50 && seoTitle.length <= 60,
    },
    {
      label: "Meta description length (120�160 characters)",
      passed: description.length >= 120 && description.length <= 160,
    },
    {
      label: "Focus keyword in title",
      passed:
        !!normalizedKeyword &&
        title.toLowerCase().includes(normalizedKeyword),
    },
    {
      label: "Focus keyword in meta description",
      passed:
        !!normalizedKeyword &&
        description.toLowerCase().includes(normalizedKeyword),
    },
    {
      label: "Focus keyword in URL slug",
      passed:
        !!normalizedKeyword &&
        slug.includes(normalizedKeyword.replace(/\s+/g, "-")),
    },
    {
      label: "Content has at least 300 words",
      passed: words >= 300,
    },
    {
      label: "Content includes a heading",
      passed: headings.length > 0,
    },
    {
      label: "Content includes an H2 heading",
      passed: /^##\s+.+$/m.test(content),
    },
    {
      label: "Cover image URL is provided",
      passed: !!form.coverImageUrl?.trim(),
    },
    {
      label: "Images in Markdown have alt text",
      passed: images.length > 0 && images.every((image) => {
        const alt = image.match(/^!\[([^\]]*)\]/)?.[1] || "";
        return alt.trim().length > 0;
      }),
    },
    {
      label: "Content includes at least one link",
      passed: links.length > 0,
    },
  ];
  const passed = checks.filter((check) => check.passed).length;
  return {
    checks,
    words,
    score: Math.round((passed / checks.length) * 100),
  };
}

function getSeoRecommendation(label: string): string {
  if (label.startsWith("SEO title length")) {
    return "Write a descriptive SEO title between 50 and 60 characters.";
  }
  if (label.startsWith("Meta description length")) {
    return "Add a compelling summary between 120 and 160 characters.";
  }
  if (label === "Focus keyword in title") {
    return "Include your focus keyword naturally in the article title.";
  }
  if (label === "Focus keyword in meta description") {
    return "Mention your focus keyword in the search description.";
  }
  if (label === "Focus keyword in URL slug") {
    return "Add the focus keyword to the article URL using hyphens.";
  }
  if (label === "Content has at least 300 words") {
    return "Expand the article with useful, relevant information. Aim for at least 300 words.";
  }
  if (label === "Content includes a heading") {
    return "Add a Markdown heading to organize your article.";
  }
  if (label === "Content includes an H2 heading") {
    return "Add at least one section heading using ##.";
  }
  if (label === "Cover image URL is provided") {
    return "Add a cover image URL to make the article more engaging.";
  }
  if (label === "Images in Markdown have alt text") {
    return "Add descriptive alt text to every Markdown image.";
  }
  if (label === "Content includes at least one link") {
    return "Include a relevant internal or external link.";
  }
  return "Review this item and improve the article.";
}
export default function ArticlesManagement() {
  const [articles, setArticles] = useState<ArticleResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<SaveArticleRequest>(emptyForm);
  const [language, setLanguage] = useState<Language>("en");
  const [keyword, setKeyword] = useState("");
  const [showForm, setShowForm] = useState(false);

  const loadArticles = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setArticles(await getAdminArticles());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load articles.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadArticles();
  }, [loadArticles]);

  const filteredArticles = useMemo(
    () =>
      articles.filter((article) => {
        const matchesSearch =
          `${article.title} ${article.titleAr} ${article.slug}`
            .toLowerCase()
            .includes(search.toLowerCase());
        const matchesStatus =
          statusFilter === "all" ||
          article.status.toLowerCase() === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [articles, search, statusFilter],
  );

  const analysis = useMemo(
    () => analyzeSeo(form, language, keyword),
    [form, language, keyword],
  );

  function updateField<K extends keyof SaveArticleRequest>(
    field: K,
    value: SaveArticleRequest[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function startCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setKeyword("");
    setLanguage("en");
    setShowForm(true);
    setNotice("");
    setError("");
  }

  function startEdit(article: ArticleResponse) {
    setEditingId(article.id);
    setForm({
      title: article.title,
      titleAr: article.titleAr,
      slug: article.slug,
      excerpt: article.excerpt,
      excerptAr: article.excerptAr,
      content: article.content,
      contentAr: article.contentAr,
      coverImageUrl: article.coverImageUrl || null,
      seoTitle: article.seoTitle || null,
      seoTitleAr: article.seoTitleAr || null,
      seoDescription: article.seoDescription || null,
      seoDescriptionAr: article.seoDescriptionAr || null,
    });
    setKeyword("");
    setLanguage("en");
    setShowForm(true);
    setNotice("");
    setError("");
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setKeyword("");
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !form.title.trim() ||
      !form.titleAr.trim() ||
      !form.slug.trim() ||
      !form.content.trim() ||
      !form.contentAr.trim()
    ) {
      setError("Complete both language titles, slug, and content.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    try {
      if (editingId) {
        await updateArticle(editingId, form);
        setNotice("Article updated successfully.");
      } else {
        await createArticle(form);
        setNotice("Article created successfully.");
      }
      closeForm();
      await loadArticles();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save article.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(article: ArticleResponse) {
    if (!window.confirm(`Delete "${article.title}"? This cannot be undone.`)) {
      return;
    }
    setError("");
    setNotice("");
    try {
      await deleteArticle(article.id);
      setNotice("Article deleted successfully.");
      await loadArticles();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete article.",
      );
    }
  }

  async function handlePublish(article: ArticleResponse) {
    setError("");
    setNotice("");
    try {
      if (article.status.toLowerCase() === "published") {
        await unpublishArticle(article.id);
        setNotice("Article moved to draft.");
      } else {
        await publishArticle(article.id);
        setNotice("Article published successfully.");
      }
      await loadArticles();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update article status.",
      );
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100";
  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";
  const activeField: {
    title: "title" | "titleAr";
    excerpt: "excerpt" | "excerptAr";
    content: "content" | "contentAr";
    seoTitle: "seoTitle" | "seoTitleAr";
    seoDescription: "seoDescription" | "seoDescriptionAr";
  } =
    language === "en"
      ? {
          title: "title",
          excerpt: "excerpt",
          content: "content",
          seoTitle: "seoTitle",
          seoDescription: "seoDescription",
        }
      : {
          title: "titleAr",
          excerpt: "excerptAr",
          content: "contentAr",
          seoTitle: "seoTitleAr",
          seoDescription: "seoDescriptionAr",
        };

  return (
    <div className="articles-studio space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Articles</h2>
          <p className="mt-1 text-sm text-slate-500">
            Create bilingual articles, manage publication, and review SEO.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void loadArticles()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={16} /> Refresh
          </button>
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <Plus size={16} /> New article
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {showForm ? (
        <form onSubmit={handleSave} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-slate-900">
              {editingId ? "Edit article" : "Create article"}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Close editor"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>URL slug *</label>
              <input
                className={inputClass}
                value={form.slug}
                onChange={(event) => updateField("slug", event.target.value)}
                placeholder="e.g. home-care-guide"
                required
              />
              <p className="mt-1 text-xs text-slate-500">
                Use lowercase words separated by hyphens.
              </p>
            </div>
            <div>
              <label className={labelClass}>Cover image URL</label>
              <input
                className={inputClass}
                type="url"
                value={form.coverImageUrl || ""}
                onChange={(event) =>
                  updateField("coverImageUrl", event.target.value || null)
                }
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${language === "en" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600"}`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage("ar")}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${language === "ar" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600"}`}
            >
              {"\u0627\u0644\u0639\u0631\u0628\u064a\u0629"}
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className={labelClass}>Article title *</label>
              <input
                className={inputClass}
                dir={language === "ar" ? "rtl" : "ltr"}
                value={form[activeField.title] || ""}
                onChange={(event) =>
                  updateField(activeField.title, event.target.value)
                }
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Excerpt</label>
              <textarea
                className={inputClass}
                rows={2}
                dir={language === "ar" ? "rtl" : "ltr"}
                value={form[activeField.excerpt] || ""}
                onChange={(event) =>
                  updateField(activeField.excerpt, event.target.value)
                }
              />
            </div>
            <div className="md:col-span-2">
  <label className={labelClass}>Article content *</label>

  <div className="grid gap-4 xl:grid-cols-2">
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
          Markdown editor
        </span>
        <span className="text-xs text-slate-400">
          {countWords(form[activeField.content] || "")} words
        </span>
      </div>

      <textarea
        className={`${inputClass} min-h-[420px] font-mono text-sm leading-7`}
        dir={language === "ar" ? "rtl" : "ltr"}
        value={form[activeField.content] || ""}
        onChange={(event) =>
          updateField(activeField.content, event.target.value)
        }
        placeholder={"## Section heading\n\nWrite your article in Markdown..."}
        required
      />

      <p className="mt-2 text-xs text-slate-500">
        Supports headings, paragraphs, lists, links, and images.
      </p>
    </div>

    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
          Live article preview
        </span>
        <span className="text-xs text-teal-700">Live</span>
      </div>

      <div
        dir={language === "ar" ? "rtl" : "ltr"}
        className="prose prose-slate min-h-[420px] max-w-none overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 text-sm leading-8"
      >
        {form.coverImageUrl && (
          <img
            src={form.coverImageUrl}
            alt={form[activeField.title] || "Article cover"}
            className="mb-6 h-48 w-full rounded-xl object-cover"
          />
        )}

        <h1>{form[activeField.title] || "Your article title"}</h1>

        {form[activeField.excerpt] && (
          <p className="text-slate-500">
            {form[activeField.excerpt]}
          </p>
        )}

        <ReactMarkdown>
          {form[activeField.content] || "Your article content will appear here..."}
        </ReactMarkdown>
      </div>
    </div>
  </div>
</div>
          </div>

          <section className="space-y-4 rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2">
              <Globe size={18} className="text-teal-700" />
              <h4 className="font-bold text-slate-900">SEO settings</h4>
            </div>
            <div>
              <label className={labelClass}>SEO title</label>
              <input
                className={inputClass}
                value={form[activeField.seoTitle] || ""}
                onChange={(event) =>
                  updateField(activeField.seoTitle, event.target.value || null)
                }
                maxLength={70}
              />
              <p className="mt-1 text-xs text-slate-500">
                {(form[activeField.seoTitle] || "").length}/60 recommended characters
              </p>
            </div>
            <div>
              <label className={labelClass}>Meta description</label>
              <textarea
                className={inputClass}
                rows={3}
                value={form[activeField.seoDescription] || ""}
                onChange={(event) =>
                  updateField(activeField.seoDescription, event.target.value || null)
                }
                maxLength={180}
              />
              <p className="mt-1 text-xs text-slate-500">
                {(form[activeField.seoDescription] || "").length}/160 recommended characters
              </p>
            </div>
            <div>
              <label className={labelClass}>Focus keyword (analysis only)</label>
              <input
                className={inputClass}
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="e.g. home nursing"
              />
            </div>
          </section>

          <section className="seo-studio-panel">
            <div className="seo-studio-heading">
              <div>
                <span className="seo-studio-eyebrow">CONTENT OPTIMIZATION</span>
                <h3>SEO performance</h3>
                <p>Improve how this article appears in search results.</p>
              </div>
              <span className="seo-studio-language">
                <Globe size={14} />
                {language === "en" ? "English analysis" : "Arabic analysis"}
              </span>
            </div>

            <div className="seo-studio-overview">
              <div className="seo-score-card">
                <div className="seo-score-ring">
                  <svg viewBox="0 0 36 36" role="img" aria-label={`SEO score ${analysis.score} out of 100`}>
                    <path
                      className="seo-score-track"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="seo-score-progress"
                      strokeDasharray={`${analysis.score}, 100`}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="seo-score-value">
                    <strong>{analysis.score}</strong>
                    <span>/100</span>
                  </div>
                </div>
                <div>
                  <span className="seo-score-caption">Overall SEO score</span>
                  <strong className="seo-score-status">
                    {analysis.score >= 80
                      ? "Looking strong"
                      : analysis.score >= 50
                        ? "Needs improvement"
                        : "Needs attention"}
                  </strong>
                  <p>
                    {analysis.checks.filter((check) => check.passed).length} of {analysis.checks.length} checks passed
                  </p>
                </div>
              </div>

              <div className="seo-metric-card">
                <span className="seo-metric-icon"><FileText size={18} /></span>
                <span className="seo-metric-label">Words in article</span>
                <strong>{analysis.words.toLocaleString()}</strong>
                <span className="seo-metric-footnote">Recommended: 300+</span>
              </div>

              <div className="seo-metric-card">
                <span className="seo-metric-icon"><CheckCircle2 size={18} /></span>
                <span className="seo-metric-label">Completed checks</span>
                <strong>{analysis.checks.filter((check) => check.passed).length}/{analysis.checks.length}</strong>
                <span className="seo-metric-footnote">Optimization criteria</span>
              </div>
            </div>

            <div className="seo-search-preview">
              <div className="seo-section-heading">
                <div>
                  <span className="seo-studio-eyebrow">SEARCH APPEARANCE</span>
                  <h4>Google search preview</h4>
                </div>
                <span className="seo-live-indicator"><span /> Live preview</span>
              </div>

              <div className="seo-google-result">
                <div className="seo-google-site">
                  <span className="seo-google-favicon">T</span>
                  <div>
                    <strong>Tamreed</strong>
                    <span>tamreed / articles / {form.slug || "your-article-slug"}</span>
                  </div>
                </div>
                <h5>
                  {form[activeField.seoTitle] || form[activeField.title] || "Your article title will appear here"}
                </h5>
                <p>
                  {form[activeField.seoDescription] || form[activeField.excerpt] || "Your meta description will appear here. Write a useful summary that encourages readers to visit your article."}
                </p>
              </div>

              <div className="seo-preview-counts">
                <span>
                  Title: {(form[activeField.seoTitle] || form[activeField.title] || "").length}/60 characters
                </span>
                <span>
                  Description: {(form[activeField.seoDescription] || "").length}/160 characters
                </span>
              </div>
            </div>

            <div className="seo-checks-section">
              <div className="seo-section-heading">
                <div>
                  <span className="seo-studio-eyebrow">OPTIMIZATION CHECKLIST</span>
                  <h4>Recommendations</h4>
                  <p>Complete these improvements to strengthen your article.</p>
                </div>
                <span className="seo-check-count">
                  {analysis.checks.filter((check) => !check.passed).length} remaining
                </span>
              </div>

              <div className="seo-checks-list">
                {analysis.checks.map((check) => (
                  <div
                    key={check.label}
                    className={`seo-check-item ${check.passed ? "is-passed" : "is-pending"}`}
                  >
                    <span className="seo-check-icon">
                      {check.passed
                        ? <CheckCircle2 size={19} />
                        : <AlertCircle size={19} />}
                    </span>
                    <div className="seo-check-copy">
                      <strong>{check.label}</strong>
                      {!check.passed && (
                        <p>{getSeoRecommendation(check.label)}</p>
                      )}
                    </div>
                    <span className="seo-check-status">
                      {check.passed ? "Passed" : "To improve"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="seo-keyword-footer">
              <div>
                <span className="seo-studio-eyebrow">FOCUS KEYWORD</span>
                <strong>{keyword.trim() || "No focus keyword entered"}</strong>
              </div>
              <span>
                {keyword.trim()
                  ? "Used for on-page content analysis"
                  : "Add a keyword above to enable keyword checks"}
              </span>
            </div>
          </section>
          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save article"}
            </button>
          </div>
        </form>
      ) : (
        <>
          <section className="articles-library-stats" aria-label="Article library overview">
            <div className="articles-stat-card">
              <span className="articles-stat-label">Total articles</span>
              <strong>{articles.length}</strong>
              <span className="articles-stat-note">Across both languages</span>
            </div>
            <div className="articles-stat-card">
              <span className="articles-stat-label">Published</span>
              <strong>{articles.filter((article) => article.status.toLowerCase() === "published").length}</strong>
              <span className="articles-stat-note">Live content</span>
            </div>
            <div className="articles-stat-card">
              <span className="articles-stat-label">Drafts</span>
              <strong>{articles.filter((article) => article.status.toLowerCase() !== "published").length}</strong>
              <span className="articles-stat-note">Work in progress</span>
            </div>
          </section>

          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className={`${inputClass} pl-10`}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search articles..."
              />
            </div>
            <select
              className={`${inputClass} w-auto min-w-[150px]`}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="draft">Drafts</option>
              <option value="published">Published</option>
            </select>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
              Loading articles...
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <BookOpen size={34} className="mx-auto mb-3 text-slate-300" />
              <p className="font-semibold text-slate-700">No articles found.</p>
              <p className="mt-1 text-sm text-slate-500">
                Create your first bilingual article to get started.
              </p>
            </div>
          ) : (
            <div className="articles-library-grid">
              {filteredArticles.map((article) => (
                <article key={article.id} className="articles-library-card">
                  <div className="articles-card-cover">
                    {article.coverImageUrl ? (
                      <img src={article.coverImageUrl} alt="" loading="lazy" />
                    ) : (
                      <div className="articles-card-placeholder">
                        <FileText size={30} />
                        <span>Article cover</span>
                      </div>
                    )}
                    <span className={`articles-card-status ${article.status.toLowerCase() === "published" ? "is-published" : "is-draft"}`}>
                      {article.status}
                    </span>
                  </div>

                  <div className="articles-card-content">
                    <div className="articles-card-language">
                      <Globe size={13} />
                      <span>English</span>
                      <span className="articles-language-divider">·</span>
                      <span>العربية</span>
                    </div>

                    <h3 className="articles-card-title">{article.title || "Untitled article"}</h3>
                    <p className="articles-card-title-ar" dir="rtl">
                      {article.titleAr || "بدون عنوان"}
                    </p>

                    <p className="articles-card-excerpt">
                      {article.excerpt || article.excerptAr || "No excerpt added yet."}
                    </p>

                    <div className="articles-card-meta">
                      <span>/{article.slug}</span>
                      <span>
                        Updated {new Date(article.updatedAtUtc).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="articles-card-actions">
                      <button
                        type="button"
                        onClick={() => startEdit(article)}
                        className="articles-card-edit"
                      >
                        <Pencil size={14} /> Edit article
                      </button>
                      <button
                        type="button"
                        onClick={() => void handlePublish(article)}
                        className="articles-card-publish"
                      >
                        {article.status.toLowerCase() === "published" ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(article)}
                        className="articles-card-delete"
                        aria-label="Delete article"
                        title="Delete article"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}





