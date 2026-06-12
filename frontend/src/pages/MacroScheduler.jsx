import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function MacroScheduler() {
  const navigate = useNavigate();
  const [infoBannerVisible, setInfoBannerVisible] = useState(true);
  const [schedulerEnabled, setSchedulerEnabled] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(true);
  const [templates, setTemplates] = useState([{ id: 1, name: 'Default Macro Targets' }]);
  const [dayTemplates, setDayTemplates] = useState(
    Object.fromEntries(DAYS.map(d => [d, 1]))
  );

  return (
    <div style={{ backgroundColor: '#0F1626', minHeight: '100vh', fontFamily: 'Inter, sans-serif', maxWidth: 430, margin: '0 auto', paddingBottom: 110 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '54px 20px 16px', position: 'relative', backgroundColor: '#1A2332' }}>
        <button type="button" onClick={() => navigate('/targets')}
          style={{ position: 'absolute', left: 20, background: 'none', border: 'none', cursor: 'pointer', color: '#fff', fontSize: 22, padding: 0, lineHeight: 1 }}>‹</button>
        <h1 style={{ color: '#fff', fontSize: 18, fontWeight: 700, margin: 0 }}>Macro Scheduler</h1>
      </div>

      <div style={{ padding: '14px 14px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>

        {/* Info banner */}
        {infoBannerVisible && (
          <div style={{ backgroundColor: '#D6EEF8', borderRadius: 16, padding: '14px 16px', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ flexShrink: 0, marginTop: 2 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <circle cx="9" cy="9" r="7" stroke="#1A6A9A" strokeWidth="1.6" />
                <path d="M9 5.5c.3-1 1.5-1.8 2.5-.8C13 6 11.5 7 11 8" stroke="#1A6A9A" strokeWidth="1.4" strokeLinecap="round" />
                <circle cx="11" cy="10.5" r=".8" fill="#1A6A9A" />
                <path d="M6 18c1.5-1.5 5-2 7 0" stroke="#1A6A9A" strokeWidth="1.4" strokeLinecap="round" />
                <line x1="18" y1="6" x2="22" y2="6" stroke="#1A6A9A" strokeWidth="1.4" strokeLinecap="round" />
                <line x1="20" y1="4" x2="20" y2="8" stroke="#1A6A9A" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ color: '#0D3F5E', fontSize: 14, lineHeight: 1.55, margin: 0 }}>
                <span style={{ fontWeight: 700 }}>Macro Scheduler: </span>
                Easily set daily macro targets. Your defaults are in your{' '}
                <span
                  onClick={() => navigate('/macro-energy-targets')}
                  style={{ textDecoration: 'underline', cursor: 'pointer', fontWeight: 600 }}>
                  Macro Target Settings
                </span>
                . Simply create a template to apply it to a weekday.
              </p>
            </div>
            <button type="button" onClick={() => setInfoBannerVisible(false)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1A6A9A', fontSize: 18, padding: 0, lineHeight: 1, flexShrink: 0 }}>✕</button>
          </div>
        )}

        {/* Enable Scheduler row */}
        <div style={{ backgroundColor: '#1A2332', borderRadius: 14, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ color: '#fff', fontSize: 15, fontWeight: 500, flex: 1 }}>Enable Scheduler</span>
          <button
            type="button"
            onClick={() => setSchedulerEnabled(v => !v)}
            style={{ width: 50, height: 28, borderRadius: 14, flexShrink: 0, backgroundColor: schedulerEnabled ? '#FF6B3D' : '#3A4555', border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s' }}>
            <div style={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: '#fff', position: 'absolute', top: 3, left: schedulerEnabled ? 25 : 3, transition: 'left 0.2s' }} />
          </button>
        </div>

        {/* Templates section */}
        <div style={{ backgroundColor: '#1A2332', borderRadius: 14, overflow: 'hidden' }}>
          {/* Header row */}
          <button type="button" onClick={() => setTemplatesOpen(v => !v)}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', background: 'none', border: 'none', cursor: 'pointer', borderBottom: templatesOpen ? '1px solid #252F40' : 'none' }}>
            <span style={{ color: '#fff', fontSize: 16, fontWeight: 700 }}>Templates</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ transform: templatesOpen ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.2s' }}>
              <path d="M5 15l7-7 7 7" stroke="#8B95A7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {templatesOpen && (
            <div style={{ padding: '16px 20px 20px' }}>
              {templates.map(t => (
                <div key={t.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#0F1626', borderRadius: 10, padding: '12px 14px', marginBottom: 8 }}>
                  <span style={{ color: '#fff', fontSize: 14 }}>{t.name}</span>
                  {t.id !== 1 && (
                    <button type="button" onClick={() => setTemplates(prev => prev.filter(x => x.id !== t.id))}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#F87171', fontSize: 18, padding: 0, lineHeight: 1 }}>✕</button>
                  )}
                </div>
              ))}
              <p style={{ color: '#8B95A7', fontSize: 13, lineHeight: 1.6, margin: '4px 0 14px' }}>
                After creating more than one target template, you will have the ability to schedule your targets for each day of the week in the Macro Target Scheduler settings.
              </p>
              <button type="button"
                onClick={() => setTemplates(prev => [...prev, { id: Date.now(), name: `Template ${prev.length + 1}` }])}
                style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                <span style={{ color: '#5FC9C0', fontWeight: 800, fontSize: 14, letterSpacing: '0.06em' }}>+ ADD NEW</span>
              </button>
            </div>
          )}
        </div>

        {/* Scheduler section */}
        <div style={{ backgroundColor: '#1A2332', borderRadius: 14, overflow: 'hidden' }}>
          {/* Header row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid #252F40' }}>
            <span style={{ color: '#fff', fontSize: 16, fontWeight: 700 }}>Scheduler</span>
            <button type="button" style={{ background: 'none', border: 'none', cursor: 'default', padding: 0 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="#4A5568" strokeWidth="1.8" />
                <circle cx="8.5" cy="12" r="1.2" fill="#4A5568" />
                <circle cx="12" cy="12" r="1.2" fill="#4A5568" />
                <circle cx="15.5" cy="12" r="1.2" fill="#4A5568" />
              </svg>
            </button>
          </div>

          {/* Day rows */}
          {DAYS.map((day, i) => {
            const assignedId = dayTemplates[day];
            const assigned = templates.find(t => t.id === assignedId);
            return (
              <div key={day} style={{ borderBottom: i < DAYS.length - 1 ? '1px solid #252F40' : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '17px 20px' }}>
                  <span style={{ color: '#fff', fontSize: 15, fontWeight: 500 }}>{day}</span>
                  {schedulerEnabled && templates.length > 1 ? (
                    <select
                      value={assignedId || 1}
                      onChange={e => setDayTemplates(prev => ({ ...prev, [day]: parseInt(e.target.value) }))}
                      style={{ backgroundColor: '#252F40', color: '#fff', border: '1px solid #3A4555', borderRadius: 8, padding: '6px 10px', fontSize: 13, cursor: 'pointer', outline: 'none' }}>
                      {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ color: '#8B95A7', fontSize: 14 }}>{assigned?.name ?? 'Default Macro Targets'}</span>
                      <svg width="7" height="12" viewBox="0 0 8 14" fill="none">
                        <path d="M1 1l6 6-6 6" stroke="#4A5568" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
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
