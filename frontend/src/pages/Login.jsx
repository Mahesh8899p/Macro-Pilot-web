import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Logo from '../components/Logo';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.[0]?.msg ||
          'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: '#0F1626', maxWidth: 430, margin: '0 auto' }}
    >
      {/* Back arrow + Logo */}
      <div className="flex items-center px-5 pt-10 pb-2">
        <Link
          to="/signup"
          className="mr-4 flex items-center justify-center rounded-full"
          style={{ width: 36, height: 36, backgroundColor: '#1A2332', color: '#fff', fontSize: 18 }}
        >
          ‹
        </Link>
        <Logo size={28} />
      </div>

      {/* Form area */}
      <div className="flex-1 flex flex-col justify-center px-6 pb-4">
        <h1 className="text-3xl font-extrabold mb-1">Welcome back.</h1>
        <p className="text-sm mb-10" style={{ color: '#8B95A7' }}>
          Log in to continue tracking your workouts.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div
            className="flex items-center gap-3 px-4"
            style={{ backgroundColor: '#1A2332', borderRadius: 14, height: 56 }}
          >
            <span style={{ fontSize: 18 }}>✉</span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="Your email"
              className="flex-1 bg-transparent text-white text-sm outline-none"
              style={{ '::placeholder': { color: '#8B95A7' } }}
            />
          </div>

          {/* Password */}
          <div
            className="flex items-center gap-3 px-4"
            style={{ backgroundColor: '#1A2332', borderRadius: 14, height: 56 }}
          >
            <span style={{ fontSize: 18 }}>🔒</span>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              placeholder="Your password"
              className="flex-1 bg-transparent text-white text-sm outline-none"
            />
          </div>

          {error && (
            <div
              className="text-sm px-4 py-3 rounded-xl"
              style={
                {
                  backgroundColor: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.3)',
                  color: '#FCA5A5',
                }
              }
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full font-bold tracking-widest text-sm transition active:scale-95"
            style={{
              backgroundColor: loading ? '#2A3548' : '#fff',
              color: '#0F1626',
              borderRadius: 99,
              height: 58,
              letterSpacing: '0.12em',
              marginTop: 8,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'LOGGING IN…' : 'LOG IN'}
          </button>
        </form>
      </div>

      {/* Bottom link */}
      <div className="text-center pb-10" style={{ color: '#8B95A7', fontSize: 14 }}>
        Don&apos;t have an account?{' '}
        <Link to="/signup" style={{ color: '#5FC9C0', fontWeight: 700 }}>
          SIGN UP
        </Link>
      </div>
    </div>
  );
}
