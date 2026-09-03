
// //vite.config.js
// import { defineConfig } from 'vite';
// import react from '@vitejs/plugin-react';
// import { visualizer } from 'rollup-plugin-visualizer';

// export default defineConfig({
//   plugins: [
//     react(),
//     visualizer({
//       filename: 'stats.html',
//       open: true,
//       gzipSize: true,
//       brotliSize: true,
//     }),
//   ],

//   server: {
//     host: true,
//     proxy: {
//       '/api': {
//         target: 'http://localhost:5000',
//         changeOrigin: false,
//       },
//     },
//   },
// });

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { VitePWA } from 'vite-plugin-pwa';


export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      injectRegister: false, // هنسجل الـ SW يدويًا احنا عشان نتحكم في التوقيت
      // manifest: {
      //   name: 'WorkGuard',
      //   short_name: 'WorkGuard',
      //   description: 'Workforce management platform',
      //   theme_color: '#0d6efd',
      //   background_color: '#ffffff',
      //   display: 'standalone',
      //   start_url: '/',
      //   icons: [
      //     { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      //     { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      //     { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      //   ],
      // },
      
      manifest: {
  name: 'WorkGuard',
  short_name: 'WorkGuard',
  description: 'Workforce management platform',

  theme_color: '#0d183d',
  background_color: '#0d183d',

  display: 'standalone',
  start_url: '/',

  icons: [
    {
      src: '/icons/icon-192.png',
      sizes: '192x192',
      type: 'image/png',
    },
    {
      src: '/icons/icon-512.png',
      sizes: '512x512',
      type: 'image/png',
    },
    {
      src: '/icons/icon-512-maskable.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
},
      injectManifest: {
        // ملفات كبيرة (زي bundle الـ leaflet/bootstrap) لو حابب تستثنيها من الـ precache
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
      devOptions: { enabled: true }, // عشان تقدر تختبر الـ SW في dev
    }),
    
    visualizer({
      filename: 'stats.html',
      open: true,
      gzipSize: true,
      brotliSize: true,
    }),
  ],

  server: {
    host: true,
  },
});

// import { defineConfig } from 'vite';
// import react from '@vitejs/plugin-react';

// export default defineConfig({
//   plugins: [react()],
//   server: {
//     host:true,
//     proxy: {
//       '/api': {
//         target: 'http://localhost:5000',
//         changeOrigin: false,
//       },
//     },
//   },
// });