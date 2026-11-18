import { useCallback, useEffect, useRef, useState } from 'react';
import Cropper from 'react-easy-crop';
import { useTranslation } from 'react-i18next';
import { useRegisterOverlay } from '../../helpers/keyboardActions';
import { uploadMyAvatar, removeMyAvatar } from '../../services/user.api';
import Toast from '../ui/Toast';
import '../../style/avatarUploader.css';

const MAX_BYTES  = 2 * 1024 * 1024;
const ACCEPTED   = ['image/jpeg', 'image/png', 'image/webp'];
const OUTPUT_PX  = 512;

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload  = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

/** يقص ويصغّر على المتصفح → الرفع بيبقى حوالي عشرات الـ KB بدل ميجابايتات */
async function cropToBlob(src, area) {
  const img = await loadImage(src);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = OUTPUT_PX;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, OUTPUT_PX, OUTPUT_PX);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('CROP_FAILED'))), 'image/webp', 0.9)
  );
}

export default function AvatarUploader({ hasAvatar = false, onChange }) {
  const { t } = useTranslation();
  const inputRef = useRef(null);

  const [source, setSource] = useState(null);       // object URL للصورة المختارة
  const [crop, setCrop]     = useState({ x: 0, y: 0 });
  const [zoom, setZoom]     = useState(1);
  const [area, setArea]     = useState(null);
  const [busy, setBusy]     = useState(false);

  const [toast, setToast] = useState({
    show: false, message: '', type: 'success',
    onConfirm: null, confirmText: '', cancelText: '',
  });
  const showToast  = (type, message, opts = {}) => setToast({ show: true, type, message, ...opts });
  const closeToast = () => setToast((p) => ({ ...p, show: false, onConfirm: null }));

  // تنضيف الـ object URL
  useEffect(() => () => { if (source) URL.revokeObjectURL(source); }, [source]);

  const closeCropper = () => {
    if (busy) return;
    setSource(null);
    setZoom(1);
    setCrop({ x: 0, y: 0 });
  };
  useRegisterOverlay(!!source, closeCropper);

  const onCropComplete = useCallback((_, pixels) => setArea(pixels), []);

  const onFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';                             // يسمح باختيار نفس الملف تاني
    if (!file) return;

    if (!ACCEPTED.includes(file.type))
      return showToast('error', t('avatar.invalidType', 'Only JPEG, PNG or WebP images are allowed'));
    if (file.size > MAX_BYTES)
      return showToast('error', t('avatar.tooLarge', 'Image must be 2MB or smaller'));

    setSource(URL.createObjectURL(file));
  };

  const save = async () => {
    if (!area || busy) return;
    setBusy(true);
    try {
      const blob = await cropToBlob(source, area);
      if (blob.size > MAX_BYTES) {
        showToast('error', t('avatar.tooLarge', 'Image must be 2MB or smaller'));
        return;
      }
      const { data } = await uploadMyAvatar(blob);
      onChange?.(data.avatar);
      setSource(null);
      setZoom(1);
      showToast('success', t('avatar.updated', 'Profile picture updated'));
    } catch (err) {
      showToast('error', err.response?.data?.message || t('error'));
    } finally {
      setBusy(false);
    }
  };

  const askRemove = () =>
    showToast('error', t('avatar.confirmRemove', 'Remove your profile picture?'), {
      onConfirm: async () => {
        try {
          await removeMyAvatar();
          closeToast();
          onChange?.(null);
          showToast('success', t('avatar.removed', 'Profile picture removed'));
        } catch (err) {
          closeToast();
          showToast('error', err.response?.data?.message || t('error'));
        }
      },
      confirmText: t('delete'),
      cancelText:  t('cancel'),
    });

  return (
    <>
      <div className="au-actions">
        <button
          type="button" className="au-btn" disabled={busy}
          title={t('avatar.change', 'Change photo')}
          aria-label={t('avatar.change', 'Change photo')}
          onClick={() => inputRef.current?.click()}
        >
          <i className="fas fa-camera" />
        </button>

        {hasAvatar && (
          <button
            type="button" className="au-btn au-btn--danger" disabled={busy}
            title={t('avatar.remove', 'Remove photo')}
            aria-label={t('avatar.remove', 'Remove photo')}
            onClick={askRemove}
          >
            <i className="fas fa-trash" />
          </button>
        )}

        <input ref={inputRef} type="file" accept={ACCEPTED.join(',')} hidden onChange={onFile} />
      </div>

      {source && (
        <div className="au-backdrop" role="dialog" aria-modal="true">
          <div className="au-modal">
            <h6 className="au-title">{t('avatar.adjust', 'Adjust your photo')}</h6>

            <div className="au-stage">
              <Cropper
                image={source}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>

            <input
              type="range" className="form-range mt-3" min={1} max={3} step={0.05}
              value={zoom} onChange={(e) => setZoom(Number(e.target.value))}
              aria-label={t('avatar.zoom', 'Zoom')}
            />

            <div className="au-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={closeCropper} disabled={busy}>
                {t('cancel')}
              </button>
              <button type="button" className="btn btn-primary" onClick={save} disabled={busy || !area}>
                {busy && <span className="spinner-border spinner-border-sm me-2" />}
                {t('avatar.save', 'Save')}
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={closeToast}
        onConfirm={toast.onConfirm}
        confirmText={toast.confirmText}
        cancelText={toast.cancelText}
        delay={4000}
      />
    </>
  );
}