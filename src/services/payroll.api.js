// src/services/payroll.api.js
import { apiGet, apiPost,apiPatch ,apiPut} from '../helpers/api';

/** 👀 Preview Payroll */
export const previewPayroll = async (params) => {
  const { data } = await apiGet('/payroll/preview', { params });
  return data;
};

/** 🧾 Generate Payroll (single) */
export const generatePayroll = async (payload) => {
  const { data } = await apiPost('/payroll/generate', payload);
  return data;
};

/** 🔒 Approve Payroll (single) */
export const approvePayroll = async (payrollRunId) => {
  const { data } = await apiPost(`/payroll/${payrollRunId}/approve`);
  return data;
};

/** 📋 List Payroll Runs */
export const getPayrollRuns = async (params = {}) => {
  const { data } = await apiGet('/payroll', { params });
  return data;
};

/** 👤 Get Single Payroll Run */
export const getPayrollRunById = async (id) => {
  const { data } = await apiGet(`/payroll/${id}`);
  return data;
};

/** 📊 Payroll Stats (dashboard) */
export const getPayrollStats = async (params = {}) => {
  const { data } = await apiGet('/payroll/stats', { params });
  return data;
};

/** 🚀 Bulk Generate */
export const bulkGeneratePayroll = async (payload) => {
  const { data } = await apiPost('/payroll/bulk-generate', payload);
  return data;
};

/** ✅ Bulk Approve */
export const bulkApprovePayroll = async (payload) => {
  const { data } = await apiPost('/payroll/bulk-approve', payload);
  return data;
};


/** ✏️ Update Manual Adjustment (draft فقط — قبل approve) */
export const updateManualAdjustment = async (payrollRunId, payload) => {
  const { data } = await apiPatch(`/payroll/${payrollRunId}/adjustment`, payload);
  return data;
};







export const getMyPayrollRuns =async (params = {}) => {
   const { data } = await apiGet('/payroll/my', { params });
  return data;

}

   export const getMyPayrollRunById =async (id) => {
   const { data } = await apiGet(`/payroll/my/${id}`);
  return data;

}


 
      export const getMyPayrollDaily =async (id) => {
   const { data } = await apiGet(`/payroll/my/${id}/daily`);
  return data;

}
