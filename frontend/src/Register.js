import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout, { Field } from './components/AuthLayout';
import { useToast, btnPrimary } from './components/ui';
import { API_URL } from './config';

function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(API_URL + '/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), email: email.trim(), password })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Account created! Please log in.');
        navigate('/login');
        return;
      }
      toast.error(data.message || 'Registration failed. Please try again.');
    } catch (err) {
      toast.error('Could not reach the server. Is the backend running?');
    }
    setLoading(false);
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join Study Share and start sharing resources."
      footer={
        <>
          Already have an account?{' '}
          <button onClick={() => navigate('/login')} className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
            Log in
          </button>
        </>
      }
    >
      <form onSubmit={handleRegister} className="space-y-5">
        <Field
          label="Username"
          value={username}
          onChange={setUsername}
          placeholder="Choose a username"
          autoComplete="username"
        />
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
          placeholder="Choose a password"
          hint="At least 6 characters"
          autoComplete="new-password"
          minLength={6}
        />
        <button type="submit" disabled={loading} className={`${btnPrimary} w-full py-2.5`}>
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Register;