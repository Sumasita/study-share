import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import { ConfirmModal } from './components/PageLayout';
import QuizModal from './components/QuizModal';
import {
  Icon,
  ResourceCard,
  RatingModal,
  useToast,
  clearSession,
  btnPrimary,
  btnGhost,
  inputCls
} from './components/ui';

// Sends the login token with requests that need to know who is calling
const authHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token')
});

const DEPARTMENTS = [
  'Computer Science', 'Software Engineering', 'Information Technology',
  'Electrical Engineering', 'Mechanical Engineering', 'Business Administration',
  'Mathematics', 'Physics', 'Chemistry', 'English'
];
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `Semester ${n}`);
const TYPES = [
  ['.pdf', 'PDF'], ['.docx', 'DOCX'], ['.pptx', 'PPTX'],
  ['.xlsx', 'XLSX'], ['.txt', 'TXT'], ['.png', 'PNG'], ['.jpg', 'JPG']
];

const avgRating = (r) => r.ratings.reduce((a, b) => a + b.score, 0) / r.ratings.length;

// Plain words in the title or department
const keywordMatch = (r, text) =>
  (r.title || '').toLowerCase().includes(text) ||
  (r.category || '').toLowerCase().includes(text);

// Turns the AI similarity number into a readable label
const matchLabel = (score) =>
  score >= 0.45 ? 'Strong match' : score >= 0.3 ? 'Good match' : 'Related';

// A small ranked list used for "Top Rated" and "Most Downloaded"
function RankedList({ title, icon, tone, items, emptyText, right }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      <div className="px-5 py-4 flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800">
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${tone}`}>
          <Icon name={icon} className="w-4 h-4" />
        </span>
        <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
      </div>
      {items.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-slate-400">{emptyText}</p>
      ) : (
        items.map((r, i) => (
          <div key={r._id} className="px-5 py-3 flex items-center gap-3 border-b last:border-b-0 border-slate-100 dark:border-slate-800">
            <span className="w-6 text-sm font-bold text-slate-300 dark:text-slate-600">{i + 1}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{r.title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{r.category}</p>
            </div>
            {right(r)}
          </div>
        ))
      )}
    </div>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const toast = useToast();
  const username = localStorage.getItem('username');
  const role = localStorage.getItem('role');
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterSemester, setFilterSemester] = useState('');
  const [rateId, setRateId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [aiScores, setAiScores] = useState({}); // resource id -> AI similarity score
  const [aiSearching, setAiSearching] = useState(false);
  const [quizTarget, setQuizTarget] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }
    fetchResources();
  }, [navigate]);

  // AI (semantic) search: runs 0.5 seconds after the student stops typing
  useEffect(() => {
    const q = search.trim();
    if (q.length < 3) {
      setAiScores({});
      setAiSearching(false);
      return;
    }
    setAiSearching(true);
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/resources/search?q=${encodeURIComponent(q)}`,
          { headers: authHeaders() }
        );
        const data = await res.json();
        if (cancelled) return;
        const scores = {};
        if (data.success) data.results.forEach((r) => { scores[r._id] = r.score; });
        setAiScores(scores);
      } catch (err) {
        if (!cancelled) setAiScores({});
      }
      if (!cancelled) setAiSearching(false);
    }, 500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search]);

  const fetchResources = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/resources', {
        headers: authHeaders()
      });
      const data = await res.json();
      if (data.success) setResources(data.resources);
    } catch (err) {
      toast.error('Could not load resources. Is the server running?');
    }
    setLoading(false);
  };

  const handleDownload = (id) => {
    window.open(`http://localhost:5000/api/resources/download/${id}`, '_blank');
    toast.info('Download started');
    setTimeout(fetchResources, 1500); // refresh so the download count updates
  };

  const submitRating = async (score, review) => {
    try {
      const res = await fetch(`http://localhost:5000/api/resources/rate/${rateId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ score, review })
      });
      const data = await res.json();
      if (res.status === 401) {
        toast.error(data.message);
        clearSession();
        navigate('/');
        return;
      }
      if (data.success) {
        toast.success('Thanks for rating!');
        fetchResources();
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error('Could not reach the server. Please try again!');
    }
    setRateId(null);
  };

  const handleBookmark = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/bookmarks/${username}/${id}`, {
        method: 'POST',
        headers: authHeaders()
      });
      const data = await res.json();
      if (res.status === 401) {
        toast.error(data.message);
        clearSession();
        navigate('/');
        return;
      }
      if (data.success) toast.success('Saved to your bookmarks');
      else toast.info(data.message);
    } catch (err) {
      toast.error('Could not reach the server. Please try again!');
    }
  };

  const confirmDelete = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/resources/${deleteTarget._id}`, {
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
        fetchResources();
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error('Could not reach the server. Please try again!');
    }
    setDeleteTarget(null);
  };

  // Only approved resources are shown (pending/rejected are hidden)
  const approved = resources.filter((r) => r.status === 'approved');

  const topRated = approved
    .filter((r) => r.ratings.length > 0)
    .sort((a, b) => avgRating(b) - avgRating(a))
    .slice(0, 3);

  const mostDownloaded = [...approved]
    .sort((a, b) => b.download_count - a.download_count)
    .slice(0, 3);

  const searchText = search.trim().toLowerCase();

  const filtered = approved
    .filter((r) => {
      const matchSearch =
        !searchText || keywordMatch(r, searchText) || (aiScores[r._id] || 0) > 0;
      const matchType = filterType ? r.file_type === filterType : true;
      const matchCategory = filterCategory ? r.category === filterCategory : true;
      const matchSemester = filterSemester ? r.semester === filterSemester : true;
      return matchSearch && matchType && matchCategory && matchSemester;
    })
    .sort((a, b) => {
      if (!searchText) return 0;
      const rank = (r) => (aiScores[r._id] || 0) + (keywordMatch(r, searchText) ? 0.3 : 0);
      return rank(b) - rank(a); // best match first
    });

  const hasFilters = search || filterType || filterCategory || filterSemester;
  const clearFilters = () => {
    setSearch('');
    setFilterType('');
    setFilterCategory('');
    setFilterSemester('');
  };

  const stats = [
    { label: 'Total resources', value: approved.length, icon: 'layers', tone: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300' },
    { label: 'My uploads', value: resources.filter((r) => r.uploader === username).length, icon: 'upload', tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300' },
    { label: 'Total downloads', value: approved.reduce((a, b) => a + (b.download_count || 0), 0), icon: 'download', tone: 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300' }
  ];

  const rateTarget = resources.find((r) => r._id === rateId);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Welcome back, <span className="capitalize">{username}</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Find, share and rate study resources from your classmates.
          </p>
        </div>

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

        {/* RECOMMENDATIONS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <RankedList
            title="Top rated"
            icon="star"
            tone="bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300"
            items={topRated}
            emptyText="No rated resources yet. Be the first to rate one!"
            right={(r) => (
              <span className="flex items-center gap-1 text-sm font-semibold text-amber-500">
                <Icon name="star" filled className="w-4 h-4" />
                {avgRating(r).toFixed(1)}
              </span>
            )}
          />
          <RankedList
            title="Most downloaded"
            icon="trending"
            tone="bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300"
            items={mostDownloaded}
            emptyText="No resources yet."
            right={(r) => (
              <span className="flex items-center gap-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                <Icon name="download" className="w-4 h-4" />
                {r.download_count || 0}
              </span>
            )}
          />
        </div>

        {/* SEARCH + FILTERS */}
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="relative flex-1 min-w-[240px]">
            <Icon name="search" className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by meaning, e.g. programs waiting for each other..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${inputCls} pl-9 pr-28`}
            />
            {aiSearching && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-violet-600 dark:text-violet-300">
                AI searching...
              </span>
            )}
          </div>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className={`${inputCls} sm:w-auto`}>
            <option value="">All types</option>
            {TYPES.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className={`${inputCls} sm:w-auto`}>
            <option value="">All departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <select value={filterSemester} onChange={(e) => setFilterSemester(e.target.value)} className={`${inputCls} sm:w-auto`}>
            <option value="">All semesters</option>
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* RESULT COUNT */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-slate-900 dark:text-white">
            All resources <span className="text-slate-400 font-normal">({filtered.length})</span>
          </h2>
          <div className="flex items-center gap-3">
            {hasFilters && (
              <button onClick={clearFilters} className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                Clear filters
              </button>
            )}
            <button onClick={() => navigate('/upload')} className={`${btnPrimary} sm:hidden`}>
              <Icon name="plus" className="w-4 h-4" />
              Upload
            </button>
          </div>
        </div>

        {/* RESOURCES */}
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
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 px-4">
              <span className="inline-flex w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 items-center justify-center mb-4">
                <Icon name="layers" className="w-7 h-7" />
              </span>
              <p className="font-semibold text-slate-900 dark:text-white">No resources found</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {hasFilters ? 'Try changing or clearing your filters.' : 'Be the first to share something with your classmates.'}
              </p>
              <button onClick={() => navigate('/upload')} className={`${btnPrimary} mt-5`}>
                <Icon name="plus" className="w-4 h-4" />
                Upload a resource
              </button>
            </div>
          ) : (
            filtered.map((resource) => (
              <ResourceCard key={resource._id} resource={resource}>
                {searchText && (aiScores[resource._id] || 0) > 0 && (
                  <span className="px-2 py-1 rounded-full bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300 text-xs font-semibold whitespace-nowrap">
                    {matchLabel(aiScores[resource._id])}
                  </span>
                )}
                <button onClick={() => handleDownload(resource._id)} className={btnPrimary}>
                  <Icon name="download" className="w-4 h-4" />
                  Download
                </button>
                {resource.uploader !== username && (
                  <button onClick={() => setRateId(resource._id)} className={btnGhost}>
                    <Icon name="star" className="w-4 h-4" />
                    Rate
                  </button>
                )}
                <button onClick={() => setQuizTarget(resource)} className={btnGhost}>
                  <Icon name="book" className="w-4 h-4" />
                  Quiz
                </button>
                <button onClick={() => handleBookmark(resource._id)} aria-label="Save to bookmarks" title="Save to bookmarks" className={btnGhost}>
                  <Icon name="bookmark" className="w-4 h-4" />
                </button>
                {resource.uploader === username && (
                  <button onClick={() => navigate(`/edit/${resource._id}`)} aria-label="Edit resource" title="Edit" className={btnGhost}>
                    <Icon name="edit" className="w-4 h-4" />
                  </button>
                )}
                {(resource.uploader === username || role === 'admin') && (
                  <button
                    onClick={() => setDeleteTarget(resource)}
                    aria-label="Delete resource"
                    title="Delete"
                    className={`${btnGhost} text-red-600 dark:text-red-400`}
                  >
                    <Icon name="trash" className="w-4 h-4" />
                  </button>
                )}
              </ResourceCard>
            ))
          )}
        </div>
      </main>

      {quizTarget && <QuizModal resource={quizTarget} onClose={() => setQuizTarget(null)} />}

      <RatingModal
        open={!!rateId}
        title={rateTarget ? rateTarget.title : ''}
        onClose={() => setRateId(null)}
        onSubmit={submitRating}
      />

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete this resource?"
        message={deleteTarget ? `"${deleteTarget.title}" will be permanently removed.` : ''}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

export default Dashboard;