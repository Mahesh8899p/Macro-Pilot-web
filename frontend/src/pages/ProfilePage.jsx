import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

// ── Reusable bottom sheet ─────────────────────────────────────────────────────
function Sheet({ title, onClose, children }) {
  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.65)', zIndex: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
      onClick={onClose}>
      <div onClick={e => e.stopPropagation()}
        style={{ backgroundColor: '#1A2332', borderRadius: '24px 24px 0 0', padding: '24px 20px 44px', width: '100%', maxWidth: 430 }}>
        <div style={{ width: 36, height: 4, backgroundColor: '#4A5568', borderRadius: 2, margin: '0 auto 20px' }} />
        <p style={{ color: '#fff', fontWeight: 700, fontSize: 17, marginBottom: 20 }}>{title}</p>
        {children}
      </div>
    </div>
  );
}

function SaveBtn({ onPress, label = 'Save', disabled }) {
  return (
    <button type="button" onClick={onPress} disabled={disabled}
      style={{ width: '100%', padding: '14px 0', borderRadius: 99, border: 'none', cursor: disabled ? 'not-allowed' : 'pointer', backgroundColor: disabled ? '#3A4555' : '#FF6B3D', color: '#fff', fontWeight: 700, fontSize: 15, marginTop: 8 }}>
      {label}
    </button>
  );
}

// ── Profile row ───────────────────────────────────────────────────────────────
function Row({ label, value, sub, tappable = true, onClick }) {
  return (
    <button type="button" onClick={tappable ? onClick : undefined}
      style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', background: 'none', border: 'none', borderBottom: '1px solid #1E2A3A', cursor: tappable ? 'pointer' : 'default', textAlign: 'left' }}>
      <span style={{ color: '#fff', fontSize: 15 }}>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ textAlign: 'right' }}>
          <span style={{ color: '#8B95A7', fontSize: 15, display: 'block' }}>{value ?? '—'}</span>
          {sub && <span style={{ color: '#4A5568', fontSize: 11 }}>{sub}</span>}
        </div>
        {tappable && <span style={{ color: '#4A5568', fontSize: 18 }}>›</span>}
      </div>
    </button>
  );
}

// ── Option picker (sex, etc.) ─────────────────────────────────────────────────
function OptionPicker({ options, value, onChange }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {options.map(opt => (
        <button key={opt} type="button" onClick={() => onChange(opt)}
          style={{ padding: '13px 16px', borderRadius: 12, border: `1.5px solid ${value === opt ? '#FF6B3D' : '#3A4555'}`, backgroundColor: value === opt ? 'rgba(255,107,61,0.12)' : '#252F40', color: value === opt ? '#FF6B3D' : '#fff', fontSize: 15, fontWeight: value === opt ? 700 : 400, cursor: 'pointer', textAlign: 'left' }}>
          {opt}
        </button>
      ))}
    </div>
  );
}

function NumberInput({ label, value, onChange, unit, min, max, step = 0.1 }) {
  return (
    <label style={{ display: 'block', marginBottom: 14 }}>
      <span style={{ color: '#8B95A7', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>{label} {unit && <span style={{ color: '#4A5568' }}>({unit})</span>}</span>
      <input type="number" value={value} min={min} max={max} step={step}
        onChange={e => onChange(e.target.value)}
        style={{ width: '100%', backgroundColor: '#252F40', border: '1px solid #3A4555', borderRadius: 10, padding: '11px 14px', color: '#fff', fontSize: 15, boxSizing: 'border-box', outline: 'none' }} />
    </label>
  );
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [sheet, setSheet] = useState(null);
  const [err, setErr] = useState('');
  const [ok, setOk]   = useState('');

  // Edit buffers
  const [editBirthday, setEditBirthday] = useState('');
  const [editSex, setEditSex]           = useState('');
  const [editWeight, setEditWeight]     = useState('');
  const [editHeight, setEditHeight]     = useState('');
  const [editBodyFat, setEditBodyFat]   = useState('');

  useEffect(() => {
    api.get('/profile')
      .then(({ data }) => setProfile(data.profile || data.data))
      .catch(() => {});
  }, []);

  // age is now returned directly by the API (calculated server-side from birthday)
  const age = profile?.age ?? null;

  const bmi = (profile?.weight_kg && profile?.height_cm)
    ? (parseFloat(profile.weight_kg) / Math.pow(parseFloat(profile.height_cm) / 100, 2)).toFixed(1)
    : null;

  const openSheet = (name) => { setErr(''); setOk(''); setSheet(name); };
  const closeSheet = () => setSheet(null);

  const save = async (payload) => {
    try {
      const { data } = await api.patch('/profile', payload);
      setProfile(data.profile || data.data);
      setOk('Saved!');
      setTimeout(closeSheet, 700);
    } catch (e) {
      setErr(e.response?.data?.message || 'Failed to save.');
    }
  };

  const FeedbackRow = () => (
    <>
      {err && <p style={{ color: '#F87171', fontSize: 13, margin: '8px 0 0' }}>{err}</p>}
      {ok  && <p style={{ color: '#4ADE80', fontSize: 13, margin: '8px 0 0' }}>{ok}</p>}
    </>
  );

  return (
    <div style={{ backgroundColor: '#0F1626', minHeight: '100vh', fontFamily: 'Inter, sans-serif', maxWidth: 430, margin: '0 auto', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '54px 20px 16px', position: 'relative' }}>
        <button type="button" onClick={() => navigate('/settings')}
          style={{ position: 'absolute', left: 20, background: 'none', border: 'none', cursor: 'pointer', color: '#fff', fontSize: 22, padding: 0, lineHeight: 1 }}>‹</button>
        <h1 style={{ color: '#fff', fontSize: 20, fontWeight: 700, margin: 0 }}>Profile</h1>
      </div>

      {/* Rows */}
      <div style={{ backgroundColor: '#131E2E', flex: 1, paddingBottom: 100 }}>
        <Row label="Age"    value={age !== null ? `${age}` : null}
          onClick={() => { setEditBirthday(profile?.birthday || ''); openSheet('age'); }} />

        <Row label="Sex"    value={profile?.sex}
          onClick={() => { setEditSex(profile?.sex || 'Male'); openSheet('sex'); }} />

        <Row label="Weight" value={profile?.weight_kg ? `${parseFloat(profile.weight_kg)} kg` : null}
          onClick={() => { setEditWeight(profile?.weight_kg ? parseFloat(profile.weight_kg).toString() : ''); openSheet('weight'); }} />

        <Row label="Height" value={profile?.height_cm ? `${parseFloat(profile.height_cm).toFixed(1)} cm` : null}
          onClick={() => { setEditHeight(profile?.height_cm ? parseFloat(profile.height_cm).toString() : ''); openSheet('height'); }} />

        <Row label="Body Mass Index (BMI)" value={bmi} tappable={false} />

        <Row label="Body Fat"
          value={profile?.body_fat_pct ? `${parseFloat(profile.body_fat_pct).toFixed(1)}%` : null}
          sub={profile?.body_fat_updated_at ? `Last Updated ${new Date(profile.body_fat_updated_at + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}` : 'Not set'}
          onClick={() => { setEditBodyFat(profile?.body_fat_pct ? parseFloat(profile.body_fat_pct).toString() : ''); openSheet('bodyfat'); }} />
      </div>

      {/* ── Age (birthday) sheet ── */}
      {sheet === 'age' && (
        <Sheet title="Date of Birth" onClose={closeSheet}>
          <label style={{ display: 'block', marginBottom: 14 }}>
            <span style={{ color: '#8B95A7', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>Birthday</span>
            <input type="date" value={editBirthday} onChange={e => setEditBirthday(e.target.value)}
              style={{ width: '100%', backgroundColor: '#252F40', border: '1px solid #3A4555', borderRadius: 10, padding: '11px 14px', color: '#fff', fontSize: 15, boxSizing: 'border-box', outline: 'none' }} />
          </label>
          <FeedbackRow />
          <SaveBtn onPress={() => save({ birthday: editBirthday })} disabled={!editBirthday} />
        </Sheet>
      )}

      {/* ── Sex sheet ── */}
      {sheet === 'sex' && (
        <Sheet title="Biological Sex" onClose={closeSheet}>
          <OptionPicker options={['Male', 'Female', 'Other']} value={editSex} onChange={setEditSex} />
          <FeedbackRow />
          <SaveBtn onPress={() => save({ sex: editSex })} />
        </Sheet>
      )}

      {/* ── Weight sheet ── */}
      {sheet === 'weight' && (
        <Sheet title="Weight" onClose={closeSheet}>
          <NumberInput label="Weight" unit="kg" value={editWeight} onChange={setEditWeight} min={20} max={500} step={0.1} />
          <FeedbackRow />
          <SaveBtn onPress={() => save({ weight_kg: parseFloat(editWeight) })} disabled={!editWeight} />
        </Sheet>
      )}

      {/* ── Height sheet ── */}
      {sheet === 'height' && (
        <Sheet title="Height" onClose={closeSheet}>
          <NumberInput label="Height" unit="cm" value={editHeight} onChange={setEditHeight} min={50} max={300} step={0.1} />
          <FeedbackRow />
          <SaveBtn onPress={() => save({ height_cm: parseFloat(editHeight) })} disabled={!editHeight} />
        </Sheet>
      )}

      {/* ── Body Fat sheet ── */}
      {sheet === 'bodyfat' && (
        <Sheet title="Body Fat %" onClose={closeSheet}>
          <NumberInput label="Body Fat" unit="%" value={editBodyFat} onChange={setEditBodyFat} min={1} max={70} step={0.1} />
          <FeedbackRow />
          <SaveBtn onPress={() => save({ body_fat_pct: parseFloat(editBodyFat), body_fat_updated_at: new Date().toISOString().slice(0, 10) })} disabled={!editBodyFat} />
        </Sheet>
      )}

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
            <rect x="4" y="2" width="16" height="20" rx="2" stroke="#4A5568" strokeWidth="1.8" />
            <line x1="8" y1="8" x2="16" y2="8" stroke="#4A5568" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="8" y1="12" x2="16" y2="12" stroke="#4A5568" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="8" y1="16" x2="12" y2="16" stroke="#4A5568" strokeWidth="1.5" strokeLinecap="round" />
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
        <button type="button" onClick={() => navigate('/settings')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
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
