import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Sends the login token with admin requests so the server knows who is calling
const authHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token')
});

function AdminPanel() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [resources, setResources] = useState([]);
  const [activeTab, setActiveTab] = useState('resources');

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role !== 'admin') {
      alert('Access denied!');
      navigate('/dashboard');
      return;
    }
    fetchUsers();
    fetchResources();
  }, [navigate]);

  const fetchUsers = async () => {
    const res = await fetch('http://localhost:5000/api/admin/users', {
      headers: authHeaders()
    });
    const data = await res.json();
    if (data.success) setUsers(data.users);
    else alert(data.message);
  };

   const fetchResources = async () => {
    const res = await fetch('http://localhost:5000/api/resources', {
      headers: authHeaders()
    });
    const data = await res.json();
    if (data.success) setResources(data.resources);
  };

  const handleDeleteResource = async (id) => {
    if (!window.confirm('Delete this resource?')) return;
    const res = await fetch(`http://localhost:5000/api/admin/resources/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    const data = await res.json();
    alert(data.message);
    fetchResources();
  };

  const handleApprove = async (id) => {
    const res = await fetch(`http://localhost:5000/api/admin/resources/approve/${id}`, {
      method: 'PUT',
      headers: authHeaders()
    });
    const data = await res.json();
    alert(data.message);
    fetchResources();
  };

  const handleReject = async (id) => {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;
    const res = await fetch(`http://localhost:5000/api/admin/resources/reject/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ reason })
    });
    const data = await res.json();
    alert(data.message);
    fetchResources();
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    const res = await fetch(`http://localhost:5000/api/admin/users/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    const data = await res.json();
    alert(data.message);
    fetchUsers();
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans">

      {/* NAVBAR */}
      <nav className="bg-red-700 px-8 py-4 flex justify-between items-center shadow-lg">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🛡️</span>
          <h1 className="text-white text-xl font-bold">Admin Panel</h1>
        </div>
        <button onClick={() => navigate('/dashboard')} className="bg-white text-red-700 px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition">
          Back to Dashboard
        </button>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* STATS */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          {[
            { label: 'Total Users', value: users.length, color: 'text-blue-900' },
            { label: 'Total Resources', value: resources.length, color: 'text-teal-700' },
            { label: 'Pending Approval', value: resources.filter(r => r.status === 'pending').length, color: 'text-orange-600' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-xl p-6 shadow text-center">
              <h3 className={`text-4xl font-bold ${stat.color}`}>{stat.value}</h3>
              <p className="text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* TABS */}
        <div className="flex gap-4 mb-6">
          <button onClick={() => setActiveTab('resources')} className={`px-6 py-2 rounded-lg font-bold transition ${activeTab === 'resources' ? 'bg-red-700 text-white' : 'bg-white text-red-700 border-2 border-red-700'}`}>
            📄 Resources
          </button>
          <button onClick={() => setActiveTab('users')} className={`px-6 py-2 rounded-lg font-bold transition ${activeTab === 'users' ? 'bg-red-700 text-white' : 'bg-white text-red-700 border-2 border-red-700'}`}>
            👥 Users
          </button>
        </div>

        {/* RESOURCES TAB */}
        {activeTab === 'resources' && (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-red-700 font-bold text-lg">Manage Resources</h3>
            </div>
            {resources.length === 0 ? (
              <p className="text-center text-gray-400 py-16">No resources found!</p>
            ) : (
              resources.map((resource) => (
                <div key={resource._id} className="px-6 py-4 border-b border-gray-100 flex justify-between items-center hover:bg-gray-50 transition">
                  <div>
                    <h4 className="font-bold text-blue-900 mb-1">{resource.title}</h4>
                    <div className="flex gap-3 flex-wrap">
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold">{resource.category}</span>
                      <span className="text-gray-400 text-xs">By: {resource.uploader}</span>
                      <span className="text-gray-400 text-xs">⬇ {resource.download_count}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        resource.status === 'approved' ? 'bg-green-100 text-green-700' :
                        resource.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {resource.status || 'pending'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {(resource.status === 'pending' || !resource.status) && (
                      <>
                        <button onClick={() => handleApprove(resource._id)} className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition">
                          ✅ Approve
                        </button>
                        <button onClick={() => handleReject(resource._id)} className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition">
                          ❌ Reject
                        </button>
                      </>
                    )}
                    <button onClick={() => handleDeleteResource(resource._id)} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition">
                      🗑 Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-red-700 font-bold text-lg">Manage Users</h3>
            </div>
            {users.length === 0 ? (
              <p className="text-center text-gray-400 py-16">No users found!</p>
            ) : (
              users.map((user) => (
                <div key={user._id} className="px-6 py-4 border-b border-gray-100 flex justify-between items-center hover:bg-gray-50 transition">
                  <div>
                    <h4 className="font-bold text-blue-900 mb-1">{user.username}</h4>
                    <div className="flex gap-3">
                      <span className="text-gray-400 text-xs">{user.email}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${user.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {user.role}
                      </span>
                    </div>
                  </div>
                  {user.role !== 'admin' && (
                    <button onClick={() => handleDeleteUser(user._id)} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition">
                      🗑 Delete
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;