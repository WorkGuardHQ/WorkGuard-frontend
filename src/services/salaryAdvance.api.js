// src/services/salaryAdvance.api.js
import { apiGet, apiPost, apiPatch, apiPut } from '../helpers/api';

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

/** 👤 Employee self-service (read-only) */
export const getMySalaryAdvances = async () => {
  const { data } = await apiGet('/salary-advances/my');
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