// src/hooks/useDashboardStats.js
import { useEffect, useRef, useState, useCallback } from 'react';
import { getDashboardStats } from '../services/admin.api';

export default function useDashboardStats() {
  const [stats, setStats] = useState(null);
  const timerRef = useRef(null);

  const load = useCallback(() => {
    getDashboardStats()
      .then(res => setStats(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();

    let socket = null;
    let retry = null;

    const onChanged   = () => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(load, 800);   // debounce
    };
    const onReconnect = () => load();
    const onVisible   = () => { if (!document.hidden) load(); };

    // السوكت بيتفتح async من NotificationProvider، فنستنى لحد ما يبقى جاهز
    const attach = async () => {
      const { getNotificationSocket } = await import('../socket/notificationSocket');
      socket = getNotificationSocket();

      if (!socket) {
        retry = setTimeout(attach, 500);
        return;
      }
      socket.on('dashboard:stats:changed', onChanged);
      socket.on('connect', onReconnect);
    };

    attach();
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      clearTimeout(timerRef.current);
      clearTimeout(retry);
      document.removeEventListener('visibilitychange', onVisible);
      if (socket) {
        socket.off('dashboard:stats:changed', onChanged);
        socket.off('connect', onReconnect);
      }
    };
  }, [load]);

  return stats;
}