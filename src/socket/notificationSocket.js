// //src/socket/notificationSocket.js
// import { io } from 'socket.io-client';
// import { getToken } from "../helpers/tokenHelper";
// // Shared connection on the DEFAULT namespace — the backend no longer uses
// // io.of('/notifications'). Every realtime feature (notifications, attendance,
// // chat, presence, dashboard...) reuses this single socket connection instead
// // of opening a new one per feature, joined into different rooms server-side.
// let socket = null;

// export function connectNotificationSocket() {
//     // console.log("connectNotificationSocket called");

//   const token = getToken();
//   // const payload = JSON.parse(atob(token.split(".")[1]));
// // console.log("SOCKET TOKEN PAYLOAD:", payload);
//   if (!token) return null;
//   // console.log("socket token =", token);

//   if (socket?.connected) return socket;

//   // Same origin-swap trick used in helpers/api.js
//   const base = import.meta.env.DEV
//   ? `${window.location.protocol}//${window.location.hostname}:5000`
//   : import.meta.env.VITE_API_URL;

//   socket = io(base, {
    
//     auth: { token },
//     transports: ['websocket'],
//     autoConnect: true,
//   });
//   // console.log(socket.id);
// socket.on("connect", () => {
//   // console.log("✅ Notification socket connected");
//     // console.log("CONNECTED", socket.id);

// });

// socket.on("disconnect", () => {
//   // console.log("❌ Notification socket disconnected");
// });

// socket.on("connect_error", (err) => {
//   console.error("Socket connection error:", err.message);
// });
//   return socket;
// }

// export function disconnectNotificationSocket() {
//   if (socket) {
//     socket.disconnect();
//     socket = null;
//   }
// }

// export function getNotificationSocket() {
//   return socket;
// }


















//  //src/socket/notificationSocket.js

// import { io } from 'socket.io-client';
// import { getToken } from "../helpers/tokenHelper";

// let socket = null;

// export function connectNotificationSocket() {
//   const token = getToken();

//   if (!token) return null;

//   if (socket?.connected) return socket;

//   const hostname = window.location.hostname;

//   const base = import.meta.env.DEV
//     ? `${window.location.protocol}//${hostname}:5000`
//     : `${window.location.protocol}//api-${hostname}`;

//   socket = io(base, {
//     auth: { token },
//     transports: ['websocket'],
//     autoConnect: true,
//   });

//   socket.on("connect", () => {
//     // console.log("✅ Notification socket connected");
//   });

//   socket.on("disconnect", () => {
//     // console.log("❌ Notification socket disconnected");
//   });

//   socket.on("connect_error", (err) => {
//     console.error("Socket connection error:", err.message);
//   });

//   return socket;
// }

// export function disconnectNotificationSocket() {
//   if (socket) {
//     socket.disconnect();
//     socket = null;
//   }
// }

// export function getNotificationSocket() {
//   return socket;
// }



//src/socket/notificationSocket.js

import { io } from 'socket.io-client';
import { getToken } from "../helpers/tokenHelper";

let socket = null;

export function connectNotificationSocket() {
  const token = getToken();

  if (!token) return null;

  if (socket?.connected) return socket;

  const isDev = import.meta.env.DEV;
  const hostname = window.location.hostname;

  // Dev:  http://company.localhost:5000
  // Prod: https://api.mokamu.com
  //
  // الـ tenant هنا بيتحدد من الـ JWT (auth.token) مش من الـ hostname،
  // زي أي request تاني بيعدي على protect middleware.
  const base = isDev
    ? `${window.location.protocol}//${hostname}:5000`
    : import.meta.env.VITE_API_URL;

  socket = io(base, {
    auth: { token },
    transports: ['websocket'],
    autoConnect: true,
  });

  socket.on("connect", () => {
    // console.log("✅ Notification socket connected");
  });

  socket.on("disconnect", () => {
    // console.log("❌ Notification socket disconnected");
  });

  socket.on("connect_error", (err) => {
    console.error("Socket connection error:", err.message);
  });

  return socket;
}

export function disconnectNotificationSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function getNotificationSocket() {
  return socket;
}