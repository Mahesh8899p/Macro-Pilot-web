import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

// ── Bottom nav icons (shared style) ──────────────────────────────────────────
function NavIcon({ d, filled }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d={d} stroke={filled ? '#FF6B3D' : '#4A5568'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ── Settings menu row ─────────────────────────────────────────────────────────
function SettingsRow({ icon, label, sublabel, onClick, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: 16,
        padding: '15px 20px', background: 'none', border: 'none', cursor: 'pointer',
        borderBottom: '1px solid #1E2A3A', textAlign: 'left',
      }}
    >
      <span style={{
        width: 36, height: 36, borderRadius: '50%', backgroundColor: '#1E2A3A',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        {icon}
      </span>
      <span style={{ flex: 1 }}>
        <span style={{ color: danger ? '#F87171' : '#fff', fontSize: 15, fontWeight: 500, display: 'block' }}>{label}</span>
        {sublabel && <span style={{ color: '#8B95A7', fontSize: 12 }}>{sublabel}</span>}
      </span>
      {!danger && <span style={{ color: '#4A5568', fontSize: 18 }}>›</span>}
    </button>
  );
}

// ── SVG icons ─────────────────────────────────────────────────────────────────
const icons = {
  account: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="4" stroke="#8B95A7" strokeWidth="1.8" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="19" cy="5" r="3" fill="#FF6B3D" />
      <path d="M19 4v2M18 5h2" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  ),
  profile: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="4" stroke="#8B95A7" strokeWidth="1.8" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  targets: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="#8B95A7" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="5" stroke="#8B95A7" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="1.5" fill="#8B95A7" />
    </svg>
  ),
  fasting: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="13" r="8" stroke="#8B95A7" strokeWidth="1.8" />
      <path d="M12 9v4l2.5 2.5" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M9 3h6" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  display: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="7" y="2" width="10" height="18" rx="2" stroke="#8B95A7" strokeWidth="1.8" />
      <circle cx="12" cy="17.5" r="1" fill="#8B95A7" />
    </svg>
  ),
  connect: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M4 12a8 8 0 0 1 14.93-4M20 12a8 8 0 0 1-14.93 4" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M19 4l-1 4-4-1M5 20l1-4 4 1" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  sharing: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="18" cy="5" r="2.5" stroke="#8B95A7" strokeWidth="1.8" />
      <circle cx="6" cy="12" r="2.5" stroke="#8B95A7" strokeWidth="1.8" />
      <circle cx="18" cy="19" r="2.5" stroke="#8B95A7" strokeWidth="1.8" />
      <path d="M8.5 10.5l7-4M8.5 13.5l7 4" stroke="#8B95A7" strokeWidth="1.8" />
    </svg>
  ),
  referrals: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="9" cy="8" r="3.5" stroke="#8B95A7" strokeWidth="1.8" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M19 8v6M16 11h6" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  support: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="#8B95A7" strokeWidth="1.8" />
      <path d="M12 17v.5" stroke="#8B95A7" strokeWidth="2" strokeLinecap="round" />
      <path d="M9.5 9.5a2.5 2.5 0 0 1 5 .5c0 1.5-2.5 2-2.5 3.5" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  about: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="#8B95A7" strokeWidth="1.8" />
      <path d="M12 11v6" stroke="#8B95A7" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="7.5" r="1" fill="#8B95A7" />
    </svg>
  ),
  logout: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" stroke="#F87171" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M10 17l5-5-5-5" stroke="#F87171" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="15" y1="12" x2="3" y2="12" stroke="#F87171" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
};

export default function Settings() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => { localStorage.clear(); navigate('/login'); });
  }, [navigate]);

  const logout = () => { localStorage.clear(); navigate('/login'); };

  const menuItems = [
    { key: 'account',  icon: icons.account,  label: 'Account',               sublabel: 'Subscription, privacy & security', action: () => navigate('/account') },
    { key: 'profile',  icon: icons.profile,  label: 'Profile',                sublabel: 'Personal info, goals & activity',  action: () => navigate('/profile-settings') },
    { key: 'targets',  icon: icons.targets,  label: 'Targets',                sublabel: 'Calorie & macronutrient targets',  action: () => navigate('/targets') },
    { key: 'fasting',  icon: icons.fasting,  label: 'Fasting',                sublabel: 'Track your fasting windows',       action: () => {} },
    { key: 'display',  icon: icons.display,  label: 'Display',                sublabel: 'Theme, units & layout',           action: () => {} },
    { key: 'connect',  icon: icons.connect,  label: 'Connect Apps & Devices', sublabel: 'Sync with other health apps',      action: () => {} },
    { key: 'sharing',  icon: icons.sharing,  label: 'Sharing',                sublabel: 'Share your diary & progress',      action: () => {} },
    { key: 'referrals',icon: icons.referrals,label: 'Referrals',              sublabel: 'Invite friends & earn rewards',    action: () => {} },
    { key: 'support',  icon: icons.support,  label: 'Support',                sublabel: 'Help center & contact us',         action: () => {} },
    { key: 'about',    icon: icons.about,    label: 'About',                  sublabel: 'Version, licenses & legal',        action: () => {} },
  ];

  const filtered = search.trim()
    ? menuItems.filter(m => m.label.toLowerCase().includes(search.toLowerCase()))
    : menuItems;

  return (
    <div style={{ backgroundColor: '#0F1626', minHeight: '100vh', fontFamily: 'Inter, sans-serif', maxWidth: 430, margin: '0 auto', display: 'flex', flexDirection: 'column' }}>

      {/* ── Header ── */}
      <div style={{ padding: '54px 20px 16px', backgroundColor: '#0F1626' }}>
        <h1 style={{ color: '#fff', fontSize: 32, fontWeight: 800, margin: '0 0 4px' }}>Settings</h1>
        <p style={{ color: '#8B95A7', fontSize: 14, margin: '0 0 18px' }}>{user?.email || ''}</p>

        {/* Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, backgroundColor: '#1A2332', borderRadius: 99, padding: '10px 16px' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="#8B95A7" strokeWidth="2" />
            <path d="M16.5 16.5l4 4" stroke="#8B95A7" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ background: 'none', border: 'none', outline: 'none', color: '#fff', fontSize: 15, flex: 1 }}
          />
        </div>
      </div>

      {/* ── Menu list ── */}
      <div style={{ flex: 1, backgroundColor: '#131E2E', overflowY: 'auto', paddingBottom: 100 }}>
        {filtered.map(item => (
          <SettingsRow key={item.key} icon={item.icon} label={item.label} sublabel={item.sublabel} onClick={item.action} />
        ))}

        {/* Sign Out */}
        <div style={{ marginTop: 24 }}>
          <SettingsRow icon={icons.logout} label="Sign Out" onClick={logout} danger />
        </div>
      </div>

      {/* ── Bottom nav ── */}
      <div style={{
        position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        width: '100%', maxWidth: 430, backgroundColor: '#1A2332',
        borderTop: '1px solid #252F40', display: 'flex', alignItems: 'center',
        justifyContent: 'space-around', padding: '10px 0 20px', zIndex: 20,
      }}>
        <button type="button" onClick={() => navigate('/dashboard')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="12" width="4" height="9" rx="1" fill="#4A5568" />
            <rect x="10" y="7" width="4" height="14" rx="1" fill="#4A5568" />
            <rect x="17" y="3" width="4" height="18" rx="1" fill="#4A5568" />
          </svg>
          <span style={{ fontSize: 10, color: '#4A5568', fontWeight: 600 }}>Discover</span>
        </button>

        <button type="button" onClick={() => navigate('/diary')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <rect x="4" y="3" width="16" height="18" rx="2" stroke="#4A5568" strokeWidth="1.8" />
            <path d="M8 8h8M8 12h8M8 16h5" stroke="#4A5568" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span style={{ fontSize: 10, color: '#4A5568', fontWeight: 600 }}>Diary</span>
        </button>

        <button type="button" onClick={() => navigate('/dashboard')} style={{
          width: 52, height: 52, borderRadius: '50%', backgroundColor: '#FF6B3D',
          border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: -12,
        }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <line x1="12" y1="5" x2="12" y2="19" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="5" y1="12" x2="19" y2="12" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>

        <button type="button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C8 2 5 6 5 10c0 5 4 10 7 12 3-2 7-7 7-12 0-4-3-8-7-8z" stroke="#4A5568" strokeWidth="1.8" />
            <circle cx="12" cy="10" r="2.5" stroke="#4A5568" strokeWidth="1.8" />
          </svg>
          <span style={{ fontSize: 10, color: '#4A5568', fontWeight: 600 }}>Foods</span>
        </button>

        <button type="button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <circle cx="5" cy="12" r="1.5" fill="#FF6B3D" />
            <circle cx="12" cy="12" r="1.5" fill="#FF6B3D" />
            <circle cx="19" cy="12" r="1.5" fill="#FF6B3D" />
          </svg>
          <span style={{ fontSize: 10, color: '#FF6B3D', fontWeight: 600 }}>Settings</span>
        </button>
      </div>
    </div>
  );
}
