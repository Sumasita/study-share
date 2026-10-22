import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Sends the login token so the server knows whose notifications to return
const authHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token')
});

function Notifications() {
  const navigate = useNavigate();
  const username = localStorage.getItem('username');
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }
    fetchNotifications();
  }, [navigate]);

  const fetchNotifications = async () => {
    const res = await fetch(`http://localhost:5000/api/notifications/${username}`, {
      headers: authHeaders()
    });
    if (res.status === 401) {
      localStorage.clear();
      navigate('/');
      return;
    }
    const data = await res.json();
    if (data.success) setNotifications(data.notifications);
  };

  const markAllRead = async () => {
    await fetch(`http://localhost:5000/api/notifications/read/${username}`, {
      method: 'PUT',
      headers: authHeaders()
    });
    fetchNotifications();
  };

  const iconFor = (type) => {
    if (type === 'upload') return '📤';
    if (type === 'approval') return '✅';
    if (type === 'rejection') return '❌';
    if (type === 'download') return '⬇️';
    return '🔔';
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

      <div className="max-w-3xl mx-auto px-6 py-8">

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-blue-900">🔔 Notifications</h2>
          {notifications.length > 0 && (
            <button onClick={markAllRead} className="bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 transition">
              Mark All Read
            </button>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow overflow-hidden">
          {notifications.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-5xl mb-3">🔔</div>
              <p>No notifications yet!</p>
            </div>
          ) : (
            notifications.map((notif, i) => (
              <div key={notif._id || i} className={`px-6 py-4 border-b border-gray-100 flex items-start gap-4 ${!notif.read ? 'bg-blue-50' : ''}`}>
                <div className="text-2xl">
                  {iconFor(notif.type)}
                </div>
                <div className="flex-1">
                  <p className="text-gray-800 font-medium">{notif.message}</p>
                  <p className="text-gray-400 text-xs mt-1">{new Date(notif.date).toLocaleString()}</p>
                </div>
                {!notif.read && (
                  <span className="bg-blue-900 text-white text-xs px-2 py-1 rounded-full">New</span>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Notifications;