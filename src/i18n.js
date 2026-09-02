
// //i18n
// import i18n from "i18next";
// import { initReactI18next } from "react-i18next";

// import ar from "./locales/ar/translation.json";
// import en from "./locales/en/translation.json";

// import arNotifications from "./locales/ar/notifications.json";
// import enNotifications from "./locales/en/notifications.json";
// import arOvertimePolicy from "./locales/ar/overtimePolicy.json";
// import enOvertimePolicy from "./locales/en/overtimePolicy.json";
// import arBonusPolicy from "./locales/ar/bonusPolicy.json";
// import enBonusPolicy from "./locales/en/bonusPolicy.json";
// import arovertimeEntry from "./locales/ar/overtimeEntry.json";
// import enovertimeEntry from "./locales/en/overtimeEntry.json";
// import enAttendance from './locales/en/enAttendance.json';
// import arAttendance from './locales/ar/arAttendance.json';

// import enCompanyReport from './locales/en/companyReport.json';


// import arCompanyReport from './locales/ar/companyReport.json';

// import entenantEmail from './locales/en/tenantEmail.json'

// import artenantEmail from './locales/ar/tenantEmail.json'

// import enPayroll from './locales/en/Payroll.json';

// import arPayroll from './locales/ar/Payroll.json';

// import leaveEn from './locales/en/Leave.json';

// import leaveAr from './locales/ar/Leave.json';

// import AddemployeeEn from './locales/en/Addemployee.json';

// import AddemployeeAr from './locales/ar/Addemployee.json';

// import EditEmployeeEn from './locales/en/EditEmployee.json';

// import EditEmployeeAr from './locales/ar/EditEmployee.json';

// import enDashboard from './locales/en/dashboard.json';

// import arDashboard from './locales/ar/dashboard.json';

// import enattendanceRepair from './locales/en/attendanceRepair.json';

// import arattendanceRepair from './locales/ar/attendanceRepair.json';


// import ardepartment from './locales/ar/ardepartment.json';
// import endepartment from './locales/en/endepartment.json';

// import arsubscriptionBanner from './locales/ar/subscriptionBanner.json';
// import ensubscriptionBanner from './locales/en/subscriptionBanner.json';
// import enBulkImport from './locales/en/BulkImport.json';
// import arBulkImport from './locales/ar/BulkImport.json';
// import enAdminJobScheduling from'./locales/en/AdminJobScheduling.json';
// import arAdminJobScheduling from'./locales/ar/AdminJobScheduling.json';

// i18n
//   .use(initReactI18next)
//   .init({
//     resources: {
//       ar: {
//         translation: ar,
//         notifications: arNotifications
// ,
//         overtimePolicy: arOvertimePolicy,
//         bonusPolicy: arBonusPolicy,
//         overtimeEntry: arovertimeEntry,
//         attendance: arAttendance,
//         companyReport: arCompanyReport,
//          tenantEmail: artenantEmail,
//         Payroll: arPayroll,
//         leave : leaveAr,
//         Addemployee : AddemployeeAr,
//         EditEmployee :EditEmployeeAr,
//         Dashboard : arDashboard,
//         attendanceRepair: arattendanceRepair,
//         department: ardepartment,
//         subscriptionBanner:arsubscriptionBanner,
//         BulkImport: arBulkImport,
//         AdminJobScheduling:arAdminJobScheduling
//       },
//       en: {
//         translation: en,
//         notifications: enNotifications,
//         overtimePolicy: enOvertimePolicy,
//         bonusPolicy: enBonusPolicy,
//         overtimeEntry: enovertimeEntry,
//         attendance: enAttendance,
//         companyReport: enCompanyReport,
//         tenantEmail: entenantEmail,
//          Payroll: enPayroll,
//          leave : leaveEn,
//          Addemployee :AddemployeeEn,
//          EditEmployee :EditEmployeeEn,
//          Dashboard : enDashboard,
//           attendanceRepair: enattendanceRepair,
//           department: endepartment,
//           subscriptionBanner:ensubscriptionBanner,
//           BulkImport: enBulkImport,
//           AdminJobScheduling:enAdminJobScheduling
//       }
//     },

//     lng: "en",
//     fallbackLng: "en",

//     ns: ["translation","notifications", "overtimePolicy", "bonusPolicy","leave" ,"Addemployee","EditEmployee","Dashboard","attendanceRepair","department","overtimeEntry","attendance","companyReport","tenantEmail","Payroll","subscriptionBanner","BulkImport","AdminJobScheduling"],   
//     defaultNS: "translation",

//     interpolation: {
//       escapeValue: false
//     }
//   });

// export default i18n;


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