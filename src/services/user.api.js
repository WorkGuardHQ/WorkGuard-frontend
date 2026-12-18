// src/services/user.api.js
import { apiGet, apiPost, apiPut, apiPatch, apiDelete ,apiPutFile} from '../helpers/api';



/* ======================================================
   User Lookup & Search
====================================================== */

/**
 * 🔍 Search users (lightweight for selects)
 */

export const searchUsers = (
  query,
  branch = '',
  department = '',
   includeInactive = false
) => {
  return apiGet('/users/lookup', {
    params: {
      q: query,
      ...(branch && { branch }),
      ...(department && { department }),
          ...(includeInactive && { includeInactive: 'true' }),

    }
  });
};
/* ======================================================
   Users Collection
====================================================== */

/**
 * 📋 Get all users
 */
export const getAllUsers = (params = {}) => {
  const queryParams = new URLSearchParams(params);
  return apiGet(`/users?${queryParams.toString()}`);
};

/**
 * ➕ Add new user
 */
export const addUser = (data) => {
  return apiPost('/users', data);
};

/* ======================================================
   Current User
====================================================== */

/**
 * 👤 Get current user info
 */
export const getCurrentUser = () => {
  return apiGet('/users/me');
};

/**
 * 📊 Get my attendance summary
 */
export const getMyAttendanceSummary = (params = {}) => {
  const queryParams = new URLSearchParams(params);
  return apiGet(`/users/attendance-summary?${queryParams.toString()}`);
};

/**
 * 📅 Get my weekly attendance
 */
export const getMyWeeklyAttendance = (params = {}) => {
  const queryParams = new URLSearchParams(params);
  return apiGet(`/users/me/attendance-week?${queryParams.toString()}`);
};


/**
 * 🌐 Update preferred language
 */
export const updateUserLanguage = (language) => {
  return apiPatch('/users/me/language', { language });
};
/* ======================================================
   User Data
====================================================== */

/**
 * 👤 Get user by ID
 */
export const getUserById = (userId) => {
  return apiGet(`/users/${userId}`);
};

/**
 * ✏️ Update user
 */
export const updateUser = (userId, data) => {
  return apiPut(`/users/${userId}`, data);
};

/**
 * ❌ Delete user
 */
export const deleteUser = (userId) => {
  return apiDelete(`/users/${userId}`);
};

/* ======================================================
   User Lifecycle
====================================================== */

/**
 * 🔄 Update employment status
 */
export const updateEmploymentStatus = (userId, data) => {
  return apiPut(`/users/${userId}/employment-status`, data);
};
/* ======================================================
   Admin Scope  ← جديد كامل
====================================================== */

/**
 * 🔐 Get admin scope info
 */
export const getAdminScope = () => apiGet('/admin/scope');

/**
 * 🌍 Set admin scope to GLOBAL
 */
export const setAdminScopeGlobal = (adminId) =>
  apiPut(`/admin/${adminId}/scope`, { type: 'GLOBAL', branches: [] });

/**
 * 🏢 Set admin scope to BRANCH
 */
export const setAdminScopeBranch = (adminId, branchIds) =>
  apiPut(`/admin/${adminId}/scope`, { type: 'BRANCH', branches: branchIds });

/* ======================================================
   Biometrics
====================================================== */

/**
 * 🔐 Toggle biometrics requirement
 */
export const toggleBiometricsRequirement = (userId, data) => {
  return apiPut(`/users/${userId}/biometrics/require`, data);
};
/**
 * 🔄 Reset biometrics 
 */
export const resetUserBiometrics = (userId) =>
  apiPost(`/users/${userId}/biometrics/reset`);



/* ======================================================
   Reports
====================================================== */

/**
 * 📊 Get monthly report
 */
export const getMonthlyReport = (userId, params = {}) => {
  const queryParams = new URLSearchParams(params);
  return apiGet(`/users/${userId}/reports/monthly?${queryParams.toString()}`);
};


/**
 * 👤 Get current user profile
 */
export const getProfile = () => {
  return apiGet('/users/profile');
};

export const getDepartmentUsers = async ({
  department,
  page,
  limit,
  branch,
}) => {

  const params = {
    department,
    page,
    limit,
    autoCorrectPage: true,
  };

  if (branch) {
    params.branch = branch;
  }

  const response = await apiGet('/users', { params });

  return response.data;
};


/* ======================================================
   Profile Picture
====================================================== */

/** ⬆️ Upload / replace my avatar (blob already cropped) */
export const uploadMyAvatar = (blob) => {
  const form = new FormData();
  form.append('avatar', blob, 'avatar.webp');
  return apiPutFile('/users/me/avatar', form);
};

/** Remove my avatar */
export const removeMyAvatar = () => apiDelete('/users/me/avatar');

/**get user history */
export const getUserHistory = (userId, params = {}) =>
  apiGet(`/users/${userId}/history`, { params });


export const getUserPayment = (id) => apiGet(`/users/${id}/payment`);


export const revealUserIban = (id) => apiPost(`/users/${id}/payment/reveal`);


export const getEmployeeCodeSettings = () => apiGet('/users/employee-code/settings');

export const updateEmployeeCodeSettings = (data) => apiPut('/users/employee-code/settings', data);

export const updateBaseCurrency = (currency) => apiPut('/users/currency/settings', { currency });

export const setNationalId    = (id, value) => apiPut(`/users/${id}/national-id`, { value }).then((r) => r.data);
export const revealNationalId = (id)        => apiPost(`/users/${id}/national-id/reveal`).then((r) => r.data);

// export const updateBaseCurrency = (data) => apiPut('/users/currency/settings', data);