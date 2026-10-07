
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