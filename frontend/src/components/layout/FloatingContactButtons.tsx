import { useEffect, useState } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getWhatsAppUrl, normalizeContactNumber } from "../../config/contact";
import { getPublicWebsiteSettings } from "../../services/websiteSettingsService";

export default function FloatingContactButtons() {
  const { i18n } = useTranslation();

  const [phoneNumber, setPhoneNumber] = useState("");
  const [whatsAppNumber, setWhatsAppNumber] = useState("");

  const isArabic = i18n.language.startsWith("ar");

  useEffect(() => {
    let active = true;

    getPublicWebsiteSettings()
      .then((settings) => {
        if (!active) return;

        setPhoneNumber(settings.phoneNumber || "");
        setWhatsAppNumber(settings.whatsAppNumber || "");
      })
      .catch((error) => {
        console.error("Unable to load contact settings:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  const whatsappLabel = isArabic ? "واتساب" : "WhatsApp";
  const callLabel = isArabic ? "اتصل بنا" : "Call us";

  const normalizedPhone = normalizeContactNumber(phoneNumber);
  const normalizedWhatsApp = normalizeContactNumber(whatsAppNumber);

  if (!normalizedPhone && !normalizedWhatsApp) {
    return null;
  }

  return (
    <div
      className={`floating-contact-actions${isArabic ? " is-rtl" : ""}`}
      aria-label={isArabic ? "طرق التواصل" : "Contact options"}
    >
      {normalizedWhatsApp && (
        <a
          className="floating-contact-button floating-whatsapp"
          href={getWhatsAppUrl(whatsAppNumber, isArabic)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={whatsappLabel}
          title={whatsappLabel}
        >
          <MessageCircle size={21} />
          <span>{whatsappLabel}</span>
        </a>
      )}

      {normalizedPhone && (
        <a
          className="floating-contact-button floating-call"
          href={`tel:+${normalizedPhone}`}
          aria-label={callLabel}
          title={callLabel}
        >
          <Phone size={20} />
          <span>{callLabel}</span>
        </a>
      )}
    </div>
  );
}
