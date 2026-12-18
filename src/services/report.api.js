// src/services/report.api.js
import apiInstance from '../helpers/api';  // axios instance (default export)
import { apiGet }  from '../helpers/api';  // named export for JSON calls

/* ── helpers ─────────────────────────────────────────────── */
function toQuery(params = {}) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== '' && v !== null && v !== undefined) q.append(k, String(v));
  });
  return q.toString();
}

/** Blob download — بيستخدم axios instance مباشرة */


export async function downloadReportFile(url, filename, options = {}) {
  // const response = await apiInstance.get(url, { responseType: 'blob' });
 const response = await apiInstance.request({
    url, method: options.method || 'get', data: options.data, responseType: 'blob',
  });
  // ✅ لو مفيش filename متبعت يدويًا، هات الاسم من الـ header
  //    اللي الباك إند بيبعته أصلاً في Content-Disposition
  let resolvedFilename = filename;

  if (!resolvedFilename) {
    const disposition = response.headers['content-disposition'];

    if (disposition) {
      // يدعم الصيغتين: filename="x.xlsx" و filename*=UTF-8''x.xlsx
      const utf8Match  = disposition.match(/filename\*=UTF-8''([^;]+)/i);
      const plainMatch = disposition.match(/filename="?([^";]+)"?/i);

      if (utf8Match?.[1]) {
        resolvedFilename = decodeURIComponent(utf8Match[1]);
      } else if (plainMatch?.[1]) {
        resolvedFilename = plainMatch[1];
      }
    }
  }

  // ✅ fallback أخير لو الـ header مش موجود لأي سبب (مثلاً CORS
  // مش سامح بقراءة الـ header ده من الفرونت)
  if (!resolvedFilename) {
    resolvedFilename = 'report.xlsx';
  }

  const blob = new Blob(
    [response.data],
    { type: response.headers['content-type'] }
  );

  const link    = document.createElement('a');
  link.href     = URL.createObjectURL(blob);
  link.download = resolvedFilename;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}

// أخطاء الـ blob (409 مثلًا) بترجع كـ Blob، دي بتحوّلها لـ JSON
export async function parseBlobError(err) {
  try { return JSON.parse(await err.response.data.text()); } catch { return null; }
}

export const getPayrollRegister = (params = {}) =>
  apiGet(`/payroll/register?${toQuery(params)}`);

export const exportPayrollRegister = (body) =>
  downloadReportFile('/payroll/register/export', null, { method: 'post', data: body });
/* ─────────────────────────────────────────────────────────────
   COMPANY MONTH
   params: { year, month, branchId?, departmentId?,
             payrollApprovedOnly?, page?, limit? }
───────────────────────────────────────────────────────────── */
export const getCompanyMonthReport = (params = {}) =>
  apiGet(`/reports/company/month?${toQuery({ format:'json', ...params })}`);

export const downloadCompanyMonthPdf = (params = {}) =>
  downloadReportFile(
    `/reports/company/month?${toQuery({ ...params, format:'pdf', page:1, limit:9999 })}`,
    `company_report_${params.year}_${String(params.month).padStart(2,'0')}.pdf`
  );

export const downloadCompanyMonthExcel = (params = {}) =>
  downloadReportFile(
    `/reports/company/month?${toQuery({ ...params, format:'excel', page:1, limit:9999 })}`,
    `company_report_${params.year}_${String(params.month).padStart(2,'0')}.xlsx`
  );

/* ─────────────────────────────────────────────────────────────
   COMPANY YEAR
───────────────────────────────────────────────────────────── */
export const getCompanyYearReport = (params = {}) =>
  apiGet(`/reports/company/year?${toQuery({ format:'json', ...params })}`);

export const downloadCompanyYearPdf = (params = {}) =>
  downloadReportFile(
    `/reports/company/year?${toQuery({ ...params, format:'pdf', page:1, limit:9999 })}`,
    `company_report_year_${params.year}.pdf`
  );

export const downloadCompanyYearExcel = (params = {}) =>
  downloadReportFile(
    `/reports/company/year?${toQuery({ ...params, format:'excel', page:1, limit:9999 })}`,
    `company_report_year_${params.year}.xlsx`
  );

/* ─────────────────────────────────────────────────────────────
   USER MONTH
───────────────────────────────────────────────────────────── */
export const getUserMonthReport = (userId, params = {}) =>
  apiGet(`/reports/user/${userId}/month?${toQuery({ format:'json', ...params })}`);

export const downloadUserMonthPdf = (userId, params = {}) =>
  downloadReportFile(
    `/reports/user/${userId}/month?${toQuery({ ...params, format:'pdf' })}`,
    `employee_report_${params.year}_${String(params.month).padStart(2,'0')}.pdf`
  );

// export const downloadUserMonthExcel = (userId, params = {}) =>
//   downloadReportFile(
//     `/reports/user/${userId}/month?${toQuery({ ...params, format:'excel' })}`,
//     `employee_report_${params.year}_${String(params.month).padStart(2,'0')}.xlsx`
//   );

export const downloadUserMonthExcel = (userId, params = {}) =>
  downloadReportFile(
    `/reports/user/${userId}/month?${toQuery({
      ...params,
      format: 'excel',
    })}`
  );



export const getHistoryReport = (params = {}) =>
  apiGet(`/reports/history?${toQuery(params)}`);

export const downloadHistoryExcel = (params = {}) =>
  downloadReportFile(`/reports/history?${toQuery({ ...params, format: 'excel' })}`);