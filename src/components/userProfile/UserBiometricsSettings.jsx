//UserBiometricsSettings.jsx
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toggleBiometricsRequirement } from '../../services/user.api';

import Toast from '../ui/Toast';

const UserBiometricsSettings = ({ user, isAdmin, onUpdated }) => {
  const { t } = useTranslation();

  const [loading, setLoading] = useState(false);
  const [enabled, setEnabled] = useState(
    user?.securitySettings?.requireBiometrics ?? false
  );
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  if (!user) return null;

  const toggle = async () => {
    const prev = enabled;
    const next = !prev;
    setEnabled(next);
    setLoading(true);
    try {
     await toggleBiometricsRequirement(user._id, {
  requireBiometrics: next
});

      setToast({ show: true, type: 'success', message: next ? t('biometrics.toastEnabled') : t('biometrics.toastDisabled') });
      onUpdated?.();
    } catch {
      setEnabled(prev);
      setToast({ show: true, type: 'error', message: t('common.error') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="d-flex align-items-center justify-content-between py-2">
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#1e293b' }}>
            <i className="fa-solid fa-fingerprint me-2" style={{ color: '#6366f1' }} />
            {t('biometrics.requirement')}
          </div>
          {user.biometricsLastVerifiedAt && (
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 2 }}>
              {t('biometrics.lastVerified')}: {new Date(user.biometricsLastVerifiedAt).toLocaleString()}
            </div>
          )}
        </div>

        {isAdmin ? (
          /* ── Toggle switch ── */
          <button
            onClick={toggle}
            disabled={loading}
            style={{
              position: 'relative', width: 44, height: 24, borderRadius: 12,
              border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              background: enabled ? '#6366f1' : '#cbd5e1',
              transition: 'background 0.2s', flexShrink: 0,
            }}
            title={enabled ? t('common.enabled') : t('common.disabled')}
          >
            <span style={{
              position: 'absolute', top: 3, left: enabled ? 23 : 3,
              width: 18, height: 18, borderRadius: '50%', background: '#fff',
              transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
            }} />
          </button>
        ) : (
          <span style={{
            fontSize: '0.75rem', fontWeight: 600, padding: '3px 10px', borderRadius: 20,
            background: enabled ? '#ede9fe' : '#f1f5f9',
            color: enabled ? '#6d28d9' : '#475569',
          }}>
            {enabled ? t('common.enabled') : t('common.disabled')}
          </span>
        )}
      </div>

      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast(p => ({ ...p, show: false }))}
      />
    </>
  );
};

export default UserBiometricsSettings;

