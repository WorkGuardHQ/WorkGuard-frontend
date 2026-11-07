
// import { useTranslation } from 'react-i18next';
// import '../style/AppFooter.css';

// const AppFooter = () => {
//   const { t } = useTranslation();

//   return (
//     <footer className="app-footer">
//       <div className="footer-content">

//         {/* Left */}
//         <div className="footer-left">
//           <span className="footer-brand">
//             Work<span className="footer-brand-accent">Guard</span>
//           </span>
//           <span className="footer-divider" aria-hidden="true" />
//           <span className="footer-tagline">
//             Workforce Management &amp; Control Platform
//           </span>
//         </div>

//         {/* Center */}
//         <div className="footer-center">
//           <span className="footer-status">
//             <span className="footer-status-dot" aria-hidden="true"></span>
//             {t('systemOperational', 'All systems operational')}
//           </span>
//           <span className="footer-divider" aria-hidden="true" />
//           <span className="footer-copyright">
//             &copy; {new Date().getFullYear()} WorkGuard. {t('allRightsReserved', 'All rights reserved.')}
//           </span>
//         </div>

//         {/* Right */}
//         {/* <div className="footer-right">
//           <span className="footer-secure">
//             <i className="fas fa-shield-alt footer-secure-icon" aria-hidden="true"></i>
//             Secure Workforce Platform
//           </span>
//         </div> */}

//       {/* Right */}
//       <div className="footer-right">
//         <a
//           href="https://mokamu.com"
//           target="_blank"
//           rel="noopener noreferrer"
//           className="footer-mokamu-link"
//           aria-label="Visit Mokamu website"
//         >
//           Mokamu
//           <i className="fas fa-arrow-up-right-from-square" aria-hidden="true"></i>
//         </a>

//         <span className="footer-secure">
//           <i className="fas fa-shield-alt footer-secure-icon" aria-hidden="true"></i>
//           Secure Workforce Platform
//         </span>
//       </div>

//       </div>
//     </footer>
//   );
// };

// export default AppFooter;

import { useTranslation } from 'react-i18next';
import '../style/AppFooter.css';

const MOKAMU_URL = 'https://mokamu.com';
const CONTACT_URL = 'https://mokamu.com/contact';

const ExternalLink = ({ href, children, ...rest }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
    {children}
    <i className="fas fa-arrow-up-right-from-square footer-ext-icon" aria-hidden="true" />
  </a>
);

const AppFooter = () => {
  const { t } = useTranslation();

  return (
    <footer className="app-footer">
      <div className="footer-content">
        <p className="footer-copyright">
          <span className="footer-brand">
            Work<span className="footer-brand-accent">Guard</span>
          </span>
          <span className="footer-divider" aria-hidden="true" />
          <span>
            &copy; {new Date().getFullYear()} {t('allRightsReserved', 'All rights reserved.')}
          </span>
        </p>

        <nav className="footer-links" aria-label={t('footerNav', 'Footer')}>
          <ExternalLink href={CONTACT_URL}>
            {t('contactUs', 'Contact us')}
          </ExternalLink>

          <span className="footer-divider" aria-hidden="true" />

          <ExternalLink
            href={MOKAMU_URL}
            aria-label={`${t('poweredBy', 'Powered by')} Mokamu`}
          >
            {t('poweredBy', 'Powered by')} <strong>Mokamu</strong>
          </ExternalLink>
        </nav>
      </div>
    </footer>
  );
};

export default AppFooter;