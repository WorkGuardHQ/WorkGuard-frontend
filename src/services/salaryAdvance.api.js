// src/services/salaryAdvance.api.js
import { apiGet, apiPost, apiPatch } from '../helpers/api';

/** 📋 List advances (admin, scoped) */
export const getSalaryAdvances = async (params = {}) => {
  const { data } = await apiGet('/salary-advances', { params });
  return data;
};

/** 🔎 Single advance (admin) */
export const getSalaryAdvanceById = async (id) => {
  const { data } = await apiGet(`/salary-advances/${id}`);
  return data;
};

/** ➕ Create + approve (not disbursed yet) */
export const createSalaryAdvance = async (payload) => {
  const { data } = await apiPost('/salary-advances', payload);
  return data;
};

/** ✅ Approve an employee request (admin sets installments + start period) */
export const approveSalaryAdvanceRequest = async (id, payload) => {
  const { data } = await apiPatch(`/salary-advances/${id}/approve`, payload);
  return data;
};

/** ❌ Reject an employee request (reason is shown to the employee) */
export const rejectSalaryAdvanceRequest = async (id, payload) => {
  const { data } = await apiPatch(`/salary-advances/${id}/reject`, payload);
  return data;
};

/** 💵 Record the actual disbursement */
export const disburseSalaryAdvance = async (id, payload = {}) => {
  const { data } = await apiPatch(`/salary-advances/${id}/disburse`, payload);
  return data;
};

/** 🚫 Cancel / settle (never deleted) */
export const cancelSalaryAdvance = async (id, payload) => {
  const { data } = await apiPatch(`/salary-advances/${id}/cancel`, payload);
  return data;
};

/** 👤 Employee self-service */
export const getMySalaryAdvances = async (params = {}) => {
  const { data } = await apiGet('/salary-advances/my', { params });
  return data;
};

export const requestMySalaryAdvance = async (payload) => {
  const { data } = await apiPost('/salary-advances/my/request', payload);
  return data;
};

export const withdrawMySalaryAdvance = async (id) => {
  const { data } = await apiPatch(`/salary-advances/my/${id}/withdraw`, {});
  return data;
};

/** ⚙️ Company advance settings (+ limits/defaults for building the form) */
export const getAdvanceSettings = async () => {
  const { data } = await apiGet('/salary-advances/settings');
  return data;
};

/** ⚙️ Partial update — GLOBAL admin only */
export const updateAdvanceSettings = async (payload) => {
  const { data } = await apiPatch('/salary-advances/settings', payload);
  return data;
};