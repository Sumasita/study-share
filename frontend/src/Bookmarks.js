import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Sends the login token so the server knows whose bookmarks to use
const authHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token')
});

function Bookmarks() {
  const navigate = useNavigate();
  const username = localStorage.getItem('username');
  const [resources, setResources] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }
    fetchBookmarks();
  }, [navigate]);

  const fetchBookmarks = async () => {
    const res = await fetch(`http://localhost:5000/api/bookmarks/${username}`, {
      headers: authHeaders()
    });
    if (res.status === 401) {
      localStorage.clear();
      navigate('/');
      return;
    }
    const data = await res.json();
    if (data.success) setResources(data.resources);
  };

  const handleRemoveBookmark = async (resourceId) => {
    const res = await fetch(`http://localhost:5000/api/bookmarks/${username}/${resourceId}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    const data = await res.json();
    alert(data.message);
    fetchBookmarks();
  };

  const handleDownload = (id) => {
    window.open(`http://localhost:5000/api/resources/download/${id}`, '_blank');
    setTimeout(fetchBookmarks, 1500); // refresh so the download count updates
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* NAVBAR */}
      <nav className="bg-blue-900 px-8 py-4 flex justify-between items-center shadow-lg">
        <div className="flex items-center gap-3">
          <span className="text-3xl">📚</span>
          <h1 className="text-white text-xl font-bold">Study Share</h1>
        </div>
        <button onClick={() => navigate('/dashboard')} className="bg-white text-blue-900 px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition">
          Back to Dashboard
        </button>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold text-blue-900 mb-6">🔖 My Bookmarks</h2>

        <div className="bg-white rounded-2xl shadow overflow-hidden">
          {resources.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-5xl mb-3">🔖</div>
              <p>No bookmarks yet!</p>
              <button onClick={() => navigate('/dashboard')} className="mt-4 bg-blue-900 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition">
                Browse Resources
              </button>
            </div>
          ) : (
            resources.map((resource) => (
              <div key={resource._id} className="px-6 py-4 border-b border-gray-100 flex justify-between items-center hover:bg-gray-50 transition">
                <div>
                  <h4 className="font-bold text-blue-900 mb-1">{resource.title}</h4>
                  <p className="text-gray-500 text-sm mb-2">{resource.description}</p>
                  <div className="flex gap-3">
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold">{resource.category}</span>
                    <span className="text-gray-400 text-xs">By: {resource.uploader}</span>
                    <span className="text-gray-400 text-xs">⬇ {resource.download_count}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleDownload(resource._id)} className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition">
                    ⬇ Download
                  </button>
                  <button onClick={() => handleRemoveBookmark(resource._id)} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition">
                    🗑 Remove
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

export default Bookmarks;