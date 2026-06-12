import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';

// ── Step bar indicator (matches the Cronometer STEP 1 bar design) ─────────────
function StepIndicator({ step = 1, total = 7 }) {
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

// ── A single profile row (icon + label + value + chevron) ─────────────────────
function ProfileRow({ icon, label, value, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 transition active:brightness-90"
      style={{
        backgroundColor: '#252F40',
        borderRadius: 14,
        height: 58,
        border: 'none',
        cursor: 'pointer',
      }}
    >
      <span style={{ fontSize: 20, width: 28, textAlign: 'center' }}>{icon}</span>
      <span
        className="flex-1 text-left text-sm font-medium"
        style={{ color: value ? '#fff' : '#8B95A7' }}
      >
        {value || label}
      </span>
      <span style={{ color: '#8B95A7', fontSize: 20, lineHeight: 1 }}>›</span>
    </button>
  );
}

// ── Inline picker overlay ─────────────────────────────────────────────────────
function Picker({ field, value, onSave, onClose }) {
  const [local, setLocal] = useState(value || '');
  const [weightUnit, setWeightUnit] = useState('kg');

  const configs = {
    sex: {
      label: 'Your Sex',
      render: () => (
        <div className="flex gap-3 justify-center flex-wrap">
          {['Male', 'Female', 'Other'].map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setLocal(opt)}
              className="px-8 py-3 rounded-full text-sm font-bold transition"
              style={{
                backgroundColor: local === opt ? '#FF6B3D' : '#252F40',
                color: local === opt ? '#fff' : '#8B95A7',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              {opt}
            </button>
          ))}
        </div>
      ),
    },
    birthday: {
      label: 'Your Birthday',
      render: () => (
        <input
          type="date"
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          max={new Date().toISOString().split('T')[0]}
          className="w-full text-white text-sm outline-none text-center"
          style={{
            backgroundColor: '#252F40',
            borderRadius: 14,
            padding: '14px 16px',
            border: 'none',
            colorScheme: 'dark',
          }}
        />
      ),
    },
    height: {
      label: 'Your Height',
      render: () => (
        <div className="flex items-center gap-3 justify-center">
          <input
            type="number"
            value={local}
            onChange={(e) => setLocal(e.target.value)}
            placeholder="175"
            min="100"
            max="250"
            className="text-white text-2xl font-bold outline-none text-center"
            style={{
              backgroundColor: '#252F40',
              borderRadius: 14,
              padding: '14px 0',
              border: 'none',
              width: 110,
            }}
          />
          <span style={{ color: '#8B95A7', fontSize: 18, fontWeight: 600 }}>cm</span>
        </div>
      ),
    },
    weight: {
      label: 'Your Weight',
      render: () => (
        <div className="flex flex-col gap-4 items-center">
          {/* kg / lbs toggle */}
          <div style={{ display: 'flex', backgroundColor: '#0F1626', borderRadius: 99, padding: 4, gap: 4 }}>
            {['kg', 'lbs'].map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => { setWeightUnit(u); setLocal(''); }}
                style={{
                  padding: '6px 24px',
                  borderRadius: 99,
                  border: 'none',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  backgroundColor: weightUnit === u ? '#FF6B3D' : 'transparent',
                  color: weightUnit === u ? '#fff' : '#8B95A7',
                  transition: 'background-color 0.2s ease, color 0.2s ease',
                }}
              >
                {u}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 justify-center">
            <input
              type="number"
              value={local}
              onChange={(e) => setLocal(e.target.value)}
              placeholder={weightUnit === 'kg' ? '70' : '154'}
              min={weightUnit === 'kg' ? '20' : '44'}
              max={weightUnit === 'kg' ? '300' : '660'}
              step="0.1"
              className="text-white text-2xl font-bold outline-none text-center"
              style={{
                backgroundColor: '#252F40',
                borderRadius: 14,
                padding: '14px 0',
                border: 'none',
                width: 110,
              }}
            />
            <span style={{ color: '#8B95A7', fontSize: 18, fontWeight: 600 }}>{weightUnit}</span>
          </div>
          {local && (
            <p style={{ color: '#8B95A7', fontSize: 13 }}>
              {weightUnit === 'kg'
                ? `= ${(parseFloat(local) * 2.20462).toFixed(1)} lbs`
                : `= ${(parseFloat(local) * 0.453592).toFixed(1)} kg`}
            </p>
          )}
        </div>
      ),
    },
  };

  const cfg = configs[field];

  return (
    // Backdrop
    <div
      className="fixed inset-0 flex items-end justify-center z-50"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
      onClick={onClose}
    >
      {/* Sheet */}
      <div
        className="w-full flex flex-col gap-5 p-6 pb-10"
        style={{
          backgroundColor: '#1A2332',
          borderRadius: '24px 24px 0 0',
          maxWidth: 430,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">{cfg.label}</h3>
          <button
            type="button"
            onClick={onClose}
            style={{ color: '#8B95A7', fontSize: 22, background: 'none', border: 'none', cursor: 'pointer' }}
          >
            ×
          </button>
        </div>

        {cfg.render()}

        <button
          type="button"
          onClick={() => {
            // Always save weight in kg
            const saveVal = (field === 'weight' && weightUnit === 'lbs')
              ? (parseFloat(local) * 0.453592).toFixed(1)
              : local;
            onSave(saveVal);
            onClose();
          }}
          disabled={!local}
          className="w-full font-bold tracking-widest text-sm"
          style={{
            backgroundColor: local ? '#FF6B3D' : '#2A3548',
            color: local ? '#fff' : '#8B95A7',
            borderRadius: 99,
            height: 54,
            letterSpacing: '0.1em',
            border: 'none',
            cursor: local ? 'pointer' : 'not-allowed',
          }}
        >
          CONFIRM
        </button>
      </div>
    </div>
  );
}

// ── Main Onboarding Page ───────────────────────────────────────────────────────
export default function Onboarding() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ sex: '', birthday: '', height: '', weight: '' });
  const [activePicker, setActivePicker] = useState(null); // 'sex' | 'birthday' | 'height' | 'weight' | null

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const allFilled = Object.values(profile).every(Boolean);

  const save = (field) => (val) => {
    setProfile((prev) => ({ ...prev, [field]: val }));
  };

  const formatBirthday = (val) => {
    if (!val) return '';
    const d = new Date(val);
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const handleNext = () => {
    // Save to localStorage — Register.jsx will send it to the API after account creation
    localStorage.setItem('pending_profile', JSON.stringify({
      sex: profile.sex,
      birthday: profile.birthday,
      height_cm: parseFloat(profile.height),
      weight_kg: parseFloat(profile.weight),
    }));
    navigate('/activity-level');
  };

  return (
    <div
      className="min-h-screen flex flex-col relative"
      style={{ backgroundColor: '#0F1626', maxWidth: 430, margin: '0 auto' }}
    >
      {/* Header */}
      <div className="flex items-center px-5 pt-10 pb-0">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mr-4 flex items-center justify-center rounded-full"
          style={{ width: 36, height: 36, backgroundColor: '#1A2332', color: '#fff', fontSize: 20, border: 'none', cursor: 'pointer' }}
        >
          ‹
        </button>
        <Logo size={28} />
      </div>

      {/* Step indicator */}
      <div className="mt-6 mb-6 px-5">
        <StepIndicator step={1} total={7} />
      </div>

      {/* Heading */}
      <div className="px-6 mb-6">
        <h1 className="text-4xl font-extrabold leading-tight mb-3">
          Set Your Profile
        </h1>
        <p className="text-sm leading-relaxed" style={{ color: '#8B95A7' }}>
          We can customize your workout targets with this information.
        </p>
      </div>

      {/* Rows card */}
      <div className="px-5 flex-1">
        <div
          className="flex flex-col gap-2 p-3"
          style={{ backgroundColor: '#1A2332', borderRadius: 20 }}
        >
          <ProfileRow
            icon="⚧"
            label="Your sex"
            value={profile.sex}
            onClick={() => setActivePicker('sex')}
          />
          <ProfileRow
            icon="🎂"
            label="Your birthday"
            value={formatBirthday(profile.birthday)}
            onClick={() => setActivePicker('birthday')}
          />
          <ProfileRow
            icon="↕"
            label="Your height"
            value={profile.height ? `${profile.height} cm` : ''}
            onClick={() => setActivePicker('height')}
          />
          <ProfileRow
            icon="⚖"
            label="Your weight"
            value={profile.weight ? `${profile.weight} kg  ·  ${(parseFloat(profile.weight) * 2.20462).toFixed(1)} lbs` : ''}
            onClick={() => setActivePicker('weight')}
          />
        </div>
      </div>

      {/* Bottom */}
      <div className="px-6 pb-10 pt-8 flex flex-col items-center gap-5">
        <p className="text-center text-sm leading-relaxed" style={{ color: '#8B95A7' }}>
          We use this information to calculate and provide you with personalized workout recommendations.
        </p>

        <button
          type="button"
          onClick={handleNext}
          disabled={!allFilled}
          className="w-full font-bold tracking-widest text-sm transition"
          style={{
            backgroundColor: allFilled ? '#fff' : '#2A3548',
            color: allFilled ? '#0F1626' : '#8B95A7',
            borderRadius: 99,
            height: 58,
            letterSpacing: '0.12em',
            border: 'none',
            cursor: allFilled ? 'pointer' : 'not-allowed',
          }}
        >
          NEXT
        </button>
      </div>

      {/* Bottom sheet picker */}
      {activePicker && (
        <Picker
          field={activePicker}
          value={profile[activePicker]}
          onSave={save(activePicker)}
          onClose={() => setActivePicker(null)}
        />
      )}
    </div>
  );
}
