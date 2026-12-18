
// // src/components/ui/Toast.jsx
// import { useEffect, useRef } from 'react';
// import { createPortal } from 'react-dom';

// function Toast({
//   show,
//   message,
//   type = 'success',
//   onClose,
//   onConfirm,
//   confirmText = 'Confirm',
//   cancelText = 'Cancel',
//   delay = 5000
// }) {
//   const onCloseRef = useRef(onClose);
//   const autoHideTimerRef = useRef(null);

//   useEffect(() => {
//     onCloseRef.current = onClose;
//   }, [onClose]);

//   useEffect(() => {
//     if (autoHideTimerRef.current) {
//       clearTimeout(autoHideTimerRef.current);
//       autoHideTimerRef.current = null;
//     }

//     if (!show || onConfirm) {
//       return;
//     }

//     autoHideTimerRef.current = setTimeout(() => {
//       onCloseRef.current?.();
//       autoHideTimerRef.current = null;
//     }, delay);

//     return () => {
//       if (autoHideTimerRef.current) {
//         clearTimeout(autoHideTimerRef.current);
//         autoHideTimerRef.current = null;
//       }
//     };
//   }, [show, onConfirm, delay]);

//   const handleClose = () => {
//     onCloseRef.current?.();
//   };

//   const handleConfirm = async () => {
//     if (!onConfirm) return;

//     await onConfirm();
//     onCloseRef.current?.();
//   };

//   const typeStyles = {
//     success: {
//       accent: '#198754',
//       bg: '#f0fdf4',
//       text: '#14532d',
//       icon: (
//         <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
//           <circle cx="12" cy="12" r="10" fill="#198754" />
//           <path
//             d="M8 12.5l2.5 2.5L16 9.5"
//             stroke="#fff"
//             strokeWidth="2"
//             strokeLinecap="round"
//             strokeLinejoin="round"
//           />
//         </svg>
//       )
//     },

//     error: {
//       accent: '#dc3545',
//       bg: '#fef2f2',
//       text: '#7f1d1d',
//       icon: (
//         <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
//           <circle cx="12" cy="12" r="10" fill="#dc3545" />
//           <path
//             d="M9 9l6 6M15 9l-6 6"
//             stroke="#fff"
//             strokeWidth="2"
//             strokeLinecap="round"
//           />
//         </svg>
//       )
//     },

//     warning: {
//       accent: '#ffc107',
//       bg: '#fffbeb',
//       text: '#78350f',
//       icon: (
//         <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
//           <circle cx="12" cy="12" r="10" fill="#ffc107" />
//           <path
//             d="M12 7v6"
//             stroke="#78350f"
//             strokeWidth="2"
//             strokeLinecap="round"
//           />
//           <circle cx="12" cy="16.5" r="1" fill="#78350f" />
//         </svg>
//       )
//     }
//   };

//   const styles = typeStyles[type] || typeStyles.success;

//   if (!show) {
//     return null;
//   }

//   return createPortal(
//     <div
//       className="toast-container position-fixed bottom-0 end-0 p-3"
//       style={{ zIndex: 99999 }}
//     >
//       <div
//         className="toast border-0 show"
//         role="alert"
//         aria-live="assertive"
//         aria-atomic="true"
//         style={{
//           backgroundColor: styles.bg,
//           borderLeft: `4px solid ${styles.accent}`,
//           borderRadius: '12px',
//           boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
//           overflow: 'hidden',
//           minWidth: '320px'
//         }}
//       >
//         <div className="toast-body p-3">
//           <div className="d-flex align-items-start gap-2">
//             <div className="mt-1">{styles.icon}</div>

//             <div
//               className="flex-grow-1"
//               style={{ color: styles.text }}
//             >
//               <div
//                 className="mb-2"
//                 style={{
//                   fontSize: '0.95rem',
//                   fontWeight: 500
//                 }}
//               >
//                 {message}
//               </div>

//               {onConfirm ? (
//                 <div className="d-flex justify-content-end gap-2 mt-2">
//                   <button
//                     className="btn btn-sm"
//                     style={{
//                       backgroundColor: 'transparent',
//                       border: `1px solid ${styles.accent}55`,
//                       color: styles.text,
//                       borderRadius: '8px',
//                       padding: '4px 14px'
//                     }}
//                     onClick={handleClose}
//                   >
//                     {cancelText}
//                   </button>

//                   <button
//                     className="btn btn-sm text-white"
//                     style={{
//                       backgroundColor: styles.accent,
//                       borderRadius: '8px',
//                       padding: '4px 14px',
//                       border: 'none'
//                     }}
//                     onClick={handleConfirm}
//                   >
//                     {confirmText}
//                   </button>
//                 </div>
//               ) : null}
//             </div>

//             {!onConfirm && (
//               <button
//                 className="btn-close"
//                 style={{
//                   fontSize: '0.7rem',
//                   opacity: 0.6
//                 }}
//                 onClick={handleClose}
//                 aria-label="Close"
//               />
//             )}
//           </div>
//         </div>
//       </div>
//     </div>,
//     document.body
//   );
// }

// export default Toast;


// src/components/ui/Toast.jsx
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './Toast.css';

const ICONS = {
  success: <path d="M8 12.5l2.5 2.5L16 9.5" />,
  error: <path d="M9 9l6 6M15 9l-6 6" />,
  warning: (
    <>
      <path d="M12 7.5v5.5" />
      <circle cx="12" cy="16.6" r=".6" fill="currentColor" />
    </>
  ),
  info: (
    <>
      <path d="M12 11v5.5" />
      <circle cx="12" cy="7.8" r=".6" fill="currentColor" />
    </>
  ),
};

function Toast({
  show,
  message,
  type = 'success',
  onClose,
  onConfirm,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  delay = 5000,
}) {
  const onCloseRef = useRef(onClose);
  const [busy, setBusy] = useState(false);
  const kind = ICONS[type] ? type : 'success';

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  /* auto-hide (not for confirm dialogs) */
  useEffect(() => {
    if (!show || onConfirm) return undefined;
    const timer = setTimeout(() => onCloseRef.current?.(), delay);
    return () => clearTimeout(timer);
  }, [show, message, onConfirm, delay]);

  /* Esc to close */
  useEffect(() => {
    if (!show) return undefined;
    const onKey = (e) => e.key === 'Escape' && onCloseRef.current?.();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [show]);

  if (!show) return null;

  const handleClose = () => onCloseRef.current?.();

  const handleConfirm = async () => {
    if (!onConfirm || busy) return;
    setBusy(true);
    try {
      await onConfirm();
      onCloseRef.current?.();
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div
      className={`wg-toast-layer ${onConfirm ? 'wg-toast-layer--modal' : ''}`}
      onClick={onConfirm ? handleClose : undefined}
    >
      <div
        className={`wg-toast wg-toast--${kind}`}
        role={onConfirm ? 'alertdialog' : 'alert'}
        aria-live="assertive"
        aria-atomic="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="wg-toast__body">
          <span className="wg-toast__icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" strokeWidth="1.8" />
              {ICONS[kind]}
            </svg>
          </span>

          <div className="wg-toast__message">{message}</div>

          {!onConfirm && (
            <button type="button" className="wg-toast__close" onClick={handleClose} aria-label="Close">
              ×
            </button>
          )}
        </div>

        {onConfirm && (
          <div className="wg-toast__actions">
            <button type="button" className="wg-toast__btn wg-toast__btn--ghost" onClick={handleClose} disabled={busy}>
              {cancelText}
            </button>
            <button type="button" className="wg-toast__btn wg-toast__btn--solid" onClick={handleConfirm} disabled={busy}>
              {busy && <span className="wg-toast__spinner" />}
              {confirmText}
            </button>
          </div>
        )}

        {!onConfirm && (
          <span
            key={message}
            className="wg-toast__progress"
            style={{ animationDuration: `${delay}ms` }}
          />
        )}
      </div>
    </div>,
    document.body
  );
}

export default Toast;
