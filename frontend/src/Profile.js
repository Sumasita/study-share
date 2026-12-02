import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout, { StatusBadge, ConfirmModal } from './components/PageLayout';
import { Icon, ResourceCard, useToast, clearSession, btnPrimary, btnGhost } from './components/ui';
import { API_URL } from './config';

// Sends the login token so the server knows who is calling
const authHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token')
});

function Profile() {
  const navigate = useNavigate();
  const toast = useToast();
  const username = localStorage.getItem('username') || '';
  const role = localStorage.getItem('role');
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchMine = useCallback(async () => {
    try {
      // with a token the server also returns this user's pending/rejected uploads
      const res = await fetch(`${API_URL}/api/resources`, {
        headers: authHeaders()
      });
      const data = await res.json();
      if (data.success) setResources(data.resources.filter((r) => r.uploader === username));
    } catch (err) {
      toast.error('Could not load your resources.');
    }
    setLoading(false);
  }, [username, toast]);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/');
      return;
    }
    fetchMine();
  }, [navigate, fetchMine]);

  const confirmDelete = async () => {
    try {
      const res = await fetch(`${API_URL}/api/resources/${deleteTarget._id}`, {
        method: 'DELETE',
        headers: authHeaders()
      });
      const data = await res.json();
      if (res.status === 401) {
        toast.error(data.message);
        clearSession();
        navigate('/');
        return;
      }
      if (data.success) {
        toast.success('Resource deleted');
        fetchMine();
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error('Could not reach the server. Please try again!');
    }
    setDeleteTarget(null);
  };

  const stats = [
    { label: 'Uploads', value: resources.length },
    { label: 'Approved', value: resources.filter((r) => r.status === 'approved').length },
    { label: 'Pending', value: resources.filter((r) => (r.status || 'pending') === 'pending').length },
    { label: 'Downloads', value: resources.reduce((a, b) => a + (b.download_count || 0), 0) }
  ];

  return (
    <PageLayout title="My profile" backTo="/dashboard" backLabel="Back to dashboard">

      {/* PROFILE CARD */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 mb-6">
        <div className="flex items-center gap-5">
          <span className="w-20 h-20 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-3xl font-bold shrink-0">
            {username ? username[0].toUpperCase() : 'U'}
          </span>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white truncate">{username}</h2>
            <span className="inline-block mt-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              {role === 'admin' ? 'Administrator' : 'Student'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl bg-slate-50 dark:bg-slate-800/60 px-4 py-3">
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{s.value}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* MY UPLOADS */}
      <h2 className="font-semibold text-slate-900 dark:text-white mb-3">My uploads</h2>
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        {loading ? (
          [1, 2].map((n) => (
            <div key={n} className="p-5 flex gap-4 border-b last:border-b-0 border-slate-100 dark:border-slate-800 animate-pulse">
              <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-2/3 rounded bg-slate-100 dark:bg-slate-800" />
              </div>
            </div>
          ))
        ) : resources.length === 0 ? (
          <div className="text-center py-16 px-4">
            <span className="inline-flex w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 items-center justify-center mb-4">
              <Icon name="upload" className="w-7 h-7" />
            </span>
            <p className="font-semibold text-slate-900 dark:text-white">You haven't uploaded anything yet</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Share your first resource with your classmates.</p>
            <button onClick={() => navigate('/upload')} className={`${btnPrimary} mt-5`}>
              <Icon name="plus" className="w-4 h-4" />
              Upload now
            </button>
          </div>
        ) : (
          resources.map((resource) => (
            <div key={resource._id} className="border-b last:border-b-0 border-slate-100 dark:border-slate-800">
              <ResourceCard resource={resource}>
                <StatusBadge status={resource.status} />
                <button
                  onClick={() => navigate(`/edit/${resource._id}`)}
                  aria-label="Edit resource"
                  className={btnGhost}
                >
                  <Icon name="edit" className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => setDeleteTarget(resource)}
                  aria-label="Delete resource"
                  className={`${btnGhost} text-red-600 dark:text-red-400`}
                >
                  <Icon name="trash" className="w-4 h-4" />
                </button>
              </ResourceCard>
              {resource.status === 'rejected' && resource.rejection_reason && (
                <p className="px-5 pb-4 text-sm text-red-600 dark:text-red-400">
                  Rejected: {resource.rejection_reason}
                </p>
              )}
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete this resource?"
        message={deleteTarget ? `"${deleteTarget.title}" will be permanently removed.` : ''}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </PageLayout>
  );
}

export default Profile;