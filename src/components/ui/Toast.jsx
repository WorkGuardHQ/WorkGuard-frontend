
// src/components/ui/Toast.jsx
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

function Toast({
  show,
  message,
  type = 'success',
  onClose,
  onConfirm,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  delay = 5000
}) {
  const onCloseRef = useRef(onClose);
  const autoHideTimerRef = useRef(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (autoHideTimerRef.current) {
      clearTimeout(autoHideTimerRef.current);
      autoHideTimerRef.current = null;
    }

    if (!show || onConfirm) {
      return;
    }

    autoHideTimerRef.current = setTimeout(() => {
      onCloseRef.current?.();
      autoHideTimerRef.current = null;
    }, delay);

    return () => {
      if (autoHideTimerRef.current) {
        clearTimeout(autoHideTimerRef.current);
        autoHideTimerRef.current = null;
      }
    };
  }, [show, onConfirm, delay]);

  const handleClose = () => {
    onCloseRef.current?.();
  };

  const handleConfirm = async () => {
    if (!onConfirm) return;

    await onConfirm();
    onCloseRef.current?.();
  };

  const typeStyles = {
    success: {
      accent: '#198754',
      bg: '#f0fdf4',
      text: '#14532d',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" fill="#198754" />
          <path
            d="M8 12.5l2.5 2.5L16 9.5"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    },

    error: {
      accent: '#dc3545',
      bg: '#fef2f2',
      text: '#7f1d1d',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" fill="#dc3545" />
          <path
            d="M9 9l6 6M15 9l-6 6"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )
    },

    warning: {
      accent: '#ffc107',
      bg: '#fffbeb',
      text: '#78350f',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" fill="#ffc107" />
          <path
            d="M12 7v6"
            stroke="#78350f"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="12" cy="16.5" r="1" fill="#78350f" />
        </svg>
      )
    }
  };

  const styles = typeStyles[type] || typeStyles.success;

  if (!show) {
    return null;
  }

  return createPortal(
    <div
      className="toast-container position-fixed bottom-0 end-0 p-3"
      style={{ zIndex: 99999 }}
    >
      <div
        className="toast border-0 show"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        style={{
          backgroundColor: styles.bg,
          borderLeft: `4px solid ${styles.accent}`,
          borderRadius: '12px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
          overflow: 'hidden',
          minWidth: '320px'
        }}
      >
        <div className="toast-body p-3">
          <div className="d-flex align-items-start gap-2">
            <div className="mt-1">{styles.icon}</div>

            <div
              className="flex-grow-1"
              style={{ color: styles.text }}
            >
              <div
                className="mb-2"
                style={{
                  fontSize: '0.95rem',
                  fontWeight: 500
                }}
              >
                {message}
              </div>

              {onConfirm ? (
                <div className="d-flex justify-content-end gap-2 mt-2">
                  <button
                    className="btn btn-sm"
                    style={{
                      backgroundColor: 'transparent',
                      border: `1px solid ${styles.accent}55`,
                      color: styles.text,
                      borderRadius: '8px',
                      padding: '4px 14px'
                    }}
                    onClick={handleClose}
                  >
                    {cancelText}
                  </button>

                  <button
                    className="btn btn-sm text-white"
                    style={{
                      backgroundColor: styles.accent,
                      borderRadius: '8px',
                      padding: '4px 14px',
                      border: 'none'
                    }}
                    onClick={handleConfirm}
                  >
                    {confirmText}
                  </button>
                </div>
              ) : null}
            </div>

            {!onConfirm && (
              <button
                className="btn-close"
                style={{
                  fontSize: '0.7rem',
                  opacity: 0.6
                }}
                onClick={handleClose}
                aria-label="Close"
              />
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default Toast;