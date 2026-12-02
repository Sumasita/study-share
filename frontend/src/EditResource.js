import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageLayout from './components/PageLayout';
import { useToast, clearSession, btnPrimary, btnGhost, inputCls } from './components/ui';
import { DEPARTMENTS } from './components/constants';
import { API_URL } from './config';

// Sends the login token so the server knows who is editing
const authHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token')
});

const labelCls = 'block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5';

function EditResource() {
  const navigate = useNavigate();
  const toast = useToast();
  const { id } = useParams();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [state, setState] = useState('loading'); // loading | ready | missing
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/');
      return;
    }
    const load = async () => {
      try {
        const res = await fetch(`${API_URL}/api/resources`, {
          headers: authHeaders()
        });
        const data = await res.json();
        // MongoDB resources use "_id" (not "id")
        const resource = data.resources && data.resources.find((r) => r._id === id);
        if (resource) {
          setTitle(resource.title || '');
          setDescription(resource.description || '');
          setCategory(resource.category || '');
          setState('ready');
        } else {
          setState('missing');
        }
      } catch (err) {
        toast.error('Could not load the resource.');
        setState('missing');
      }
    };
    load();
  }, [id, navigate, toast]);

  const handleEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/api/resources/edit/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ title, description, category })
      });
      const data = await res.json();
      if (res.status === 401) {
        toast.error(data.message);
        clearSession();
        navigate('/');
        return;
      }
      if (data.success) {
        toast.success('Resource updated');
        navigate('/profile');
        return;
      }
      toast.error(data.message);
    } catch (err) {
      toast.error('Could not reach the server. Please try again!');
    }
    setSaving(false);
  };

  return (
    <PageLayout
      title="Edit resource"
      subtitle="Update the details of your upload."
      backTo="/profile"
      backLabel="Back to profile"
      width="max-w-2xl"
    >
      {state === 'loading' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-5 animate-pulse">
          <div className="h-10 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-10 rounded-lg bg-slate-200 dark:bg-slate-800" />
        </div>
      )}

      {state === 'missing' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center">
          <p className="font-semibold text-slate-900 dark:text-white">Resource not found</p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            It may have been deleted, or you may not have access to it.
          </p>
          <button onClick={() => navigate('/profile')} className={`${btnPrimary} mt-5`}>Back to profile</button>
        </div>
      )}

      {state === 'ready' && (
        <form
          onSubmit={handleEdit}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <div>
            <label className={labelCls}>Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              required
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Department</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} required className={inputCls}>
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => navigate('/profile')} className={btnGhost}>Cancel</button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      )}
    </PageLayout>
  );
}

export default EditResource;