import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

// ── THEME: apply the saved theme immediately (avoids a white flash on load) ──
try {
  if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.classList.add('dark');
  }
} catch (e) {
  // storage not available: stay on the light theme
}

// Clears the login session but keeps the chosen theme
export const clearSession = () => {
  const theme = localStorage.getItem('theme');
  localStorage.clear();
  if (theme) localStorage.setItem('theme', theme);
};

// ── SHARED STYLES ────────────────────────────────────
export const btnPrimary =
  'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 disabled:opacity-60 disabled:cursor-not-allowed';

export const btnGhost =
  'inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 border border-slate-200 hover:bg-slate-100 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800 transition focus:outline-none focus:ring-2 focus:ring-indigo-500';

export const inputCls =
  'w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent';

// ── ICONS (simple line icons, no extra library needed) ──
const ICONS = {
  book: (<><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></>),
  search: (<><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></>),
  upload: (<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></>),
  download: (<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></>),
  star: (<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />),
  bookmark: (<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />),
  bell: (<><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>),
  user: (<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>),
  shield: (<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />),
  logout: (<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></>),
  sun: (<><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></>),
  moon: (<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />),
  layers: (<><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></>),
  trending: (<><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></>),
  plus: (<><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>),
  check: (<polyline points="20 6 9 17 4 12" />),
  x: (<><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>),
  chevron: (<polyline points="6 9 12 15 18 9" />),
  trash: (<><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></>),
  edit: (<path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />)
};

export function Icon({ name, className = 'w-5 h-5', filled = false }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

// ── DARK MODE TOGGLE ─────────────────────────────────
export function ThemeToggle() {
  const [dark, setDark] = useState(document.documentElement.classList.contains('dark'));

  const toggle = () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    setDark(isDark);
  };

  return (
    <button
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition"
    >
      <Icon name={dark ? 'sun' : 'moon'} />
    </button>
  );
}

// ── TOASTS (replace alert() popups) ──────────────────
const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const show = useCallback((message, type) => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list, { id, message, type }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3500);
  }, []);

  const api = useMemo(() => ({
    success: (m) => show(m, 'success'),
    error: (m) => show(m, 'error'),
    info: (m) => show(m, 'info')
  }), [show]);

  const styles = {
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
    error: 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200',
    info: 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-200'
  };
  const icons = { success: 'check', error: 'x', info: 'bell' };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 border rounded-xl px-4 py-3 shadow-lg text-sm font-medium animate-fade-up ${styles[t.type]}`}
          >
            <Icon name={icons[t.type]} className="w-5 h-5 mt-0.5 shrink-0" />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

// ── STAR RATING (display only) ───────────────────────
export function Stars({ value }) {
  return (
    <span className="inline-flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon
          key={n}
          name="star"
          filled={n <= Math.round(value)}
          className={`w-4 h-4 ${n <= Math.round(value) ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600'}`}
        />
      ))}
    </span>
  );
}

// ── RATING POPUP (replaces the browser prompt) ───────
export function RatingModal({ open, title, onClose, onSubmit }) {
  const [score, setScore] = useState(0);
  const [hover, setHover] = useState(0);
  const [review, setReview] = useState('');
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const labels = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

  const reset = () => {
    setScore(0);
    setHover(0);
    setReview('');
    setBusy(false);
  };

  const close = () => {
    reset();
    onClose();
  };

  const submit = async () => {
    if (!score) return;
    setBusy(true);
    await onSubmit(score, review);
    reset();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-6 animate-fade-up">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Rate this resource</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 truncate">{title}</p>

        <div className="flex items-center gap-1 mt-5" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setScore(n)}
              onMouseEnter={() => setHover(n)}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              className="p-1"
            >
              <Icon
                name="star"
                filled={(hover || score) >= n}
                className={`w-9 h-9 transition ${(hover || score) >= n ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600'}`}
              />
            </button>
          ))}
          <span className="ml-2 text-sm font-medium text-slate-500 dark:text-slate-400">{labels[hover || score]}</span>
        </div>

        <textarea
          value={review}
          onChange={(e) => setReview(e.target.value)}
          rows={3}
          placeholder="Write a short review (optional)"
          className={`${inputCls} mt-4`}
        />

        <div className="flex justify-end gap-2 mt-5">
          <button onClick={close} className={btnGhost}>Cancel</button>
          <button onClick={submit} disabled={!score || busy} className={btnPrimary}>
            {busy ? 'Submitting...' : 'Submit rating'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── RESOURCE CARD ────────────────────────────────────
const FILE_STYLES = {
  '.pdf': { label: 'PDF', cls: 'bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-300' },
  '.doc': { label: 'DOC', cls: 'bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300' },
  '.docx': { label: 'DOC', cls: 'bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300' },
  '.ppt': { label: 'PPT', cls: 'bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-300' },
  '.pptx': { label: 'PPT', cls: 'bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-300' },
  '.xls': { label: 'XLS', cls: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300' },
  '.xlsx': { label: 'XLS', cls: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300' },
  '.png': { label: 'IMG', cls: 'bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-300' },
  '.jpg': { label: 'IMG', cls: 'bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-300' },
  '.jpeg': { label: 'IMG', cls: 'bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-300' }
};

const fileStyle = (ext) =>
  FILE_STYLES[ext] || {
    label: ext ? ext.replace('.', '').toUpperCase().slice(0, 4) : 'FILE',
    cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
  };

  const DIFFICULTY_STYLES = {
  Beginner: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  Intermediate: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  Advanced: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300'
};

// children = the action buttons shown on the right
export function ResourceCard({ resource, children }) {
  const ratings = resource.ratings || [];
  const avg = ratings.length ? ratings.reduce((a, b) => a + b.score, 0) / ratings.length : 0;
  const fs = fileStyle(resource.file_type);

  return (
    <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 border-b last:border-b-0 border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${fs.cls}`}>
        {fs.label}
      </div>
      
            <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-slate-900 dark:text-white truncate">{resource.title}</h4>
        {resource.description && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{resource.description}</p>
        )}

        {resource.aiSummary && (
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-3">
            <span className="mr-1.5 px-1.5 py-0.5 rounded bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300 text-[10px] font-bold uppercase tracking-wide">
              AI summary
            </span>
            {resource.aiSummary}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-medium">
            {resource.category}
          </span>
          {resource.semester && (
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-medium">{resource.semester}</span>
          )}
          {resource.aiDifficulty && (
            <span className={`px-2 py-0.5 rounded-full font-medium ${DIFFICULTY_STYLES[resource.aiDifficulty] || 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
              {resource.aiDifficulty}
            </span>
          )}
          <span>by {resource.uploader}</span>
          <span className="inline-flex items-center gap-1">
            <Icon name="download" className="w-3.5 h-3.5" />
            {resource.download_count || 0}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Stars value={avg} />
            {ratings.length > 0 ? `${avg.toFixed(1)} (${ratings.length})` : 'No ratings'}
          </span>
        </div>

        {resource.aiTags && resource.aiTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {resource.aiTags.slice(0, 5).map((tag) => (
              <span key={tag} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 text-xs">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-2 shrink-0">{children}</div>
    </div>
  );
}