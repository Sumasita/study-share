import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout, { StatusBadge, ConfirmModal } from './components/PageLayout';
import { Icon, ResourceCard, useToast, clearSession, btnGhost, inputCls } from './components/ui';
import { API_URL } from './config';

const API = API_URL;

// Sends the login token with admin requests so the server knows who is calling
const authHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token')
});

const btnApprove =
  'inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition focus:outline-none focus:ring-2 focus:ring-emerald-500';

const STATUS_ORDER = { pending: 0, rejected: 1, approved: 2 };
const FILTERS = [['all', 'All'], ['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected']];
const statusOf = (r) => r.status || 'pending';

// Text for the confirmation popup of each action
const MODALS = {
  reject: {
    title: 'Reject this resource?',
    confirmLabel: 'Reject',
    withReason: true,
    message: (item) => `Tell the uploader why "${item.title}" was rejected.`
  },
  'delete-resource': {
    title: 'Delete this resource?',
    confirmLabel: 'Delete',
    withReason: false,
    message: (item) => `"${item.title}" will be permanently removed.`
  },
  'delete-user': {
    title: 'Delete this user?',
    confirmLabel: 'Delete',
    withReason: false,
    message: (item) => `${item.username} (${item.email}) will be permanently removed.`
  }
};

function AdminPanel() {
  const navigate = useNavigate();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('resources');
  const [filter, setFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');
  const [action, setAction] = useState(null); // { type, item }

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/admin/users`, { headers: authHeaders() });
      const data = await res.json();
      if (data.success) setUsers(data.users);
      else toast.error(data.message);
    } catch (err) {
      toast.error('Could not load users.');
    }
  }, [toast]);

  const fetchResources = useCallback(async () => {
    try {
      // with an admin token the server returns every resource (pending ones too)
      const res = await fetch(`${API}/api/resources`, { headers: authHeaders() });
      const data = await res.json();
      if (data.success) setResources(data.resources);
    } catch (err) {
      toast.error('Could not load resources.');
    }
  }, [toast]);

  const loadAll = useCallback(async () => {
    await Promise.all([fetchUsers(), fetchResources()]);
    setLoading(false);
  }, [fetchUsers, fetchResources]);

  useEffect(() => {
    if (localStorage.getItem('role') !== 'admin') {
      toast.error('Access denied. Admins only.');
      navigate('/dashboard');
      return;
    }
    loadAll();
  }, [navigate, toast, loadAll]);

  // One helper for every admin request. Returns null if the session expired.
  const call = async (url, method, body) => {
    const res = await fetch(`${API}${url}`, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...authHeaders() },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json();
    if (res.status === 401) {
      toast.error(data.message);
      clearSession();
      navigate('/');
      return null;
    }
    return data;
  };

  const report = (data) => {
    if (!data) return;
    if (data.success) toast.success(data.message);
    else toast.error(data.message);
  };

  const handleApprove = async (id) => {
    try {
      report(await call(`/api/admin/resources/approve/${id}`, 'PUT'));
    } catch (err) {
      toast.error('Could not reach the server. Please try again!');
    }
    loadAll();
  };

  // Runs after the admin confirms in the popup
  const runAction = async (reason) => {
    const { type, item } = action;
    try {
      if (type === 'reject') report(await call(`/api/admin/resources/reject/${item._id}`, 'PUT', { reason }));
      if (type === 'delete-resource') report(await call(`/api/admin/resources/${item._id}`, 'DELETE'));
      if (type === 'delete-user') report(await call(`/api/admin/users/${item._id}`, 'DELETE'));
    } catch (err) {
      toast.error('Could not reach the server. Please try again!');
    }
    setAction(null);
    loadAll();
  };

  // Lets the admin open any file (even pending ones) before deciding
  const downloadForReview = async (resource) => {
    try {
      const res = await fetch(`${API}/api/admin/resources/file/${resource._id}`, { headers: authHeaders() });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.message || 'Could not download the file.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${resource.title}${resource.file_type || ''}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error('Could not download the file.');
    }
  };

  const counts = {
    all: resources.length,
    pending: resources.filter((r) => statusOf(r) === 'pending').length,
    approved: resources.filter((r) => statusOf(r) === 'approved').length,
    rejected: resources.filter((r) => statusOf(r) === 'rejected').length
  };

  // pending first, then newest first
  const shownResources = resources
    .filter((r) => filter === 'all' || statusOf(r) === filter)
    .sort(
      (a, b) =>
        STATUS_ORDER[statusOf(a)] - STATUS_ORDER[statusOf(b)] ||
        new Date(b.upload_date) - new Date(a.upload_date)
    );

  const shownUsers = users.filter((u) => {
    const text = userSearch.toLowerCase();
    return (u.username || '').toLowerCase().includes(text) || (u.email || '').toLowerCase().includes(text);
  });

  const stats = [
    { label: 'Total users', value: users.length, icon: 'user', tone: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300' },
    { label: 'Total resources', value: resources.length, icon: 'layers', tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300' },
    { label: 'Pending approval', value: counts.pending, icon: 'shield', tone: 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300' }
  ];

  const modal = action ? MODALS[action.type] : null;

  return (
    <PageLayout
      title="Admin panel"
      subtitle="Review uploads and manage users."
      backTo="/dashboard"
      backLabel="Back to dashboard"
      width="max-w-6xl"
    >
      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-center gap-4">
            <span className={`w-12 h-12 rounded-xl flex items-center justify-center ${s.tone}`}>
              <Icon name={s.icon} className="w-6 h-6" />
            </span>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{s.value}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* TABS */}
      <div className="inline-flex rounded-xl bg-slate-200/70 dark:bg-slate-800 p-1 mb-6">
        {[['resources', 'Resources', resources.length], ['users', 'Users', users.length]].map(([key, label, n]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              tab === key
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {label} <span className="opacity-60">({n})</span>
          </button>
        ))}
      </div>

      {/* RESOURCES TAB */}
      {tab === 'resources' && (
        <>
          <div className="flex flex-wrap gap-2 mb-3">
            {FILTERS.map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition ${
                  filter === key
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {label} ({counts[key]})
              </button>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            {loading ? (
              [1, 2, 3].map((n) => (
                <div key={n} className="p-5 flex gap-4 border-b last:border-b-0 border-slate-100 dark:border-slate-800 animate-pulse">
                  <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-3 w-2/3 rounded bg-slate-100 dark:bg-slate-800" />
                  </div>
                </div>
              ))
            ) : shownResources.length === 0 ? (
              <div className="text-center py-16 px-4">
                <span className="inline-flex w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 items-center justify-center mb-4">
                  <Icon name="layers" className="w-7 h-7" />
                </span>
                <p className="font-semibold text-slate-900 dark:text-white">Nothing here</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {filter === 'pending' ? 'No resources are waiting for approval.' : 'No resources match this filter.'}
                </p>
              </div>
            ) : (
              shownResources.map((resource) => (
                <div key={resource._id} className="border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                  <ResourceCard resource={resource}>
                    <StatusBadge status={resource.status} />
                    {statusOf(resource) === 'pending' && (
                      <>
                        <button onClick={() => handleApprove(resource._id)} className={btnApprove}>
                          <Icon name="check" className="w-4 h-4" />
                          Approve
                        </button>
                        <button
                          onClick={() => setAction({ type: 'reject', item: resource })}
                          className={`${btnGhost} text-red-600 dark:text-red-400`}
                        >
                          <Icon name="x" className="w-4 h-4" />
                          Reject
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => downloadForReview(resource)}
                      aria-label="Download file"
                      title="Download file"
                      className={btnGhost}
                    >
                      <Icon name="download" className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setAction({ type: 'delete-resource', item: resource })}
                      aria-label="Delete resource"
                      title="Delete"
                      className={`${btnGhost} text-red-600 dark:text-red-400`}
                    >
                      <Icon name="trash" className="w-4 h-4" />
                    </button>
                  </ResourceCard>
                  {statusOf(resource) === 'rejected' && resource.rejection_reason && (
                    <p className="px-5 pb-4 text-sm text-red-600 dark:text-red-400">
                      Rejected: {resource.rejection_reason}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </>
      )}

      {/* USERS TAB */}
      {tab === 'users' && (
        <>
          <div className="relative mb-3 max-w-md">
            <Icon name="search" className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className={`${inputCls} pl-9`}
            />
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            {shownUsers.length === 0 ? (
              <p className="text-center text-sm text-slate-400 py-16">No users found.</p>
            ) : (
              shownUsers.map((user) => (
                <div
                  key={user._id}
                  className="px-5 py-4 flex items-center gap-4 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                >
                  <span className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold shrink-0">
                    {(user.username || '?')[0].toUpperCase()}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user.username}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {user.email}
                      {user.created_at ? ` · joined ${new Date(user.created_at).toLocaleDateString()}` : ''}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                      user.role === 'admin'
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {user.role}
                  </span>
                  {user.role !== 'admin' && (
                    <button
                      onClick={() => setAction({ type: 'delete-user', item: user })}
                      aria-label="Delete user"
                      title="Delete user"
                      className={`${btnGhost} text-red-600 dark:text-red-400`}
                    >
                      <Icon name="trash" className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </>
      )}

      <ConfirmModal
        open={!!action}
        title={modal ? modal.title : ''}
        message={modal ? modal.message(action.item) : ''}
        confirmLabel={modal ? modal.confirmLabel : 'Confirm'}
        withReason={modal ? modal.withReason : false}
        danger
        onCancel={() => setAction(null)}
        onConfirm={runAction}
      />
    </PageLayout>
  );
}

export default AdminPanel;