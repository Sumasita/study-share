import React from 'react';
import { useNavigate } from 'react-router-dom';

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white font-sans">

      {/* NAVBAR */}
      <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <span className="text-3xl">📚</span>
          <h1 className="text-2xl font-bold text-blue-900">Study Share</h1>
        </div>
        <div className="flex gap-4">
          <button onClick={() => navigate('/login')} className="px-6 py-2 text-blue-900 font-bold border-2 border-blue-900 rounded-lg hover:bg-blue-50 transition">
            Login
          </button>
          <button onClick={() => navigate('/register')} className="px-6 py-2 bg-blue-900 text-white font-bold rounded-lg hover:bg-blue-700 transition">
            Get Started
          </button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <div className="bg-gradient-to-br from-blue-900 to-blue-600 text-white py-24 px-8 text-center">
        <h1 className="text-5xl font-bold mb-6">
          Share Knowledge,<br />Grow Together 📚
        </h1>
        <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
          A centralized platform for students to upload, share, and download academic resources. Notes, assignments, past papers — all in one place!
        </p>
        <div className="flex gap-4 justify-center">
          <button onClick={() => navigate('/register')} className="px-8 py-4 bg-white text-blue-900 font-bold rounded-xl text-lg hover:bg-gray-100 transition shadow-lg">
            🚀 Get Started Free
          </button>
          <button onClick={() => navigate('/login')} className="px-8 py-4 border-2 border-white text-white font-bold rounded-xl text-lg hover:bg-blue-800 transition">
            Login
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="bg-gray-50 py-12 px-8">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-8 text-center">
          {[
            { value: '500+', label: 'Resources Shared', icon: '📄' },
            { value: '200+', label: 'Active Students', icon: '👨‍🎓' },
            { value: '50+', label: 'Subjects Covered', icon: '📖' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl p-8 shadow">
              <div className="text-4xl mb-3">{stat.icon}</div>
              <h3 className="text-3xl font-bold text-blue-900">{stat.value}</h3>
              <p className="text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* FEATURES */}
      <div className="py-16 px-8">
        <h2 className="text-3xl font-bold text-center text-blue-900 mb-12">
          Everything You Need 🎯
        </h2>
        <div className="max-w-5xl mx-auto grid grid-cols-3 gap-8">
          {[
            { icon: '📤', title: 'Upload Resources', desc: 'Share your notes, assignments, presentations and past papers with fellow students easily.' },
            { icon: '🔍', title: 'Search & Filter', desc: 'Find exactly what you need using keyword search and category filters.' },
            { icon: '⬇️', title: 'Download Instantly', desc: 'Download any resource with one click. No waiting, no limits.' },
            { icon: '⭐', title: 'Rate & Review', desc: 'Rate resources and write reviews to help others find the best materials.' },
            { icon: '👤', title: 'Personal Profile', desc: 'Manage your uploads, track downloads, and view your contribution stats.' },
            { icon: '🛡️', title: 'Admin Control', desc: 'Dedicated admin panel to manage users and maintain content quality.' },
          ].map((feature, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 shadow hover:shadow-lg transition text-center">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-lg font-bold text-blue-900 mb-2">{feature.title}</h3>
              <p className="text-gray-500 text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div className="bg-gray-50 py-16 px-8">
        <h2 className="text-3xl font-bold text-center text-blue-900 mb-12">
          How It Works 🔄
        </h2>
        <div className="max-w-4xl mx-auto grid grid-cols-4 gap-6 text-center">
          {[
            { step: '1', icon: '📝', title: 'Register', desc: 'Create your free account' },
            { step: '2', icon: '📤', title: 'Upload', desc: 'Share your resources' },
            { step: '3', icon: '🔍', title: 'Search', desc: 'Find what you need' },
            { step: '4', icon: '⬇️', title: 'Download', desc: 'Get resources instantly' },
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 shadow">
              <div className="w-10 h-10 bg-blue-900 text-white rounded-full flex items-center justify-center font-bold mx-auto mb-4">{item.step}</div>
              <div className="text-3xl mb-2">{item.icon}</div>
              <h3 className="font-bold text-blue-900">{item.title}</h3>
              <p className="text-gray-400 text-sm mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="bg-blue-900 py-16 px-8 text-center text-white">
        <h2 className="text-3xl font-bold mb-4">Ready to Start Sharing? 🚀</h2>
        <p className="text-blue-200 mb-8 text-lg">Join hundreds of students already using Study Share!</p>
        <button onClick={() => navigate('/register')} className="px-10 py-4 bg-white text-blue-900 font-bold rounded-xl text-lg hover:bg-gray-100 transition shadow-lg">
          Create Free Account
        </button>
      </div>

      {/* FOOTER */}
      <div className="bg-gray-900 text-gray-400 py-8 px-8 text-center">
        <p>📚 Study Share — Student Resource Sharing Platform</p>
        <p className="text-sm mt-2">Final Year Project — BS Computer Science</p>
      </div>

    </div>
  );
}

export default LandingPage;