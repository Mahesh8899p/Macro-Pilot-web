import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

function goalInfo(current, goal) {
  const diff = goal - current;
  if (Math.abs(diff) < 0.5) return { label: 'Maintain',    color: '#F4A48A', bg: '#2C1F1A' };
  if (diff < 0)             return { label: 'Lose Weight', color: '#5FC9C0', bg: '#0D2626' };
  return                           { label: 'Gain Weight', color: '#4ADE80', bg: '#0D2613' };
}

function GoalIcon({ label, color }) {
  if (label === 'Maintain') {
    return (
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="22" r="18" stroke={color} strokeWidth="2" />
        {[0,45,90,135,180,225,270,315].map((deg, i) => {
          const r = deg * Math.PI / 180;
          const long = i % 2 === 0;
          return <line key={deg}
            x1={22 + 15 * Math.cos(r)} y1={22 + 15 * Math.sin(r)}
            x2={22 + (long ? 10 : 12) * Math.cos(r)} y2={22 + (long ? 10 : 12) * Math.sin(r)}
            stroke={color} strokeWidth={long ? 2 : 1} strokeLinecap="round" />;
        })}
        <line x1="22" y1="22" x2="34" y2="22" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="22" cy="22" r="2.5" fill={color} />
      </svg>
    );
  }
  if (label === 'Lose Weight') {
    return (
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="22" r="18" stroke={color} strokeWidth="2" />
        <path d="M22 13v18M14 25l8 8 8-8" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
      <circle cx="22" cy="22" r="18" stroke={color} strokeWidth="2" />
      <path d="M22 31V13M14 19l8-8 8 8" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EditSheet({ visible, onClose, title, value, onChange, onSave, saving }) {
  if (!visible) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50 }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)' }} />
      <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 430, backgroundColor: '#1A2332', borderRadius: '20px 20px 0 0', padding: '24px 24px 44px' }}>
        <div style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: '#3A4555', margin: '0 auto 20px' }} />
        <p style={{ color: '#fff', fontWeight: 700, fontSize: 17, textAlign: 'center', marginBottom: 20 }}>{title}</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <input
            type="number" step="0.1" min="20" max="500"
            value={value}
            onChange={e => onChange(e.target.value)}
            autoFocus
            style={{ flex: 1, backgroundColor: '#252F40', border: '1.5px solid #3A4555', borderRadius: 12, padding: '14px 16px', color: '#fff', fontSize: 24, fontWeight: 700, textAlign: 'center', outline: 'none' }}
          />
          <span style={{ color: '#8B95A7', fontSize: 18, fontWeight: 600 }}>kg</span>
        </div>
        <button type="button" onClick={onSave} disabled={saving}
          style={{ width: '100%', padding: '15px 0', borderRadius: 99, border: 'none', cursor: saving ? 'not-allowed' : 'pointer', backgroundColor: '#FF6B3D', color: '#fff', fontWeight: 800, fontSize: 15 }}>
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  );
}

export default function WeightGoalSettings() {
  const navigate = useNavigate();
  const [currentWeight, setCurrentWeight] = useState(70);
  const [weightGoal, setWeightGoal] = useState(70);
  const [editField, setEditField] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    api.get('/profile').then(({ data }) => {
      const p = data.profile;
      if (!p) return;
      const cw = parseFloat(p.weight_kg) || 70;
      const gw = parseFloat(p.weight_goal_kg) || cw;
      setCurrentWeight(cw);
      setWeightGoal(gw);
    }).catch(() => {});
  }, []);

  const openEdit = (field) => {
    setEditField(field);
    setEditValue(String(field === 'current' ? currentWeight : weightGoal));
  };

  const save = async () => {
    setSaving(true);
    try {
      const val = parseFloat(editValue);
      if (isNaN(val)) { setSaving(false); return; }
      const body = editField === 'current' ? { weight_kg: val } : { weight_goal_kg: val };
      const { data } = await api.patch('/profile', body);
      const p = data.profile;
      setCurrentWeight(parseFloat(p.weight_kg) || currentWeight);
      setWeightGoal(parseFloat(p.weight_goal_kg) || weightGoal);
      setEditField(null);
    } catch {}
    setSaving(false);
  };

  const info = goalInfo(currentWeight, weightGoal);
  const diff = Math.abs(weightGoal - currentWeight).toFixed(1);

  return (
    <div style={{ backgroundColor: '#0F1626', minHeight: '100vh', fontFamily: 'Inter, sans-serif', maxWidth: 430, margin: '0 auto', paddingBottom: 110 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '54px 20px 16px', position: 'relative', backgroundColor: '#1A2332' }}>
        <button type="button" onClick={() => navigate('/targets')}
          style={{ position: 'absolute', left: 20, background: 'none', border: 'none', cursor: 'pointer', color: '#fff', fontSize: 22, padding: 0, lineHeight: 1 }}>‹</button>
        <h1 style={{ color: '#fff', fontSize: 18, fontWeight: 700, margin: 0 }}>Weight Goal</h1>
        <button type="button" onClick={() => setShowHelp(v => !v)}
          style={{ position: 'absolute', right: 20, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="#8B95A7" strokeWidth="1.8" />
            <path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 4" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="12" cy="17" r="1" fill="#8B95A7" />
          </svg>
        </button>
      </div>

      {showHelp && (
        <div style={{ margin: '10px 16px 0', backgroundColor: '#D6EEF8', borderRadius: 14, padding: '12px 16px' }}>
          <p style={{ color: '#0D3F5E', fontSize: 13, lineHeight: 1.55, margin: 0 }}>
            Set your current weight and target weight. MacroPilot will automatically adjust your daily calorie target to help you reach your goal.
          </p>
        </div>
      )}

      {/* GOAL OVERVIEW */}
      <p style={{ color: '#8B95A7', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', padding: '18px 20px 10px', margin: 0 }}>GOAL OVERVIEW</p>

      <div style={{ backgroundColor: '#1A2332', padding: '24px 20px', display: 'flex', justifyContent: 'center', marginBottom: 2 }}>
        <div style={{ backgroundColor: '#0F1626', borderRadius: 18, padding: '28px 60px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 76, height: 76, borderRadius: '50%', backgroundColor: info.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <GoalIcon label={info.label} color={info.color} />
          </div>
          <p style={{ color: '#fff', fontWeight: 700, fontSize: 17, margin: 0 }}>{info.label}</p>
          {info.label !== 'Maintain' && (
            <p style={{ color: '#8B95A7', fontSize: 13, margin: 0 }}>
              {diff} kg to {info.label === 'Lose Weight' ? 'lose' : 'gain'}
            </p>
          )}
        </div>
      </div>

      {/* SETTINGS */}
      <p style={{ color: '#8B95A7', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', padding: '18px 20px 10px', margin: 0 }}>SETTINGS</p>

      <div style={{ backgroundColor: '#1A2332' }}>
        {[
          { label: 'Current Weight', val: `${currentWeight} kg`, field: 'current' },
          { label: 'Weight Goal',    val: `${weightGoal} kg`,    field: 'goal'    },
        ].map((row, i) => (
          <button key={row.field} type="button" onClick={() => openEdit(row.field)}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', background: 'none', border: 'none', borderBottom: i === 0 ? '1px solid #252F40' : 'none', cursor: 'pointer', textAlign: 'left' }}>
            <span style={{ color: '#fff', fontSize: 16, fontWeight: 500 }}>{row.label}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: '#8B95A7', fontSize: 15 }}>{row.val}</span>
              <svg width="8" height="14" viewBox="0 0 8 14" fill="none">
                <path d="M1 1l6 6-6 6" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </button>
        ))}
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

      <EditSheet visible={editField === 'current'} onClose={() => setEditField(null)} title="Current Weight" value={editValue} onChange={setEditValue} onSave={save} saving={saving} />
      <EditSheet visible={editField === 'goal'}    onClose={() => setEditField(null)} title="Weight Goal"    value={editValue} onChange={setEditValue} onSave={save} saving={saving} />
    </div>
  );
}
