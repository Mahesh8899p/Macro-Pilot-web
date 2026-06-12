import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Logo from '../components/Logo';

function StepIndicator({ step = 6, total = 7 }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span style={{ fontSize: 11, color: '#8B95A7', letterSpacing: '0.12em', fontWeight: 600 }}>
        STEP {step}
      </span>
      <div className="flex gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            style={{
              height: 4,
              width: i < step ? 40 : 32,
              borderRadius: 99,
              backgroundColor: i < step ? '#FF6B3D' : '#2A3548',
            }}
          />
        ))}
      </div>
    </div>
  );
}

function InputField({ type = 'text', placeholder, value, onChange, name }) {
  return (
    <input
      type={type}
      name={name}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      autoComplete="off"
      className="w-full text-white text-sm outline-none bg-transparent"
      style={{
        backgroundColor: '#252F40',
        borderRadius: 14,
        border: '1.5px solid #2E3A4E',
        padding: '17px 18px',
        fontSize: 15,
      }}
    />
  );
}

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const allFilled = form.name && form.email && form.password && form.confirmPassword;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        password: form.password,
      });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Send the onboarding profile data collected across steps 1–4
      const pendingProfile = localStorage.getItem('pending_profile');
      if (pendingProfile) {
        try {
          await api.put('/profile', JSON.parse(pendingProfile));
          localStorage.removeItem('pending_profile');
        } catch (_) {
          // Non-critical — profile can be updated later
        }
      }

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
      style={{ backgroundColor: '#0F1626', fontFamily: 'Inter, sans-serif' }}
    >
      {/* Header */}
      <div className="flex items-center justify-center pt-12 pb-4 relative px-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="absolute left-6"
          style={{ color: '#fff', background: 'none', border: 'none', fontSize: 26, cursor: 'pointer', lineHeight: 1 }}
        >
          ‹
        </button>
        <Logo />
      </div>

      {/* Step indicator */}
      <div className="px-6 pt-4 pb-6">
        <StepIndicator step={6} total={7} />
      </div>

      {/* Title */}
      <div className="px-6 pb-8 text-center">
        <h1 className="font-bold text-white" style={{ fontSize: 32, lineHeight: 1.15 }}>
          Account Details
        </h1>
        <p className="mt-3 text-sm" style={{ color: '#8B95A7', lineHeight: 1.6 }}>
          Enter your email and create a password for your MacroPilot account.
        </p>
      </div>

      {/* Form card */}
      <div className="px-4 flex-1">
        <form onSubmit={handleSubmit}>
          <div
            style={{
              backgroundColor: '#1A2332',
              borderRadius: 20,
              padding: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <InputField
              name="name"
              placeholder="First Name"
              value={form.name}
              onChange={handleChange}
            />
            <InputField
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
            />
            <InputField
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
            />
            <InputField
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={handleChange}
            />
          </div>

          {error && (
            <div
              className="mt-4 text-sm px-4 py-3 rounded-xl text-center"
              style={{
                backgroundColor: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.3)',
                color: '#FCA5A5',
              }}
            >
              {error}
            </div>
          )}

          {/* Bottom buttons */}
          <div className="pt-8 pb-10 flex flex-col items-center gap-4">
            <button
              type="submit"
              disabled={!allFilled || loading}
              className="w-full font-bold tracking-widest text-sm"
              style={{
                backgroundColor: allFilled && !loading ? '#fff' : '#2A3548',
                color: allFilled && !loading ? '#0F1626' : '#8B95A7',
                borderRadius: 99,
                height: 58,
                letterSpacing: '0.12em',
                border: 'none',
                cursor: allFilled && !loading ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.2s ease, color 0.2s ease',
              }}
            >
              {loading ? 'CREATING ACCOUNT…' : 'NEXT'}
            </button>
            <p style={{ color: '#8B95A7', fontSize: 13 }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#5FC9C0', fontWeight: 700 }}>
                LOG IN
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
