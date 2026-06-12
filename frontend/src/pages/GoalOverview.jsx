import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';

function StepIndicator({ step = 5, total = 7 }) {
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

// ── Icons ─────────────────────────────────────────────────────────────────────
function IconCircle({ children }) {
  return (
    <div
      style={{
        width: 64, height: 64, borderRadius: '50%',
        backgroundColor: 'rgba(255, 107, 61, 0.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      {children}
    </div>
  );
}

function SpeedometerIcon() {
  return (
    <IconCircle>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M5.636 5.636a9 9 0 1 0 12.728 0" stroke="#FF6B3D" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <line x1="12" y1="3" x2="12" y2="5" stroke="#FF6B3D" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="19.5" y1="7.5" x2="18.2" y2="8.8" stroke="#FF6B3D" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="4.5" y1="7.5" x2="5.8" y2="8.8" stroke="#FF6B3D" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="12" y1="12" x2="17" y2="8" stroke="#FF6B3D" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="12" cy="12" r="1.5" fill="#FF6B3D" />
      </svg>
    </IconCircle>
  );
}

function TrophyIcon() {
  return (
    <IconCircle>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M8 21h8M12 17v4M5 3H3a2 2 0 0 0-2 2v1a4 4 0 0 0 4 4h.5M19 3h2a2 2 0 0 1 2 2v1a4 4 0 0 1-4 4h-.5" stroke="#FF6B3D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M5.5 3h13a.5.5 0 0 1 .5.5V11a7 7 0 0 1-14 0V3.5a.5.5 0 0 1 .5-.5Z" stroke="#FF6B3D" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    </IconCircle>
  );
}

// ── Calculation helpers ───────────────────────────────────────────────────────
function calculateAge(birthday) {
  if (!birthday) return 30;
  const today = new Date();
  const birth = new Date(birthday);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return Math.max(age, 1);
}

function calculateBMR(weight_kg, height_cm, age, sex) {
  if (!weight_kg || !height_cm) return null;
  const base = 10 * Number(weight_kg) + 6.25 * Number(height_cm) - 5 * age;
  if (sex === 'Male')   return base + 5;
  if (sex === 'Female') return base - 161;
  return base - 78; // Other: midpoint
}

const ACTIVITY_MULTIPLIER = {
  none:     1.0,
  sedentary: 1.2,
  light:    1.375,
  moderate: 1.55,
  very:     1.725,
  custom:   1.55,
};

function deriveStats(p) {
  const age = calculateAge(p.birthday);
  const bmr = calculateBMR(p.weight_kg, p.height_cm, age, p.sex);

  let tdee = null;
  if (bmr) {
    if (p.activity_level === 'custom' && p.custom_kcal) {
      tdee = Math.round(bmr + Number(p.custom_kcal));
    } else {
      tdee = Math.round(bmr * (ACTIVITY_MULTIPLIER[p.activity_level] || 1.2));
    }
  }

  const rate    = Number(p.goal_rate_lbs_per_week) || 0;
  const delta   = Math.round(rate * 500); // kcal/day per lb/week
  const isGain  = p.weight_goal_kg && p.weight_kg
    ? Number(p.weight_goal_kg) > Number(p.weight_kg)
    : false;

  // Lose → eat less (TDEE - delta), Gain → eat more (TDEE + delta)
  const energyTarget = tdee
    ? (isGain ? tdee + delta : Math.max(1200, tdee - delta))
    : null;

  // Goal forecast date
  let forecastDate = null;
  if (p.weight_kg && p.weight_goal_kg && rate > 0) {
    const currentLbs = Number(p.weight_kg)      * 2.20462;
    const goalLbs    = Number(p.weight_goal_kg) * 2.20462;
    const diffLbs    = Math.abs(currentLbs - goalLbs);
    const daysNeeded = Math.round((diffLbs / rate) * 7);
    const d = new Date();
    d.setDate(d.getDate() + daysNeeded);
    forecastDate = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }

  return { tdee, delta, energyTarget, forecastDate, isGain };
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function GoalOverview() {
  const navigate = useNavigate();
  const pending = JSON.parse(localStorage.getItem('pending_profile') || '{}');

  const weightGoalLbs = pending.weight_goal_kg
    ? (Number(pending.weight_goal_kg) * 2.20462).toFixed(1)
    : null;

  const { tdee, delta, energyTarget, forecastDate, isGain } = deriveStats(pending);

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
        <StepIndicator step={5} total={7} />
      </div>

      {/* Title */}
      <div className="px-6 pb-6 text-center">
        <h1 className="font-bold text-white" style={{ fontSize: 28, lineHeight: 1.2 }}>
          Goal Overview
        </h1>
        <p className="mt-2 text-sm" style={{ color: '#8B95A7', lineHeight: 1.6 }}>
          Here is your plan and goal forecast based on the information provided.
        </p>
      </div>

      {/* Outer card */}
      <div className="px-4 flex-1">
        <div
          style={{
            backgroundColor: '#1A2332',
            borderRadius: 20,
            padding: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          {/* Inner dark card — Weight Goal + Goal Forecast */}
          <div
            style={{
              backgroundColor: '#0F1626',
              borderRadius: 14,
              padding: '28px 20px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 28,
            }}
          >
            {/* Weight Goal */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <SpeedometerIcon />
              <div className="text-center">
                <p className="font-bold text-white" style={{ fontSize: 16 }}>Weight Goal</p>
                <p style={{ color: '#8B95A7', fontSize: 14, marginTop: 2 }}>
                  {weightGoalLbs ? `${weightGoalLbs} lbs` : '—'}
                </p>
              </div>
            </div>

            {/* Divider */}
            <div style={{ width: '80%', height: 1, backgroundColor: '#252F40' }} />

            {/* Goal Forecast */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <TrophyIcon />
              <div className="text-center">
                <p className="font-bold text-white" style={{ fontSize: 16 }}>Goal Forecast</p>
                <p style={{ color: '#8B95A7', fontSize: 14, marginTop: 2 }}>
                  {forecastDate || '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Energy Target section */}
          <div
            style={{
              padding: '20px 16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <p
              style={{
                color: '#8B95A7',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
              }}
            >
              Energy Target
            </p>
            <p className="font-bold text-white" style={{ fontSize: 28 }}>
              {energyTarget ? `${energyTarget} kcal` : '—'}
            </p>
            {delta > 0 && tdee && (
              <p
                style={{
                  color: '#8B95A7',
                  fontSize: 13,
                  lineHeight: 1.6,
                  textAlign: 'center',
                  maxWidth: 300,
                }}
              >
                You will consume {delta} calories {isGain ? 'more than' : 'less than'} your Baseline Expenditure per day.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom button — no SKIP on this step */}
      <div className="px-6 pb-10 pt-6">
        <button
          type="button"
          onClick={() => navigate('/register')}
          className="w-full font-bold tracking-widest text-sm"
          style={{
            backgroundColor: '#fff',
            color: '#0F1626',
            borderRadius: 99,
            height: 58,
            letterSpacing: '0.12em',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          NEXT
        </button>
      </div>
    </div>
  );
}
