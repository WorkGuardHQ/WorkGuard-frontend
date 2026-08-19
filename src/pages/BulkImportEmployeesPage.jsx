import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  validateEmployeeImport,
  confirmEmployeeImport,
  downloadEmployeeImportTemplate,
    getEmployeeImportSessionErrors,

} from '../services/bulkImport.api';
import OverageConfirmationToast from '../components/subscription/OverageConfirmationToast';
import Toast from '../components/ui/Toast';

const STEPS = { UPLOAD: 'upload', REPORT: 'report', RESULT: 'result' };


const ALLOWED_EXTENSIONS = ['.xlsx', '.xls'];
const MAX_FILE_SIZE = 15 * 1024 * 1024; 


//helper
function isSafeUrl(url) {
  try {
    const parsed = new URL(url, window.location.origin);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}


function renderCellValue(value, fallback = '—') {
  if (value === null || value === undefined || value === '') {
    return fallback;
  }

  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }

  if (typeof value === 'object') {
    // ExcelJS hyperlink object
    if (value.hyperlink) {
      if (isSafeUrl(value.hyperlink)) {
        return (
          <>
            {value.text || fallback}
            {' '}
            <a
              href={value.hyperlink}
              target="_blank"
              rel="noopener noreferrer"
            >
              Learn more
            </a>
          </>
        );
      }

      // الرابط غير آمن → اعرض النص فقط
      return value.text || fallback;
    }

    // أي object عادي
    if (value.text) {
      return value.text;
    }

    return JSON.stringify(value);
  }

  return String(value);
}


export default function BulkImportEmployeesPage() {
  const { t } = useTranslation('BulkImport');
  const navigate = useNavigate();

  const [step, setStep] = useState(STEPS.UPLOAD);
  const [file, setFile] = useState(null);
  const [validating, setValidating] = useState(false);
  const [report, setReport] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState(null);
  const [overageWarning, setOverageWarning] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'error' });
const [errorPage, setErrorPage] = useState(1); // 1-based — نفس الباك
  const [errorsLoading, setErrorsLoading] = useState(false);
  const showToast = (type, message) => setToast({ show: true, type, message });

  const handleDownloadTemplate = async () => {
    setDownloading(true);
    try {
      await downloadEmployeeImportTemplate();
    } catch {
      showToast('error', t('errors.templateDownloadFailed') || 'Failed to download template');
    } finally {
      setDownloading(false);
    }
  };

// const ALLOWED_EXTENSIONS = ['.xlsx', '.xls'];
// const MAX_FILE_SIZE = 15 * 1024 * 1024; // نفس حد الباك

const handleValidate = async () => {
  if (!file) return;

  const ext = '.' + file.name.split('.').pop().toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    showToast('error', t('errors.invalidFileType') || 'Only Excel files (.xlsx, .xls) are allowed');
    return;
  }
  if (file.size > MAX_FILE_SIZE) {
    showToast('error', t('errors.fileTooLarge') || 'File exceeds the 15MB limit');
    return;
  }

  setValidating(true);
  try {
    const data = await validateEmployeeImport(file);
    setReport(data);
    setStep(STEPS.REPORT);
  } catch (err) {
    showToast('error', err.response?.data?.message || t('errors.validateFailed') || 'Failed to validate file');
  } finally {
    setValidating(false);
  }
};

  const loadErrorPage = async (page) => {
    if (!report?.sessionId) return;
    setErrorsLoading(true);
    try {
      const res = await getEmployeeImportSessionErrors(report.sessionId, page, 25);
      setReport(prev => ({ ...prev, errors: res.data.errors, pagination: res.data.pagination }));
      setErrorPage(page);
    } catch {
      showToast('error', t('errors.loadErrorsFailed') || 'Failed to load errors');
    } finally {
      setErrorsLoading(false);
    }
  };




const handleConfirm = async (forceConfirm = false) => {
  if (!report?.sessionId) return;
  setConfirming(true);
  try {
    const res = await confirmEmployeeImport(report.sessionId, forceConfirm);
    // ✅ res.data بيحتوي partial:true تلقائيًا لو الباك رجع 207 — مفيش داعي لفحص إضافي هنا
    setResult(res.data);
    setStep(STEPS.RESULT);
  } catch (err) {
    const response = err?.response?.data;
    const status = err?.response?.status;

    if (status === 409 && response?.requiresConfirmation) {
      setOverageWarning(response.warnings);
      return;
    }

    if (status === 409) {
      showToast('error', response?.message || t('errors.alreadyProcessing') || 'This import is already being processed or completed.');
      return;
    }

    showToast('error', response?.message || t('errors.confirmFailed') || 'Failed to import employees');
  } finally {
    setConfirming(false);
  }
};


  const resetAll = () => {
    setStep(STEPS.UPLOAD);
    setFile(null);
    setReport(null);
    setResult(null);
    setOverageWarning(null);
    setErrorPage(1);
  };

  return (
    <div className="container mt-4 mb-5">
      <Toast show={toast.show} message={toast.message} type={toast.type}
        onClose={() => setToast(p => ({ ...p, show: false }))} />

      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="mb-0">
          <i className="fas fa-file-import me-2" />
          {t('title') || 'Bulk Import Employees'}
        </h2>
        <button className="btn btn-outline-secondary" onClick={() => navigate('/admin/employees')}>
          <i className="fas fa-arrow-left me-2" />{t('actions.back') || 'Back'}
        </button>
      </div>

      {/* Step indicator */}
      <div className="d-flex gap-2 mb-4">
        {[STEPS.UPLOAD, STEPS.REPORT, STEPS.RESULT].map((s, i) => (
          <div key={s}
            className={`flex-grow-1 text-center py-2 rounded ${step === s ? 'bg-primary text-white' : 'bg-light text-muted'}`}>
            {i + 1}. {t(`steps.${s}`) || s}
          </div>
        ))}
      </div>

      {/* ══ STEP 1 — UPLOAD ══ */}
      {step === STEPS.UPLOAD && (
        <div className="card">
          <div className="card-body">
            <p className="text-muted">
              {t('upload.description') ||
                'Upload an Excel file to create multiple employees at once. Download the template below first — it includes your branches/departments and validation rules.'}
            </p>

            <button className="btn btn-outline-primary mb-4" onClick={handleDownloadTemplate} disabled={downloading}>
              {downloading
                ? <span className="spinner-border spinner-border-sm me-2" />
                : <i className="fas fa-file-excel me-2" />}
              {t('upload.downloadTemplate') || 'Download Excel Template'}
            </button>

            <div className="mb-3">
              <label className="form-label">{t('upload.selectFile') || 'Select Excel File'}</label>
              <input
                type="file" className="form-control" accept=".xlsx,.xls"
                onChange={e => setFile(e.target.files?.[0] || null)}
              />
            </div>

            <button className="btn btn-primary" disabled={!file || validating} onClick={handleValidate}>
              {validating
                ? <><span className="spinner-border spinner-border-sm me-2" />{t('upload.validating') || 'Validating...'}</>
                : <><i className="fas fa-check-double me-2" />{t('upload.validate') || 'Validate File'}</>}
            </button>
          </div>
        </div>
      )}

      {/* ══ STEP 2 — REPORT ══ */}
      {step === STEPS.REPORT && report && (
        <div>
          <div className="row g-3 mb-4">
            {[
              { label: t('report.totalRows') || 'Total Rows', value: report.totalRows, color: 'primary' },
              { label: t('report.validRows') || 'Valid', value: report.validRows, color: 'success' },
              { label: t('report.invalidRows') || 'Invalid', value: report.invalidRows, color: report.invalidRows ? 'danger' : 'secondary' },
            ].map(c => (
              <div className="col-4" key={c.label}>
                <div className={`card border-${c.color} text-center py-3`}>
                  <div className={`fs-3 fw-bold text-${c.color}`}>{c.value}</div>
                  <div className="text-muted small">{c.label}</div>
                </div>
              </div>
            ))}
          </div>

          {report.invalidRows > 0 && (
            <div className="card mb-4 border-danger">
              <div className="card-header bg-danger bg-opacity-10 fw-semibold d-flex justify-content-between align-items-center">
                <span>
                  <i className="fas fa-triangle-exclamation me-2 text-danger" />
                  {t('report.errorsTitle') || 'Rows with errors — fix these in your file and re-upload'}
                </span>
                {report.pagination?.totalPages > 1 && (
                  <span className="small text-muted fw-normal">
                    {t('report.pageOf', { page: errorPage, total: report.pagination.totalPages })
                      || `Page ${errorPage} of ${report.pagination.totalPages}`}
                  </span>
                )}
              </div>
              <div className="table-responsive position-relative">
                {errorsLoading && (
                  <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-white bg-opacity-75" style={{ zIndex: 1 }}>
                    <span className="spinner-border spinner-border-sm" />
                  </div>
                )}
                <table className="table table-sm mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>{t('report.row') || 'Row'}</th>
                      <th>{t('report.name') || 'Name'}</th>
                      <th>{t('report.email') || 'Email'}</th>
                      <th>{t('report.errors') || 'Errors'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.errors.map(e => (
                      <tr key={e.rowNumber}>
                        <td>{renderCellValue(e.rowNumber)}</td>
                        <td>{renderCellValue(e.name)}</td>
                        <td>{renderCellValue(e.email)}</td>
                        <td>
                          <ul className="mb-0 ps-3">
                            {e.errors.map((err, i) => (
                              <li key={i}>
                                <strong>{renderCellValue(err.field)}:</strong>{' '}
                                {renderCellValue(err.message, 'Invalid value')}
                              </li>
                            ))}
                          </ul>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {report.pagination?.totalPages > 1 && (
                <div className="card-footer d-flex justify-content-center align-items-center gap-2 py-2">
                  <button className="btn btn-sm btn-outline-secondary"
                    disabled={errorPage <= 1 || errorsLoading}
                    onClick={() => loadErrorPage(errorPage - 1)}>
                    <i className="fas fa-chevron-left" />
                  </button>
                  <span className="small text-muted">
                    {errorPage} / {report.pagination.totalPages}
                  </span>
                  <button className="btn btn-sm btn-outline-secondary"
                    disabled={errorPage >= report.pagination.totalPages || errorsLoading}
                    onClick={() => loadErrorPage(errorPage + 1)}>
                    <i className="fas fa-chevron-right" />
                  </button>
                </div>
              )}
            </div>
          )}

          {report.invalidRows === 0 && !report.subscriptionCheck?.allowed && (
            <div className="alert alert-danger">
              <i className="fas fa-ban me-2" />
              {report.subscriptionCheck?.message || t('report.subscriptionBlocked') || 'This import exceeds your subscription limits.'}
            </div>
          )}

          {report.invalidRows === 0 && report.subscriptionCheck?.allowed && (
            <div className="alert alert-success">
              <i className="fas fa-check-circle me-2" />
              {(t('report.readyMessage', { count: report.validRows })) ||
                `${report.validRows} employees are ready to be imported.`}
            </div>
          )}

          <div className="d-flex gap-2">
            <button className="btn btn-secondary" onClick={resetAll}>
              <i className="fas fa-arrow-left me-2" />{t('actions.uploadDifferent') || 'Upload a Different File'}
            </button>
            {report.canConfirm && (
              <button className="btn btn-success" disabled={confirming} onClick={() => handleConfirm(false)}>
                {confirming
                  ? <><span className="spinner-border spinner-border-sm me-2" />{t('actions.importing') || 'Importing...'}</>
                  : <><i className="fas fa-users me-2" />
                      {(t('actions.confirmImport', { count: report.validRows })) || `Import ${report.validRows} Employees`}
                    </>}
              </button>
            )}
          </div>
        </div>
      )}

     
     
{/* ══ STEP 3 — RESULT ══ */}
{step === STEPS.RESULT && result && (
  <div className={`card border-${result.partial ? 'warning' : 'success'}`}>
    <div className="card-body text-center py-5">
      <i className={`fas ${result.partial ? 'fa-triangle-exclamation text-warning' : 'fa-circle-check text-success'} mb-3`}
        style={{ fontSize: 48 }} />
      <h4>{result.partial
        ? (t('result.partialTitle') || 'Import Partially Completed')
        : (t('result.title') || 'Import Complete')}
      </h4>
      <p className="text-muted mb-2">{result.message}</p>

      {/* ✅ Breakdown */}
      <div className="d-flex justify-content-center gap-4 my-3">
        <div>
          <div className="fs-4 fw-bold text-primary">{result.imported}</div>
          <div className="small text-muted">{t('result.totalImported') || 'Total Imported'}</div>
        </div>
        {typeof result.importedEmployees === 'number' && (
          <div>
            <div className="fs-4 fw-bold">{result.importedEmployees}</div>
            <div className="small text-muted">{t('result.employees') || 'Employees'}</div>
          </div>
        )}
        {typeof result.importedAdmins === 'number' && (
          <div>
            <div className="fs-4 fw-bold">{result.importedAdmins}</div>
            <div className="small text-muted">{t('result.admins') || 'Admins'}</div>
          </div>
        )}
        {result.partial && (
          <div>
            <div className="fs-4 fw-bold text-danger">{result.failed}</div>
            <div className="small text-muted">{t('result.failed') || 'Not Imported'}</div>
          </div>
        )}
      </div>

      {/* ✅ Billing note لو الفوترة لسه pending */}
      {result.billingStatus === 'pending_retry' && (
        <div className="alert alert-info d-inline-block text-start">
          <i className="fas fa-circle-info me-2" />
          {result.billingNote || t('result.billingPending') || 'A billing adjustment is being processed and will complete shortly.'}
        </div>
      )}

      {result.partial && (
        <div className="alert alert-warning d-inline-block text-start">
          <i className="fas fa-triangle-exclamation me-2" />
          {t('result.partialNote') || 'The remaining rows were not imported. Please contact support with the session ID if needed.'}
        </div>
      )}

      <div className="d-flex justify-content-center gap-2 mt-4">
        <button className="btn btn-primary" onClick={() => navigate('/admin/employees')}>
          <i className="fas fa-users me-2" />{t('result.viewEmployees') || 'View Employees'}
        </button>
        <button className="btn btn-outline-secondary" onClick={resetAll}>
          <i className="fas fa-file-import me-2" />{t('result.importMore') || 'Import More'}
        </button>
      </div>
    </div>
  </div>
)}
      <OverageConfirmationToast
        warning={overageWarning}
        onClose={() => setOverageWarning(null)}
        onConfirm={async () => {
          setOverageWarning(null);
          await handleConfirm(true);
        }}
      />
    </div>
  );
}