// i18n
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// ─────────────────────────────────────────────────────────────
// Locale loaders
// ─────────────────────────────────────────────────────────────

const localeLoaders = {
  en: {
    translation: () => import("./locales/en/translation.json"),
    notifications: () => import("./locales/en/notifications.json"),
    overtimePolicy: () => import("./locales/en/overtimePolicy.json"),
    bonusPolicy: () => import("./locales/en/bonusPolicy.json"),
    overtimeEntry: () => import("./locales/en/overtimeEntry.json"),
    attendance: () => import("./locales/en/enAttendance.json"),
    companyReport: () => import("./locales/en/companyReport.json"),
    tenantEmail: () => import("./locales/en/tenantEmail.json"),
    Payroll: () => import("./locales/en/Payroll.json"),
    leave: () => import("./locales/en/Leave.json"),
    Addemployee: () => import("./locales/en/Addemployee.json"),
    EditEmployee: () => import("./locales/en/EditEmployee.json"),
    Dashboard: () => import("./locales/en/dashboard.json"),
    attendanceRepair: () => import("./locales/en/attendanceRepair.json"),
    department: () => import("./locales/en/endepartment.json"),
    subscriptionBanner: () =>
      import("./locales/en/subscriptionBanner.json"),
    BulkImport: () => import("./locales/en/BulkImport.json"),
    AdminJobScheduling: () =>
      import("./locales/en/AdminJobScheduling.json"),
    Attachments: () => import("./locales/en/Attachments.json"),
    statutory: () => import('./locales/en/statutory.json'),
  },

  ar: {
    translation: () => import("./locales/ar/translation.json"),
    notifications: () => import("./locales/ar/notifications.json"),
    overtimePolicy: () => import("./locales/ar/overtimePolicy.json"),
    bonusPolicy: () => import("./locales/ar/bonusPolicy.json"),
    overtimeEntry: () => import("./locales/ar/overtimeEntry.json"),
    attendance: () => import("./locales/ar/arAttendance.json"),
    companyReport: () => import("./locales/ar/companyReport.json"),
    tenantEmail: () => import("./locales/ar/tenantEmail.json"),
    Payroll: () => import("./locales/ar/Payroll.json"),
    leave: () => import("./locales/ar/Leave.json"),
    Addemployee: () => import("./locales/ar/Addemployee.json"),
    EditEmployee: () => import("./locales/ar/EditEmployee.json"),
    Dashboard: () => import("./locales/ar/dashboard.json"),
    attendanceRepair: () =>
      import("./locales/ar/attendanceRepair.json"),
    department: () => import("./locales/ar/ardepartment.json"),
    subscriptionBanner: () =>
      import("./locales/ar/subscriptionBanner.json"),
    BulkImport: () => import("./locales/ar/BulkImport.json"),
    AdminJobScheduling: () =>
      import("./locales/ar/AdminJobScheduling.json"),
    Attachments: () => import("./locales/ar/Attachments.json"),
    statutory: () => import('./locales/ar/statutory.json'),
  },
};

// ─────────────────────────────────────────────────────────────
// Namespaces
// ─────────────────────────────────────────────────────────────

const namespaces = [
  "translation",
  "notifications",
  "overtimePolicy",
  "bonusPolicy",
  "leave",
  "Addemployee",
  "EditEmployee",
  "Dashboard",
  "attendanceRepair",
  "department",
  "overtimeEntry",
  "attendance",
  "companyReport",
  "tenantEmail",
  "Payroll",
  "subscriptionBanner",
  "BulkImport",
  "AdminJobScheduling",
  "Attachments",
  "statutory",
];

// ─────────────────────────────────────────────────────────────
// Loaded languages cache
// ─────────────────────────────────────────────────────────────

const loadedLanguages = new Set();

async function loadLanguage(lang) {
  const language = lang === "ar" ? "ar" : "en";

  if (loadedLanguages.has(language)) {
    return;
  }

  const loaders = localeLoaders[language];

  const entries = await Promise.all(
    namespaces.map(async (namespace) => {
      const module = await loaders[namespace]();

      return [namespace, module.default];
    })
  );

  entries.forEach(([namespace, resources]) => {
    i18n.addResourceBundle(
      language,
      namespace,
      resources,
      true,
      true
    );
  });

  loadedLanguages.add(language);
}

// ─────────────────────────────────────────────────────────────
// Initial language
// ─────────────────────────────────────────────────────────────

const initialLanguage =
  localStorage.getItem("lang") === "ar" ? "ar" : "en";

// ─────────────────────────────────────────────────────────────
// Initialize i18next
// ─────────────────────────────────────────────────────────────

i18n.use(initReactI18next).init({
  resources: {},

  lng: initialLanguage,

  fallbackLng: "en",

  ns: namespaces,

  defaultNS: "translation",

  interpolation: {
    escapeValue: false,
  },
});

// ─────────────────────────────────────────────────────────────
// Initial language loading
// ─────────────────────────────────────────────────────────────

const initialLanguagePromise = loadLanguage(initialLanguage);

// ─────────────────────────────────────────────────────────────
// Safe language switching
// ─────────────────────────────────────────────────────────────

const originalChangeLanguage = i18n.changeLanguage.bind(i18n);

i18n.changeLanguage = async (lang, callback) => {
  await initialLanguagePromise;

  await loadLanguage(lang);

  return originalChangeLanguage(lang, callback);
};

export default i18n;