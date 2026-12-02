import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, ThemeToggle, Stars, btnPrimary, btnGhost } from './components/ui';
import { API_URL } from './config';

const FEATURES = [
  { icon: 'upload', title: 'Upload resources', desc: 'Share notes, assignments, presentations and past papers with your classmates in a few clicks.' },
  { icon: 'search', title: 'Search and filter', desc: 'Find what you need by keyword, department, semester or file type.' },
  { icon: 'download', title: 'Instant downloads', desc: 'Download any approved resource with one click, no waiting.' },
  { icon: 'star', title: 'Rate and review', desc: 'Rate resources so the most helpful material rises to the top.' },
  { icon: 'bookmark', title: 'Save for later', desc: 'Bookmark resources and come back to them before exams.' },
  { icon: 'shield', title: 'Admin reviewed', desc: 'Every upload is checked by an admin before it goes live, so quality stays high.' }
];

const STEPS = [
  { icon: 'user', title: 'Create an account', desc: 'Sign up free in under a minute.' },
  { icon: 'upload', title: 'Upload', desc: 'Share a resource. An admin reviews it.' },
  { icon: 'search', title: 'Search', desc: 'Browse and filter approved material.' },
  { icon: 'download', title: 'Download and rate', desc: 'Get what you need and rate it.' }
];

// Static example rows for the hero preview (illustration only, not real data)
const PREVIEW = [
  { type: 'PDF', cls: 'bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-300', title: 'Data Structures: Lecture Notes', meta: 'Computer Science · Semester 3', rating: 5 },
  { type: 'PPT', cls: 'bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-300', title: 'Database Systems: Slides', meta: 'Software Engineering · Semester 5', rating: 4 },
  { type: 'DOC', cls: 'bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300', title: 'Operating Systems: Past Paper', meta: 'Computer Science · Semester 6', rating: 4 }
];

function LandingPage() {
  const navigate = useNavigate();
  const loggedIn = !!localStorage.getItem('token');
  const [stats, setStats] = useState(null);

  // Real numbers from the server (approved resources only)
  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await fetch(API_URL + '/api/resources');
        const data = await res.json();
        if (data.success) {
          setStats({
            resources: data.resources.length,
            downloads: data.resources.reduce((a, b) => a + (b.download_count || 0), 0)
          });
        }
      } catch (err) {
        // the stats strip is optional: leave it empty if the server is offline
      }
    };
    loadStats();
  }, []);

  const statItems = [
    { label: 'Resources shared', value: stats ? stats.resources : '-' },
    { label: 'Total downloads', value: stats ? stats.downloads : '-' },
    { label: 'Departments covered', value: 10 }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">

      {/* NAVBAR */}
      <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <Icon name="book" className="w-5 h-5" />
            </span>
            <span className="text-lg font-bold text-slate-900 dark:text-white">Study Share</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {loggedIn ? (
              <button onClick={() => navigate('/dashboard')} className={btnPrimary}>Go to dashboard</button>
            ) : (
              <>
                <button onClick={() => navigate('/login')} className={`${btnGhost} hidden sm:inline-flex`}>Log in</button>
                <button onClick={() => navigate('/register')} className={btnPrimary}>Get started</button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50 to-white dark:from-slate-900 dark:to-slate-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 text-xs font-semibold">
              <Icon name="book" className="w-3.5 h-3.5" />
              For students, by students
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Share notes. Find resources. <span className="text-indigo-600 dark:text-indigo-400">Study smarter.</span>
            </h1>
            <p className="mt-5 text-lg text-slate-600 dark:text-slate-400 max-w-xl">
              One place for your class notes, assignments and past papers. Upload what helps, download what you need, and rate the best material.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => navigate(loggedIn ? '/dashboard' : '/register')} className={`${btnPrimary} px-6 py-3 text-base`}>
                {loggedIn ? 'Open dashboard' : 'Get started free'}
              </button>
              {!loggedIn && (
                <button onClick={() => navigate('/login')} className={`${btnGhost} px-6 py-3 text-base`}>
                  Log in
                </button>
              )}
            </div>
          </div>

          {/* PREVIEW CARD */}
          <div className="relative">
            <div className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-indigo-200 to-violet-200 dark:from-indigo-900 dark:to-violet-900 opacity-60" />
            <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900 dark:text-white">Latest resources</span>
                <span className="text-xs text-slate-400">Example preview</span>
              </div>
              {PREVIEW.map((p) => (
                <div key={p.title} className="px-5 py-4 flex items-center gap-4 border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                  <span className={`w-11 h-11 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${p.cls}`}>{p.type}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{p.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{p.meta}</p>
                  </div>
                  <Stars value={p.rating} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* REAL STATS */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-3 gap-4 text-center">
          {statItems.map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{s.value}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Everything you need</h2>
          <p className="mt-3 text-slate-500 dark:text-slate-400">Simple tools to share and discover study material.</p>
        </div>
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 hover:shadow-lg transition">
              <span className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300 flex items-center justify-center">
                <Icon name={f.icon} className="w-5 h-5" />
              </span>
              <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">{f.title}</h3>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-slate-50 dark:bg-slate-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <h2 className="text-3xl font-bold text-center text-slate-900 dark:text-white">How it works</h2>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((s, i) => (
              <div key={s.title} className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center">
                <span className="w-9 h-9 mx-auto rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">{i + 1}</span>
                <span className="mt-4 mx-auto w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300 flex items-center justify-center">
                  <Icon name={s.icon} className="w-5 h-5" />
                </span>
                <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="bg-gradient-to-br from-indigo-700 to-violet-600 text-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
          <h2 className="text-3xl font-bold">Ready to start sharing?</h2>
          <p className="mt-3 text-indigo-100">Create a free account and add your first resource today.</p>
          <button
            onClick={() => navigate(loggedIn ? '/dashboard' : '/register')}
            className="mt-8 inline-flex items-center justify-center px-8 py-3 rounded-lg bg-white text-indigo-700 font-semibold hover:bg-indigo-50 transition"
          >
            {loggedIn ? 'Open dashboard' : 'Create free account'}
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 text-center text-sm">
          <p className="font-medium text-slate-300">Study Share: Student Resource Sharing Platform</p>
          <p className="mt-1">Final Year Project, BS Computer Science</p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;