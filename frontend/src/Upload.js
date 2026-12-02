import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from './components/PageLayout';
import { Icon, useToast, clearSession, btnPrimary, btnGhost, inputCls } from './components/ui';
import { DEPARTMENTS, SEMESTERS, ALLOWED_EXTENSIONS, MAX_FILE_MB } from './components/constants';
import { API_URL } from './config';

// Sends the login token so the server knows who is uploading
const authHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token')
});

const labelCls = 'block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5';

const formatSize = (bytes) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

function Upload() {
  const navigate = useNavigate();
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [semester, setSemester] = useState('');
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('token')) navigate('/');
  }, [navigate]);

  // Checks the file before it is sent (the server checks again)
  const pickFile = (f) => {
    if (!f) return;
    const dot = f.name.lastIndexOf('.');
    const ext = dot >= 0 ? f.name.slice(dot).toLowerCase() : '';
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      toast.error('This file type is not allowed.');
      return;
    }
    if (f.size > MAX_FILE_MB * 1024 * 1024) {
      toast.error(`File is too large. Maximum size is ${MAX_FILE_MB} MB.`);
      return;
    }
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    pickFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file first.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('semester', semester);
    formData.append('file', file);

    setLoading(true);
    try {
      const res = await fetch(API_URL + '/api/resources/upload', {
        method: 'POST',
        headers: authHeaders(),
        body: formData
      });
      const data = await res.json();
      if (res.status === 401) {
        toast.error(data.message);
        clearSession();
        navigate('/');
        return;
      }
      if (data.success) {
        toast.success('Uploaded! It will appear after admin approval.');
        setTimeout(() => navigate('/dashboard'), 1200);
        return;
      }
      toast.error(data.message);
    } catch (err) {
      toast.error('Could not reach the server. Please try again!');
    }
    setLoading(false);
  };

  return (
    <PageLayout
      title="Upload a resource"
      subtitle="Share notes, assignments or past papers. An admin reviews every upload before it goes live."
      backTo="/dashboard"
      backLabel="Back to dashboard"
      width="max-w-2xl"
    >
      <form
        onSubmit={handleUpload}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5"
      >
        <div>
          <label className={labelCls}>Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Data Structures: Lecture Notes"
            maxLength={120}
            required
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Description <span className="text-slate-400 font-normal">(optional)</span></label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="What does this resource cover?"
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Department</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} required className={inputCls}>
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Semester</label>
            <select value={semester} onChange={(e) => setSemester(e.target.value)} required className={inputCls}>
              <option value="">Select semester</option>
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelCls}>File</label>
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center text-center gap-2 px-4 py-8 rounded-xl border-2 border-dashed cursor-pointer transition ${
              dragging
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40'
                : 'border-slate-300 dark:border-slate-700 hover:border-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
            }`}
          >
            <span className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300 flex items-center justify-center">
              <Icon name="upload" className="w-6 h-6" />
            </span>
            {file ? (
              <>
                <p className="text-sm font-semibold text-slate-900 dark:text-white break-all">{file.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{formatSize(file.size)} · click to change</p>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Click to choose a file, or drag it here</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, TXT, JPG, PNG · up to {MAX_FILE_MB} MB
                </p>
              </>
            )}
            <input
              type="file"
              accept={ALLOWED_EXTENSIONS.join(',')}
              onChange={(e) => pickFile(e.target.files[0])}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => navigate('/dashboard')} className={btnGhost}>Cancel</button>
          <button type="submit" disabled={loading} className={btnPrimary}>
            <Icon name="upload" className="w-4 h-4" />
            {loading ? 'Uploading...' : 'Upload resource'}
          </button>
        </div>
      </form>
    </PageLayout>
  );
}

export default Upload;