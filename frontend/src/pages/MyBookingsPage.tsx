import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  HeartPulse,
  RefreshCw,
  CalendarDays,
  MapPin,
  FileText,
  ClipboardList,
  Clock3,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import { getMyBookings } from "../services/bookingService";
import { getServices } from "../services/serviceService";

import type { BookingResponse } from "../types/booking";
import type { ServiceResponse } from "../types/service";

export default function MyBookingsPage() {
  const { t, i18n } = useTranslation();

  const isArabic = i18n.language.startsWith("ar");
  const BackArrow = isArabic ? ArrowRight : ArrowLeft;

  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [services, setServices] = useState<ServiceResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadBookings = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const [bookingResult, serviceResult] = await Promise.allSettled([
        getMyBookings(),
        getServices(),
      ]);

      if (bookingResult.status === "rejected") {
        throw bookingResult.reason;
      }

      setBookings(bookingResult.value);

      setServices(
        serviceResult.status === "fulfilled"
          ? serviceResult.value
          : []
      );

      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t("myBookings.error")
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  function getServiceName(serviceId: string): string {
    return (
      services.find((service) => service.id === serviceId)?.name ??
      (isArabic ? "خدمة غير معروفة" : "Unknown service")
    );
  }

  function formatDate(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en-EG", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  }

  function getStatusLabel(status: string): string {
    const normalized = status.toLowerCase();

    const labels: Record<string, { en: string; ar: string }> = {
      pending: { en: "Pending", ar: "قيد الانتظار" },
      confirmed: { en: "Confirmed", ar: "تم التأكيد" },
      inprogress: { en: "In progress", ar: "جارٍ التنفيذ" },
      completed: { en: "Completed", ar: "مكتمل" },
      cancelled: { en: "Cancelled", ar: "ملغي" },
    };

    const label = labels[normalized];

    return label ? (isArabic ? label.ar : label.en) : status;
  }

  function getStatusClass(status: string): string {
    const normalized = status.toLowerCase();

    if (normalized === "confirmed") return "confirmed";
    if (normalized === "completed") return "completed";
    if (normalized === "cancelled") return "cancelled";
    if (normalized === "inprogress") return "in-progress";

    return "pending";
  }

  const bookingCount = bookings.length;

  return (
    <main
      className="my-bookings-page"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <div className="my-bookings-container">
        <div className="my-bookings-topbar">
          <Link to="/" className="my-bookings-brand">
            <span className="my-bookings-brand-icon">
              <HeartPulse size={25} strokeWidth={2.2} />
            </span>

            <span className="my-bookings-brand-copy">
              <strong>{t("brand")}</strong>
              <small>{t("brandTagline")}</small>
            </span>
          </Link>

          <Link to="/" className="my-bookings-back-link">
            <BackArrow size={17} />
            <span>{t("auth.backHome")}</span>
          </Link>
        </div>

        <section className="my-bookings-hero">
          <div className="my-bookings-hero-copy">
            <span className="my-bookings-eyebrow">
              <span className="my-bookings-eyebrow-dot" />
              {isArabic ? "بوابة العملاء" : "CUSTOMER PORTAL"}
            </span>

            <h1>{t("myBookings.title")}</h1>

            <p>{t("myBookings.description")}</p>
          </div>

          <div className="my-bookings-summary">
            <div className="my-bookings-summary-icon">
              <ClipboardList size={23} />
            </div>

            <div className="my-bookings-summary-copy">
              <span>
                {isArabic ? "إجمالي الحجوزات" : "TOTAL BOOKINGS"}
              </span>

              <strong>{bookingCount}</strong>

              <small>
                {isArabic
                  ? "حجوزاتك المسجلة"
                  : "Your submitted bookings"}
              </small>
            </div>
          </div>
        </section>

        <section className="my-bookings-content">
          <div className="my-bookings-section-heading">
            <div>
              <h2>
                {isArabic ? "حجوزاتك" : "Your appointments"}
              </h2>

              <p>
                {isArabic
                  ? "تابع تفاصيل ومواعيد طلبات الحجز الخاصة بك."
                  : "Review the details and schedules of your bookings."}
              </p>
            </div>

            <button
              type="button"
              className="my-bookings-refresh"
              onClick={() => void loadBookings(true)}
              disabled={loading || refreshing}
              aria-label={isArabic ? "تحديث الحجوزات" : "Refresh bookings"}
            >
              <RefreshCw
                size={17}
                className={refreshing ? "my-bookings-spinning" : ""}
              />

              <span>
                {refreshing
                  ? (isArabic ? "جارٍ التحديث..." : "Refreshing...")
                  : (isArabic ? "تحديث الحجوزات" : "Refresh bookings")}
              </span>
            </button>
          </div>

          {loading && (
            <div className="my-bookings-state" role="status">
              <span className="my-bookings-loader" />
              <p>{t("myBookings.loading")}</p>
            </div>
          )}

          {error && !loading && (
            <div className="my-bookings-error" role="alert">
              <div className="my-bookings-error-copy">
                <strong>
                  {isArabic ? "تعذر تحميل الحجوزات" : "We couldn't load your bookings"}
                </strong>
                <p>{error}</p>
              </div>

              <button
                type="button"
                onClick={() => void loadBookings(true)}
                disabled={refreshing}
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "my-bookings-spinning" : ""}
                />
                {isArabic ? "إعادة المحاولة" : "Try again"}
              </button>
            </div>
          )}

          {!loading && !error && bookings.length === 0 && (
            <div className="my-bookings-empty">
              <div className="my-bookings-empty-icon">
                <CalendarDays size={34} />
              </div>

              <h3>
                {isArabic ? "لا توجد حجوزات حتى الآن" : "No bookings yet"}
              </h3>

              <p>{t("myBookings.empty")}</p>

              <Link
                to="/#services"
                className="my-bookings-primary-link"
              >
                {t("myBookings.viewServices")}
                <BackArrow size={17} />
              </Link>
            </div>
          )}

          {!loading && !error && bookings.length > 0 && (
            <div className="my-bookings-list">
              {bookings.map((booking, index) => {
                const address = [
                  booking.street,
                  booking.buildingNumber,
                  booking.apartmentNumber,
                  booking.district,
                  booking.city,
                ]
                  .filter(Boolean)
                  .join(", ");

                return (
                  <article
                    className="my-bookings-card"
                    key={booking.id}
                  >
                    <div className="my-bookings-card-top">
                      <div className="my-bookings-card-title">
                        <span className="my-bookings-card-number">
                          {isArabic
                            ? `الحجز ${index + 1}`
                            : `BOOKING ${String(index + 1).padStart(2, "0")}`}
                        </span>

                        <h3>{getServiceName(booking.serviceId)}</h3>
                      </div>

                      <span
                        className={`my-bookings-status my-bookings-status-${getStatusClass(booking.status)}`}
                      >
                        <span className="my-bookings-status-dot" />
                        {getStatusLabel(booking.status)}
                      </span>
                    </div>

                    <div className="my-bookings-card-divider" />

                    <div className="my-bookings-details">
                      <div className="my-bookings-detail">
                        <span className="my-bookings-detail-icon">
                          <CalendarDays size={19} />
                        </span>

                        <div>
                          <span className="my-bookings-detail-label">
                            {t("myBookings.date")}
                          </span>

                          <strong>{formatDate(booking.scheduledAtUtc)}</strong>
                        </div>
                      </div>

                      <div className="my-bookings-detail">
                        <span className="my-bookings-detail-icon">
                          <MapPin size={19} />
                        </span>

                        <div>
                          <span className="my-bookings-detail-label">
                            {t("myBookings.address")}
                          </span>

                          <strong>
                            {address || (isArabic ? "لم يتم تحديد العنوان" : "No address provided")}
                          </strong>
                        </div>
                      </div>

                      {booking.notes && (
                        <div className="my-bookings-detail my-bookings-detail-notes">
                          <span className="my-bookings-detail-icon">
                            <FileText size={19} />
                          </span>

                          <div>
                            <span className="my-bookings-detail-label">
                              {t("myBookings.notes")}
                            </span>

                            <strong>{booking.notes}</strong>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!loading && !error && bookings.length > 0 && (
            <div className="my-bookings-bottom">
              <div className="my-bookings-bottom-icon">
                <Clock3 size={19} />
              </div>

              <p>
                {isArabic
                  ? "يمكنك العودة إلى هذه الصفحة في أي وقت لمتابعة حجوزاتك."
                  : "You can return to this page anytime to review your bookings."}
              </p>

              <Link to="/#services">
                {isArabic ? "استكشف الخدمات" : "Explore services"}
                <BackArrow size={15} />
              </Link>
            </div>
          )}
        </section>

        <footer className="my-bookings-footer">
          <span>{t("brand")} · {isArabic ? "رعايتك تهمنا" : "Your care matters"}</span>
          <Link to="/">{isArabic ? "الصفحة الرئيسية" : "Home"}</Link>
        </footer>
      </div>
    </main>
  );
}