import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Heart,
  MessageCircle,
  UserPlus,
  CheckCheck,
  Trash2,
  Loader2,
} from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import api from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import { useToast } from '../context/ToastContext';
import { extractApiError, formatRelativeTime } from '../utils/format';
import type { NotificationItem } from '../types';

export const NotificationsPage: React.FC = () => {
  const { setUnreadCount, latestNotification } = useNotifications();
  const { showToast } = useToast();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(typeof data.unreadCount === 'number' ? data.unreadCount : 0);
    } catch (err) {
      showToast(extractApiError(err, 'Could not load notifications.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [setUnreadCount, showToast]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    if (!latestNotification) return;
    setNotifications((prev) => {
      if (prev.some((n) => n._id === latestNotification._id)) return prev;
      return [latestNotification, ...prev];
    });
  }, [latestNotification]);

  const handleMarkRead = async (id: string) => {
    try {
      const { data } = await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadCount(data.unreadCount ?? 0);
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      showToast('All notifications marked as read.', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Could not mark notifications as read.'), 'error');
    } finally {
      setMarkingAll(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { data } = await api.delete(`/notifications/${id}`);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      setUnreadCount(data.unreadCount ?? 0);
    } catch (err) {
      showToast(extractApiError(err, 'Could not remove notification.'), 'error');
    }
  };

  const hasUnread = notifications.some((n) => !n.isRead);

  return (
    <MainLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
            Notifications
          </h1>
          {hasUnread && (
            <button
              onClick={handleMarkAllRead}
              disabled={markingAll}
              className="ch-btn-outline py-1.5 px-3 text-xs"
            >
              {markingAll ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCheck className="w-3.5 h-3.5" />
              )}
              Mark all read
            </button>
          )}
        </div>

        {loading ? (
          <div className="ch-card divide-y divide-slate-100 dark:divide-surface-darkBorder">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-4 flex items-center gap-3 animate-pulse">
                <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-3/5 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-1/4 rounded bg-slate-100 dark:bg-slate-800/70" />
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="You’re all caught up"
            description="When someone likes your post, leaves a comment, or follows you, you’ll see it here in real time."
          />
        ) : (
          <div className="ch-card divide-y divide-slate-100 dark:divide-surface-darkBorder overflow-hidden">
            {notifications.map((notif) => {
              const Icon =
                notif.type === 'like'
                  ? Heart
                  : notif.type === 'comment'
                  ? MessageCircle
                  : UserPlus;
              const badgeClass =
                notif.type === 'like'
                  ? 'bg-rose-500 text-white'
                  : notif.type === 'comment'
                  ? 'bg-brand-600 text-white'
                  : 'bg-emerald-500 text-white';
              const targetLink =
                notif.type === 'follow' || !notif.post
                  ? `/profile/${notif.sender?.username}`
                  : `/post/${notif.post._id}`;

              return (
                <div
                  key={notif._id}
                  onClick={() => !notif.isRead && handleMarkRead(notif._id)}
                  className={`flex items-start gap-3.5 p-4 transition ${
                    !notif.isRead
                      ? 'bg-brand-50/40 dark:bg-brand-950/20'
                      : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                  }`}
                >
                  <Link to={`/profile/${notif.sender?.username}`} className="relative shrink-0">
                    <Avatar
                      src={notif.sender?.avatarUrl}
                      name={notif.sender?.fullName || 'User'}
                      size="md"
                    />
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center ring-2 ring-white dark:ring-surface-dark ${badgeClass}`}
                    >
                      <Icon className="w-2.5 h-2.5 fill-current" />
                    </span>
                  </Link>

                  <Link to={targetLink} className="flex-1 min-w-0">
                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-snug">
                      {notif.message}
                    </p>
                    {notif.post?.content && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                        “{notif.post.content}”
                      </p>
                    )}
                    <p className="text-xs text-slate-400 mt-1">
                      {formatRelativeTime(notif.createdAt)}
                    </p>
                  </Link>

                  <div className="flex items-center gap-1 shrink-0">
                    {!notif.isRead && (
                      <span className="w-2 h-2 rounded-full bg-brand-600" title="Unread" />
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(notif._id);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
                      aria-label="Delete notification"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
};
