

import React from 'react';
import ReactDOM from 'react-dom/client';

import App from './App.jsx';

import 'bootstrap/dist/css/bootstrap.min.css';
// import "bootstrap/dist/js/bootstrap.bundle.min.js";
import { registerServiceWorker } from './/pwa/registerSW';


import "./i18n"; 
import { ToastProvider } from './context/ToastContext';
import { NotificationProvider } from './context/NotificationContext';


ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
    <ToastProvider>
      <NotificationProvider>
        <App />
      </NotificationProvider>
    </ToastProvider>
  </React.StrictMode>
);

// إخفاء الـ splash بعد أول رسم (وبحد أدنى 900ms من بداية التحميل عشان ميبقاش وميض)
const splash = document.getElementById('app-splash');
if (splash) {
  const MIN_VISIBLE_MS = 900;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const wait = Math.max(0, MIN_VISIBLE_MS - performance.now());
      setTimeout(() => {
        splash.classList.add('hide');
        setTimeout(() => splash.remove(), 600);
      }, wait);
    })
  );
}

window.addEventListener('load', () => {
  setTimeout(registerServiceWorker, 2000);
});