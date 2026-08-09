
// //src/helpers/platformApi.js
// import axios from 'axios';

// const hostname = window.location.hostname;

// const API_HOST = import.meta.env.DEV
//   ? `${window.location.protocol}//${hostname}:5000`
//   : `${window.location.protocol}//api-${hostname}`;

// const platformApi = axios.create({
//   baseURL: `${API_HOST}/platform`,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// platformApi.interceptors.request.use((config) => {
//   // Skip auth for activation
//   if (config.url?.includes('/tenants/activate')) {
//     return config;
//   }

//   const token = localStorage.getItem('platform_token');

//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }

//   return config;
// });

// platformApi.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       if (!window.location.pathname.startsWith('/platform/activate')) {
//         localStorage.removeItem('platform_token');
//         window.location.href = '/platform/login';
//       }
//     }

//     return Promise.reject(error);
//   }
// );

// export const platformGet = (url, config = {}) =>
//   platformApi.get(url, config);

// export const platformPost = (url, data) =>
//   platformApi.post(url, data);

// export const platformPut = (url, data) =>
//   platformApi.put(url, data);

// export const platformPatch = (url, data) =>
//   platformApi.patch(url, data);

// export const platformDelete = (url) =>
//   platformApi.delete(url);

// export default platformApi;



//src/helpers/platformApi.js
import axios from 'axios';

const isDev = import.meta.env.DEV;
const hostname = window.location.hostname;

// Platform routes مش محتاجة tenant resolution أصلًا
// (tenantResolver بيتخطاها من أول سطر — req.path.startsWith('/platform')).
// فمحتاجين بس نفس الـ API domain الموحّد.
const API_HOST = isDev
  ? `${window.location.protocol}//${hostname}:5000`
  : import.meta.env.VITE_API_URL;

const platformApi = axios.create({
  baseURL: `${API_HOST}/platform`,
  headers: {
    'Content-Type': 'application/json',
  },
});

platformApi.interceptors.request.use((config) => {
  // Skip auth for activation
  if (config.url?.includes('/tenants/activate')) {
    return config;
  }

  const token = localStorage.getItem('platform_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

platformApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (!window.location.pathname.startsWith('/platform/activate')) {
        localStorage.removeItem('platform_token');
        window.location.href = '/platform/login';
      }
    }

    return Promise.reject(error);
  }
);

export const platformGet = (url, config = {}) =>
  platformApi.get(url, config);

export const platformPost = (url, data) =>
  platformApi.post(url, data);

export const platformPut = (url, data) =>
  platformApi.put(url, data);

export const platformPatch = (url, data) =>
  platformApi.patch(url, data);

export const platformDelete = (url) =>
  platformApi.delete(url);

export default platformApi;