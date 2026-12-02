import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout, { Field } from './components/AuthLayout';
import { useToast, btnPrimary } from './components/ui';
import { API_URL } from './config';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(API_URL + '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      });
      const data = await res.json();
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('username', data.username);
        localStorage.setItem('role', data.role);
        navigate('/dashboard');
        return;
      }
      toast.error(data.message || 'Login failed. Please try again.');
    } catch (err) {
      toast.error('Could not reach the server. Is the backend running?');
    }
    setLoading(false);
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to find and share study resources."
      footer={
        <>
          Don't have an account?{' '}
          <button onClick={() => navigate('/register')} className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
            Create one
          </button>
        </>
      }
    >
      <form onSubmit={handleLogin} className="space-y-5">
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          autoComplete="email"
        />
        <Field
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="Enter your password"
          autoComplete="current-password"
        />
        <button type="submit" disabled={loading} className={`${btnPrimary} w-full py-2.5`}>
          {loading ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Login;