import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from './components/PageLayout';
import { Icon, ResourceCard, useToast, clearSession, btnPrimary, btnGhost } from './components/ui';
import { API_URL } from './config';

// Sends the login token so the server knows whose bookmarks to use
const authHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token')
});

function Bookmarks() {
  const navigate = useNavigate();
  const toast = useToast();
  const username = localStorage.getItem('username');
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookmarks = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/bookmarks/${username}`, {
        headers: authHeaders()
      });
      if (res.status === 401) {
        clearSession();
        navigate('/');
        return;
      }
      const data = await res.json();
      if (data.success) setResources(data.resources);
    } catch (err) {
      toast.error('Could not load your bookmarks.');
    }
    setLoading(false);
  }, [username, navigate, toast]);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/');
      return;
    }
    fetchBookmarks();
  }, [navigate, fetchBookmarks]);

  const handleRemove = async (resourceId) => {
    try {
      const res = await fetch(`${API_URL}/api/bookmarks/${username}/${resourceId}`, {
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
      if (data.success) toast.success('Removed from bookmarks');
      else toast.error(data.message);
    } catch (err) {
      toast.error('Could not reach the server. Please try again!');
    }
    fetchBookmarks();
  };

  const handleDownload = (id) => {
    window.open(`${API_URL}/api/resources/download/${id}`, '_blank');
    toast.info('Download started');
    setTimeout(fetchBookmarks, 1500); // refresh so the download count updates
  };

  return (
    <PageLayout
      title="My bookmarks"
      subtitle="Resources you saved for later."
      backTo="/dashboard"
      backLabel="Back to dashboard"
    >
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
              <Icon name="bookmark" className="w-7 h-7" />
            </span>
            <p className="font-semibold text-slate-900 dark:text-white">No saved resources yet</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Tap the bookmark icon on any resource to keep it here.
            </p>
            <button onClick={() => navigate('/dashboard')} className={`${btnPrimary} mt-5`}>
              Browse resources
            </button>
          </div>
        ) : (
          resources.map((resource) => (
            <ResourceCard key={resource._id} resource={resource}>
              <button onClick={() => handleDownload(resource._id)} className={btnPrimary}>
                <Icon name="download" className="w-4 h-4" />
                Download
              </button>
              <button
                onClick={() => handleRemove(resource._id)}
                aria-label="Remove bookmark"
                title="Remove bookmark"
                className={`${btnGhost} text-red-600 dark:text-red-400`}
              >
                <Icon name="trash" className="w-4 h-4" />
                Remove
              </button>
            </ResourceCard>
          ))
        )}
      </div>
    </PageLayout>
  );
}

export default Bookmarks;