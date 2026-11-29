import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function SeoManager() {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();

  useEffect(() => {
    const isArabic = i18n.language === "ar";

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

    // These detail pages manage their own dynamic SEO metadata.
    if (isService || isArticleDetail) return;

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

    let descriptionTag = document.querySelector(
      'meta[name="description"]'
    ) as HTMLMetaElement | null;

    if (!descriptionTag) {
      descriptionTag = document.createElement("meta");
      descriptionTag.name = "description";
      document.head.appendChild(descriptionTag);
    }

    descriptionTag.content = description;

    let robotsTag = document.querySelector(
      'meta[name="robots"]'
    ) as HTMLMetaElement | null;

    if (!robotsTag) {
      robotsTag = document.createElement("meta");
      robotsTag.name = "robots";
      document.head.appendChild(robotsTag);
    }

    robotsTag.content = isPrivate
      ? "noindex, nofollow"
      : "index, follow";
  }, [pathname, i18n.language]);

  return null;
}
