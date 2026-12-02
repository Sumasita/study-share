import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from './components/PageLayout';
import { Icon, useToast, clearSession, btnGhost } from './components/ui';
import { API_URL } from './config';

// Sends the login token so the server knows whose notifications to return
const authHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token')
});

const TYPE_STYLES = {
  upload: { icon: 'upload', cls: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300' },
  approval: { icon: 'check', cls: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300' },
  rejection: { icon: 'x', cls: 'bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-300' },
  download: { icon: 'download', cls: 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300' }
};
const DEFAULT_STYLE = { icon: 'bell', cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' };

// "5 min ago", "2 hours ago", "3 days ago"
const timeAgo = (value) => {
  const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  if (Number.isNaN(seconds)) return '';
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
  return new Date(value).toLocaleDateString();
};

function Notifications() {
  const navigate = useNavigate();
  const toast = useToast();
  const username = localStorage.getItem('username');
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/notifications/${username}`, {
        headers: authHeaders()
      });
      if (res.status === 401) {
        clearSession();
        navigate('/');
        return;
      }
      const data = await res.json();
      if (data.success) setNotifications(data.notifications);
    } catch (err) {
      toast.error('Could not load your notifications.');
    }
    setLoading(false);
  }, [username, navigate, toast]);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/');
      return;
    }
    fetchNotifications();
  }, [navigate, fetchNotifications]);

  const markAllRead = async () => {
    try {
      await fetch(`${API_URL}/api/notifications/read/${username}`, {
        method: 'PUT',
        headers: authHeaders()
      });
      toast.success('All notifications marked as read');
    } catch (err) {
      toast.error('Could not reach the server. Please try again!');
    }
    fetchNotifications();
  };

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <PageLayout
      title="Notifications"
      subtitle="Updates about your uploads."
      backTo="/dashboard"
      backLabel="Back to dashboard"
      width="max-w-3xl"
    >
      {notifications.length > 0 && (
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {unread > 0 ? `${unread} unread` : 'You are all caught up'}
          </p>
          {unread > 0 && (
            <button onClick={markAllRead} className={btnGhost}>
              <Icon name="check" className="w-4 h-4" />
              Mark all as read
            </button>
          )}
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        {loading ? (
          [1, 2, 3].map((n) => (
            <div key={n} className="p-5 flex gap-4 border-b last:border-b-0 border-slate-100 dark:border-slate-800 animate-pulse">
              <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-1/4 rounded bg-slate-100 dark:bg-slate-800" />
              </div>
            </div>
          ))
        ) : notifications.length === 0 ? (
          <div className="text-center py-16 px-4">
            <span className="inline-flex w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 items-center justify-center mb-4">
              <Icon name="bell" className="w-7 h-7" />
            </span>
            <p className="font-semibold text-slate-900 dark:text-white">No notifications yet</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              You will see updates here when your uploads are approved or rejected.
            </p>
          </div>
        ) : (
          notifications.map((notif, i) => {
            const style = TYPE_STYLES[notif.type] || DEFAULT_STYLE;
            return (
              <div
                key={notif._id || i}
                className={`px-5 py-4 flex items-start gap-4 border-b last:border-b-0 border-slate-100 dark:border-slate-800 ${
                  !notif.read ? 'bg-indigo-50/60 dark:bg-indigo-950/30' : ''
                }`}
              >
                <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${style.cls}`}>
                  <Icon name={style.icon} className="w-5 h-5" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{notif.message}</p>
                  <p className="text-xs text-slate-400 mt-1">{timeAgo(notif.date)}</p>
                </div>
                {!notif.read && (
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 mt-2 shrink-0" aria-label="Unread" />
                )}
              </div>
            );
          })
        )}
      </div>
    </PageLayout>
  );
}

export default Notifications;