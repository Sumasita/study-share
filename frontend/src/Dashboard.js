import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const navigate = useNavigate();
  const username = localStorage.getItem('username');
  const role = localStorage.getItem('role');
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterSemester, setFilterSemester] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) navigate('/');
    fetchResources();
  }, [navigate]);

  const fetchResources = async () => {
    const res = await fetch('http://localhost:5000/api/resources');
    const data = await res.json();
    if (data.success) setResources(data.resources);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const handleDownload = (id) => {
    window.open(`http://localhost:5000/api/resources/download/${id}`, '_blank');
  };

  const handleRate = async (id) => {
    const score = prompt('Rate this resource (1-5):');
    if (!score || score < 1 || score > 5) return alert('Please enter 1-5!');
    const review = prompt('Write a review (optional):');
    const res = await fetch(`http://localhost:5000/api/resources/rate/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, score, review })
    });
    const data = await res.json();
    alert(data.message);
    fetchResources();
  };

  const handleBookmark = async (id) => {
    const res = await fetch(`http://localhost:5000/api/bookmarks/${username}/${id}`, {
      method: 'POST'
    });
    const data = await res.json();
    alert(data.message);
  };

  const filtered = resources.filter(r => {
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.category.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType ? r.file_type === filterType : true;
    const matchCategory = filterCategory ? r.category === filterCategory : true;
    const matchSemester = filterSemester ? r.semester === filterSemester : true;
    const matchStatus = r.status === 'approved';
    return matchSearch && matchType && matchCategory && matchSemester && matchStatus;
  });

  return (
    <div className="min-h-screen bg-gray-100 font-sans">

      {/* NAVBAR */}
      <nav className="bg-blue-900 px-8 py-4 flex justify-between items-center shadow-lg">
        <div className="flex items-center gap-3">
          <span className="text-3xl">📚</span>
          <h1 className="text-white text-xl font-bold">Study Share</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-blue-200 text-sm">Welcome, <span className="text-white font-bold">{username}</span>!</span>
          <button onClick={() => navigate('/profile')} className="bg-white text-blue-900 px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition">
            👤 Profile
          </button>
          <button onClick={() => navigate('/notifications')} className="bg-white text-blue-900 px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition">
            🔔 Notifications
          </button>
          <button onClick={() => navigate('/bookmarks')} className="bg-yellow-500 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-yellow-600 transition">
            🔖 Bookmarks
          </button>
          {role === 'admin' && (
            <button onClick={() => navigate('/admin')} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition">
              🛡️ Admin Panel
            </button>
          )}
          <button onClick={handleLogout} className="bg-white text-blue-900 px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition">
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* STATS */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow text-center">
            <h3 className="text-4xl font-bold text-blue-900">{resources.length}</h3>
            <p className="text-gray-500 mt-1">Total Resources</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow text-center">
            <h3 className="text-4xl font-bold text-teal-700">{resources.filter(r => r.uploader === username).length}</h3>
            <p className="text-gray-500 mt-1">My Uploads</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow text-center">
            <h3 className="text-4xl font-bold text-orange-600">{resources.reduce((a, b) => a + b.download_count, 0)}</h3>
            <p className="text-gray-500 mt-1">Total Downloads</p>
          </div>
        </div>

        {/* RECOMMENDATIONS */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-orange-50">
              <h3 className="text-orange-600 font-bold">⭐ Top Rated Resources</h3>
            </div>
            {[...resources]
              .filter(r => r.ratings.length > 0)
              .sort((a, b) => {
                const avgA = a.ratings.reduce((x, y) => x + y.score, 0) / a.ratings.length;
                const avgB = b.ratings.reduce((x, y) => x + y.score, 0) / b.ratings.length;
                return avgB - avgA;
              })
              .slice(0, 3)
              .map(r => (
                <div key={r._id} className="px-6 py-3 border-b border-gray-100 flex justify-between items-center hover:bg-gray-50">
                  <div>
                    <p className="font-semibold text-blue-900 text-sm">{r.title}</p>
                    <p className="text-gray-400 text-xs">{r.category}</p>
                  </div>
                  <span className="text-orange-500 font-bold text-sm">
                    ⭐ {(r.ratings.reduce((a, b) => a + b.score, 0) / r.ratings.length).toFixed(1)}
                  </span>
                </div>
              ))}
            {resources.filter(r => r.ratings.length > 0).length === 0 && (
              <p className="text-center text-gray-400 py-4 text-sm">No rated resources yet!</p>
            )}
          </div>

          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-teal-50">
              <h3 className="text-teal-600 font-bold">🔥 Most Downloaded</h3>
            </div>
            {[...resources]
              .sort((a, b) => b.download_count - a.download_count)
              .slice(0, 3)
              .map(r => (
                <div key={r._id} className="px-6 py-3 border-b border-gray-100 flex justify-between items-center hover:bg-gray-50">
                  <div>
                    <p className="font-semibold text-blue-900 text-sm">{r.title}</p>
                    <p className="text-gray-400 text-xs">{r.category}</p>
                  </div>
                  <span className="text-teal-600 font-bold text-sm">
                    ⬇ {r.download_count}
                  </span>
                </div>
              ))}
            {resources.length === 0 && (
              <p className="text-center text-gray-400 py-4 text-sm">No resources yet!</p>
            )}
          </div>
        </div>

        {/* SEARCH + UPLOAD */}
        <div className="flex gap-4 mb-6 flex-wrap">
          <input
            type="text"
            placeholder="🔍 Search by title or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
          />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
          >
            <option value="">All Types</option>
            <option value=".pdf">PDF</option>
            <option value=".docx">DOCX</option>
            <option value=".pptx">PPTX</option>
            <option value=".png">PNG</option>
            <option value=".jpg">JPG</option>
          </select>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
          >
            <option value="">All Departments</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Software Engineering">Software Engineering</option>
            <option value="Information Technology">Information Technology</option>
            <option value="Electrical Engineering">Electrical Engineering</option>
            <option value="Mechanical Engineering">Mechanical Engineering</option>
            <option value="Business Administration">Business Administration</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Physics">Physics</option>
            <option value="Chemistry">Chemistry</option>
            <option value="English">English</option>
          </select>
          <select
            value={filterSemester}
            onChange={(e) => setFilterSemester(e.target.value)}
            className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
          >
            <option value="">All Semesters</option>
            <option value="Semester 1">Semester 1</option>
            <option value="Semester 2">Semester 2</option>
            <option value="Semester 3">Semester 3</option>
            <option value="Semester 4">Semester 4</option>
            <option value="Semester 5">Semester 5</option>
            <option value="Semester 6">Semester 6</option>
            <option value="Semester 7">Semester 7</option>
            <option value="Semester 8">Semester 8</option>
          </select>
          <button onClick={() => navigate('/upload')} className="bg-blue-900 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold transition">
            + Upload Resource
          </button>
        </div>

        {/* RESOURCES */}
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-blue-900 font-bold text-lg">All Resources</h2>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-5xl mb-3">📂</div>
              <p>No resources found!</p>
            </div>
          ) : (
            filtered.map((resource) => (
              <div key={resource._id} className="px-6 py-4 border-b border-gray-100 flex justify-between items-center hover:bg-gray-50 transition">
                <div>
                  <h4 className="font-bold text-blue-900 mb-1">{resource.title}</h4>
                  <p className="text-gray-500 text-sm mb-2">{resource.description}</p>
                  <div className="flex gap-3 flex-wrap">
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold">{resource.category}</span>
                    <span className="text-gray-400 text-xs">By: {resource.uploader}</span>
                    <span className="text-gray-400 text-xs">⬇ {resource.download_count}</span>
                    <span className="text-gray-400 text-xs">{resource.file_type}</span>
                    <span className="text-orange-500 text-xs">
                      ⭐ {resource.ratings.length > 0
                        ? (resource.ratings.reduce((a, b) => a + b.score, 0) / resource.ratings.length).toFixed(1)
                        : 'No ratings'}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleDownload(resource._id)} className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition">
                    ⬇ Download
                  </button>
                  <button onClick={() => handleRate(resource._id)} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition">
                    ⭐ Rate
                  </button>
                  <button onClick={() => handleBookmark(resource._id)} className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition">
                    🔖 Save
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;