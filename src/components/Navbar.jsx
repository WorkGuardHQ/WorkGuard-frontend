// import React, { useState, useEffect, useRef } from "react";

// import { useTranslation } from "react-i18next";
// import { Link, useNavigate, useLocation } from "react-router-dom";
// import { apiGet } from "../helpers/api";
// import { isGlobalAdmin } from '../helpers/auth';
// import Toast from "./ui/Toast";
// import { updateUserLanguage } from "../services/user.api";
// import { openDocumentation } from "../services/docsService";
// import logo from "../assets/logolgoin - nav.png";
// import NotificationBell from './notifications/NotificationBell';
// import "../style/navbar-modern.css";

// function Navbar() {
//   // const DOCS_URL = "https://workguard-docs.vercel.app";

//   const { t, i18n } = useTranslation();
//   const [lang, setLang] = useState(localStorage.getItem("lang") || "en");
//   const [isAdmin, setIsAdmin] = useState(false);
//   const [error, setError] = useState("");
//   const [isCollapsed, setIsCollapsed] = useState(true);
//   const [scrolled, setScrolled] = useState(false);
//   const navigate = useNavigate();
//   const location = useLocation();
// const [showLangMenu, setShowLangMenu] = useState(false);
// const langMenuRef = useRef(null);

// const [showLogoutToast, setShowLogoutToast] = useState(false);


//   // تغيير اللغة وتخزينها
//   // const handleLanguageChange = (newLang) => {
//   //   setLang(newLang);
//   //   i18n.changeLanguage(newLang);
//   //   localStorage.setItem("lang", newLang);
//   //   document.documentElement.setAttribute("lang", newLang);
//   //   document.documentElement.setAttribute("dir", newLang === "ar" ? "rtl" : "ltr");
//   // };
// const handleLanguageChange = (newLang) => {
//   setLang(newLang);
//   i18n.changeLanguage(newLang);
//   localStorage.setItem("lang", newLang);
//   document.documentElement.setAttribute("lang", newLang);
//   document.documentElement.setAttribute("dir", newLang === "ar" ? "rtl" : "ltr");

//   // مزامنة تفضيل اللغة مع الباك اند عشان النوتيفيكيشن يترندر باللغة الصح
//   updateUserLanguage(newLang).catch(() => {
//     // فشل التحديث هنا مش critical — اللغة في الفرونت شغالة عادي،
//     // بس النوتيفيكيشن هيفضل يترندر باللغة القديمة المخزنة لحد ما
//     // المحاولة الجاية تنجح. متعمدين متعرضلوش error toast عشان
//     // متكسرش تجربة تغيير اللغة نفسها.
//   });
// };
//   // أول ما الصفحة تفتح، طبق اللغة المخزنة
//   useEffect(() => {
//     i18n.changeLanguage(lang);
//     document.documentElement.setAttribute("lang", lang);
//     document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
//   }, [lang, i18n]);

//   // Handle scroll effect
//   useEffect(() => {
//     const handleScroll = () => {
//       setScrolled(window.scrollY > 20);
//     };

//     window.addEventListener("scroll", handleScroll);
//     return () => window.removeEventListener("scroll", handleScroll);
//   }, []);

//   // التشيك على صلاحية الأدمن
//   useEffect(() => {
//     const checkRole = async () => {
//       try {
//         const res = await apiGet("/users/profile");
//         setIsAdmin(res.data.role === "admin");
//       } catch (err) {
//         setError(t("error") || "Error");
//         setTimeout(() => setError(""), 3000);
//       }
//     };
//     checkRole();
//   }, [t]);

//   // Close navbar on route change (mobile)
//   useEffect(() => {
//     setIsCollapsed(true);
//   }, [location.pathname]);

//   // const handleLogout = () => {
//   //   localStorage.removeItem("token");
//   //   navigate("/");
//   // };

//   const toggleNavbar = () => {
//     setIsCollapsed(!isCollapsed);
//   };

//   // Check if link is active
//   const isActiveLink = (path) => {
//     return location.pathname === path;
//   };

// // console.log("isAdmin:", isAdmin);


// useEffect(() => {
//   const handleClickOutside = (e) => {
//     if (
//       langMenuRef.current &&
//       !langMenuRef.current.contains(e.target)
//     ) {
//       setShowLangMenu(false);
//     }
//   };

//   document.addEventListener("mousedown", handleClickOutside);

//   return () => {
//     document.removeEventListener("mousedown", handleClickOutside);
//   };
// }, []);

//   return (
//     <>
//     <nav className={`navbar navbar-expand-lg fixed-top modern-navbar ${scrolled ? 'scrolled' : ''}`}>
//       <div className="container-fluid navbar-container">
//         {/* Logo & Brand */}
//         <div className="navbar-logo-wrapper">
//           <img src={logo} alt="WorkGuard" className="navbar-logo" />
//           {/* <h2 className="navbar-brand-text">WorkGuard </h2> */}
//         </div>

//         {/* Error Display */}
//         {error && (
//           <div className="navbar-error">
//             <i className="fas fa-exclamation-circle me-2"></i>
//             {error}
//           </div>
//         )}

//         {/* Toggler for Mobile */}
//         <button
//           className="navbar-toggler modern-navbar-toggler"
//           type="button"
//           onClick={toggleNavbar}
//           aria-controls="navbarNav"
//           aria-expanded={!isCollapsed}
//           aria-label="Toggle navigation"
//         >
//           <span className="navbar-toggler-icon-custom"></span>
//         </button>



//         {/* Navbar Content */}
//         <div 
//           className={`collapse navbar-collapse navbar-collapse-modern ${!isCollapsed ? 'show' : ''}`} 
//           id="navbarNav"
//         >
//           {/* Navigation Links */}
//           <ul className="navbar-nav me-auto navbar-nav-modern">
//             {/* Attendance */}
//             <li className="nav-item nav-item-modern">
//               <Link 
//                 className={`nav-link nav-link-modern ${isActiveLink('/attendance') ? 'active' : ''}`} 
//                 to="/attendance"
//               >
               
//                 <i className="fa-solid fa-user-check"></i>
//                 {/* <i className="fa-solid fa-business-time"></i> */}
//                 {/* <i className="fas fa-clock"></i> */}
//                 {t("attendance.attendance")}
//               </Link>
//             </li>

//             {/* Admin Links */}
//             {isAdmin && (
//               <>
//                 {/* Dashboard X */}
//                 <li className="nav-item nav-item-modern">
//                   <Link 
//                     className={`nav-link nav-link-modern ${isActiveLink('/admin/dashboard') ? 'active' : ''}`} 
//                     to="/admin/dashboard"
//                   >
//                     {/* <i className="fas fa-chart-line"></i> */}

//                     <i className="fa-solid fa-gauge-high"></i>
//                     {t("Dashboard")}
//                   </Link>
//                 </li>

//                 {/* Dashboard */}
//                 {/* <li className="nav-item nav-item-modern">
//                   <Link 
//                     className={`nav-link nav-link-modern ${isActiveLink('/admin/dashboardx') ? 'active' : ''}`} 
//                     to="/admin/dashboardx"
//                   >
//                     <i className="fas fa-tachometer-alt"></i>
//                     {t("adminDashboard")}
//                   </Link>
//                 </li> */}

//                 {/* Employee Attendance */}
//                 <li className="nav-item nav-item-modern">
//                   <Link 
//                     className={`nav-link nav-link-modern ${isActiveLink('/employee-attendance') ? 'active' : ''}`} 
//                     to="/employee-attendance"
//                   >
//                     {/* <i className="fas fa-users-clock"></i> */}

//                     <i className="fa-solid fa-clipboard-check"></i>
//                     {/* <i className="fa-solid fa-calendar-check"></i> */}
// {/* <i className="fa-solid fa-users-viewfinder"></i> */}

//                     {t("emp.attendance")}
//                   </Link>
//                 </li>

//                 {/* Branches */}
//                 {/* <li className="nav-item nav-item-modern">
//                   <Link 
//                     className={`nav-link nav-link-modern ${isActiveLink('/adminbranches') ? 'active' : ''}`} 
//                     to="/adminbranches"
//                   >
//                     <i className="fas fa-building"></i>
//                     {t("branches")}
//                   </Link>
//                 </li> */}

//                 {/* Devices */}
//                 {/* <li className="nav-item nav-item-modern">
//                   <Link 
//                     className={`nav-link nav-link-modern ${isActiveLink('/admin/devices') ? 'active' : ''}`} 
//                     to="/admin/devices"
//                   >
//                     <i className="fas fa-mobile-alt"></i>
//                     {t("deviceManagement")}
//                   </Link>
//                 </li> */}

//                 {/* Leave Management */}
//                 {/* <li className="nav-item nav-item-modern">
//                   <Link 
//                     className={`nav-link nav-link-modern ${isActiveLink('/admin/leaves') ? 'active' : ''}`} 
//                     to="/admin/leaves"
//                   >
//                     <i className="fas fa-calendar-check"></i>
//                     {t("leaveManagement")}
//                   </Link>
//                 </li> */}
//               </>
//             )}

//             {/* Profile */}
//             <li className="nav-item nav-item-modern">
//               <Link 
//                 className={`nav-link nav-link-modern ${isActiveLink('/profile/me') ? 'active' : ''}`} 
//                 to="/profile/me"
//               >
//                 {/* <i className="fas fa-user"></i> */}
//                 <i className="fa-solid fa-circle-user"></i>
                
//                 {t("profile")}
//               </Link>
//             </li>

//             {/* Leaves */}
//             <li className="nav-item nav-item-modern">
//               <Link 
//                 className={`nav-link nav-link-modern ${isActiveLink('/my-leaves') ? 'active' : ''}`} 
//                 to="/my-leaves"
//               >
//                 <i className="fas fa-calendar-plus"></i>
//                 {t('leave.MyLeaves')}
//               </Link>
//             </li>
//           </ul>

//           {/* Right Section - Language & Logout */}
//           <div className="navbar-actions">
            
//  <NotificationBell />
//             {/* Language Selector */}
//             {/* <select
//               className="form-select language-selector"
//               value={lang}
//               onChange={(e) => handleLanguageChange(e.target.value)}
//             >
//               <option value="en">🇬🇧 English</option>
//               <option value="ar">🇸🇦 العربية</option>
//             </select> */}
// {/* Language Switcher */}
// <div
//   className="lang-switcher-pro"
//   ref={langMenuRef}
// >
//   <button
//     className="lang-trigger"
//     onClick={() => setShowLangMenu(!showLangMenu)}
//     aria-label="Change language"
//   >
//     <i className="fas fa-globe"></i>
//   </button>

//   {showLangMenu && (
//     <div className="lang-menu">
//       <button
//         className={`lang-item ${lang === "en" ? "active" : ""}`}
//         onClick={() => {
//           handleLanguageChange("en");
//           setShowLangMenu(false);
//         }}
//       >
//         <span>🇬🇧 English</span>
//         {lang === "en" && <i className="fas fa-check"></i>}
//       </button>

//       <button
//         className={`lang-item ${lang === "ar" ? "active" : ""}`}
//         onClick={() => {
//           handleLanguageChange("ar");
//           setShowLangMenu(false);
//         }}
//       >
//         <span>🇸🇦 العربية</span>
//         {lang === "ar" && <i className="fas fa-check"></i>}
//       </button>
//     </div>
//   )}
// </div>

// {/* Settings — Global Admin Only */}
// {isGlobalAdmin() && (
//   <Link
//     to="/settings/email"
//     className={`nav-link-icon-btn ${isActiveLink('/settings/email') ? 'active' : ''}`}
//     title={t('emailSettings')}
//   >
//     <i className="fas fa-gear" />
//   </Link>
// )}
// <button
//   className="nav-link-icon-btn"
//   onClick={() => openDocumentation(isAdmin)}
// >
//     <i className="fas fa-circle-question"></i>

//   {/* <i className="fas fa-book-open"></i> */}
// </button>


//             {/* Logout Button */}
//             {/* <button className="btn logout-btn" onClick={handleLogout}>
//               <i className="fas fa-sign-out-alt"></i>
//               {t("logout")}
//             </button> */}


// <button
//   className="btn logout-btn"
//   onClick={() => setShowLogoutToast(true)}
// >
//   <i className="fas fa-sign-out-alt"></i>
//   <span className="logout-text">{t("logout")}</span>
// </button>
//             {/* <button className="btn logout-btn " onClick={handleLogout} >
//   <i className="fas fa-sign-out-alt"></i>
 
//   <span className="logout-text">
//     {t("logout")}
//     </span>
// </button> */}

//           </div>
//         </div>
//       </div>
//     </nav>

//       <Toast
//   show={showLogoutToast}
//   type="warning"
//   message={t("logoutConfirm") || "Are you sure you want to logout?"}
//   confirmText={t("yes") || "Yes"}
//   cancelText={t("cancel") || "Cancel"}
//   onClose={() => setShowLogoutToast(false)}
//   onConfirm={async () => {
//     localStorage.removeItem("token");
//     window.dispatchEvent(new Event("auth-changed"));

//     navigate("/");
//   }}
// /> 
// </>
//   );
// }

// export default Navbar;


import React, { useState, useEffect, useRef } from "react";

import { useTranslation } from "react-i18next";
import { Link, useNavigate, useLocation } from "react-router-dom";

import { isAdmin,isGlobalAdmin ,isViewControlOnly, } from '../helpers/auth';
import Toast from "./ui/Toast";
import { updateUserLanguage } from "../services/user.api";
import { openDocumentation } from "../services/docsService";
import logo from "../assets/logolgoin - nav.png";
import NotificationBell from './notifications/NotificationBell';
import "../style/navbar-modern.css";

function Navbar() {
  const { t, i18n } = useTranslation();
  const admin = isAdmin();
const globalAdmin = isGlobalAdmin();
const viewControlOnly = isViewControlOnly();

  const [lang, setLang] = useState(localStorage.getItem("lang") || "en");
  // const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState("");
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [showLangMenu, setShowLangMenu] = useState(false);
  const langMenuRef = useRef(null);

  const [showLogoutToast, setShowLogoutToast] = useState(false);

  // ✅ ref على الـ <nav> نفسها عشان نقدر نقيس ارتفاعها الحقيقي
  const navRef = useRef(null);

  const handleLanguageChange = (newLang) => {
    setLang(newLang);
    i18n.changeLanguage(newLang);
    localStorage.setItem("lang", newLang);
    document.documentElement.setAttribute("lang", newLang);
    document.documentElement.setAttribute("dir", newLang === "ar" ? "rtl" : "ltr");

    updateUserLanguage(newLang).catch(() => {
      // فشل التحديث هنا مش critical
    });
  };

  useEffect(() => {
    i18n.changeLanguage(lang);
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
  }, [lang, i18n]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // useEffect(() => {
  //   const checkRole = async () => {
  //     try {
  //       const res = await apiGet("/users/profile");
  //       setIsAdmin(res.data.role === "admin");
  //     } catch (err) {
  //       setError(t("error") || "Error");
  //       setTimeout(() => setError(""), 3000);
  //     }
  //   };
  //   checkRole();
  // }, [t]);

  useEffect(() => {
    setIsCollapsed(true);
  }, [location.pathname]);

 const toggleNavbar = () => {
  setIsCollapsed(prev => !prev);
};
useEffect(() => {
  const handleClickOutside = (event) => {
    if (!isCollapsed && navRef.current && !navRef.current.contains(event.target)) {
      setIsCollapsed(true);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);

  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, [isCollapsed]);

  const isActiveLink = (path) => {
    return location.pathname === path;
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(e.target)
      ) {
        setShowLangMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // ===========================================================
  // ✅ FIX: النافبار بتغطي بداية الصفحة على الموبايل
  // -----------------------------------------------------------
  // المشكلة: كان فيه padding-top ثابت (70px) على الـ body، لكن
  // ارتفاع النافبار الحقيقي بيتغيّر حسب الحالة (رسالة error ظاهرة
  // ولا لأ، عدد لينكات الأدمن، طول النص بالعربي، صف الأيقونات
  // اللي دايمًا ظاهر تحت اللوجو على الموبايل...). فالرقم الثابت
  // كان بيظبط بس في حالة واحدة ومش في الباقي.
  //
  // الحل: نقيس ارتفاع النافبار الفعلي لحظيًا بـ ResizeObserver،
  // ونحطه كـ CSS variable (--app-navbar-height) على <html>.
  // الـ body بقى بياخد padding-top = var(--app-navbar-height)
  // بدل رقم مكتوب يدويًا، فمهما اتغيّر ارتفاع النافبار (فتح/قفل
  // المينيو، ظهور خطأ، تغيير اللغة...) الصفحة بتتظبط لوحدها فورًا.
  // ===========================================================
  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl) return;

    const applyHeight = (height) => {
      document.documentElement.style.setProperty(
        "--app-navbar-height",
        `${Math.ceil(height)}px`
      );
    };

    // قيمة أولية فورية (قبل ما الـ ResizeObserver يشتغل) عشان
    // منسيبش "فليك" لحظة تحميل الصفحة
    applyHeight(navEl.offsetHeight);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        applyHeight(entry.contentRect.height);
      }
    });

    resizeObserver.observe(navEl);

    return () => resizeObserver.disconnect();
    // بنعيد التركيب/المراقبة كل ما أي حاجة ممكن تغيّر ارتفاع
    // النافبار تتغيّر، عشان القياس الأولي يبقى دايمًا صح
  }, [isCollapsed, error, admin, lang, showLangMenu]);

  return (
    <>
      <nav
        ref={navRef}
        className={`navbar navbar-expand-lg fixed-top modern-navbar ${scrolled ? 'scrolled' : ''}`}
      >
        <div className="container-fluid navbar-container">
          {/* Logo & Brand */}
          <div className="navbar-logo-wrapper">
            <img src={logo} alt="WorkGuard" className="navbar-logo" />
          </div>

          {/* Error Display */}
          {error && (
            <div className="navbar-error">
              <i className="fas fa-exclamation-circle me-2"></i>
              {error}
            </div>
          )}

          {/* Toggler for Mobile */}
          <button
            className="navbar-toggler modern-navbar-toggler"
            type="button"
            onClick={toggleNavbar}
            aria-controls="navbarNav"
            aria-expanded={!isCollapsed}
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon-custom"></span>
          </button>

          {/* Navbar Content */}
          <div
            className={`collapse navbar-collapse navbar-collapse-modern ${!isCollapsed ? 'show' : ''}`}
            id="navbarNav"
          >
            {/* Navigation Links */}
            <ul className="navbar-nav me-auto navbar-nav-modern">
              {/* Attendance */}
              {!viewControlOnly && (
  <li className="nav-item nav-item-modern">
    <Link
      className={`nav-link nav-link-modern ${isActiveLink('/attendance') ? 'active' : ''}`}
      to="/attendance"
    >
      <i className="fa-solid fa-user-check"></i>
      {t("attendance.attendance")}
    </Link>
  </li>
)}
              {/* <li className="nav-item nav-item-modern">
                <Link
                  className={`nav-link nav-link-modern ${isActiveLink('/attendance') ? 'active' : ''}`}
                  to="/attendance"
                >
                  <i className="fa-solid fa-user-check"></i>
                  {t("attendance.attendance")}
                </Link>
              </li> */}

              {/* Admin Links */}
              {admin && (
                <>
                  <li className="nav-item nav-item-modern">
                    <Link
                      className={`nav-link nav-link-modern ${isActiveLink('/admin/dashboard') ? 'active' : ''}`}
                      to="/admin/dashboard"
                    >
                      <i className="fa-solid fa-gauge-high"></i>
                      {t("Dashboard")}
                    </Link>
                  </li>

                  <li className="nav-item nav-item-modern">
                    <Link
                      className={`nav-link nav-link-modern ${isActiveLink('/employee-attendance') ? 'active' : ''}`}
                      to="/employee-attendance"
                    >
                      <i className="fa-solid fa-clipboard-check"></i>
                      {t("emp.attendance")}
                    </Link>
                  </li>
                </>
              )}

              {/* Profile */}
              <li className="nav-item nav-item-modern">
                <Link
                  className={`nav-link nav-link-modern ${isActiveLink('/profile/me') ? 'active' : ''}`}
                  to="/profile/me"
                >
                  <i className="fa-solid fa-circle-user"></i>
                  {t("profile")}
                </Link>
              </li>

              {/* Leaves */}
              {/* <li className="nav-item nav-item-modern">
                <Link
                  className={`nav-link nav-link-modern ${isActiveLink('/my-leaves') ? 'active' : ''}`}
                  to="/my-leaves"
                >
                  <i className="fas fa-calendar-plus"></i>
                  {t('leave.MyLeaves')}
                </Link>
              </li> */}

              {!viewControlOnly && (
  <li className="nav-item nav-item-modern">
    <Link
      className={`nav-link nav-link-modern ${isActiveLink('/my-leaves') ? 'active' : ''}`}
      to="/my-leaves"
    >
      <i className="fas fa-calendar-plus"></i>
      {t('leave.MyLeaves')}
    </Link>
  </li>
)}

            </ul>

            {/* Right Section - Language & Logout */}
            <div className="navbar-actions">

              <NotificationBell />

              {/* Language Switcher */}
              <div className="lang-switcher-pro" ref={langMenuRef}>
                <button
                  className="lang-trigger"
                  onClick={() => setShowLangMenu(!showLangMenu)}
                  aria-label="Change language"
                >
                  <i className="fas fa-globe"></i>
                </button>

                {showLangMenu && (
                  <div className="lang-menu">
                    <button
                      className={`lang-item ${lang === "en" ? "active" : ""}`}
                      onClick={() => {
                        handleLanguageChange("en");
                        setShowLangMenu(false);
                      }}
                    >
                      <span>🇬🇧 English</span>
                      {lang === "en" && <i className="fas fa-check"></i>}
                    </button>

                    <button
                      className={`lang-item ${lang === "ar" ? "active" : ""}`}
                      onClick={() => {
                        handleLanguageChange("ar");
                        setShowLangMenu(false);
                      }}
                    >
                      <span>🇸🇦 العربية</span>
                      {lang === "ar" && <i className="fas fa-check"></i>}
                    </button>
                  </div>
                )}
              </div>

              {/* Settings — Global Admin Only */}
              {globalAdmin && (
                <Link
                  to="/settings/email"
                  className={`nav-link-icon-btn ${isActiveLink('/settings/email') ? 'active' : ''}`}
                  title={t('emailSettings')}
                >
                  <i className="fas fa-gear" />
                </Link>
              )}

              <button
                className="nav-link-icon-btn"
                // onClick={() => openDocumentation(admin)}
                onClick={() => openDocumentation()}
              >
                <i className="fas fa-circle-question"></i>
              </button>

              {/* Logout Button */}
              <button
                className="btn logout-btn"
                onClick={() => setShowLogoutToast(true)}
              >
                <i className="fas fa-sign-out-alt"></i>
                <span className="logout-text">{t("logout")}</span>
              </button>

            </div>
          </div>
        </div>
      </nav>

      <Toast
        show={showLogoutToast}
        type="warning"
        message={t("logoutConfirm") || "Are you sure you want to logout?"}
        confirmText={t("yes") || "Yes"}
        cancelText={t("cancel") || "Cancel"}
        onClose={() => setShowLogoutToast(false)}
        onConfirm={async () => {
          localStorage.removeItem("token");
          window.dispatchEvent(new Event("auth-changed"));

          navigate("/");
        }}
      />
    </>
  );
}

export default Navbar;