import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { getSocket } from '../services/socket';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import type { NotificationItem } from '../types';

interface NotificationContextValue {
  unreadCount: number;
  setUnreadCount: React.Dispatch<React.SetStateAction<number>>;
  latestNotification: NotificationItem | null;
  refreshUnreadCount: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, token } = useAuth();
  const { showToast } = useToast();
  const [unreadCount, setUnreadCount] = useState(0);
  const [latestNotification, setLatestNotification] = useState<NotificationItem | null>(null);

  const refreshUnreadCount = useCallback(async () => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }
    try {
      const { data } = await api.get('/notifications?limit=1');
      setUnreadCount(typeof data.unreadCount === 'number' ? data.unreadCount : 0);
    } catch {
      // ignore transient errors
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshUnreadCount();
  }, [refreshUnreadCount]);

  useEffect(() => {
    if (!isAuthenticated || !token) return;
    const socket = getSocket();
    if (!socket) return;

    const handleNew = (notif: NotificationItem) => {
      setLatestNotification(notif);
      setUnreadCount((prev) => prev + 1);
      if (notif?.message) {
        showToast(notif.message, 'info');
      }
    };

    const handleUnread = (payload: { unreadCount: number }) => {
      if (typeof payload?.unreadCount === 'number') {
        setUnreadCount(payload.unreadCount);
      }
    };

    socket.on('notification:new', handleNew);
    socket.on('notification:unreadCount', handleUnread);

    return () => {
      socket.off('notification:new', handleNew);
      socket.off('notification:unreadCount', handleUnread);
    };
  }, [isAuthenticated, token, showToast]);

  return (
    <NotificationContext.Provider
      value={{ unreadCount, setUnreadCount, latestNotification, refreshUnreadCount }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used inside NotificationProvider');
  return ctx;
};
