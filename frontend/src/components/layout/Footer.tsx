import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  HeartPulse,
  ArrowUpRight,
  ArrowUpLeft,
  Globe,
  Camera,
  PlayCircle,
  Briefcase,
  Music2,
} from "lucide-react";
import { Link } from "react-router-dom";

import { getServices } from "../../services/serviceService";
import type { ServiceResponse } from "../../types/service";
import {
  getPublicWebsiteSettings,
  type PublicWebsiteSettings,
} from "../../services/websiteSettingsService";

export default function Footer() {
  const { t, i18n } = useTranslation();

  const isArabic = i18n.language.startsWith("ar");
  const Arrow = isArabic ? ArrowUpLeft : ArrowUpRight;

  const [services, setServices] = useState<ServiceResponse[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState(false);

  const [websiteSettings, setWebsiteSettings] =
    useState<PublicWebsiteSettings | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadServices() {
      try {
        const response = await getServices();

        if (isMounted) {
          const activeServices = response.filter(
            (service) => service.status?.toLowerCase() === "active"
          );

          setServices(activeServices);
          setServicesError(false);
        }
      } catch (error) {
        console.error("Failed to load footer services:", error);

        if (isMounted) {
          setServicesError(true);
        }
      } finally {
        if (isMounted) {
          setServicesLoading(false);
        }
      }
    }

    loadServices();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadWebsiteSettings() {
      try {
        const settings = await getPublicWebsiteSettings();

        if (isMounted) {
          setWebsiteSettings(settings);
        }
      } catch (error) {
        console.error("Failed to load footer social links:", error);
      }
    }

    loadWebsiteSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  const socialLinks = [
    {
      name: "Facebook",
      url: websiteSettings?.facebookUrl,
      Icon: Globe,
    },
    {
      name: "Instagram",
      url: websiteSettings?.instagramUrl,
      Icon: Camera,
    },
    {
      name: "TikTok",
      url: websiteSettings?.tikTokUrl,
      Icon: Music2,
    },
    {
      name: "YouTube",
      url: websiteSettings?.youTubeUrl,
      Icon: PlayCircle,
    },
    {
      name: "LinkedIn",
      url: websiteSettings?.linkedInUrl,
      Icon: Briefcase,
    },
  ].filter(
    (social) =>
      typeof social.url === "string" &&
      /^https?:\/\/\S+$/i.test(social.url.trim())
  );

  return (
    <footer className="footer footer-editorial">
      <div className="container">
        <div className="footer-editorial-main">
          <div className="footer-editorial-brand">
            <Link to="/" className="brand brand-footer">
              <span className="brand-logo">
                <img src="/care-plus-logo.png" alt="Care Plus" />
              </span>

              <span className="brand-copy">
                <strong>{t("brand")}</strong>
                <small>{t("brandTagline")}</small>
              </span>
            </Link>

            <p>{t("footer.description")}</p>

            <a href="/#contact" className="footer-contact-link">
              {isArabic ? "تواصل مع فريقنا" : "Get in touch"}
              <Arrow size={16} />
            </a>

            {socialLinks.length > 0 && (
              <div className="footer-social-section">
                <h4>{isArabic ? "تابعنا" : "Follow us"}</h4>

                <div className="footer-social-links">
                  {socialLinks.map(({ name, url, Icon }) => (
                    <a
                      key={name}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-social-link"
                      aria-label={name}
                      title={name}
                    >
                      <Icon size={19} strokeWidth={1.8} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="footer-editorial-column">
            <h4>{t("footer.links")}</h4>

            <Link to="/">{t("nav.home")}</Link>
            <a href="/#services">{t("nav.services")}</a>
            <Link to="/about">{t("nav.about")}</Link>
            <Link to="/articles">
              {isArabic ? "المقالات" : "Articles"}
            </Link>
            <a href="/#process">{t("process.title")}</a>
            <a href="/#contact">{t("nav.contact")}</a>
          </div>

          <div className="footer-editorial-column">
            <h4>{isArabic ? "خدماتنا" : "Our services"}</h4>

            {servicesLoading && (
              <span>
                {isArabic ? "جارٍ تحميل الخدمات..." : "Loading services..."}
              </span>
            )}

            {servicesError && (
              <span>
                {isArabic
                  ? "تعذر تحميل الخدمات"
                  : "Unable to load services"}
              </span>
            )}

            {!servicesLoading &&
              !servicesError &&
              services.map((service) => {
                const serviceName = isArabic
                  ? service.titleAr ||
                    service.nameAr ||
                    service.title ||
                    service.name
                  : service.title ||
                    service.name ||
                    service.titleAr ||
                    service.nameAr;

                return (
                  <Link
                    to={`/services/${service.id}`}
                    key={service.id}
                  >
                    {serviceName}
                  </Link>
                );
              })}

            <a href="/#services">
              {isArabic ? "اكتشف جميع الخدمات" : "Discover all services"}
            </a>
          </div>

          <div className="footer-editorial-note">
            <span className="footer-editorial-icon">
              <HeartPulse size={27} />
            </span>

            <h3>{t("footer.tagline")}</h3>
            <p>{t("hero.note")}</p>

            <Link to="/login" className="footer-login-link">
              {isArabic ? "تسجيل الدخول" : "Sign in"}
              <Arrow size={16} />
            </Link>
          </div>
        </div>

        <div className="footer-editorial-bottom">
          <span>
            © {new Date().getFullYear()} Care Plus. {t("footer.rights")}
          </span>

          <a href="/#home">
            {isArabic ? "العودة إلى الأعلى ↑" : "Back to top ↑"}
          </a>
        </div>
      </div>
    </footer>
  );
}