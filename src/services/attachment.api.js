import api from '../helpers/api';            // ← غيّري لنفس الـ instance اللي في payroll.api.js
import { prepareFile } from '../helpers/prepareUpload';

const data = (r) => r.data;

export const listAttachments   = (params) => api.get('/attachments', { params }).then(data);
export const requestUploadUrl  = (body)   => api.post('/attachments/upload-url', body).then(data);
export const confirmUpload     = (id)     => api.post(`/attachments/${id}/confirm`).then(data);
export const getAttachmentUrl  = (id, inline = false) =>
  api.get(`/attachments/${id}/url`, { params: inline ? { inline: 1 } : {} }).then(data);
export const deleteAttachment  = (id)     => api.delete(`/attachments/${id}`).then(data);
export const keepAttachment    = (id)     => api.patch(`/attachments/${id}/keep`).then(data);
export const holdAttachment    = (id, hold) => api.patch(`/attachments/${id}/hold`, { hold }).then(data);
export const getStorageSettings = ()      => api.get('/attachments/settings').then(data);
export const updateRetention   = (body)   => api.put('/attachments/settings/retention', body).then(data);
// نفس بادئة مسارات الـ register الموجودة عندك في payroll.api.js
export const listPayrollBatches = (params) => api.get('/payroll/register/batches', { params }).then(data);

/** رفع مباشر لـ R2. fetch عادي (مش الـ axios instance) عشان الـ Authorization ما يتبعتش لطرف تالت */
async function putToR2(uploadUrl, file, headers) {
  const res = await fetch(uploadUrl, { method: 'PUT', headers, body: file });
  if (!res.ok) throw Object.assign(new Error('Upload to storage failed'), { code: 'PUT_FAILED' });
}

/** تدفق كامل: ضغط ← طلب رابط ← رفع ← تأكيد */
export async function uploadAttachment({ file, category, subjectId, note, onStage = () => {} }) {
  onStage('preparing');
  const prepared = await prepareFile(file);

  onStage('uploading');
  const init = await requestUploadUrl({
    category, subjectId, note,
    filename: prepared.name, mimeType: prepared.type, size: prepared.size,
  });
  await putToR2(init.uploadUrl, prepared, init.headers);

  onStage('confirming');
  return confirmUpload(init.id);
}