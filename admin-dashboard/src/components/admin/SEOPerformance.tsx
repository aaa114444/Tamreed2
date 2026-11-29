import { useRef, useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Gauge,
  Monitor,
  Search,
  Smartphone,
  TrendingUp,
  XCircle,
} from "lucide-react";

type Strategy = "mobile" | "desktop";

const PAGESPEED_CACHE_DURATION = 24 * 60 * 60 * 1000;
const PAGESPEED_CACHE_PREFIX = "tamreed-pagespeed-cache:";

interface LighthouseAudit {
  id?: string;
  title?: string;
  description?: string;
  displayValue?: string;
  numericValue?: number;
  score?: number | null;
  scoreDisplayMode?: string;
}

interface AuditReference {
  id: string;
  weight?: number;
}

interface LighthouseCategory {
  score?: number | null;
  title?: string;
  auditRefs?: AuditReference[];
}

interface FieldMetric {
  percentile?: number;
  category?: string;
}

interface PageSpeedResult {
  lighthouseResult?: {
    categories?: {
      performance?: LighthouseCategory;
      seo?: LighthouseCategory;
    };
    audits?: Record<string, LighthouseAudit>;
  };
  loadingExperience?: {
    metrics?: Record<string, FieldMetric>;
  };
}

const performanceMetrics = [
  { id: "largest-contentful-paint", label: "Largest Contentful Paint", short: "LCP" },
  { id: "first-contentful-paint", label: "First Contentful Paint", short: "FCP" },
  { id: "cumulative-layout-shift", label: "Cumulative Layout Shift", short: "CLS" },
  { id: "total-blocking-time", label: "Total Blocking Time", short: "TBT" },
  { id: "speed-index", label: "Speed Index", short: "SI" },
];

const seoAuditIds = [
  "document-title",
  "meta-description",
  "http-status-code",
  "crawlable-anchors",
  "robots-txt",
  "hreflang",
  "canonical",
  "structured-data",
  "is-crawlable",
  "link-text",
];

function scoreColor(score: number | null) {
  if (score === null) return "var(--seo-muted)";
  if (score >= 90) return "#16845b";
  if (score >= 50) return "#d18a25";
  return "#cf4c4c";
}

function scoreLabel(score: number | null, isArabic: boolean) {
  if (score === null) return isArabic ? "غير متاح" : "Not available";
  if (score >= 90) return isArabic ? "جيد" : "Good";
  if (score >= 50) return isArabic ? "يحتاج إلى تحسين" : "Needs improvement";
  return isArabic ? "ضعيف" : "Poor";
}

function ScoreCard({
  title,
  description,
  score,
  icon,
  isArabic,
}: {
  title: string;
  description: string;
  score: number | null;
  icon: React.ReactNode;
  isArabic: boolean;
}) {
  return (
    <div className="seo-dashboard-score-card">
      <div className="seo-dashboard-card-top">
        <span className="seo-dashboard-icon">{icon}</span>
        <span
          className="seo-dashboard-score"
          style={{ color: scoreColor(score) }}
        >
          {score === null ? "—" : score}
          <small>/100</small>
        </span>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="seo-dashboard-score-track">
        <span
          style={{
            width: score === null ? "0%" : `${score}%`,
            background: scoreColor(score),
          }}
        />
      </div>
      <span
        className="seo-dashboard-score-label"
        style={{ color: scoreColor(score) }}
      >
        {scoreLabel(score, isArabic)}
      </span>
    </div>
  );
}

export default function SEOPerformance({
  isArabic,
}: {
  isArabic: boolean;
}) {
  const [url, setUrl] = useState("https://tamreed2-bu6l.vercel.app");
  const [strategy, setStrategy] = useState<Strategy>("mobile");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<PageSpeedResult | null>(null);
  const requestInProgress = useRef(false);

  const analyze = async () => {
    if (requestInProgress.current) return;

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(url.trim());

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        throw new Error("Invalid protocol");
      }
    } catch {
      setError(
        isArabic
          ? "يرجى إدخال رابط صحيح يبدأ بـ https:// أو http://"
          : "Enter a valid URL beginning with https:// or http://."
      );
      return;
    }

    const cacheKey =
      PAGESPEED_CACHE_PREFIX +
      encodeURIComponent(`${parsedUrl.toString()}|${strategy}`);

    requestInProgress.current = true;
    setLoading(true);
    setError("");

    try {
      // Reuse a successful report for 24 hours.
      try {
        const cachedValue = localStorage.getItem(cacheKey);

        if (cachedValue) {
          const cached = JSON.parse(cachedValue) as {
            timestamp?: number;
            result?: PageSpeedResult;
          };

          if (
            typeof cached.timestamp === "number" &&
            Date.now() - cached.timestamp < PAGESPEED_CACHE_DURATION &&
            cached.result?.lighthouseResult?.categories
          ) {
            setResult(cached.result);
            return;
          }

          localStorage.removeItem(cacheKey);
        }
      } catch {
        // Continue with a fresh request if browser storage is unavailable.
      }

      const endpoint = new URL(
        "https://www.googleapis.com/pagespeedonline/v5/runPagespeed"
      );

      endpoint.searchParams.set("url", parsedUrl.toString());
      endpoint.searchParams.set("strategy", strategy);
      endpoint.searchParams.append("category", "performance");
      endpoint.searchParams.append("category", "seo");

      const response = await fetch(endpoint.toString());

      if (!response.ok) {
        const details = await response.json().catch(() => null);

        throw new Error(
          details?.error?.message ||
            `PageSpeed API returned HTTP ${response.status}`
        );
      }

      const data = (await response.json()) as PageSpeedResult;

      if (!data.lighthouseResult?.categories) {
        throw new Error("Google did not return a Lighthouse report.");
      }

      setResult(data);

      // Cache successful reports only.
      try {
        localStorage.setItem(
          cacheKey,
          JSON.stringify({
            timestamp: Date.now(),
            result: data,
          })
        );
      } catch {
        // A storage failure must not invalidate a successful report.
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "";

      const quotaExceeded = /quota|daily limit|rate limit/i.test(message);

      setError(
        quotaExceeded
          ? isArabic
            ? "تم تجاوز الحصة اليومية لواجهة Google PageSpeed. يمكنك استخدام تقرير محفوظ أو المحاولة بعد تجديد الحصة."
            : "Google PageSpeed's daily API quota has been exceeded. You can use a cached report or try again after the quota resets."
          : message ||
            (isArabic
              ? "تعذر تحليل الموقع. حاول مرة أخرى."
              : "Unable to analyze the website. Please try again.")
      );
    } finally {
      requestInProgress.current = false;
      setLoading(false);
    }
  };

  const lighthouse = result?.lighthouseResult;
  const audits = lighthouse?.audits;

  const performanceScore =
    typeof lighthouse?.categories?.performance?.score === "number"
      ? Math.round(lighthouse.categories.performance.score * 100)
      : null;

  const seoScore =
    typeof lighthouse?.categories?.seo?.score === "number"
      ? Math.round(lighthouse.categories.seo.score * 100)
      : null;

  const seoReferences = lighthouse?.categories?.seo?.auditRefs ?? [];
  const selectedSeoAudits = seoReferences.length
    ? seoReferences
        .map((reference) => ({
          id: reference.id,
          audit: audits?.[reference.id],
        }))
        .filter(
          (item) =>
            item.audit &&
            item.audit.scoreDisplayMode !== "notApplicable" &&
            item.audit.scoreDisplayMode !== "manual" &&
            item.audit.scoreDisplayMode !== "informative"
        )
    : seoAuditIds
        .map((id) => ({ id, audit: audits?.[id] }))
        .filter((item) => item.audit);

  const failedAudits = selectedSeoAudits.filter(
    (item) =>
      typeof item.audit?.score === "number" && item.audit.score < 1
  );

  const passedAudits = selectedSeoAudits.filter(
    (item) =>
      typeof item.audit?.score === "number" && item.audit.score >= 1
  );

  const fieldMetrics = result?.loadingExperience?.metrics;

  const inpValue = fieldMetrics?.INTERACTION_TO_NEXT_PAINT?.percentile;
  const lcpFieldValue = fieldMetrics?.LARGEST_CONTENTFUL_PAINT_MS?.percentile;
  const clsFieldValue = fieldMetrics?.CUMULATIVE_LAYOUT_SHIFT_SCORE?.percentile;

  const metricValue = (id: string) => {
    const audit = audits?.[id];
    return audit?.displayValue ??
      (typeof audit?.numericValue === "number"
        ? audit.numericValue.toFixed(2)
        : "—");
  };

  const t = {
    intro: isArabic
      ? "راقب ظهور موقع تمريض وأداءه التقني من خلال تقارير Google Lighthouse."
      : "Monitor Tamreed's search visibility and technical performance with Google Lighthouse reports.",
    analyzer: isArabic ? "تحليل الموقع" : "Website analysis",
    websiteUrl: isArabic ? "رابط الموقع" : "Website URL",
    device: isArabic ? "جهاز الاختبار" : "Test device",
    mobile: isArabic ? "الهاتف المحمول" : "Mobile",
    desktop: isArabic ? "سطح المكتب" : "Desktop",
    analyze: isArabic ? "ابدأ التحليل" : "Run analysis",
    analyzing: isArabic ? "جارٍ تحليل الموقع..." : "Analyzing website...",
    overview: isArabic ? "نظرة عامة" : "Overview",
    performance: isArabic ? "الأداء" : "Performance",
    seo: isArabic ? "تحسين محركات البحث" : "Search engine optimization",
    performanceDescription: isArabic
      ? "نتيجة الأداء التقني للموقع"
      : "Technical performance score",
    seoDescription: isArabic
      ? "نتيجة فحوصات تحسين محركات البحث"
      : "Search engine optimization score",
    metrics: isArabic ? "مقاييس الأداء" : "Performance metrics",
    audit: isArabic ? "فحوصات SEO" : "SEO audit checks",
    recommendations: isArabic ? "التوصيات" : "Recommendations",
    passed: isArabic ? "اجتاز الفحص" : "Passed",
    needsWork: isArabic ? "يحتاج إلى تحسين" : "Needs attention",
    noAudit: isArabic
      ? "لم يتم إرجاع فحوصات SEO لهذا التقرير."
      : "No SEO audit checks were returned in this report.",
    noIssues: isArabic
      ? "لم يتم العثور على فحوصات SEO فاشلة."
      : "No failed SEO checks were found in this report.",
    empty: isArabic
      ? "أدخل رابط الموقع واختر الجهاز ثم ابدأ التحليل لعرض النتائج الحقيقية."
      : "Enter a website URL, choose a device, and run an analysis to see real Google results.",
    dataNote: isArabic
      ? "النتائج مأخوذة من اختبار Lighthouse الحالي. قد تختلف النتائج بين الاختبارات. بعض بيانات المستخدمين الفعلية لا تتوفر لكل المواقع."
      : "Results come from the current Lighthouse test. Scores may vary between runs. Real-user field data is not available for every website.",
    fieldData: isArabic ? "بيانات المستخدمين الفعلية" : "Real-user field data",
    labData: isArabic ? "بيانات الاختبار المعملي" : "Lighthouse lab data",
    noValue: isArabic ? "غير متاح" : "Not available",
  };

  return (
    <div className="seo-performance" dir={isArabic ? "rtl" : "ltr"}>
      <div className="admin-welcome seo-dashboard-welcome">
        <div>
          <span className="admin-eyebrow">
            TAMREED / {isArabic ? "تحليل الموقع" : "WEBSITE INSIGHTS"}
          </span>
          <h2>{isArabic ? "SEO والأداء" : "SEO & Performance"}</h2>
          <p>{t.intro}</p>
        </div>
        <div className="seo-dashboard-welcome-icon">
          <Gauge size={28} />
        </div>
      </div>

      <section className="admin-panel seo-dashboard-analyzer">
        <div className="seo-dashboard-section-heading">
          <div>
            <span className="admin-eyebrow">
              {isArabic ? "أداة التحليل" : "ANALYSIS TOOL"}
            </span>
            <h3>{t.analyzer}</h3>
          </div>
          <Search size={22} />
        </div>

        <label htmlFor="seo-website-url">{t.websiteUrl}</label>
        <input
          id="seo-website-url"
          type="url"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://example.com"
          className="seo-dashboard-url-input"
        />

        <div className="seo-dashboard-controls">
          <div>
            <span className="seo-dashboard-control-label">{t.device}</span>
            <div className="seo-dashboard-device-options">
              <button
                type="button"
                className={strategy === "mobile" ? "active" : ""}
                onClick={() => setStrategy("mobile")}
              >
                <Smartphone size={17} />
                {t.mobile}
              </button>
              <button
                type="button"
                className={strategy === "desktop" ? "active" : ""}
                onClick={() => setStrategy("desktop")}
              >
                <Monitor size={17} />
                {t.desktop}
              </button>
            </div>
          </div>

          <button
            type="button"
            className="admin-primary-button seo-dashboard-analyze-button"
            onClick={analyze}
            disabled={loading}
          >
            <Search size={17} />
            {loading ? t.analyzing : t.analyze}
          </button>
        </div>
      </section>

      {error && (
        <div className="seo-dashboard-error" role="alert">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {!result && !error && !loading && (
        <div className="seo-dashboard-empty">
          <Gauge size={36} />
          <p>{t.empty}</p>
        </div>
      )}

      {loading && (
        <div className="seo-dashboard-empty">
          <Activity size={30} />
          <p>{t.analyzing}</p>
        </div>
      )}

      {result && (
        <>
          <section className="seo-dashboard-results-heading">
            <div>
              <span className="admin-eyebrow">
                {isArabic ? "نتائج التقرير" : "REPORT RESULTS"}
              </span>
              <h3>{t.overview}</h3>
              <p>
                {url} · {strategy === "mobile" ? t.mobile : t.desktop}
              </p>
            </div>
            <span className="seo-dashboard-live-label">
              <span />
              {isArabic ? "تقرير Google" : "Google report"}
            </span>
          </section>

          <div className="admin-stats-grid seo-dashboard-score-grid">
            <ScoreCard
              title={t.performance}
              description={t.performanceDescription}
              score={performanceScore}
              icon={<Gauge size={21} />}
              isArabic={isArabic}
            />
            <ScoreCard
              title={t.seo}
              description={t.seoDescription}
              score={seoScore}
              icon={<TrendingUp size={21} />}
              isArabic={isArabic}
            />
            <div className="seo-dashboard-summary-card">
              <span className="seo-dashboard-icon">
                <CheckCircle2 size={21} />
              </span>
              <strong>{passedAudits.length}</strong>
              <h3>{t.passed}</h3>
              <p>{isArabic ? "فحوصات ناجحة" : "SEO checks passed"}</p>
            </div>
            <div className="seo-dashboard-summary-card warning">
              <span className="seo-dashboard-icon">
                <AlertCircle size={21} />
              </span>
              <strong>{failedAudits.length}</strong>
              <h3>{t.needsWork}</h3>
              <p>{isArabic ? "فحوصات تحتاج إلى مراجعة" : "SEO checks to review"}</p>
            </div>
          </div>

          <section className="admin-panel seo-dashboard-results-panel">
            <div className="seo-dashboard-section-heading">
              <div>
                <span className="admin-eyebrow">
                  {isArabic ? "المؤشرات التقنية" : "TECHNICAL INDICATORS"}
                </span>
                <h3>{t.metrics}</h3>
              </div>
              <Activity size={22} />
            </div>

            <div className="seo-dashboard-metrics-grid">
              {performanceMetrics.map((metric) => (
                <div className="seo-dashboard-metric" key={metric.id}>
                  <span>{metric.short}</span>
                  <strong>{metricValue(metric.id)}</strong>
                  <small>{metric.label}</small>
                </div>
              ))}
              <div className="seo-dashboard-metric">
                <span>INP</span>
                <strong>
                  {typeof inpValue === "number" ? `${inpValue} ms` : t.noValue}
                </strong>
                <small>
                  {t.fieldData}
                </small>
              </div>
            </div>

            <div className="seo-dashboard-field-note">
              {t.labData}: LCP {metricValue("largest-contentful-paint")} · CLS{" "}
              {metricValue("cumulative-layout-shift")}
              {(typeof lcpFieldValue === "number" ||
                typeof clsFieldValue === "number") && (
                <>
                  {" · "}
                  {t.fieldData}:{" "}
                  {typeof lcpFieldValue === "number"
                    ? `LCP ${lcpFieldValue} ms`
                    : ""}
                  {typeof clsFieldValue === "number"
                    ? ` CLS ${clsFieldValue}`
                    : ""}
                </>
              )}
            </div>
          </section>

          <section className="admin-panel seo-dashboard-results-panel">
            <div className="seo-dashboard-section-heading">
              <div>
                <span className="admin-eyebrow">
                  {isArabic ? "مراجعة محركات البحث" : "SEARCH VISIBILITY"}
                </span>
                <h3>{t.audit}</h3>
              </div>
              <Search size={22} />
            </div>

            {selectedSeoAudits.length === 0 ? (
              <p className="seo-dashboard-no-audits">{t.noAudit}</p>
            ) : (
              <div className="seo-dashboard-audit-list">
                {selectedSeoAudits.map(({ id, audit }) => {
                  const passed =
                    typeof audit?.score === "number" && audit.score >= 1;

                  return (
                    <div className="seo-dashboard-audit-row" key={id}>
                      <span
                        className={`seo-dashboard-audit-icon ${
                          passed ? "passed" : "failed"
                        }`}
                      >
                        {passed ? (
                          <CheckCircle2 size={18} />
                        ) : (
                          <XCircle size={18} />
                        )}
                      </span>
                      <div>
                        <strong>{audit?.title ?? id}</strong>
                        {audit?.description && (
                          <p>{audit.description.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")}</p>
                        )}
                      </div>
                      <span
                        className={`seo-dashboard-audit-status ${
                          passed ? "passed" : "failed"
                        }`}
                      >
                        {passed
                          ? isArabic
                            ? "ناجح"
                            : "Passed"
                          : isArabic
                            ? "يحتاج إلى تحسين"
                            : "Review"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="admin-panel seo-dashboard-results-panel">
            <div className="seo-dashboard-section-heading">
              <div>
                <span className="admin-eyebrow">
                  {isArabic ? "خطوات مقترحة" : "NEXT STEPS"}
                </span>
                <h3>{t.recommendations}</h3>
              </div>
              <TrendingUp size={22} />
            </div>

            {failedAudits.length === 0 ? (
              <p className="seo-dashboard-no-audits">{t.noIssues}</p>
            ) : (
              <div className="seo-dashboard-recommendations">
                {failedAudits.map(({ id, audit }) => (
                  <div className="seo-dashboard-recommendation" key={id}>
                    <AlertCircle size={18} />
                    <div>
                      <strong>{audit?.title ?? id}</strong>
                      <p>
                        {audit?.description
                          ? audit.description.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
                          : isArabic
                            ? "راجع هذا الفحص في تقرير Lighthouse لمعرفة التفاصيل."
                            : "Review this Lighthouse audit for details on how to improve it."}
                      </p>
                    </div>
                    {audit?.displayValue && (
                      <span>{audit.displayValue}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <p className="seo-dashboard-data-note">{t.dataNote}</p>
        </>
      )}
    </div>
  );
}

