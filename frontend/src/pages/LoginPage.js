import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div className="hero-content">
          <div className="hero-logo">
            <div className="hero-logo-icon">✦</div>
            <div className="hero-logo-text">TaskFlow</div>
          </div>
          <h1 className="hero-title">Manage tasks<br />effortlessly.</h1>
          <p className="hero-subtitle">
            A full-stack REST API demo with JWT authentication,
            role-based access, and a clean developer experience.
          </p>
          <div className="feature-list">
            <div className="feature-item"><span>🔐</span><span>JWT + Refresh Token Auth</span></div>
            <div className="feature-item"><span>👥</span><span>User & Admin roles</span></div>
            <div className="feature-item"><span>✅</span><span>Full CRUD for Tasks</span></div>
            <div className="feature-item"><span>📚</span><span>Swagger API Docs</span></div>
          </div>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-form-box">
          <h2>Welcome back</h2>
          <p className="subtitle">Sign in to your account to continue</p>

          {error && <div className="alert alert-error">⚠ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email</label>
              <input
                name="email" type="email" value={form.email}
                onChange={handleChange} placeholder="john@example.com"
                required autoFocus
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                name="password" type="password" value={form.password}
                onChange={handleChange} placeholder="••••••••"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in →'}
            </button>
          </form>

          <div className="auth-footer">
            Don't have an account? <Link to="/register">Register</Link>
          </div>

          <div className="divider" />
          <p style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center' }}>
            API docs: <a href="http://localhost:5000/api/docs" target="_blank" rel="noreferrer"
              style={{ color: 'var(--accent)' }}>localhost:5000/api/docs</a>
          </p>
        </div>
      </div>
    </div>
  );
}
