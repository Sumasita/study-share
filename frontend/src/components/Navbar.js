import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, ThemeToggle, clearSession, btnPrimary } from './ui';
import { API_URL } from '../config';

// Sends the login token so the server knows whose notifications to count
const authHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token')
});

function MenuItem({ icon, label, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition hover:bg-slate-50 dark:hover:bg-slate-800 ${
        danger ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-200'
      }`}
    >
      <Icon name={icon} className="w-4 h-4" />
      {label}
    </button>
  );
}

function Navbar() {
  const navigate = useNavigate();
  const username = localStorage.getItem('username') || 'User';
  const role = localStorage.getItem('role');
  const [menuOpen, setMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const loadUnread = async () => {
      try {
        const res = await fetch(`${API_URL}/api/notifications/${username}`, {
          headers: authHeaders()
        });
        const data = await res.json();
        if (data.success) setUnread(data.notifications.filter((n) => !n.read).length);
      } catch (err) {
        // the badge is optional: ignore network errors
      }
    };
    loadUnread();
  }, [username]);

  const go = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const logout = () => {
    clearSession();
    navigate('/');
  };

  const iconBtn =
    'relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition';

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <button onClick={() => go('/dashboard')} className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
            <Icon name="book" className="w-5 h-5" />
          </span>
          <span className="text-lg font-bold text-slate-900 dark:text-white">Study Share</span>
        </button>

        <div className="flex items-center gap-1 sm:gap-2">
          <button onClick={() => go('/upload')} className={`${btnPrimary} hidden sm:inline-flex`}>
            <Icon name="plus" className="w-4 h-4" />
            Upload
          </button>

          <button onClick={() => go('/bookmarks')} aria-label="Bookmarks" className={iconBtn}>
            <Icon name="bookmark" />
          </button>

          <button onClick={() => go('/notifications')} aria-label="Notifications" className={iconBtn}>
            <Icon name="bell" />
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          <ThemeToggle />

          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-1 pl-1 pr-2 py-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <span className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-bold">
                {username[0].toUpperCase()}
              </span>
              <Icon name="chevron" className="w-4 h-4 text-slate-400" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-56 z-50 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg py-1 animate-fade-up">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{username}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {role === 'admin' ? 'Administrator' : 'Student'}
                    </p>
                  </div>
                  <MenuItem icon="user" label="My profile" onClick={() => go('/profile')} />
                  <MenuItem icon="upload" label="Upload resource" onClick={() => go('/upload')} />
                  {role === 'admin' && (
                    <MenuItem icon="shield" label="Admin panel" onClick={() => go('/admin')} />
                  )}
                  <MenuItem icon="logout" label="Logout" onClick={logout} danger />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;