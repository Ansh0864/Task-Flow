import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await register(form);
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors?.length) {
        setError(apiErrors.map(e => e.message).join(', '));
      } else {
        setError(err.response?.data?.message || 'Registration failed.');
      }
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
          <h1 className="hero-title">Get started<br />in seconds.</h1>
          <p className="hero-subtitle">
            Create your account and start managing tasks with a production-grade
            REST API backend.
          </p>
          <div className="feature-list">
            <div className="feature-item"><span>🔒</span><span>Bcrypt password hashing</span></div>
            <div className="feature-item"><span>🛡️</span><span>Input validation & sanitisation</span></div>
            <div className="feature-item"><span>⚡</span><span>Rate limiting & Helmet security</span></div>
            <div className="feature-item"><span>🗄️</span><span>PostgreSQL with connection pooling</span></div>
          </div>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-form-box">
          <h2>Create account</h2>
          <p className="subtitle">Fill in the details to register</p>

          {error && <div className="alert alert-error">⚠ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input name="name" value={form.name} onChange={handleChange}
                placeholder="John Doe" required autoFocus />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange}
                placeholder="john@example.com" required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input name="password" type="password" value={form.password} onChange={handleChange}
                placeholder="Min 8 chars, upper/lower/number" required />
            </div>
            <div className="form-group">
              <label>Role</label>
              <select name="role" value={form.role} onChange={handleChange}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating account…' : 'Create account →'}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
