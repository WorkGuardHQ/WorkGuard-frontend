// src/services/bulkImport.api.js

import { apiGet, apiPost, apiPostFile } from '../helpers/api';


/* ─────────────────────────────────────────────────────────────
   VALIDATE EMPLOYEE EXCEL
   POST /api/users/bulk-import/validate  (multipart/form-data)
───────────────────────────────────────────────────────────── */
export const validateEmployeeImport = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiPostFile(
    '/users/bulk-import/validate',
    formData
  );

  return response.data;
};


/* ─────────────────────────────────────────────────────────────
   CONFIRM EMPLOYEE IMPORT
   POST /api/users/bulk-import/confirm
   body: { sessionId, confirmOverage }
───────────────────────────────────────────────────────────── */
export const confirmEmployeeImport = (sessionId, confirmOverage = false) =>
  apiPost('/users/bulk-import/confirm', { sessionId, confirmOverage });


/* ─────────────────────────────────────────────────────────────
   GET IMPORT SESSION
   GET /api/users/bulk-import/session/:id
───────────────────────────────────────────────────────────── */
export const getEmployeeImportSession = (sessionId) =>
  apiGet(`/users/bulk-import/session/${sessionId}`);


/* ─────────────────────────────────────────────────────────────
   DOWNLOAD EXCEL TEMPLATE
   GET /api/users/bulk-import/template
───────────────────────────────────────────────────────────── */
export const downloadEmployeeImportTemplate = async () => {
  const response = await apiGet('/users/bulk-import/template', { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'employee_import_template.xlsx');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};


/* ─────────────────────────────────────────────────────────────
   GET IMPORT SESSION ERRORS (paginated)
   GET /api/users/bulk-import/session/:id/errors?page=N&limit=25
───────────────────────────────────────────────────────────── */
export const getEmployeeImportSessionErrors = (sessionId, page = 1, limit = 25) =>
  apiGet(`/users/bulk-import/session/${sessionId}/errors`, { params: { page, limit } });