import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';

function StepIndicator({ step = 3, total = 7 }) {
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

// Speedometer / dial icon
function GoalIcon() {
  return (
    <div
      style={{
        width: 64, height: 64, borderRadius: '50%',
        backgroundColor: 'rgba(255, 107, 61, 0.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
        {/* Speedometer arc */}
        <path
          d="M5.636 5.636a9 9 0 1 0 12.728 0"
          stroke="#FF6B3D"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
        {/* Tick marks */}
        <line x1="12" y1="3" x2="12" y2="5" stroke="#FF6B3D" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="19.5" y1="7.5" x2="18.2" y2="8.8" stroke="#FF6B3D" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="4.5" y1="7.5" x2="5.8" y2="8.8" stroke="#FF6B3D" strokeWidth="1.5" strokeLinecap="round" />
        {/* Needle */}
        <line x1="12" y1="12" x2="17" y2="8" stroke="#FF6B3D" strokeWidth="1.8" strokeLinecap="round" />
        {/* Center dot */}
        <circle cx="12" cy="12" r="1.5" fill="#FF6B3D" />
      </svg>
    </div>
  );
}

export default function WeightGoal() {
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState('lbs'); // 'lbs' | 'kg'

  const hasValue = value !== '' && parseFloat(value) > 0;

  function handleNext() {
    if (!hasValue) return;
    const weightKg = unit === 'lbs'
      ? parseFloat(value) * 0.453592
      : parseFloat(value);

    const existing = JSON.parse(localStorage.getItem('pending_profile') || '{}');
    localStorage.setItem('pending_profile', JSON.stringify({
      ...existing,
      weight_goal_kg: parseFloat(weightKg.toFixed(1)),
    }));
    navigate('/goal-rate');
  }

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
        <StepIndicator step={3} total={7} />
      </div>

      {/* Title */}
      <div className="px-6 pb-6 text-center">
        <h1 className="font-bold text-white" style={{ fontSize: 28, lineHeight: 1.2 }}>
          Set a Weight Goal
        </h1>
        <p className="mt-2 text-sm" style={{ color: '#8B95A7', lineHeight: 1.6 }}>
          We will calculate your daily calorie budget based on your goals.
        </p>
      </div>

      {/* Card */}
      <div className="px-4">
        <div
          style={{
            backgroundColor: '#1A2332',
            borderRadius: 20,
            padding: '32px 24px 28px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <GoalIcon />

          <p className="font-bold text-white" style={{ fontSize: 17 }}>
            What is your weight goal?
          </p>

          {/* Unit toggle */}
          <div
            style={{
              display: 'flex',
              backgroundColor: '#252F40',
              borderRadius: 99,
              padding: 4,
              gap: 4,
            }}
          >
            {['lbs', 'kg'].map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => { setUnit(u); setValue(''); }}
                style={{
                  padding: '6px 22px',
                  borderRadius: 99,
                  border: 'none',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  backgroundColor: unit === u ? '#FF6B3D' : 'transparent',
                  color: unit === u ? '#fff' : '#8B95A7',
                  transition: 'background-color 0.2s ease, color 0.2s ease',
                }}
              >
                {u}
              </button>
            ))}
          </div>

          {/* Number input */}
          <div style={{ width: '100%' }}>
            <input
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="--"
              min={unit === 'lbs' ? 50 : 22}
              max={unit === 'lbs' ? 1100 : 500}
              className="w-full text-center font-bold outline-none"
              style={{
                backgroundColor: '#0F1626',
                borderRadius: 14,
                border: '1.5px solid #3A4558',
                padding: '16px',
                fontSize: 28,
                color: value ? '#fff' : '#4A5568',
                width: '100%',
              }}
            />
            <p
              className="text-center mt-2"
              style={{ color: '#8B95A7', fontSize: 14, fontWeight: 500 }}
            >
              {unit}
            </p>
          </div>
        </div>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Bottom buttons */}
      <div className="px-6 pb-10 pt-6 flex flex-col items-center gap-4">
        <button
          type="button"
          onClick={handleNext}
          disabled={!hasValue}
          className="w-full font-bold tracking-widest text-sm"
          style={{
            backgroundColor: hasValue ? '#fff' : '#2A3548',
            color: hasValue ? '#0F1626' : '#8B95A7',
            borderRadius: 99,
            height: 58,
            letterSpacing: '0.12em',
            border: 'none',
            cursor: hasValue ? 'pointer' : 'not-allowed',
            transition: 'background-color 0.2s ease, color 0.2s ease',
          }}
        >
          NEXT
        </button>
        <button
          type="button"
          onClick={() => navigate('/goal-rate')}
          style={{
            background: 'none',
            border: 'none',
            color: '#5FC9C0',
            fontSize: 14,
            fontWeight: 600,
            letterSpacing: '0.08em',
            cursor: 'pointer',
          }}
        >
          SKIP
        </button>
      </div>
    </div>
  );
}
