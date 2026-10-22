import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Sends the login token so the server knows who is calling
const authHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token')
});

function Profile() {
  const navigate = useNavigate();
  const username = localStorage.getItem('username');
  const role = localStorage.getItem('role');
  const [resources, setResources] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }
    fetchMyResources();
  }, [navigate]);

  const fetchMyResources = async () => {
    // with a token the server also returns this user's pending/rejected uploads
    const res = await fetch('http://localhost:5000/api/resources', {
      headers: authHeaders()
    });
    const data = await res.json();
    if (data.success) {
      const myResources = data.resources.filter(r => r.uploader === username);
      setResources(myResources);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resource?')) return;
    const res = await fetch(`http://localhost:5000/api/resources/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    const data = await res.json();
    alert(data.message);
    if (res.status === 401) {
      localStorage.clear();
      navigate('/');
      return;
    }
    fetchMyResources();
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

        {/* PROFILE CARD */}
        <div className="bg-white rounded-2xl shadow p-8 mb-8 flex items-center gap-6">
          <div className="w-24 h-24 bg-blue-900 rounded-full flex items-center justify-center text-4xl text-white font-bold">
            {username ? username[0].toUpperCase() : 'U'}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-blue-900">{username}</h2>
            <p className="text-gray-500 mt-1">{role === 'admin' ? 'Admin' : 'Student'} — Study Share Platform</p>
            <div className="flex gap-4 mt-3">
              <div className="text-center">
                <p className="text-xl font-bold text-blue-900">{resources.length}</p>
                <p className="text-gray-400 text-sm">Uploads</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-orange-500">
                  {resources.reduce((a, b) => a + (b.download_count || 0), 0)}
                </p>
                <p className="text-gray-400 text-sm">Downloads</p>
              </div>
            </div>
          </div>
        </div>

        {/* MY RESOURCES */}
        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-blue-900 font-bold text-lg">My Uploaded Resources</h3>
          </div>

          {resources.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-5xl mb-3">📂</div>
              <p>You haven't uploaded any resources yet!</p>
              <button onClick={() => navigate('/upload')} className="mt-4 bg-blue-900 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition">
                Upload Now
              </button>
            </div>
          ) : (
            resources.map((resource) => (
              <div key={resource._id} className="px-6 py-4 border-b border-gray-100 flex justify-between items-center hover:bg-gray-50 transition">
                <div>
                  <h4 className="font-bold text-blue-900 mb-1">{resource.title}</h4>
                  <p className="text-gray-500 text-sm mb-2">{resource.description}</p>
                  <div className="flex gap-3 flex-wrap">
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold">{resource.category}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      resource.status === 'approved' ? 'bg-green-100 text-green-700' :
                      resource.status === 'rejected' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {resource.status || 'pending'}
                    </span>
                    <span className="text-gray-400 text-xs">⬇ {resource.download_count} downloads</span>
                    <span className="text-orange-500 text-xs">
                      ⭐ {resource.ratings.length > 0
                        ? (resource.ratings.reduce((a, b) => a + b.score, 0) / resource.ratings.length).toFixed(1)
                        : 'No ratings'}
                    </span>
                  </div>
                  {resource.status === 'rejected' && resource.rejection_reason && (
                    <p className="text-red-600 text-xs mt-2">Rejected: {resource.rejection_reason}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => navigate(`/edit/${resource._id}`)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition">
                    ✏️ Edit
                  </button>
                  <button onClick={() => handleDelete(resource._id)} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition">
                    🗑 Delete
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

export default Profile;