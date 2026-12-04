import { useEffect, useState } from "react";
import { CheckCircle2, RefreshCw, Save, Upload } from "lucide-react";
import {
  getWebsiteSettings,
  updateWebsiteSettings,
  uploadHomepageHeroImage,
  type WebsiteSettings,
} from "../../services/websiteSettingsService";
import { resolveApiUrl } from "../../services/apiClient";
import "./WebsiteSettingsManagement.css";

interface Props {
  isArabic: boolean;
}

const emptySettings: WebsiteSettings = {
  phoneNumber: "",
  whatsAppNumber: "",
  facebookUrl: "",
  instagramUrl: "",
  tikTokUrl: "",
  youTubeUrl: "",
  linkedInUrl: "",
  homeHeroImageUrl: null,
};

export default function WebsiteSettingsManagement({ isArabic }: Props) {
  const [settings, setSettings] = useState<WebsiteSettings>(emptySettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const labels = isArabic
    ? {
        title: "إعدادات الموقع",
        description: "إدارة بيانات التواصل وروابط التواصل الاجتماعي الظاهرة على الموقع.",
        contact: "بيانات التواصل",
        heroImage: "صورة الصفحة الرئيسية",
        uploadImage: "رفع صورة",
        uploadingImage: "جارٍ رفع الصورة...",
        imageHelp: "اختر صورة PNG أو JPG أو WebP بحجم أقصى 5 ميجابايت.",
        phone: "رقم الهاتف",
        whatsapp: "رقم واتساب",
        social: "روابط التواصل الاجتماعي",
        facebook: "فيسبوك",
        instagram: "إنستجرام",
        tiktok: "تيك توك",
        youtube: "يوتيوب",
        linkedin: "لينكد إن",
        save: "حفظ الإعدادات",
        saving: "جارٍ الحفظ...",
        loading: "جارٍ تحميل الإعدادات...",
        success: "تم حفظ إعدادات الموقع بنجاح.",
        error: "تعذر تحميل الإعدادات.",
      }
    : {
        title: "Website Settings",
        description: "Manage the contact information and social media links displayed on your website.",
        contact: "Contact Information",
        heroImage: "Homepage Hero Image",
        uploadImage: "Upload Image",
        uploadingImage: "Uploading image...",
        imageHelp: "Choose a PNG, JPG, or WebP image up to 5 MB.",
        phone: "Phone Number",
        whatsapp: "WhatsApp Number",
        social: "Social Media Links",
        facebook: "Facebook URL",
        instagram: "Instagram URL",
        tiktok: "TikTok URL",
        youtube: "YouTube URL",
        linkedin: "LinkedIn URL",
        save: "Save Settings",
        saving: "Saving...",
        loading: "Loading settings...",
        success: "Website settings saved successfully.",
        error: "Unable to load website settings.",
      };

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const data = await getWebsiteSettings();
        if (active) setSettings({ ...emptySettings, ...data });
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : labels.error);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [labels.error]);

  async function handleHeroImageUpload(file?: File) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError(isArabic ? "يرجى اختيار صورة PNG أو JPG أو WebP." : "Please select a PNG, JPG, or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(isArabic ? "حجم الصورة يجب ألا يتجاوز 5 ميجابايت." : "Image size must not exceed 5 MB.");
      return;
    }

    setUploadingImage(true);
    setError("");
    setSuccess("");

    try {
      const imageUrl = await uploadHomepageHeroImage(file);
      setSettings((current) => ({ ...current, homeHeroImageUrl: imageUrl }));
      setSuccess(isArabic ? "تم رفع الصورة. اضغط حفظ الإعدادات لتطبيقها." : "Image uploaded. Save Settings to publish it.");
    } catch (err) {
      setError(err instanceof Error ? err.message : labels.error);
    } finally {
      setUploadingImage(false);
    }
  }
  function updateField(field: keyof WebsiteSettings, value: string) {
    setSettings((current) => ({ ...current, [field]: value }));
    setSuccess("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await updateWebsiteSettings(settings);
      setSuccess(labels.success);
    } catch (err) {
      setError(err instanceof Error ? err.message : labels.error);
    } finally {
      setSaving(false);
    }
  }

  const fields: {
    key: keyof WebsiteSettings;
    label: string;
    type: "tel" | "url";
    placeholder: string;
  }[] = [
    { key: "phoneNumber", label: labels.phone, type: "tel", placeholder: "+20 100 000 0000" },
    { key: "whatsAppNumber", label: labels.whatsapp, type: "tel", placeholder: "+20 100 000 0000" },
    { key: "facebookUrl", label: labels.facebook, type: "url", placeholder: "https://facebook.com/..." },
    { key: "instagramUrl", label: labels.instagram, type: "url", placeholder: "https://instagram.com/..." },
    { key: "tikTokUrl", label: labels.tiktok, type: "url", placeholder: "https://tiktok.com/@..." },
    { key: "youTubeUrl", label: labels.youtube, type: "url", placeholder: "https://youtube.com/@..." },
    { key: "linkedInUrl", label: labels.linkedin, type: "url", placeholder: "https://linkedin.com/company/..." },
  ];

  if (loading) {
    return (
      <div className="website-settings-loading">
        <RefreshCw className="website-settings-spin" size={20} />
        {labels.loading}
      </div>
    );
  }

  return (
    <section className="admin-content website-settings" dir={isArabic ? "rtl" : "ltr"}>
      <div className="admin-section-heading">
        <div>
          <span className="admin-eyebrow">WEBSITE CONFIGURATION</span>
          <h2>{labels.title}</h2>
          <p>{labels.description}</p>
        </div>
      </div>

      <form className="website-settings-form" onSubmit={(event) => void handleSubmit(event)}>
        <div className="website-settings-group">
          <h3>{labels.contact}</h3>
          <div className="website-settings-grid">
            {fields.slice(0, 2).map((field) => (
              <label className="website-settings-field" key={field.key}>
                <span>{field.label}</span>
                <input
                  type={field.type}
                  value={settings[field.key] ?? ""}
                  placeholder={field.placeholder}
                  onChange={(event) => updateField(field.key, event.target.value)}
                  dir="ltr"
                  maxLength={30}
                />
              </label>
            ))}
          </div>
        </div>

        <div className="website-settings-group">
          <h3>{labels.social}</h3>
          <div className="website-settings-grid">
            {fields.slice(2).map((field) => (
              <label className="website-settings-field" key={field.key}>
                <span>{field.label}</span>
                <input
                  type={field.type}
                  value={settings[field.key] ?? ""}
                  placeholder={field.placeholder}
                  onChange={(event) => updateField(field.key, event.target.value)}
                  dir="ltr"
                  maxLength={500}
                />
              </label>
            ))}
          </div>
        </div>

        <div className="website-settings-group">
          <h3>{labels.heroImage}</h3>
          {settings.homeHeroImageUrl && (
            <img
              className="website-settings-hero-preview"
              src={resolveApiUrl(settings.homeHeroImageUrl)}
              alt="Homepage hero preview"
            />
          )}
          <label className="website-settings-upload">
            <Upload size={18} />
            {uploadingImage ? labels.uploadingImage : labels.uploadImage}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={uploadingImage}
              onChange={(event) => {
                void handleHeroImageUpload(event.target.files?.[0]);
                event.currentTarget.value = "";
              }}
            />
          </label>
          <small>{labels.imageHelp}</small>
        </div>
        {error && <p className="website-settings-message error">{error}</p>}
        {success && (
          <p className="website-settings-message success">
            <CheckCircle2 size={17} /> {success}
          </p>
        )}

        <div className="website-settings-actions">
          <button className="admin-primary-button" type="submit" disabled={saving}>
            {saving ? <RefreshCw className="website-settings-spin" size={17} /> : <Save size={17} />}
            {saving ? labels.saving : labels.save}
          </button>
        </div>
      </form>
    </section>
  );
}
