import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { Icon, btnPrimary, btnGhost, inputCls } from './ui';

// ── STATUS BADGE (pending / approved / rejected) ─────
const STATUS_STYLES = {
  approved: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  rejected: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
  pending: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
};

export function StatusBadge({ status }) {
  const key = STATUS_STYLES[status] ? status : 'pending';
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[key]}`}>
      {key}
    </span>
  );
}

// ── CONFIRM POPUP (replaces window.confirm / prompt) ─
// withReason = true shows a text box and passes the typed reason to onConfirm
export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
  withReason = false,
  onCancel,
  onConfirm
}) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const cancel = () => {
    setReason('');
    onCancel();
  };

  const confirm = async () => {
    if (withReason && !reason.trim()) return;
    setBusy(true);
    await onConfirm(reason.trim());
    setBusy(false);
    setReason('');
  };

  const dangerBtn =
    'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 transition focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-60 disabled:cursor-not-allowed';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-6 animate-fade-up">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
        {message && <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{message}</p>}

        {withReason && (
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Write the reason (required)"
            className={`${inputCls} mt-4`}
          />
        )}

        <div className="flex justify-end gap-2 mt-6">
          <button onClick={cancel} className={btnGhost}>Cancel</button>
          <button
            onClick={confirm}
            disabled={busy || (withReason && !reason.trim())}
            className={danger ? dangerBtn : btnPrimary}
          >
            {busy ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── PAGE LAYOUT (navbar + back link + title) ─────────
// width must be a full Tailwind class, e.g. "max-w-3xl"
function PageLayout({ title, subtitle, backTo, backLabel = 'Back', width = 'max-w-4xl', children }) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className={`${width} mx-auto px-4 sm:px-6 py-8`}>
        {backTo && (
          <button
            onClick={() => navigate(backTo)}
            className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 mb-4"
          >
            <Icon name="chevron" className="w-4 h-4 rotate-90" />
            {backLabel}
          </button>
        )}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">{title}</h1>
          {subtitle && <p className="mt-1 text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </div>
        {children}
      </main>
    </div>
  );
}

export default PageLayout;