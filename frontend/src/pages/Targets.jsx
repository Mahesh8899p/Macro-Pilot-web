import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const MENU_ITEMS = [
  { label: 'Weight Goal',            route: '/weight-goal-settings' },
  { label: 'Macro & Energy Targets', route: '/macro-energy-targets' },
  { label: 'Macro Scheduler',        route: '/macro-scheduler' },
  { label: 'Energy Expenditure',     route: null },
  { label: 'Nutrient Targets',       route: null },
  { label: 'Nutrition Scores',       route: null },
];

export default function Targets() {
  const navigate = useNavigate();
  const [bannerVisible, setBannerVisible] = useState(true);

  return (
    <div style={{ backgroundColor: '#0F1626', minHeight: '100vh', fontFamily: 'Inter, sans-serif', maxWidth: 430, margin: '0 auto', paddingBottom: 100 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '54px 20px 16px', position: 'relative', backgroundColor: '#1A2332' }}>
        <button type="button" onClick={() => navigate('/settings')}
          style={{ position: 'absolute', left: 20, background: 'none', border: 'none', cursor: 'pointer', color: '#fff', fontSize: 22, padding: 0, lineHeight: 1 }}>‹</button>
        <h1 style={{ color: '#fff', fontSize: 18, fontWeight: 700, margin: 0 }}>Targets</h1>
      </div>

      <div style={{ padding: '16px 16px 0' }}>

        {/* Optimised banner */}
        {bannerVisible && (
          <div style={{ backgroundColor: '#D4F5E2', borderRadius: 16, padding: '14px 16px', marginBottom: 16, display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <div style={{ marginTop: 2, flexShrink: 0 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M12 2l2.5 5 5.5.8-4 3.9.9 5.5L12 14.7l-4.9 2.5.9-5.5L4 7.8 9.5 7z" stroke="#2E7D52" strokeWidth="1.8" strokeLinejoin="round" fill="#2E7D52" opacity="0.8" />
                <path d="M9 12l2 2 4-4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p style={{ color: '#1A4731', fontSize: 14, lineHeight: 1.5, margin: 0, flex: 1 }}>
              <span style={{ fontWeight: 700 }}>Your targets have been optimized.</span>{' '}
              We set your targets based on your profile details. Feel free to explore and fine-tune to meet specific goals!
            </p>
            <button type="button" onClick={() => setBannerVisible(false)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2E7D52', fontSize: 18, padding: 0, lineHeight: 1, flexShrink: 0 }}>✕</button>
          </div>
        )}

        {/* Menu card */}
        <div style={{ backgroundColor: '#1A2332', borderRadius: 16, overflow: 'hidden' }}>
          {MENU_ITEMS.map((item, i) => (
            <button key={item.label} type="button"
              onClick={() => item.route && navigate(item.route)}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', backgroundColor: 'transparent', border: 'none', cursor: item.route ? 'pointer' : 'default', borderBottom: i < MENU_ITEMS.length - 1 ? '1px solid #252F40' : 'none', textAlign: 'left' }}>
              <span style={{ color: '#fff', fontSize: 16, fontWeight: 500 }}>{item.label}</span>
              <svg width="8" height="14" viewBox="0 0 8 14" fill="none">
                <path d="M1 1l6 6-6 6" stroke={item.route ? '#8B95A7' : '#3A4555'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom nav */}
      <div style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 430, backgroundColor: '#1A2332', borderTop: '1px solid #252F40', display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '10px 0 20px', zIndex: 20 }}>
        <button type="button" onClick={() => navigate('/dashboard')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="3" y="12" width="4" height="9" rx="1" fill="#4A5568" /><rect x="10" y="7" width="4" height="14" rx="1" fill="#4A5568" /><rect x="17" y="3" width="4" height="18" rx="1" fill="#4A5568" /></svg>
          <span style={{ fontSize: 10, color: '#4A5568', fontWeight: 600 }}>Discover</span>
        </button>
        <button type="button" onClick={() => navigate('/diary')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="4" y="2" width="16" height="20" rx="2" stroke="#4A5568" strokeWidth="1.8" /><line x1="8" y1="8" x2="16" y2="8" stroke="#4A5568" strokeWidth="1.5" strokeLinecap="round" /><line x1="8" y1="12" x2="16" y2="12" stroke="#4A5568" strokeWidth="1.5" strokeLinecap="round" /><line x1="8" y1="16" x2="12" y2="16" stroke="#4A5568" strokeWidth="1.5" strokeLinecap="round" /></svg>
          <span style={{ fontSize: 10, color: '#4A5568', fontWeight: 600 }}>Diary</span>
        </button>
        <button type="button" onClick={() => navigate('/dashboard')} style={{ width: 52, height: 52, borderRadius: '50%', backgroundColor: '#FF6B3D', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: -12 }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke="white" strokeWidth="2.5" strokeLinecap="round" /><line x1="5" y1="12" x2="19" y2="12" stroke="white" strokeWidth="2.5" strokeLinecap="round" /></svg>
        </button>
        <button type="button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 2C8 2 5 6 5 10c0 5 4 10 7 12 3-2 7-7 7-12 0-4-3-8-7-8z" stroke="#4A5568" strokeWidth="1.8" /><circle cx="12" cy="10" r="2.5" stroke="#4A5568" strokeWidth="1.8" /></svg>
          <span style={{ fontSize: 10, color: '#4A5568', fontWeight: 600 }}>Foods</span>
        </button>
        <button type="button" onClick={() => navigate('/settings')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="5" cy="12" r="1.5" fill="#FF6B3D" /><circle cx="12" cy="12" r="1.5" fill="#FF6B3D" /><circle cx="19" cy="12" r="1.5" fill="#FF6B3D" /></svg>
          <span style={{ fontSize: 10, color: '#FF6B3D', fontWeight: 600 }}>Settings</span>
        </button>
      </div>
    </div>
  );
}
