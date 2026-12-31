import { apiGet, apiPost, apiPut, apiDelete } from '../helpers/api';

const data = (p) => p.then((r) => r.data);

// export const getSchemes = () => data(apiGet('/statutory/schemes'));
export const createScheme = (body) => data(apiPost('/statutory/schemes', body));
export const cancelScheme = (id) => data(apiDelete(`/statutory/schemes/${id}`));
// export const getStatutoryAssignments = () => data(apiGet('/statutory/assignments'));
export const createStatutoryAssignment = (body) => data(apiPost('/statutory/assignments', body));
export const cancelStatutoryAssignment = (id) => data(apiDelete(`/statutory/assignments/${id}`));
export const getStatutoryProfile = (userId) => data(apiGet(`/statutory/profiles/${userId}`));
export const saveStatutoryProfile = (userId, body) => data(apiPut(`/statutory/profiles/${userId}`, body));
export const getStatutoryReport = (params) => data(apiGet('/statutory/report', { params }));


export const getSchemes = (params) => data(apiGet('/statutory/schemes', { params }));
export const getStatutoryAssignments = (params) => data(apiGet('/statutory/assignments', { params }));
export const lookupScheme = (params) => data(apiGet('/statutory/schemes/lookup', { params }));
export const getStatutoryEffective = (userId) => data(apiGet(`/statutory/effective/${userId}`));
export const simulateStatutory = (body) => data(apiPost('/statutory/simulate', body));
export const exportStatutoryReport = (params) => apiGet('/statutory/report/export', { params, responseType: 'blob' });

