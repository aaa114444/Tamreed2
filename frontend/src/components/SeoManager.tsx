import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

const SITE_URL = "https://tamreed2-bu6l.vercel.app";

export default function SeoManager() {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();

  useEffect(() => {
    const isArabic = i18n.language.toLowerCase().startsWith("ar");

    const privateRoutes = [
      "/login",
      "/register",
      "/booking",
      "/my-bookings",
      "/admin",
    ];

    const isPrivate = privateRoutes.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    );

    const isService = pathname.startsWith("/services/");
    const isArticleDetail = pathname.startsWith("/articles/");

    // Detail pages manage their own dynamic SEO metadata.
    if (isService || isArticleDetail) {
      return;
    }

    let title = isArabic
      ? "تمريض | رعاية صحية منزلية"
      : "Tamreed | Professional Home Healthcare";

    let description = isArabic
      ? "تمريض تقدم خدمات الرعاية الصحية المنزلية باهتمام واحترافية، لتصلك الرعاية حتى باب بيتك."
      : "Tamreed brings compassionate, professional home healthcare services directly to your doorstep. Discover home nursing, physiotherapy, and personalized care.";

    if (pathname === "/articles") {
      title = isArabic
        ? "المقالات والنصائح الصحية | تمريض"
        : "Health Articles & Insights | Tamreed";

      description = isArabic
        ? "اكتشف مقالات ونصائح صحية موثوقة حول الرعاية المنزلية والصحة والعافية من تمريض."
        : "Explore helpful health articles, expert insights, and practical advice about home healthcare, wellness, and patient care.";
    } else if (pathname === "/login") {
      title = isArabic ? "تسجيل الدخول | تمريض" : "Login | Tamreed";
    } else if (pathname === "/register") {
      title = isArabic ? "إنشاء حساب | تمريض" : "Create Account | Tamreed";
    } else if (pathname === "/booking") {
      title = isArabic ? "حجز خدمة | تمريض" : "Book a Service | Tamreed";
    } else if (pathname === "/my-bookings") {
      title = isArabic ? "حجوزاتي | تمريض" : "My Bookings | Tamreed";
    } else if (pathname === "/admin") {
      title = isArabic ? "لوحة الإدارة | تمريض" : "Admin Dashboard | Tamreed";
    }

    document.title = title;

    document.documentElement.lang = isArabic ? "ar" : "en";
    document.documentElement.dir = isArabic ? "rtl" : "ltr";

    const setMeta = (
      selector: string,
      attribute: "name" | "property",
      key: string,
      value: string
    ) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);

      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }

      element.content = value;
    };

    const canonicalPath =
      pathname === "/" ? "/" : pathname.replace(/\/+$/, "");

    const canonicalUrl = `${SITE_URL}${canonicalPath}`;

    let canonical =
      document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }

    canonical.href = canonicalUrl;

    setMeta('meta[name="description"]', "name", "description", description);

    setMeta(
      'meta[name="robots"]',
      "name",
      "robots",
      isPrivate ? "noindex, nofollow" : "index, follow"
    );

    setMeta('meta[property="og:type"]', "property", "og:type", "website");
    setMeta('meta[property="og:site_name"]', "property", "og:site_name", "Tamreed");
    setMeta('meta[property="og:title"]', "property", "og:title", title);
    setMeta(
      'meta[property="og:description"]',
      "property",
      "og:description",
      description
    );
    setMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);

    setMeta(
      'meta[name="twitter:card"]',
      "name",
      "twitter:card",
      "summary_large_image"
    );
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
    setMeta(
      'meta[name="twitter:description"]',
      "name",
      "twitter:description",
      description
    );
  }, [pathname, i18n.language]);

  return null;
}