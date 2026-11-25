// src/services/allowance.api.js
import { apiGet, apiPost, apiPatch } from '../helpers/api';

/* ───────── Types ───────── */
export const getAllowanceTypes = async (params = {}) => {
  const { data } = await apiGet('/allowance-types', { params });
  return data;
};
export const createAllowanceType = async (payload) => {
  const { data } = await apiPost('/allowance-types', payload);
  return data;
};
export const updateAllowanceType = async (id, payload) => {
  const { data } = await apiPatch(`/allowance-types/${id}`, payload);
  return data;
};

/* ───────── Assignments ───────── */
export const getAllowances = async (params = {}) => {
  const { data } = await apiGet('/allowances', { params });
  return data;
};
export const createAllowance = async (payload) => {
  const { data } = await apiPost('/allowances', payload);
  return data;
};
export const reviseAllowance = async (id, payload) => {
  const { data } = await apiPost(`/allowances/${id}/revise`, payload);
  return data;
};
export const endAllowance = async (id, payload) => {
  const { data } = await apiPost(`/allowances/${id}/end`, payload);
  return data;
};
export const getAllowanceHistory = async (id) => {
  const { data } = await apiGet(`/allowances/${id}/history`);
  return data;
};

/* ───────── Bulk + Preview ───────── */
export const previewBulkAllowance = async (payload) => {
  const { data } = await apiPost('/allowances/bulk/preview', payload);
  return data;
};
export const bulkCreateAllowances = async (payload) => {
  const { data } = await apiPost('/allowances/bulk', payload);
  return data;
};
export const getEffectiveAllowances = async (params) => {
  const { data } = await apiGet('/allowances/effective', { params });
  return data;
};