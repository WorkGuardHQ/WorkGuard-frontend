// SubscriptionBanner.jsx
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { getSubscriptionBanner } from "../../services/subscription/subscriptionStatus.service";
import { formatDisplayDate } from "../../helpers/timezone";
import { isGlobalAdmin } from "../../helpers/auth";

import "../../style/Subscription/SubscriptionBanner.css";

const BANNER_CONFIG = {
  info: {
    cardClass: "sb-info",
    icon: "fa-solid fa-circle-info",
    titleKey: "infoTitle",
    descriptionKey: "infoDescription",
  },

  warning: {
    cardClass: "sb-warning",
    icon: "fa-solid fa-triangle-exclamation",
    titleKey: "warningTitle",
    descriptionKey: "warningDescription",
  },

  critical: {
    cardClass: "sb-critical",
    icon: "fa-solid fa-circle-exclamation",
    titleKey: "criticalTitle",
    descriptionKey: "criticalDescription",
  },

  expired: {
    cardClass: "sb-expired",
    icon: "fa-solid fa-circle-xmark",
    titleKey: "expiredTitle",
    descriptionKey: "expiredDescription",
  },
};

const DISMISS_PREFIX = "subscription_banner_";

const buildDismissKey = (level) => {
  const today = new Date().toISOString().slice(0, 10);
  return `${DISMISS_PREFIX}${level}_${today}`;
};

// Wraps the dynamic fragment of an already-translated string (a day count,
// or "today"/"tomorrow") in a <strong> so the one number/word that matters
// reads first — without touching the translation content itself.
const highlight = (text, needle) => {
  if (needle === undefined || needle === null) return text;
  const value = String(needle);
  const index = text.indexOf(value);
  if (index === -1) return text;

  return (
    <>
      {text.slice(0, index)}
      <strong className="sb-highlight">{value}</strong>
      {text.slice(index + value.length)}
    </>
  );
};

export default function SubscriptionBanner() {
  const { t } = useTranslation("subscriptionBanner");

  const [banner, setBanner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!isGlobalAdmin()) {
      setLoading(false);
      return;
    }

    const loadBanner = async () => {
      try {
        const { data } = await getSubscriptionBanner();

        if (data?.show) {
          const dismissed = sessionStorage.getItem(buildDismissKey(data.level));

          if (!dismissed) {
            setBanner(data);
          }
        }
      } catch (error) {
        if (import.meta.env.DEV) {
          console.error("[SubscriptionBanner]", error);
        }
      } finally {
        setLoading(false);
      }
    };

    loadBanner();
  }, []);

  if (loading || dismissed || !banner) {
    return null;
  }

  const config = BANNER_CONFIG[banner.level];

  if (!config) {
    return null;
  }

  const expirationDate = banner.endDate
    ? formatDisplayDate(banner.endDate, banner.timezone)
    : null;

  const buildTitle = () => {
    switch (banner.level) {
      case "critical": {
        const when = banner.daysRemaining === 0 ? t("today") : t("tomorrow");
        return highlight(t(config.titleKey, { when }), when);
      }

      case "expired":
        return t(config.titleKey);

      default:
        return highlight(
          t(config.titleKey, { days: banner.daysRemaining }),
          banner.daysRemaining
        );
    }
  };

  const buildDescription = () => {
    if (banner.level === "expired") {
      return highlight(
        t(config.descriptionKey, { days: banner.graceDaysRemaining }),
        banner.graceDaysRemaining
      );
    }

    return t(config.descriptionKey);
  };

  const title = buildTitle();
  const description = buildDescription();

  return (
    <div className="sb-sticky-zone">
      <div
        className={`sb-card ${config.cardClass}`}
        role="alert"
        aria-live="polite"
      >
        <button
          type="button"
          className="sb-close"
          aria-label={t("dismiss")}
          title={t("dismiss")}
          onClick={() => {
            sessionStorage.setItem(buildDismissKey(banner.level), "1");
            setDismissed(true);
          }}
        >
          <i className="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>

        <div className="sb-row">
          <div className="sb-icon">
            <i className={config.icon} aria-hidden="true"></i>
          </div>

          <div className="sb-body">
            {banner.planName && (
              <span className="sb-plan">
                {banner.planName} {t("plan")}
              </span>
            )}

            <h6 className="sb-title">{title}</h6>
            <p className="sb-description">{description}</p>

            {expirationDate && (
              <div className="sb-date">
                <i className="fa-regular fa-calendar" aria-hidden="true"></i>
                <span className="sb-date-label">{t("expirationDate")}</span>
                <span className="sb-date-value">{expirationDate}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}