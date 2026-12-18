const MAX_DIM = 1600;
const ALLOWED = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);

const fail = (code) => Object.assign(new Error(code), { code });

/** PDF يمر زي ما هو. الصور تتصغّر لـ 1600px وتتحول WebP. أي نوع تاني (مثلًا HEIC) يترفض. */
export async function prepareFile(file) {
  if (file.type === 'application/pdf') return file;
  if (!file.type.startsWith('image/')) throw fail('UNSUPPORTED_TYPE');

  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_DIM / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width  = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close?.();

    const blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.8));
    if (blob && blob.type === 'image/webp' && blob.size < file.size) {
      return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' });
    }
  } catch { /* نكمل بالأصلي لو مسموح */ }

  if (!ALLOWED.has(file.type)) throw fail('UNSUPPORTED_TYPE');
  return file;
}