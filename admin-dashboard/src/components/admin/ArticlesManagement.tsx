import { useCallback, useEffect, useMemo, useState } from "react";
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
  MoreVertical,
} from "lucide-react";
import {
  createArticle,
  deleteArticle,
  getAdminArticles,
  publishArticle,
  unpublishArticle,
  updateArticle,
  uploadArticleCoverImage,
} from "../../services/articleService";
import { resolveApiUrl } from "../../services/apiClient";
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
  focusKeyword: null,
  focusKeywordAr: null,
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
      label: "SEO title length (50?60 characters)",
      passed: seoTitle.length >= 50 && seoTitle.length <= 60,
    },
    {
      label: "Meta description length (120?160 characters)",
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
      label: "Cover image is uploaded",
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

function getLocalizedSeoText(text: string, language: Language): string {
  if (language === "en") return text;

  const translations: Record<string, string> = {
    "SEO title length (50?60 characters)": "طول عنوان SEO (من 50 إلى 60 حرفًا)",
    "Meta description length (120?160 characters)": "طول الوصف التعريفي (من 120 إلى 160 حرفًا)",
    "Focus keyword in title": "الكلمة المفتاحية في العنوان",
    "Focus keyword in meta description": "الكلمة المفتاحية في الوصف التعريفي",
    "Focus keyword in URL slug": "الكلمة المفتاحية في رابط المقال",
    "Content has at least 300 words": "المحتوى يحتوي على 300 كلمة على الأقل",
    "Content includes a heading": "المحتوى يحتوي على عنوان رئيسي",
    "Content includes an H2 heading": "المحتوى يحتوي على عنوان فرعي H2",
    "Cover image is uploaded": "تم رفع الصورة الرئيسية",
    "Images in Markdown have alt text": "جميع الصور تحتوي على نص بديل",
    "Content includes at least one link": "المحتوى يحتوي على رابط واحد على الأقل",
    "Write a descriptive SEO title between 50 and 60 characters.": "اكتب عنوان SEO واضحًا يتراوح بين 50 و60 حرفًا.",
    "Add a compelling summary between 120 and 160 characters.": "أضف وصفًا جذابًا يتراوح بين 120 و160 حرفًا.",
    "Include your focus keyword naturally in the article title.": "أضف الكلمة المفتاحية بشكل طبيعي إلى عنوان المقال.",
    "Mention your focus keyword in the search description.": "استخدم الكلمة المفتاحية في الوصف الذي يظهر في نتائج البحث.",
    "Add the focus keyword to the article URL using hyphens.": "أضف الكلمة المفتاحية إلى رابط المقال مع استخدام الشرطات بين الكلمات.",
    "Expand the article with useful, relevant information. Aim for at least 300 words.": "أضف معلومات مفيدة وذات صلة، واجعل المقال يحتوي على 300 كلمة على الأقل.",
    "Add a Markdown heading to organize your article.": "أضف عنوانًا باستخدام تنسيق Markdown لتنظيم المقال.",
    "Add at least one section heading using ##.": "أضف عنوانًا فرعيًا واحدًا على الأقل باستخدام ##.",
    "Upload a cover image to make the article more engaging.": "ارفع صورة رئيسية تجعل المقال أكثر جاذبية.",
    "Add descriptive alt text to every Markdown image.": "أضف نصًا بديلًا وصفيًا لكل صورة في المقال.",
    "Include a relevant internal or external link.": "أضف رابطًا داخليًا أو خارجيًا ذا صلة بالمحتوى.",
    "Review this item and improve the article.": "راجع هذه النقطة وحسّن محتوى المقال.",
    "Overall SEO score": "نتيجة تحسين محركات البحث",
    "Looking strong": "أداء ممتاز",
    "Needs improvement": "يحتاج إلى تحسين",
    "Needs attention": "يحتاج إلى مراجعة",
    "Words in article": "عدد كلمات المقال",
    "Recommended: 300+": "الموصى به: 300 كلمة أو أكثر",
    "Completed checks": "الفحوصات المكتملة",
    "Optimization criteria": "معايير التحسين",
    "SEARCH APPEARANCE": "مظهر المقال في نتائج البحث",
    "Google search preview": "معاينة نتيجة بحث Google",
    "Live preview": "معاينة مباشرة",
    "OPTIMIZATION CHECKLIST": "قائمة تحسين المقال",
    "Recommendations": "التوصيات",
    "Complete these improvements to strengthen your article.": "أكمل التحسينات التالية لرفع جودة المقال.",
    "remaining": "متبقية",
    "Passed": "مكتمل",
    "To improve": "يحتاج إلى تحسين",
    "FOCUS KEYWORD": "الكلمة المفتاحية الرئيسية",
    "No focus keyword entered": "لم تتم إضافة كلمة مفتاحية",
    "Used for on-page content analysis": "تُستخدم لتحليل محتوى المقال",
    "Add a keyword above to enable keyword checks": "أضف كلمة مفتاحية لتفعيل فحوصات الكلمات المفتاحية",
    "Your article title will appear here": "سيظهر عنوان المقال هنا",
    "Your meta description will appear here. Write a useful summary that encourages readers to visit your article.": "سيظهر الوصف التعريفي هنا. اكتب ملخصًا مفيدًا يشجع القراء على زيارة المقال.",
  };

  return translations[text] || text;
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
  if (label === "Cover image is uploaded") {
    return "Upload a cover image to make the article more engaging.";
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
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<SaveArticleRequest>(emptyForm);
  const [language, setLanguage] = useState<Language>("en");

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
    () => analyzeSeo(form, language, language === "en" ? form.focusKeyword || "" : form.focusKeywordAr || ""),
    [form, language],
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
      focusKeyword: article.focusKeyword || null,
      focusKeywordAr: article.focusKeywordAr || null,
    });

    setLanguage("en");
    setShowForm(true);
    setNotice("");
    setError("");
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);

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
    focusKeyword: "focusKeyword" | "focusKeywordAr";
  } =
    language === "en"
      ? {
          title: "title",
          excerpt: "excerpt",
          content: "content",
          seoTitle: "seoTitle",
          seoDescription: "seoDescription",
          focusKeyword: "focusKeyword",
        }
      : {
          title: "titleAr",
          excerpt: "excerptAr",
          content: "contentAr",
          seoTitle: "seoTitleAr",
          seoDescription: "seoDescriptionAr",
          focusKeyword: "focusKeywordAr",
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
              <label className={labelClass}>Cover image</label>
              <input
                className={inputClass}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploadingImage}
                onChange={async (event) => {
                  const input = event.currentTarget;
                  const file = input.files?.[0];
                  if (!file) return;

                  if (file.size > 5 * 1024 * 1024) {
                    setError("Image size must not exceed 5 MB.");
                    input.value = "";
                    return;
                  }

                  setError("");
                  setNotice("");
                  setUploadingImage(true);

                  try {
                    const imageUrl = await uploadArticleCoverImage(file);
                    updateField("coverImageUrl", imageUrl);
                    setNotice("Cover image uploaded successfully.");
                  } catch (err) {
                    setError(
                      err instanceof Error
                        ? err.message
                        : "Unable to upload cover image."
                    );
                  } finally {
                    setUploadingImage(false);
                    input.value = "";
                  }
                }}
              />
              <p className="mt-1 text-xs text-slate-500">
                JPG, PNG, or WebP. Maximum size: 5 MB.
                {uploadingImage ? " Uploading..." : ""}
              </p>
              {form.coverImageUrl && (
                <div className="mt-3">
                  <img
                    src={resolveApiUrl(form.coverImageUrl)}
                    alt="Article cover preview"
                    className="h-36 w-full rounded-xl object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => updateField("coverImageUrl", null)}
                    className="mt-2 text-sm font-semibold text-red-600 hover:text-red-700"
                  >
                    Remove cover image
                  </button>
                </div>
              )}
            </div>
          </div>

          <section className="space-y-5">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Article content</h3>
              <p className="mt-1 text-sm text-slate-500">
                Complete both language versions. Both will be saved together.
              </p>
            </div>

            <div className="grid gap-5 xl:grid-cols-2">
              <div className="space-y-4 rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900">English</h4>
                  <span className="text-xs font-semibold text-slate-500">EN</span>
                </div>

                <div>
                  <label className={labelClass}>Article title (English) *</label>
                  <input
                    className={inputClass}
                    dir="ltr"
                    value={form.title}
                    onChange={(event) => updateField("title", event.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Excerpt (English)</label>
                  <textarea
                    className={inputClass}
                    rows={3}
                    dir="ltr"
                    value={form.excerpt}
                    onChange={(event) => updateField("excerpt", event.target.value)}
                  />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className={labelClass}>Article content (English) *</label>
                    <span className="text-xs text-slate-400">
                      {countWords(form.content)} words
                    </span>
                  </div>
                  <textarea
                    className={`${inputClass} min-h-[420px] font-mono text-sm leading-7`}
                    dir="ltr"
                    value={form.content}
                    onChange={(event) => updateField("content", event.target.value)}
                    placeholder={"## Section heading\n\nWrite your English article in Markdown..."}
                    required
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Supports headings, paragraphs, lists, links, and images.
                  </p>
                </div>
              </div>

              <div className="space-y-4 rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900">العربية</h4>
                  <span className="text-xs font-semibold text-slate-500">AR</span>
                </div>

                <div>
                  <label className={labelClass}>عنوان المقال (بالعربية) *</label>
                  <input
                    className={inputClass}
                    dir="rtl"
                    value={form.titleAr}
                    onChange={(event) => updateField("titleAr", event.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>المقدمة المختصرة (بالعربية)</label>
                  <textarea
                    className={inputClass}
                    rows={3}
                    dir="rtl"
                    value={form.excerptAr}
                    onChange={(event) => updateField("excerptAr", event.target.value)}
                  />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className={labelClass}>محتوى المقال (بالعربية) *</label>
                    <span className="text-xs text-slate-400">
                      {countWords(form.contentAr)} كلمة
                    </span>
                  </div>
                  <textarea
                    className={`${inputClass} min-h-[420px] text-sm leading-7`}
                    dir="rtl"
                    value={form.contentAr}
                    onChange={(event) => updateField("contentAr", event.target.value)}
                    placeholder={"## عنوان القسم\n\nاكتب محتوى المقال بصيغة Markdown..."}
                    required
                  />
                  <p className="mt-2 text-xs text-slate-500" dir="rtl">
                    يدعم العناوين والفقرات والقوائم والروابط والصور.
                  </p>
                </div>
              </div>
            </div>
          </section>
          <section className="seo-studio">
            <div className="seo-studio-header">
              <div>
                <span className="seo-studio-eyebrow">SEO STUDIO</span>
                <h3>Search optimization</h3>
              </div>
              <span className="seo-studio-language">
                <Globe size={14} />
                {language === "en" ? "English analysis" : "Arabic analysis"}
              </span>
            </div>

            <div className="space-y-5">
              <div className="space-y-4 rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900" dir="rtl">العربية</h4>
                  <span className="text-xs font-semibold text-slate-500">AR</span>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700" dir="rtl">عنوان SEO (بالعربية)</label>
                  <input className={inputClass} dir="rtl" value={form.seoTitleAr || ""} onChange={(event) => updateField("seoTitleAr", event.target.value || null)} placeholder="أدخل عنوان SEO" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700" dir="rtl">وصف محركات البحث (بالعربية)</label>
                  <textarea className={inputClass} rows={3} dir="rtl" value={form.seoDescriptionAr || ""} onChange={(event) => updateField("seoDescriptionAr", event.target.value || null)} placeholder="اكتب وصفًا مناسبًا لمحركات البحث" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700" dir="rtl">الكلمة المفتاحية (بالعربية)</label>
                  <input className={inputClass} dir="rtl" value={form.focusKeywordAr || ""} onChange={(event) => updateField("focusKeywordAr", event.target.value || null)} placeholder="أدخل الكلمة المفتاحية الرئيسية" />
                  <p className="mt-1 text-xs text-slate-500" dir="rtl">تُستخدم في قائمة فحص تحسين محركات البحث.</p>
                </div>
              </div>

              <div className="space-y-4 rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900">English</h4>
                  <span className="text-xs font-semibold text-slate-500">EN</span>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">SEO title (English)</label>
                  <input className={inputClass} dir="ltr" value={form.seoTitle || ""} onChange={(event) => updateField("seoTitle", event.target.value || null)} placeholder="Enter your SEO title" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Meta description (English)</label>
                  <textarea className={inputClass} rows={3} dir="ltr" value={form.seoDescription || ""} onChange={(event) => updateField("seoDescription", event.target.value || null)} placeholder="Write a useful search description" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Focus keyword (English)</label>
                  <input className={inputClass} dir="ltr" value={form.focusKeyword || ""} onChange={(event) => updateField("focusKeyword", event.target.value || null)} placeholder="Enter the main search phrase" />
                  <p className="mt-1 text-xs text-slate-500">Used by the on-page SEO checklist.</p>
                </div>
              </div>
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
                  <span className="seo-score-caption">{getLocalizedSeoText("Overall SEO score", language)}</span>
                  <strong className="seo-score-status">
                    {analysis.score >= 80
                      ? getLocalizedSeoText("Looking strong", language)
                      : analysis.score >= 50
                        ? getLocalizedSeoText("Needs improvement", language)
                        : getLocalizedSeoText("Needs attention", language)}
                  </strong>
                  <p>
                    {analysis.checks.filter((check) => check.passed).length} of {analysis.checks.length} checks passed
                  </p>
                </div>
              </div>

              <div className="seo-metric-card">
                <span className="seo-metric-icon"><FileText size={18} /></span>
                <span className="seo-metric-label">{getLocalizedSeoText("Words in article", language)}</span>
                <strong>{analysis.words.toLocaleString()}</strong>
                <span className="seo-metric-footnote">{getLocalizedSeoText("Recommended: 300+", language)}</span>
              </div>

              <div className="seo-metric-card">
                <span className="seo-metric-icon"><CheckCircle2 size={18} /></span>
                <span className="seo-metric-label">{getLocalizedSeoText("Completed checks", language)}</span>
                <strong>{analysis.checks.filter((check) => check.passed).length}/{analysis.checks.length}</strong>
                <span className="seo-metric-footnote">{getLocalizedSeoText("Optimization criteria", language)}</span>
              </div>
            </div>

            <div className="seo-search-preview">
              <div className="seo-section-heading">
                <div>
                  <span className="seo-studio-eyebrow">{getLocalizedSeoText("SEARCH APPEARANCE", language)}</span>
                  <h4>{getLocalizedSeoText("Google search preview", language)}</h4>
                </div>
                <span className="seo-live-indicator"><span /> {getLocalizedSeoText("Live preview", language)}</span>
              </div>

              <div className="seo-google-result" dir={language === "ar" ? "rtl" : "ltr"}>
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
                  <span className="seo-studio-eyebrow">{getLocalizedSeoText("OPTIMIZATION CHECKLIST", language)}</span>
                  <h4>{getLocalizedSeoText("Recommendations", language)}</h4>
                  <p>{getLocalizedSeoText("Complete these improvements to strengthen your article.", language)}</p>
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
                      <strong>{getLocalizedSeoText(check.label, language)}</strong>
                      {!check.passed && (
                        <p>{getLocalizedSeoText(getSeoRecommendation(check.label), language)}</p>
                      )}
                    </div>
                    <span className="seo-check-status">
                      {getLocalizedSeoText(check.passed ? "Passed" : "To improve", language)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="seo-keyword-footer">
              <div>
                <span className="seo-studio-eyebrow">{getLocalizedSeoText("FOCUS KEYWORD", language)}</span>
                <strong>{(form[activeField.focusKeyword] || "").trim() || getLocalizedSeoText("No focus keyword entered", language)}</strong>
              </div>
              <span>
                {(form[activeField.focusKeyword] || "").trim()
                  ? getLocalizedSeoText("Used for on-page content analysis", language)
                  : getLocalizedSeoText("Add a keyword above to enable keyword checks", language)}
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

          <div className="articles-library-toolbar">
            <div className="articles-search-field">
              <Search
                size={19}
                className="articles-search-icon"
                aria-hidden="true"
              />

              <input
                className="articles-search-input"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by article title or URL..."
                aria-label="Search articles by title or URL"
              />

              {search && (
                <button
                  type="button"
                  className="articles-search-clear"
                  onClick={() => setSearch("")}
                  aria-label="Clear article search"
                  title="Clear search"
                >
                  <X size={17} />
                </button>
              )}
            </div>

            <label className="articles-status-filter">
              <span>Publication status</span>
              <select
                className="articles-status-select"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter articles by publication status"
              >
                <option value="all">All statuses</option>
                <option value="draft">Drafts</option>
                <option value="published">Published</option>
              </select>
            </label>

            <div className="articles-results-count" aria-live="polite">
              <strong>{filteredArticles.length}</strong>
              <span>
                {filteredArticles.length === 1 ? "article" : "articles"}
                {" "}shown
              </span>
            </div>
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
                        <div className="articles-compact-table-wrap">
              <table className="articles-compact-table">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Slug</th>
                    <th>Status</th>
                    <th>Last updated</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredArticles.map((article) => (
                    <tr key={article.id}>
                      <td>
                        <div className="articles-table-primary">
                          {article.coverImageUrl ? (
                            <img
                              src={resolveApiUrl(article.coverImageUrl)}
                              alt=""
                              loading="lazy"
                            />
                          ) : (
                            <span className="articles-table-placeholder">
                              <FileText size={17} />
                            </span>
                          )}
                          <div>
                            <strong>{article.title || "Untitled article"}</strong>
                            <span dir="rtl">{article.titleAr || "—"}</span>
                          </div>
                        </div>
                      </td>
                      <td><span className="articles-table-slug">/{article.slug}</span></td>
                      <td>
                        <span className={`articles-card-status ${article.status.toLowerCase() === "published" ? "is-published" : "is-draft"}`}>
                          {article.status}
                        </span>
                      </td>
                      <td>{new Date(article.updatedAtUtc).toLocaleDateString()}</td>
                      <td>
                        <div className="admin-row-menu">
                          <button type="button" className="admin-row-menu-trigger"
                            aria-label="Article actions" title="Actions"
                            popoverTarget={`article-actions-${article.id}`}>
                            <MoreVertical size={18} />
                          </button>
                          <div id={`article-actions-${article.id}`} className="admin-row-menu-panel" popover="auto">
                            <button type="button" popoverTarget={`article-actions-${article.id}`} popoverTargetAction="hide"
                              onClick={() => startEdit(article)}>
                              <Pencil size={14} /> Edit article
                            </button>
                            <button type="button" popoverTarget={`article-actions-${article.id}`} popoverTargetAction="hide"
                              onClick={() => void handlePublish(article)}>
                              {article.status.toLowerCase() === "published" ? "Unpublish" : "Publish"}
                            </button>
                            <button type="button" className="is-danger"
                              popoverTarget={`article-actions-${article.id}`} popoverTargetAction="hide"
                              onClick={() => void handleDelete(article)}>
                              <Trash2 size={14} /> Delete
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}


