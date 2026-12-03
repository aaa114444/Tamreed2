import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Activity,
  Info,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  BookOpen,
  Check,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  LogOut,
  Package,
  PhoneCall,
  Plus,
  RefreshCw,

  Search,
  Settings,
  Users,
  X,
  MoreVertical,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import ArticlesManagement from "../components/admin/ArticlesManagement";
import SEOPerformance from "../components/admin/SEOPerformance";
import WebsiteSettingsManagement from "../components/admin/WebsiteSettingsManagement";
import {
  getAllBookings,
  updateBookingStatus,
  type BookingAction,
} from "../services/bookingService";
import {
  createService,
  deleteService,
  getServices,
  updateService,
  uploadServiceImage,
  type SaveServiceRequest,
} from "../services/serviceService";
import { resolveApiUrl } from "../services/apiClient";

import type { BookingResponse } from "../types/booking";
import { getCustomers, setCustomerActiveStatus } from "../services/customerService";
import type { CustomerResponse } from "../types/customer";
import type { ServiceResponse } from "../types/service";
import {
  getCallbackRequests,
  updateCallbackRequestStatus,
} from "../services/callbackRequestService";
import type {
  CallbackRequestResponse,
  CallbackRequestStatus,
} from "../types/callbackRequest";

type DashboardTab = "overview" | "bookings" | "services" | "customers" | "callbackRequests" | "articles" | "seo" | "settings";
type BookingFilter = "all" | "pending" | "confirmed" | "inprogress" | "completed" | "cancelled";
function createEmptyServiceForm(): SaveServiceRequest {
  return {
    title: "",
    name: "",
    description: "",
    points: [],
    titleAr: "",
    nameAr: "",
    descriptionAr: "",
    pointsAr: [],
    imageUrl: null,
    details: {
      aboutTitle: "",
      aboutText: "",
      aboutTitleAr: "",
      aboutTextAr: "",
      audienceTitle: "",
      audienceDescription: "",
      audienceTitleAr: "",
      audienceDescriptionAr: "",
      audienceItems: [],
      audienceItemsAr: [],
      includedTitle: "",
      includedDescription: "",
      includedTitleAr: "",
      includedDescriptionAr: "",
      includedItems: [],
      includedItemsAr: [],
      processTitle: "",
      processDescription: "",
      processTitleAr: "",
      processDescriptionAr: "",
      steps: [],
      faqTitle: "",
      faqDescription: "",
      faqTitleAr: "",
      faqDescriptionAr: "",
      faqs: [],
    },
  };
}

const translations = {
  en: {
    dashboard: "Admin dashboard",
    subtitle: "Manage your home healthcare operations",
    overview: "Overview",
    bookings: "Bookings",
    services: "Services",
    customers: "Customers",
    callbackRequests: "Callback Requests",
    articles: "Articles",
    websiteSettings: "Website Settings",
    seoPerformance: "SEO & Performance",
    manageArticles: "Manage articles",
    manageCallbackRequests: "Manage callback requests",
    noCallbackRequests: "No callback requests found.",
    callbackStatusUpdated: "Callback request status updated.",
    callbackName: "Name",
    callbackPhone: "Mobile number",
    callbackServices: "Services needed",
    callbackDate: "Received",
    callbackMessage: "Message",
    markContacted: "Mark as contacted",
    markCompleted: "Mark as completed",
    manageCustomers: "Customer management",
    customerSearch: "Search by name or email...",
    noCustomers: "No customers found.",
    active: "Active",
    inactive: "Inactive",
    activateCustomer: "Activate account",
    deactivateCustomer: "Deactivate account",
    customerStatusUpdated: "Customer account status updated successfully.",
    confirmDeactivateCustomer: "Are you sure you want to deactivate this customer account?",
    registered: "Registered",
    lastLogin: "Last login",
    never: "Never logged in",
    customerCount: "Registered customers",
    bookingHistory: "Booking history",
    viewHistory: "View booking history",
    hideHistory: "Hide booking history",
    noCustomerBookings: "This customer has no bookings yet.",
    totalCustomerBookings: "Total bookings",
    completedCustomerBookings: "Completed",
    cancelledCustomerBookings: "Cancelled",
    welcome: "Welcome back",
    totalBookings: "Total bookings",
    pending: "Pending",
    confirmed: "Confirmed",
    completed: "Completed",
    recentBookings: "Recent bookings",
    allBookings: "All bookings",
    manageBookings: "Manage bookings",
    manageServices: "Manage services",
    customer: "Customer ID",
    service: "Service",
    date: "Scheduled date",
    address: "Address",
    phoneNumber: "Phone number",
    status: "Status",
    actions: "Actions",
    confirm: "Confirm",
    start: "Start",
    complete: "Complete",
    cancel: "Cancel",
    all: "All",
    inprogress: "In progress",
    cancelled: "Cancelled",
    noBookings: "No bookings found.",
    noServices: "No services found.",
    refresh: "Refresh",
    search: "Search bookings...",
    serviceManagement: "Service management",
    addService: "Add service",
    editService: "Edit service",
    title: "Title",
    name: "Service name",
    points: "Points",
    addPoint: "Add point",
    removePoint: "Remove",
    description: "Description",
    save: "Save service",
    saving: "Saving...",
    cancelEdit: "Cancel",
    created: "Service created successfully.",
    updated: "Service updated successfully.",
    loading: "Loading dashboard...",
    error: "Something went wrong. Please try again.",
    logout: "Logout",
    backWebsite: "View website",
    noNotes: "No notes",
    bookingUpdated: "Booking updated successfully.",
    confirmCancel: "Are you sure you want to cancel this booking?",
    required: "Please complete all fields.",
    createdAt: "Created",
    actionsUnavailable: "No actions available",
    serviceCount: "Active services",
  },
  ar: {
    dashboard: "لوحة تحكم الإدارة",
    subtitle: "إدارة خدمات الرعاية الصحية المنزلية",
    overview: "نظرة عامة",
    bookings: "الحجوزات",
    services: "الخدمات",
    customers: "العملاء",
    callbackRequests: "\u0637\u0644\u0628\u0627\u062a \u0645\u0639\u0627\u0648\u062f\u0629 \u0627\u0644\u0627\u062a\u0635\u0627\u0644",
    articles: "\u0627\u0644\u0645\u0642\u0627\u0644\u0627\u062a",
    websiteSettings: "إعدادات الموقع",
    seoPerformance: "SEO \u0648\u0627\u0644\u0623\u062f\u0627\u0621",
    manageArticles: "\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0645\u0642\u0627\u0644\u0627\u062a",
    manageCallbackRequests: "\u0625\u062f\u0627\u0631\u0629 \u0637\u0644\u0628\u0627\u062a \u0645\u0639\u0627\u0648\u062f\u0629 \u0627\u0644\u0627\u062a\u0635\u0627\u0644",
    noCallbackRequests: "\u0644\u0627 \u062a\u0648\u062c\u062f \u0637\u0644\u0628\u0627\u062a \u0645\u0639\u0627\u0648\u062f\u0629 \u0627\u062a\u0635\u0627\u0644.",
    callbackStatusUpdated: "\u062a\u0645 \u062a\u062d\u062f\u064a\u062b \u062d\u0627\u0644\u0629 \u0627\u0644\u0637\u0644\u0628 \u0628\u0646\u062c\u0627\u062d.",
    callbackName: "\u0627\u0644\u0627\u0633\u0645",
    callbackPhone: "\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062a\u0641",
    callbackServices: "\u0627\u0644\u062e\u062f\u0645\u0627\u062a \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629",
    callbackDate: "\u062a\u0627\u0631\u064a\u062e \u0627\u0644\u0637\u0644\u0628",
    callbackMessage: "\u0627\u0644\u0631\u0633\u0627\u0644\u0629",
    markContacted: "\u062a\u0645 \u0627\u0644\u062a\u0648\u0627\u0635\u0644",
    markCompleted: "\u062a\u0645 \u0627\u0644\u0625\u0646\u0647\u0627\u0621",
    manageCustomers: "إدارة العملاء",
    customerSearch: "ابحث بالاسم أو البريد الإلكتروني...",
    noCustomers: "لا يوجد عملاء.",
    active: "نشط",
    inactive: "غير نشط",
    activateCustomer: "تفعيل الحساب",
    deactivateCustomer: "إلغاء تفعيل الحساب",
    customerStatusUpdated: "تم تحديث حالة حساب العميل بنجاح.",
    confirmDeactivateCustomer: "هل أنت متأكد من إلغاء تفعيل حساب هذا العميل؟",
    registered: "تاريخ التسجيل",
    lastLogin: "آخر تسجيل دخول",
    never: "لم يسجل الدخول من قبل",
    customerCount: "العملاء المسجلون",
    bookingHistory: "سجل الحجوزات",
    viewHistory: "عرض سجل الحجوزات",
    hideHistory: "إخفاء سجل الحجوزات",
    noCustomerBookings: "لا توجد حجوزات لهذا العميل حتى الآن.",
    totalCustomerBookings: "إجمالي الحجوزات",
    completedCustomerBookings: "مكتملة",
    cancelledCustomerBookings: "ملغاة",
    welcome: "مرحباً بعودتك",
    totalBookings: "إجمالي الحجوزات",
    pending: "قيد الانتظار",
    confirmed: "تم التأكيد",
    completed: "مكتمل",
    recentBookings: "أحدث الحجوزات",
    allBookings: "كل الحجوزات",
    manageBookings: "إدارة الحجوزات",
    manageServices: "إدارة الخدمات",
    customer: "رقم العميل",
    service: "الخدمة",
    date: "موعد الحجز",
    address: "العنوان",
    phoneNumber: "رقم الهاتف",
    status: "الحالة",
    actions: "الإجراءات",
    confirm: "تأكيد",
    start: "بدء",
    complete: "إنهاء",
    cancel: "إلغاء",
    all: "الكل",
    inprogress: "جارٍ التنفيذ",
    cancelled: "ملغي",
    noBookings: "لا توجد حجوزات.",
    noServices: "لا توجد خدمات.",
    refresh: "تحديث",
    search: "ابحث في الحجوزات...",
    serviceManagement: "إدارة الخدمات",
    addService: "إضافة خدمة",
    editService: "تعديل الخدمة",
    title: "العنوان",
    name: "اسم الخدمة",
    points: "النقاط",
    addPoint: "إضافة نقطة",
    removePoint: "حذف",
    description: "الوصف",
    save: "حفظ الخدمة",
    saving: "جارٍ الحفظ...",
    cancelEdit: "إلغاء",
    created: "تمت إضافة الخدمة بنجاح.",
    updated: "تم تحديث الخدمة بنجاح.",
    loading: "جارٍ تحميل لوحة التحكم...",
    error: "حدث خطأ. حاول مرة أخرى.",
    logout: "تسجيل الخروج",
    backWebsite: "عرض الموقع",
    noNotes: "لا توجد ملاحظات",
    bookingUpdated: "تم تحديث الحجز بنجاح.",
    confirmCancel: "هل أنت متأكد من إلغاء هذا الحجز؟",
    required: "يرجى إكمال الحقول المطلوبة.",
    createdAt: "تاريخ الإضافة",
    actionsUnavailable: "لا توجد إجراءات متاحة",
    serviceCount: "الخدمات النشطة",
  },
};

export default function AdminDashboardPage() {
  const { i18n } = useTranslation();
  const { auth, logoutUser } = useAuth();
  const isArabic = i18n.language === "ar";
  const t = isArabic ? translations.ar : translations.en;
  const BackArrow = isArabic ? ArrowRight : ArrowLeft;

  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [services, setServices] = useState<ServiceResponse[]>([]);
  const [customers, setCustomers] = useState<CustomerResponse[]>([]);
  const [callbackRequests, setCallbackRequests] = useState<CallbackRequestResponse[]>([]);
  const [callbackLoading, setCallbackLoading] = useState(false);
  const [callbackUpdatingId, setCallbackUpdatingId] = useState<string | null>(null);
  const [expandedCallbackId, setExpandedCallbackId] = useState<string | null>(null);
  const [customerSearch, setCustomerSearch] = useState("");
  const [expandedCustomerId, setExpandedCustomerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState<BookingFilter>("all");
  const [search, setSearch] = useState("");
  const [editingService, setEditingService] = useState<ServiceResponse | null>(null);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [serviceForm, setServiceForm] = useState<SaveServiceRequest>(createEmptyServiceForm());
  const [serviceImageUploading, setServiceImageUploading] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);

    try {
      const [bookingData, serviceData, customerData] = await Promise.all([
        getAllBookings(),
        getServices(),
        getCustomers(),
      ]);
      setBookings(bookingData);
      setServices(serviceData);
      setCustomers(customerData);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    } finally {
      setLoading(false);
    }
  }, [t.error]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const loadCallbackRequests = useCallback(async () => {
    setCallbackLoading(true);

    try {
      const data = await getCallbackRequests();
      setCallbackRequests(data);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    } finally {
      setCallbackLoading(false);
    }
  }, [t.error]);

  useEffect(() => {
    if (activeTab === "callbackRequests") {
      void loadCallbackRequests();
    }
  }, [activeTab, loadCallbackRequests]);

  async function handleCallbackStatus(
    requestId: string,
    status: CallbackRequestStatus
  ) {
    setCallbackUpdatingId(requestId);
    setError("");
    setNotice("");

    try {
      await updateCallbackRequestStatus(requestId, status);

      setCallbackRequests((current) =>
        current.map((request) =>
          request.id === requestId
            ? { ...request, status, updatedAtUtc: new Date().toISOString() }
            : request
        )
      );

      setNotice(t.callbackStatusUpdated);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    } finally {
      setCallbackUpdatingId(null);
    }
  }
  const counts = useMemo(() => ({
    total: bookings.length,
    pending: bookings.filter((b) => b.status.toLowerCase() === "pending").length,
    confirmed: bookings.filter((b) => b.status.toLowerCase() === "confirmed").length,
    completed: bookings.filter((b) => b.status.toLowerCase() === "completed").length,
  }), [bookings]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const status = booking.status.toLowerCase();
      const matchesFilter = filter === "all" || status === filter;
      const serviceName = services.find((s) => s.id === booking.serviceId)?.name ?? "";
      const haystack = [
        booking.customerId,
        serviceName,
        booking.city,
        booking.district,
        booking.street,
        booking.phoneNumber,
        booking.status,
      ].join(" ").toLowerCase();

      return matchesFilter && haystack.includes(search.toLowerCase());
    });
  }, [bookings, filter, search, services]);

  const filteredCustomers = useMemo(() => {
    const term = customerSearch.trim().toLowerCase();
    if (!term) return customers;

    return customers.filter((customer) =>
      `${customer.firstName} ${customer.lastName} ${customer.email}`
        .toLowerCase()
        .includes(term)
    );
  }, [customers, customerSearch]);

  function serviceName(id: string) {
    return services.find((service) => service.id === id)?.name ??
      (isArabic ? "خدمة غير معروفة" : "Unknown service");
  }

  function dateLabel(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en-EG", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  }

  function statusLabel(status: string) {
    const labels: Record<string, { en: string; ar: string }> = {
      pending: { en: "Pending", ar: "قيد الانتظار" },
      confirmed: { en: "Confirmed", ar: "تم التأكيد" },
      inprogress: { en: "In progress", ar: "جارٍ التنفيذ" },
      completed: { en: "Completed", ar: "مكتمل" },
      cancelled: { en: "Cancelled", ar: "ملغي" },
    };
    const item = labels[status.toLowerCase()];
    return item ? (isArabic ? item.ar : item.en) : status;
  }

  function statusClass(status: string) {
    const normalized = status.toLowerCase();
    return ["pending", "confirmed", "inprogress", "completed", "cancelled"].includes(normalized)
      ? normalized
      : "pending";
  }


  async function handleCustomerStatus(customer: CustomerResponse) {
    const nextStatus = !customer.isActive;

    if (
      !nextStatus &&
      !window.confirm(t.confirmDeactivateCustomer)
    ) {
      return;
    }

    setNotice("");
    setError("");

    try {
      await setCustomerActiveStatus(customer.id, nextStatus);

      setCustomers((current) =>
        current.map((item) =>
          item.id === customer.id
            ? { ...item, isActive: nextStatus }
            : item
        )
      );

      setNotice(t.customerStatusUpdated);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    }
  }
  async function handleBookingAction(id: string, action: BookingAction) {
    if (action === "cancel" && !window.confirm(t.confirmCancel)) return;

    setNotice("");
    setError("");

    try {
      await updateBookingStatus(id, action);
      setNotice(t.bookingUpdated);
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    }
  }

  function openNewService() {
    setEditingService(null);
    setServiceForm(createEmptyServiceForm());
    setShowServiceForm(true);
    setNotice("");
    setError("");
  }

  function openEditService(service: ServiceResponse) {
    const emptyForm = createEmptyServiceForm();

    setEditingService(service);
    setServiceForm({
      title: service.title ?? "",
      name: service.name ?? "",
      description: service.description ?? "",
      points: [...(service.points ?? [])],
      titleAr: service.titleAr ?? "",
      nameAr: service.nameAr ?? "",
      descriptionAr: service.descriptionAr ?? "",
      pointsAr: [...(service.pointsAr ?? [])],
      imageUrl: service.imageUrl ?? null,
      details: {
        ...emptyForm.details,
        ...(service.details ?? {}),
        audienceItems: [...(service.details?.audienceItems ?? [])],
        audienceItemsAr: [...(service.details?.audienceItemsAr ?? [])],
        includedItems: [...(service.details?.includedItems ?? [])],
        includedItemsAr: [...(service.details?.includedItemsAr ?? [])],
        steps: [...(service.details?.steps ?? [])],
        faqs: [...(service.details?.faqs ?? [])],
      },
    });

    setShowServiceForm(true);
    setNotice("");
    setError("");
  }

  function updateServiceField<K extends keyof SaveServiceRequest>(
    field: K,
    value: SaveServiceRequest[K]
  ) {
    setServiceForm((current) => ({ ...current, [field]: value }));
  }

  async function handleServiceImageUpload(file: File) {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Choose a JPEG, PNG, or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("The image must be 5 MB or smaller.");
      return;
    }

    setServiceImageUploading(true);
    setError("");
    setNotice("");

    try {
      const imageUrl = await uploadServiceImage(file);
      updateServiceField("imageUrl", imageUrl);
      setNotice("Service image uploaded successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    } finally {
      setServiceImageUploading(false);
    }
  }

  function updateDetailsField<K extends keyof SaveServiceRequest["details"]>(
    field: K,
    value: SaveServiceRequest["details"][K]
  ) {
    setServiceForm((current) => ({
      ...current,
      details: { ...current.details, [field]: value },
    }));
  }

  function updateDetailsList(
    field: "audienceItems" | "audienceItemsAr" | "includedItems" | "includedItemsAr",
    index: number,
    value: string
  ) {
    updateDetailsField(
      field,
      serviceForm.details[field].map((item, i) => i === index ? value : item)
    );
  }

  function updateStep(
    index: number,
    field: "title" | "description" | "titleAr" | "descriptionAr",
    value: string
  ) {
    updateDetailsField(
      "steps",
      serviceForm.details.steps.map((step, i) =>
        i === index ? { ...step, [field]: value } : step
      )
    );
  }

  function updateFaq(
    index: number,
    field: "question" | "answer" | "questionAr" | "answerAr",
    value: string
  ) {
    updateDetailsField(
      "faqs",
      serviceForm.details.faqs.map((faq, i) =>
        i === index ? { ...faq, [field]: value } : faq
      )
    );
  }
  async function handleDeleteService(service: ServiceResponse) {
    const confirmed = window.confirm(
      isArabic
        ? `هل أنت متأكد من حذف خدمة "${service.nameAr || service.name}"؟`
        : `Are you sure you want to delete "${service.name || service.nameAr}"?`
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      await deleteService(service.id);
      setNotice(
        isArabic
          ? "تم حذف الخدمة بنجاح."
          : "Service deleted successfully."
      );
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    }
  }
  async function handleSaveService(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if ((!serviceForm.title.trim() && !serviceForm.titleAr.trim()) || (!serviceForm.name.trim() && !serviceForm.nameAr.trim()) || (!serviceForm.description.trim() && !serviceForm.descriptionAr.trim())) { setError(t.required); return; }
    setError("");
    setNotice("");

    try {
      if (editingService) {
        await updateService(editingService.id, serviceForm);
        setNotice(t.updated);
      } else {
        await createService(serviceForm);
        setNotice(t.created);
      }

      setShowServiceForm(false);
      setEditingService(null);
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    } finally {
    }
  }

  function bookingActions(booking: BookingResponse) {
    const status = booking.status.toLowerCase();

    if (status === "pending") {
      return (
        <>
          <button className="admin-action admin-action-confirm" onClick={() => void handleBookingAction(booking.id, "confirm")}>
            <Check size={14} /> {t.confirm}
          </button>
          <button className="admin-action admin-action-cancel" onClick={() => void handleBookingAction(booking.id, "cancel")}>
            <X size={14} /> {t.cancel}
          </button>
        </>
      );
    }

    if (status === "confirmed") {
      return (
        <>
          <button className="admin-action admin-action-start" onClick={() => void handleBookingAction(booking.id, "start")}>
            <Activity size={14} /> {t.start}
          </button>
          <button className="admin-action admin-action-cancel" onClick={() => void handleBookingAction(booking.id, "cancel")}>
            <X size={14} /> {t.cancel}
          </button>
        </>
      );
    }

    if (status === "inprogress") {
      return (
        <button className="admin-action admin-action-confirm" onClick={() => void handleBookingAction(booking.id, "complete")}>
          <CheckCircle2 size={14} /> {t.complete}
        </button>
      );
    }

    return <span className="admin-no-action">{t.actionsUnavailable}</span>;
  }

  const activeServices = services.filter((service) => service.status.toLowerCase() === "active");

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand">
          <span className="admin-brand-icon"><img src="/care-plus-logo.png" alt="Care Plus" /></span>
          <span><strong>CARE PLUS</strong><small>{t.dashboard}</small></span>
        </Link>

        <div className="admin-sidebar-label">{isArabic ? "\u0627\u0644\u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629" : "MAIN MENU"}</div>

        <nav className="admin-nav">
          <button className={activeTab === "overview" ? "active" : ""} onClick={() => setActiveTab("overview")}>
            <LayoutDashboard size={18} /> {t.overview}
          </button>
          <button className={activeTab === "bookings" ? "active" : ""} onClick={() => setActiveTab("bookings")}>
            <CalendarDays size={18} /> {t.bookings}
            <span className="admin-nav-count">{counts.pending}</span>
          </button>
          <button className={activeTab === "services" ? "active" : ""} onClick={() => setActiveTab("services")}>
            <Package size={18} /> {t.services}
          </button>
          <button className={activeTab === "customers" ? "active" : ""} onClick={() => setActiveTab("customers")}>
            <Users size={18} /> {t.customers}
            <span className="admin-nav-count">{customers.length}</span>
          </button>
          <button className={activeTab === "callbackRequests" ? "active" : ""} onClick={() => setActiveTab("callbackRequests")}>
            <PhoneCall size={18} /> {t.callbackRequests}
            <span className="admin-nav-count">{callbackRequests.filter((request) => request.status === "New").length}</span>
          </button>
          <button className={activeTab === "articles" ? "active" : ""} onClick={() => setActiveTab("articles")}>
            <BookOpen size={18} /> {t.articles}
          </button>
          <button className={activeTab === "settings" ? "active" : ""} onClick={() => setActiveTab("settings")}>
            <Settings size={18} /> {t.websiteSettings}
          </button>
          <button className={activeTab === "seo" ? "active" : ""} onClick={() => setActiveTab("seo")}>
            <Activity size={18} /> {t.seoPerformance}
          </button>
        </nav>

        <div className="admin-sidebar-bottom">
          <Link to="/"><ArrowLeft size={16} /> {t.backWebsite}</Link>
          <button onClick={logoutUser}><LogOut size={16} /> {t.logout}</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-eyebrow">CARE PLUS / ADMIN</span>
            <h1>{activeTab === "overview" ? t.overview : activeTab === "bookings" ? t.manageBookings : activeTab === "services" ? t.serviceManagement : activeTab === "customers" ? t.manageCustomers : activeTab === "callbackRequests" ? t.manageCallbackRequests : activeTab === "articles" ? t.manageArticles : activeTab === "settings" ? t.websiteSettings : t.seoPerformance}</h1>
            <p>{t.subtitle}</p>
          </div>

          <div className="admin-topbar-actions">
            <button className="admin-language-button" onClick={() => void i18n.changeLanguage(isArabic ? "en" : "ar")}>
              {isArabic ? "English" : "\u0627\u0644\u0639\u0631\u0628\u064a\u0629"}
            </button>
            <div className="admin-user">
              <span>{auth?.firstName?.charAt(0)?.toUpperCase() ?? "A"}</span>
              <div><strong>{auth?.firstName} {auth?.lastName}</strong><small>Administrator</small></div>
            </div>
          </div>
        </header>

        {error && <div className="admin-alert admin-alert-error" role="alert">{error}</div>}
        {notice && <div className="admin-alert admin-alert-success" role="status">{notice}</div>}

        {loading ? (
          <div className="admin-loading"><RefreshCw className="refresh-spinning" /> {t.loading}</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <section className="admin-content">
                <div className="admin-welcome">
                  <div>
                    <span>{t.welcome}, {auth?.firstName ?? "Admin"}</span>
                    <h2>{isArabic ? "\u0625\u0644\u064a\u0643 \u0645\u0644\u062e\u0635 \u0646\u0634\u0627\u0637 \u062a\u0645\u0631\u064a\u0636" : "Here's your Care Plus activity at a glance."}</h2>
                    <p>{t.subtitle}</p>
                  </div>
                  <div className="admin-welcome-mark"><Activity size={48} /></div>
                </div>

                <div className="admin-stats-grid">
                  <article className="admin-stat-card">
                    <span className="admin-stat-icon stat-purple"><CalendarDays size={20} /></span>
                    <span>{t.totalBookings}</span>
                    <strong>{counts.total}</strong>
                  </article>
                  <article className="admin-stat-card">
                    <span className="admin-stat-icon stat-amber"><Clock3 size={20} /></span>
                    <span>{t.pending}</span>
                    <strong>{counts.pending}</strong>
                  </article>
                  <article className="admin-stat-card">
                    <span className="admin-stat-icon stat-blue"><Check size={20} /></span>
                    <span>{t.confirmed}</span>
                    <strong>{counts.confirmed}</strong>
                  </article>
                  <article className="admin-stat-card">
                    <span className="admin-stat-icon stat-green"><CheckCircle2 size={20} /></span>
                    <span>{t.completed}</span>
                    <strong>{counts.completed}</strong>
                  </article>
                  <article className="admin-stat-card">
                    <span className="admin-stat-icon stat-teal"><Package size={20} /></span>
                    <span>{t.serviceCount}</span>
                    <strong>{activeServices.length}</strong>
                  </article>
                  <article className="admin-stat-card">
                    <span className="admin-stat-icon stat-blue"><Users size={20} /></span>
                    <span>{t.customerCount}</span>
                    <strong>{customers.length}</strong>
                  </article>
                </div>

                <section className="admin-panel">
                  <div className="admin-panel-heading">
                    <div><span className="admin-eyebrow">{isArabic ? "\u0622\u062e\u0631 \u0627\u0644\u0646\u0634\u0627\u0637" : "LATEST ACTIVITY"}</span><h2>{t.recentBookings}</h2></div>
                    <button className="admin-text-link" onClick={() => setActiveTab("bookings")}>{t.allBookings} <BackArrow size={15} /></button>
                  </div>
                  {bookings.length === 0 ? (
                    <div className="admin-empty">{t.noBookings}</div>
                  ) : (
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead><tr><th>{t.service}</th><th>{t.date}</th><th>{t.address}</th><th>{t.status}</th></tr></thead>
                        <tbody>
                          {[...bookings].sort((a, b) => new Date(b.createdAtUtc).getTime() - new Date(a.createdAtUtc).getTime()).slice(0, 5).map((booking) => (
                            <tr key={booking.id}>
                              <td><strong>{serviceName(booking.serviceId)}</strong><small>{booking.customerId.slice(0, 8)}...</small></td>
                              <td>{dateLabel(booking.scheduledAtUtc)}</td>
                              <td>{booking.city}, {booking.district}<small>{t.phoneNumber}: {booking.phoneNumber}</small></td>
                              <td><span className={`admin-status status-${statusClass(booking.status)}`}>{statusLabel(booking.status)}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </section>
            )}

            {activeTab === "bookings" && (
              <section className="admin-content">
                <div className="admin-section-heading">
                  <div><span className="admin-eyebrow">OPERATIONS</span><h2>{t.allBookings}</h2><p>{bookings.length} {t.bookings.toLowerCase()}</p></div>
                </div>

                <div className="admin-booking-tools">
                  <div className="admin-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.search} /></div>
                  <div className="admin-filters">
                    {(["all", "pending", "confirmed", "inprogress", "completed", "cancelled"] as BookingFilter[]).map((item) => (
                      <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{t[item]}</button>
                    ))}
                  </div>
                </div>

                {filteredBookings.length === 0 ? (
                  <div className="admin-empty">{t.noBookings}</div>
                ) : (
                  <div className="admin-compact-table-wrap admin-bookings-table-wrap">
                    <table className="admin-compact-table admin-bookings-table">
                      <thead>
                        <tr>
                          <th>Booking</th>
                          <th>{t.customer}</th>
                          <th>Schedule</th>
                          <th>Location</th>
                          <th>Status</th>
                          <th>{t.actions}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredBookings.map((booking) => (
                          <tr key={booking.id}>
                            <td>
                              <div className="admin-table-primary">
                                <strong>{serviceName(booking.serviceId)}</strong>
                                <span>#{booking.id.slice(0, 8).toUpperCase()}</span>
                              </div>
                            </td>
                            <td>
                              <div className="admin-table-primary">
                                <strong>{booking.phoneNumber}</strong>
                                <span className="admin-customer-id">{booking.customerId}</span>
                              </div>
                            </td>
                            <td>
                              <div className="admin-booking-schedule">
                                <CalendarDays size={15} />
                                <span>{dateLabel(booking.scheduledAtUtc)}</span>
                              </div>
                            </td>
                            <td>
                              <span className="admin-booking-address" title={[booking.street, booking.buildingNumber, booking.apartmentNumber, booking.district, booking.city].filter(Boolean).join(", ")}>
                                {[booking.street, booking.buildingNumber, booking.apartmentNumber, booking.district, booking.city].filter(Boolean).join(", ") || "—"}
                              </span>
                            </td>
                            <td>
                              <span className={`admin-status status-${statusClass(booking.status)}`}>
                                {statusLabel(booking.status)}
                              </span>
                            </td>
                            <td>
                              <div className="admin-booking-table-actions">
                                {bookingActions(booking)}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}              </section>
            )}

            {activeTab === "services" && (
              <section className="admin-content">
                <div className="admin-section-heading">
                  <div><span className="admin-eyebrow">CATALOGUE</span><h2>{t.serviceManagement}</h2><p>{services.length} {t.services.toLowerCase()}</p></div>
                  <button className="admin-primary-button" onClick={openNewService}><Plus size={17} /> {t.addService}</button>
                </div>

                {showServiceForm && (
  <form className="admin-service-form" onSubmit={(event) => void handleSaveService(event)}>
    <div className="admin-panel-heading">
      <h2>{editingService ? t.editService : t.addService}</h2>
      <button type="button" className="admin-icon-button" onClick={() => setShowServiceForm(false)}>
        <X size={19} />
      </button>
    </div>

    <h3>Basic Information / المعلومات الأساسية</h3>

    <div className="admin-bilingual-grid">
      <label>Title (English)
        <input
          dir="ltr"
          value={serviceForm.title}
          onChange={(event) => updateServiceField("title", event.target.value)}
          maxLength={200}
        />
      </label>

      <label>العنوان (العربية)
        <input
          dir="rtl"
          value={serviceForm.titleAr}
          onChange={(event) => updateServiceField("titleAr", event.target.value)}
          maxLength={200}
        />
      </label>

      <label>Service name (English)
        <input
          dir="ltr"
          value={serviceForm.name}
          onChange={(event) => updateServiceField("name", event.target.value)}
          maxLength={150}
        />
      </label>

      <label>اسم الخدمة (العربية)
        <input
          dir="rtl"
          value={serviceForm.nameAr}
          onChange={(event) => updateServiceField("nameAr", event.target.value)}
          maxLength={150}
        />
      </label>

      <label>Description (English)
        <textarea
          dir="ltr"
          value={serviceForm.description}
          onChange={(event) => updateServiceField("description", event.target.value)}
          maxLength={1000}
          rows={3}
        />
      </label>

      <label>الوصف (العربية)
        <textarea
          dir="rtl"
          value={serviceForm.descriptionAr}
          onChange={(event) => updateServiceField("descriptionAr", event.target.value)}
          maxLength={1000}
          rows={3}
        />
      </label>
    </div>
<div className="admin-editor-section admin-service-image-editor">
      <h3>Service image</h3>
      <label>
        Upload image (JPEG, PNG, or WebP — max 5 MB)
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={serviceImageUploading}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleServiceImageUpload(file);
            event.target.value = "";
          }}
        />
      </label>

      {serviceImageUploading && (
        <p role="status">Uploading image...</p>
      )}

      {serviceForm.imageUrl && (
        <div className="admin-service-image-preview">
          <img
            src={resolveApiUrl(serviceForm.imageUrl)}
            alt="Service preview"
          />
          <button
            type="button"
            className="admin-secondary-button"
            disabled={serviceImageUploading}
            onClick={() => updateServiceField("imageUrl", null)}
          >
            Remove image
          </button>
        </div>
      )}
    </div>
    {/* Highlights */}
    <div className="admin-editor-section">
      <h3>Highlights / النقاط الرئيسية</h3>

      <div className="admin-bilingual-list-grid">
        <div className="admin-bilingual-list-column">
          <strong>Highlights (English)</strong>

          {serviceForm.points.map((point, index) => (
            <div className="admin-dynamic-row" key={`point-en-${index}`}>
              <input
                dir="ltr"
                value={point}
                onChange={(event) => updateServiceField(
                  "points",
                  serviceForm.points.map((item, i) =>
                    i === index ? event.target.value : item
                  )
                )}
              />
              <button
                type="button"
                className="admin-icon-button"
                onClick={() => updateServiceField(
                  "points",
                  serviceForm.points.filter((_, i) => i !== index)
                )}
              >
                <X size={16} />
              </button>
            </div>
          ))}

          <button
            type="button"
            className="admin-secondary-button"
            onClick={() => updateServiceField("points", [...serviceForm.points, ""])}
          >
            + Add English point
          </button>
        </div>

        <div className="admin-bilingual-list-column">
          <strong>النقاط الرئيسية (العربية)</strong>

          {serviceForm.pointsAr.map((point, index) => (
            <div className="admin-dynamic-row" key={`point-ar-${index}`}>
              <input
                dir="rtl"
                value={point}
                onChange={(event) => updateServiceField(
                  "pointsAr",
                  serviceForm.pointsAr.map((item, i) =>
                    i === index ? event.target.value : item
                  )
                )}
              />
              <button
                type="button"
                className="admin-icon-button"
                onClick={() => updateServiceField(
                  "pointsAr",
                  serviceForm.pointsAr.filter((_, i) => i !== index)
                )}
              >
                <X size={16} />
              </button>
            </div>
          ))}

          <button
            type="button"
            className="admin-secondary-button"
            onClick={() => updateServiceField("pointsAr", [...serviceForm.pointsAr, ""])}
          >
            + إضافة نقطة عربية
          </button>
        </div>
      </div>
    </div>

    {/* About This Service */}
    <div className="admin-editor-section">
      <h3>About This Service / عن الخدمة</h3>

      <div className="admin-bilingual-grid">
        <label>Section title (English)
          <input
            dir="ltr"
            value={serviceForm.details.aboutTitle}
            onChange={(event) => updateDetailsField("aboutTitle", event.target.value)}
          />
        </label>

        <label>عنوان القسم (العربية)
          <input
            dir="rtl"
            value={serviceForm.details.aboutTitleAr}
            onChange={(event) => updateDetailsField("aboutTitleAr", event.target.value)}
          />
        </label>

        <label>Content (English)
          <textarea
            dir="ltr"
            rows={4}
            value={serviceForm.details.aboutText}
            onChange={(event) => updateDetailsField("aboutText", event.target.value)}
          />
        </label>

        <label>المحتوى (العربية)
          <textarea
            dir="rtl"
            rows={4}
            value={serviceForm.details.aboutTextAr}
            onChange={(event) => updateDetailsField("aboutTextAr", event.target.value)}
          />
        </label>
      </div>
    </div>

    {/* Audience */}
    <div className="admin-editor-section">
      <h3>Who Is This For? / لمن هذه الخدمة؟</h3>

      <div className="admin-bilingual-grid">
        <label>Section title (English)
          <input
            dir="ltr"
            value={serviceForm.details.audienceTitle}
            onChange={(event) => updateDetailsField("audienceTitle", event.target.value)}
          />
        </label>

        <label>عنوان القسم (العربية)
          <input
            dir="rtl"
            value={serviceForm.details.audienceTitleAr}
            onChange={(event) => updateDetailsField("audienceTitleAr", event.target.value)}
          />
        </label>

        <label>Description (English)
          <textarea
            dir="ltr"
            value={serviceForm.details.audienceDescription}
            onChange={(event) => updateDetailsField("audienceDescription", event.target.value)}
          />
        </label>

        <label>الوصف (العربية)
          <textarea
            dir="rtl"
            value={serviceForm.details.audienceDescriptionAr}
            onChange={(event) => updateDetailsField("audienceDescriptionAr", event.target.value)}
          />
        </label>
      </div>

      <div className="admin-bilingual-list-grid">
        <div className="admin-bilingual-list-column">
          <strong>Audience items (English)</strong>

          {serviceForm.details.audienceItems.map((item, index) => (
            <div className="admin-dynamic-row" key={`audience-en-${index}`}>
              <input
                dir="ltr"
                value={item}
                onChange={(event) => updateDetailsList(
                  "audienceItems",
                  index,
                  event.target.value
                )}
              />
              <button
                type="button"
                className="admin-icon-button"
                onClick={() => updateDetailsField(
                  "audienceItems",
                  serviceForm.details.audienceItems.filter((_, i) => i !== index)
                )}
              >
                <X size={16} />
              </button>
            </div>
          ))}

          <button
            type="button"
            className="admin-secondary-button"
            onClick={() => updateDetailsField(
              "audienceItems",
              [...serviceForm.details.audienceItems, ""]
            )}
          >
            + Add English item
          </button>
        </div>

        <div className="admin-bilingual-list-column">
          <strong>عناصر الفئة المستهدفة (العربية)</strong>

          {serviceForm.details.audienceItemsAr.map((item, index) => (
            <div className="admin-dynamic-row" key={`audience-ar-${index}`}>
              <input
                dir="rtl"
                value={item}
                onChange={(event) => updateDetailsList(
                  "audienceItemsAr",
                  index,
                  event.target.value
                )}
              />
              <button
                type="button"
                className="admin-icon-button"
                onClick={() => updateDetailsField(
                  "audienceItemsAr",
                  serviceForm.details.audienceItemsAr.filter((_, i) => i !== index)
                )}
              >
                <X size={16} />
              </button>
            </div>
          ))}

          <button
            type="button"
            className="admin-secondary-button"
            onClick={() => updateDetailsField(
              "audienceItemsAr",
              [...serviceForm.details.audienceItemsAr, ""]
            )}
          >
            + إضافة عنصر عربي
          </button>
        </div>
      </div>
    </div>

    {/* What's Included */}
    <div className="admin-editor-section">
      <h3>What's Included / ماذا تشمل الخدمة؟</h3>

      <div className="admin-bilingual-grid">
        <label>Section title (English)
          <input
            dir="ltr"
            value={serviceForm.details.includedTitle}
            onChange={(event) => updateDetailsField("includedTitle", event.target.value)}
          />
        </label>

        <label>عنوان القسم (العربية)
          <input
            dir="rtl"
            value={serviceForm.details.includedTitleAr}
            onChange={(event) => updateDetailsField("includedTitleAr", event.target.value)}
          />
        </label>

        <label>Description (English)
          <textarea
            dir="ltr"
            value={serviceForm.details.includedDescription}
            onChange={(event) => updateDetailsField("includedDescription", event.target.value)}
          />
        </label>

        <label>الوصف (العربية)
          <textarea
            dir="rtl"
            value={serviceForm.details.includedDescriptionAr}
            onChange={(event) => updateDetailsField("includedDescriptionAr", event.target.value)}
          />
        </label>
      </div>

      <div className="admin-bilingual-list-grid">
        <div className="admin-bilingual-list-column">
          <strong>Included items (English)</strong>

          {serviceForm.details.includedItems.map((item, index) => (
            <div className="admin-dynamic-row" key={`included-en-${index}`}>
              <input
                dir="ltr"
                value={item}
                onChange={(event) => updateDetailsList(
                  "includedItems",
                  index,
                  event.target.value
                )}
              />
              <button
                type="button"
                className="admin-icon-button"
                onClick={() => updateDetailsField(
                  "includedItems",
                  serviceForm.details.includedItems.filter((_, i) => i !== index)
                )}
              >
                <X size={16} />
              </button>
            </div>
          ))}

          <button
            type="button"
            className="admin-secondary-button"
            onClick={() => updateDetailsField(
              "includedItems",
              [...serviceForm.details.includedItems, ""]
            )}
          >
            + Add English item
          </button>
        </div>

        <div className="admin-bilingual-list-column">
          <strong>العناصر المشمولة (العربية)</strong>

          {serviceForm.details.includedItemsAr.map((item, index) => (
            <div className="admin-dynamic-row" key={`included-ar-${index}`}>
              <input
                dir="rtl"
                value={item}
                onChange={(event) => updateDetailsList(
                  "includedItemsAr",
                  index,
                  event.target.value
                )}
              />
              <button
                type="button"
                className="admin-icon-button"
                onClick={() => updateDetailsField(
                  "includedItemsAr",
                  serviceForm.details.includedItemsAr.filter((_, i) => i !== index)
                )}
              >
                <X size={16} />
              </button>
            </div>
          ))}

          <button
            type="button"
            className="admin-secondary-button"
            onClick={() => updateDetailsField(
              "includedItemsAr",
              [...serviceForm.details.includedItemsAr, ""]
            )}
          >
            + إضافة عنصر عربي
          </button>
        </div>
      </div>
    </div>

    {/* How It Works */}
    <div className="admin-editor-section">
      <h3>How It Works / خطوات تقديم الخدمة</h3>

      <div className="admin-bilingual-grid">
        <label>Section title (English)
          <input
            dir="ltr"
            value={serviceForm.details.processTitle}
            onChange={(event) => updateDetailsField("processTitle", event.target.value)}
          />
        </label>

        <label>عنوان القسم (العربية)
          <input
            dir="rtl"
            value={serviceForm.details.processTitleAr}
            onChange={(event) => updateDetailsField("processTitleAr", event.target.value)}
          />
        </label>

        <label>Description (English)
          <textarea
            dir="ltr"
            value={serviceForm.details.processDescription}
            onChange={(event) => updateDetailsField("processDescription", event.target.value)}
          />
        </label>

        <label>الوصف (العربية)
          <textarea
            dir="rtl"
            value={serviceForm.details.processDescriptionAr}
            onChange={(event) => updateDetailsField("processDescriptionAr", event.target.value)}
          />
        </label>
      </div>

      {serviceForm.details.steps.map((step, index) => (
        <div className="admin-nested-editor" key={`step-${index}`}>
          <div className="admin-panel-heading">
            <strong>Step {index + 1} / الخطوة {index + 1}</strong>

            <button
              type="button"
              className="admin-icon-button"
              onClick={() => updateDetailsField(
                "steps",
                serviceForm.details.steps.filter((_, i) => i !== index)
              )}
            >
              <X size={16} />
            </button>
          </div>

          <div className="admin-bilingual-grid">
            <label>Step title (English)
              <input
                dir="ltr"
                value={step.title}
                onChange={(event) => updateStep(index, "title", event.target.value)}
              />
            </label>

            <label>عنوان الخطوة (العربية)
              <input
                dir="rtl"
                value={step.titleAr}
                onChange={(event) => updateStep(index, "titleAr", event.target.value)}
              />
            </label>

            <label>Description (English)
              <textarea
                dir="ltr"
                value={step.description}
                onChange={(event) => updateStep(index, "description", event.target.value)}
              />
            </label>

            <label>الوصف (العربية)
              <textarea
                dir="rtl"
                value={step.descriptionAr}
                onChange={(event) => updateStep(index, "descriptionAr", event.target.value)}
              />
            </label>
          </div>
        </div>
      ))}

      <button
        type="button"
        className="admin-secondary-button"
        onClick={() => updateDetailsField("steps", [
          ...serviceForm.details.steps,
          { title: "", description: "", titleAr: "", descriptionAr: "" }
        ])}
      >
        + Add step / إضافة خطوة
      </button>
    </div>

    {/* FAQs */}
    <div className="admin-editor-section">
      <h3>Frequently Asked Questions / الأسئلة الشائعة</h3>

      <div className="admin-bilingual-grid">
        <label>Section title (English)
          <input
            dir="ltr"
            value={serviceForm.details.faqTitle}
            onChange={(event) => updateDetailsField("faqTitle", event.target.value)}
          />
        </label>

        <label>عنوان القسم (العربية)
          <input
            dir="rtl"
            value={serviceForm.details.faqTitleAr}
            onChange={(event) => updateDetailsField("faqTitleAr", event.target.value)}
          />
        </label>

        <label>Description (English)
          <textarea
            dir="ltr"
            value={serviceForm.details.faqDescription}
            onChange={(event) => updateDetailsField("faqDescription", event.target.value)}
          />
        </label>

        <label>الوصف (العربية)
          <textarea
            dir="rtl"
            value={serviceForm.details.faqDescriptionAr}
            onChange={(event) => updateDetailsField("faqDescriptionAr", event.target.value)}
          />
        </label>
      </div>

      {serviceForm.details.faqs.map((faq, index) => (
        <div className="admin-nested-editor" key={`faq-${index}`}>
          <div className="admin-panel-heading">
            <strong>Question {index + 1} / السؤال {index + 1}</strong>

            <button
              type="button"
              className="admin-icon-button"
              onClick={() => updateDetailsField(
                "faqs",
                serviceForm.details.faqs.filter((_, i) => i !== index)
              )}
            >
              <X size={16} />
            </button>
          </div>

          <div className="admin-bilingual-grid">
            <label>Question (English)
              <input
                dir="ltr"
                value={faq.question}
                onChange={(event) => updateFaq(index, "question", event.target.value)}
              />
            </label>

            <label>السؤال (العربية)
              <input
                dir="rtl"
                value={faq.questionAr}
                onChange={(event) => updateFaq(index, "questionAr", event.target.value)}
              />
            </label>

            <label>Answer (English)
              <textarea
                dir="ltr"
                value={faq.answer}
                onChange={(event) => updateFaq(index, "answer", event.target.value)}
              />
            </label>

            <label>الإجابة (العربية)
              <textarea
                dir="rtl"
                value={faq.answerAr}
                onChange={(event) => updateFaq(index, "answerAr", event.target.value)}
              />
            </label>
          </div>
        </div>
      ))}

      <button
        type="button"
        className="admin-secondary-button"
        onClick={() => updateDetailsField("faqs", [
          ...serviceForm.details.faqs,
          { question: "", answer: "", questionAr: "", answerAr: "" }
        ])}
      >
        + Add FAQ / إضافة سؤال
      </button>
    </div>
<div className="admin-form-actions">
      <button type="button" className="admin-secondary-button" onClick={() => setShowServiceForm(false)}>{t.cancel}</button>
      <button type="submit" className="admin-primary-button">{t.save}</button>
    </div>
  </form>
)}{services.length === 0 ? <div className="admin-empty">{t.noServices}</div> : (
                  <div className="admin-services-grid">
                    {services.map((service) => (
                      <article className="admin-service-card" key={service.id}>
                        <div className="admin-service-card-icon"><Package size={22} /></div>
                        <span className={`admin-status status-${service.status.toLowerCase() === "active" ? "confirmed" : "cancelled"}`}>{service.status}</span>
                        <h3>{isArabic ? service.nameAr || service.name : service.name || service.nameAr}</h3>
                        <p>{isArabic ? service.descriptionAr || service.description : service.description || service.descriptionAr}</p>
                        <div className="admin-service-card-bottom">
                          <button className="admin-secondary-button" onClick={() => openEditService(service)}>{isArabic ? "تعديل" : "Edit"}</button>
                          <button type="button" className="admin-action admin-action-cancel" onClick={() => void handleDeleteService(service)}>
                            <X size={14} /> {isArabic ? "حذف" : "Delete"}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}
            {activeTab === "customers" && (
              <section className="admin-content">
                <div className="admin-section-heading">
                  <div>
                    <span className="admin-eyebrow">CUSTOMER RELATIONS</span>
                    <h2>{t.manageCustomers}</h2>
                    <p>{customers.length} {t.customers.toLowerCase()}</p>
                  </div>
                </div>

                <div className="admin-booking-tools">
                  <div className="admin-search">
                    <Search size={17} />
                    <input
                      value={customerSearch}
                      onChange={(event) => setCustomerSearch(event.target.value)}
                      placeholder={t.customerSearch}
                    />
                  </div>
                </div>

                {filteredCustomers.length === 0 ? (
                  <div className="admin-empty">{t.noCustomers}</div>
                ) : (
                  <div className="admin-compact-table-wrap">
                    <table className="admin-compact-table">
                      <thead>
                        <tr>
                          <th>Customer</th>
                          <th>Status</th>
                          <th>Bookings</th>
                          <th>Registered</th>
                          <th>Details</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      {filteredCustomers.map((customer) => {
                        const customerBookings = bookings.filter(
                          (booking) => booking.customerId === customer.id
                        );
                        const completedBookings = customerBookings.filter(
                          (booking) => booking.status.toLowerCase() === "completed"
                        ).length;

                        return (
                          <tbody key={customer.id}>
                            <tr>
                              <td>
                                <div className="admin-table-primary">
                                  <strong>{customer.firstName} {customer.lastName}</strong>
                                  <span>{customer.email}</span>
                                </div>
                              </td>
                              <td>
                                <span className={`admin-status status-${customer.isActive ? "confirmed" : "cancelled"}`}>
                                  {customer.isActive ? t.active : t.inactive}
                                </span>
                              </td>
                              <td>
                                <strong>{customerBookings.length}</strong>
                                <span className="admin-table-muted">
                                  {completedBookings} {t.completedCustomerBookings.toLowerCase()}
                                </span>
                              </td>
                              <td>{dateLabel(customer.createdAtUtc)}</td>
                              <td>
                                <button
                                  type="button"
                                  className="admin-table-details"
                                  onClick={() => setExpandedCustomerId(
                                    expandedCustomerId === customer.id ? null : customer.id
                                  )}
                                >
                                  <Info size={15} />
                                  {expandedCustomerId === customer.id ? "Hide details" : "View details"}
                                </button>
                              </td>
                              <td>
                                <div className="admin-row-menu">
                                  <button type="button" className="admin-row-menu-trigger"
                                    aria-label="Customer actions" title="Actions"
                                    popoverTarget={`customer-actions-${customer.id}`}>
                                    <MoreVertical size={18} />
                                  </button>
                                  <div id={`customer-actions-${customer.id}`} className="admin-row-menu-panel" popover="auto">
                                    <button type="button" popoverTarget={`customer-actions-${customer.id}`} popoverTargetAction="hide"
                                      onClick={() => void handleCustomerStatus(customer)}>
                                      {customer.isActive ? t.deactivateCustomer : t.activateCustomer}
                                    </button>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        );
                      })}
                    </table>
                  </div>
                )}
              </section>
            )}
            {activeTab === "articles" && <ArticlesManagement />}
            {activeTab === "seo" && <SEOPerformance isArabic={isArabic} />}
            {activeTab === "settings" && <WebsiteSettingsManagement isArabic={isArabic} />}

            {activeTab === "callbackRequests" && (
              <section className="admin-content">
                <div className="admin-section-heading">
                  <div>
                    <span className="admin-eyebrow">CUSTOMER RELATIONS</span>
                    <h2>{t.manageCallbackRequests}</h2>
                    <p>{callbackRequests.length} {t.callbackRequests.toLowerCase()}</p>
                  </div>
                </div>

                {callbackLoading ? (
                  <div className="admin-loading">
                    <RefreshCw className="refresh-spinning" />
                    {t.loading}
                  </div>
                ) : callbackRequests.length === 0 ? (
                  <div className="admin-empty">{t.noCallbackRequests}</div>
                ) : (
                  <div className="admin-compact-table-wrap">
  <table className="admin-compact-table">
    <thead>
      <tr>
        <th>{t.callbackName}</th>
        <th>{t.callbackPhone}</th>
        <th>{t.callbackServices}</th>
        <th>{t.callbackDate}</th>
        <th>Status</th>
        <th>Details</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
      {callbackRequests.map((request) => (
        <Fragment key={request.id}>
          <tr key={request.id}>
            <td><strong>{request.name}</strong></td>
            <td><a href={`tel:${request.mobileNumber}`}>{request.mobileNumber}</a></td>
            <td>{request.servicesNeeded.join(", ")}</td>
            <td>{new Date(request.createdAtUtc).toLocaleDateString(isArabic ? "ar-EG" : "en-GB")}</td>
            <td>
              <span className={`admin-status callback-status-${request.status.toLowerCase()}`}>
                {request.status === "New"
                  ? isArabic ? "\u062c\u062f\u064a\u062f" : "New"
                  : request.status === "Contacted"
                    ? isArabic ? "\u062a\u0645 \u0627\u0644\u062a\u0648\u0627\u0635\u0644" : "Contacted"
                    : isArabic ? "\u0645\u0643\u062a\u0645\u0644" : "Completed"}
              </span>
            </td>
            <td>
              <button
                type="button"
                className="admin-row-details-button"
                aria-label="View request details"
                title="View request details"
                onClick={() => setExpandedCallbackId(expandedCallbackId === request.id ? null : request.id)}
              >
                <Info size={16} />
              </button>
            </td>
            <td>
              <div className="admin-row-menu">
                <button type="button" className="admin-row-menu-trigger"
                  aria-label="Callback request actions" title="Actions"
                  popoverTarget={`callback-actions-${request.id}`}>
                  <MoreVertical size={18} />
                </button>
                <div id={`callback-actions-${request.id}`} className="admin-row-menu-panel" popover="auto">
                  {request.status === "New" && (
                    <button type="button" popoverTarget={`callback-actions-${request.id}`} popoverTargetAction="hide"
                      disabled={callbackUpdatingId === request.id}
                      onClick={() => void handleCallbackStatus(request.id, "Contacted")}>
                      {t.markContacted}
                    </button>
                  )}
                  {request.status !== "Completed" && (
                    <button type="button" popoverTarget={`callback-actions-${request.id}`} popoverTargetAction="hide"
                      disabled={callbackUpdatingId === request.id}
                      onClick={() => void handleCallbackStatus(request.id, "Completed")}>
                      <Check size={14} /> {t.markCompleted}
                    </button>
                  )}
                </div>
              </div>
            </td>
          </tr>
        </Fragment>
      ))}
    </tbody>
  </table>
</div>
                )}
              </section>
            )}
          {expandedCustomerId && (() => {
            const customer = customers.find((item) => item.id === expandedCustomerId);
            if (!customer) return null;
            const customerBookings = bookings.filter((booking) => booking.customerId === customer.id);
            const completedBookings = customerBookings.filter((booking) => booking.status.toLowerCase() === "completed").length;
            const cancelledBookings = customerBookings.filter((booking) => booking.status.toLowerCase() === "cancelled").length;
            return (
              <div className="admin-detail-overlay" onClick={() => setExpandedCustomerId(null)}>
                <section className="admin-detail-drawer" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
                  <div className="admin-detail-drawer-header">
                    <div><span className="admin-eyebrow">CUSTOMER PROFILE</span><h2>{customer.firstName} {customer.lastName}</h2><p>{customer.email}</p></div>
                    <button type="button" className="admin-detail-close" onClick={() => setExpandedCustomerId(null)} aria-label="Close"><X size={19} /></button>
                  </div>
                  <div className="admin-detail-drawer-body">
                    <div className="admin-detail-stat-grid">
                      <div><span>{t.totalCustomerBookings}</span><strong>{customerBookings.length}</strong></div>
                      <div><span>{t.completedCustomerBookings}</span><strong>{completedBookings}</strong></div>
                      <div><span>{t.cancelledCustomerBookings}</span><strong>{cancelledBookings}</strong></div>
                    </div>
                    <div className="admin-detail-section">
                      <h3>Account information</h3>
                      <div className="admin-detail-field"><span>{t.registered}</span><strong>{dateLabel(customer.createdAtUtc)}</strong></div>
                      <div className="admin-detail-field"><span>{t.lastLogin}</span><strong>{customer.lastLoginAtUtc ? dateLabel(customer.lastLoginAtUtc) : t.never}</strong></div>
                      <div className="admin-detail-field"><span>Status</span><strong>{customer.isActive ? t.active : t.inactive}</strong></div>
                      <div className="admin-detail-field"><span>ID</span><strong>{customer.id}</strong></div>
                    </div>
                    <div className="admin-detail-section">
                      <h3>{t.bookingHistory}</h3>
                      {customerBookings.length === 0 ? <p>{t.noCustomerBookings}</p> : (
                        <div className="admin-detail-history">
                          {[...customerBookings].sort((a, b) => new Date(b.createdAtUtc).getTime() - new Date(a.createdAtUtc).getTime()).map((booking) => (
                            <article className="admin-detail-history-item" key={booking.id}>
                              <div className="admin-detail-history-top"><strong>{serviceName(booking.serviceId)}</strong><span className={`admin-status status-${statusClass(booking.status)}`}>{statusLabel(booking.status)}</span></div>
                              <p>{dateLabel(booking.scheduledAtUtc)}</p>
                              <p>{[booking.street, booking.buildingNumber, booking.district, booking.city].filter(Boolean).join(", ")}</p>
                              <p>{t.phoneNumber}: {booking.phoneNumber}</p>
                            </article>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              </div>
            );
          })()}

          {expandedCallbackId && (() => {
            const request = callbackRequests.find((item) => item.id === expandedCallbackId);
            if (!request) return null;
            return (
              <div className="admin-detail-overlay" onClick={() => setExpandedCallbackId(null)}>
                <section className="admin-detail-drawer" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
                  <div className="admin-detail-drawer-header">
                    <div><span className="admin-eyebrow">CALLBACK REQUEST</span><h2>{request.name}</h2><p>{request.mobileNumber}</p></div>
                    <button type="button" className="admin-detail-close" onClick={() => setExpandedCallbackId(null)} aria-label="Close"><X size={19} /></button>
                  </div>
                  <div className="admin-detail-drawer-body">
                    <div className="admin-detail-section">
                      <h3>Request information</h3>
                      <div className="admin-detail-field"><span>{t.callbackDate}</span><strong>{new Date(request.createdAtUtc).toLocaleString(isArabic ? "ar-EG" : "en-GB")}</strong></div>
                      <div className="admin-detail-field"><span>Status</span><strong>{request.status}</strong></div>
                      <div className="admin-detail-field"><span>{t.callbackServices}</span><strong>{request.servicesNeeded.join(", ") || "—"}</strong></div>
                    </div>
                    <div className="admin-detail-section"><h3>{t.callbackMessage}</h3><p className="admin-detail-message">{request.message || "—"}</p></div>
                    <div className="admin-detail-drawer-actions">
                      {request.status === "New" && <button type="button" className="admin-action admin-action-start" disabled={callbackUpdatingId === request.id} onClick={() => void handleCallbackStatus(request.id, "Contacted")}>{t.markContacted}</button>}
                      {request.status !== "Completed" && <button type="button" className="admin-action admin-action-confirm" disabled={callbackUpdatingId === request.id} onClick={() => void handleCallbackStatus(request.id, "Completed")}><Check size={14} /> {t.markCompleted}</button>}
                    </div>
                  </div>
                </section>
              </div>
            );
          })()}
          </>
        )}
      </main>
    </div>
  );
}





























