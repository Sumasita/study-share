import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function EditResource() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchResource();
  }, []);

  const fetchResource = async () => {
    const res = await fetch('http://localhost:5000/api/resources');
    const data = await res.json();
    const resource = data.resources.find(r => r.id === id);
    if (resource) {
      setTitle(resource.title);
      setDescription(resource.description);
      setCategory(resource.category);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    const res = await fetch(`http://localhost:5000/api/resources/edit/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, category })
    });
    const data = await res.json();
    if (data.success) {
      setMessage('Resource updated successfully!');
      setTimeout(() => navigate('/profile'), 1500);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-900 px-8 py-4 flex justify-between items-center shadow-lg">
        <div className="flex items-center gap-3">
          <span className="text-3xl">📚</span>
          <h1 className="text-white text-xl font-bold">Study Share</h1>
        </div>
        <button onClick={() => navigate('/profile')} className="bg-white text-blue-900 px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition">
          Back to Profile
        </button>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow p-8">
          <h2 className="text-2xl font-bold text-blue-900 mb-6">✏️ Edit Resource</h2>

          {message && (
            <div className="bg-green-100 text-green-700 px-4 py-3 rounded-lg mb-6 font-medium">
              {message}
            </div>
          )}

          <form onSubmit={handleEdit}>
            <div className="mb-5">
              <label className="block text-gray-700 font-semibold mb-2">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="mb-5">
              <label className="block text-gray-700 font-semibold mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value="">Select Category</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Biology">Biology</option>
                <option value="English">English</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <button type="submit" className="w-full py-3 bg-blue-900 hover:bg-blue-700 text-white font-bold rounded-lg transition text-lg">
              Save Changes
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditResource;