import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, ThemeToggle, inputCls } from './ui';

const POINTS = [
  'Upload notes, assignments and past papers',
  'Search and filter by department and semester',
  'Rate resources and save your favourites'
];

// A labelled input. Password fields get a Show/Hide button.
export function Field({ label, type = 'text', value, onChange, placeholder, hint, autoComplete, minLength }) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{label}</label>
      <div className="relative">
        <input
          type={isPassword && show ? 'text' : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          minLength={minLength}
          required
          className={`${inputCls} ${isPassword ? 'pr-16' : ''}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-600 dark:text-indigo-400"
          >
            {show ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {hint && <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  );
}

// Two-panel screen: brand panel on the left (desktop only), form on the right
function AuthLayout({ title, subtitle, children, footer }) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">

      {/* BRAND PANEL */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 text-white p-12 flex-col justify-between">
        <button onClick={() => navigate('/')} className="flex items-center gap-2.5 w-fit">
          <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
            <Icon name="book" className="w-6 h-6" />
          </span>
          <span className="text-xl font-bold">Study Share</span>
        </button>

        <div>
          <h2 className="text-4xl font-bold leading-tight">
            Share knowledge.<br />Learn together.
          </h2>
          <p className="mt-4 text-indigo-100 max-w-md">
            A student-built platform for sharing academic resources, reviewed by admins so quality stays high.
          </p>
          <ul className="mt-8 space-y-3">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-indigo-50">
                <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  <Icon name="check" className="w-3.5 h-3.5" />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-indigo-200">Final Year Project, BS Computer Science</p>
      </div>

      {/* FORM PANEL */}
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between p-4 sm:p-6">
          <button onClick={() => navigate('/')} className="lg:hidden flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <Icon name="book" className="w-5 h-5" />
            </span>
            <span className="font-bold text-slate-900 dark:text-white">Study Share</span>
          </button>
          <span className="hidden lg:block" />
          <ThemeToggle />
        </div>

        <div className="flex-1 flex items-center justify-center px-4 pb-12">
          <div className="w-full max-w-md animate-fade-up">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">{title}</h1>
            <p className="mt-2 text-slate-500 dark:text-slate-400">{subtitle}</p>
            <div className="mt-8">{children}</div>
            <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">{footer}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;