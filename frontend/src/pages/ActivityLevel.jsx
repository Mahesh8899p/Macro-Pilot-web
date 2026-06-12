import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';

// ── Running icon ──────────────────────────────────────────────────────────────
function RunIcon() {
  return (
    <div
      style={{
        width: 64, height: 64, borderRadius: '50%',
        backgroundColor: 'rgba(255, 107, 61, 0.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}
    >
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
        <circle cx="13.5" cy="4.5" r="1.5" fill="#FF6B3D" />
        <path d="M10 9.5l-2 5 2.5 2L9 21h2l1.5-4 2 2V21h2v-5l-2.5-2 1-3 1.5 2H20V11h-3l-2-2.5A2 2 0 0013.2 8H11a2 2 0 00-1.7.9L8 11h2.5L10 9.5z" fill="#FF6B3D" />
      </svg>
    </div>
  );
}

// ── Step bar indicator ────────────────────────────────────────────────────────
function StepIndicator({ step = 2, total = 7 }) {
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

// ── Activity level definitions ────────────────────────────────────────────────
const LEVELS = [
  {
    key: 'none',
    label: 'No Activity',
    desc: 'Health professionals monitoring comatose patients should select this activity level.',
    example: null,
  },
  {
    key: 'sedentary',
    label: 'Sedentary',
    desc: 'Little or no exercise. Mostly desk work or studying with minimal physical movement.',
    example: 'Sitting at a computer all day, reading, or watching TV.',
  },
  {
    key: 'light',
    label: 'Lightly Active',
    desc: 'A job that involves some physical activity or light intensity exercise 1-3 days per week.',
    example: 'Light walking, casual biking, or household chores.',
  },
  {
    key: 'moderate',
    label: 'Moderately Active',
    desc: 'Jobs that keep you on your feet most of the day, or moderate intensity exercise 3-5 days per week.',
    example: 'Gym sessions, running, or active jobs like retail.',
  },
  {
    key: 'very',
    label: 'Very Active',
    desc: 'A very physical job, very hard exercise, or physical training.',
    example: 'Pro athletes, military training, or jobs with continuous high physical activity.',
  },
  {
    key: 'custom',
    label: 'Custom',
    desc: 'Set your own fixed daily value for calories burned due to exercise.',
    example: null,
    isCustom: true,
  },
];

export default function ActivityLevel() {
  const navigate = useNavigate();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [customKcal, setCustomKcal] = useState('2000');

  // ── Animation state ────────────────────────────────────────────────────────
  const [offset, setOffset] = useState(0);         // live translateX in px
  const [cardOpacity, setCardOpacity] = useState(1);
  const [useTransition, setUseTransition] = useState(false);

  // Drag tracking refs
  const dragStartX = useRef(null);
  const isBusy = useRef(false); // blocks new swipes while animating

  // ── Core swipe animation: slide out → swap → slide in ─────────────────────
  function swipeTo(newIdx, direction) {
    if (isBusy.current) return;
    isBusy.current = true;

    const exitX  = direction === 'left' ? -480 :  480;
    const enterX = direction === 'left' ?  480 : -480;

    // Phase 1: animate current card OUT
    setUseTransition(true);
    setOffset(exitX);
    setCardOpacity(0);

    setTimeout(() => {
      // Phase 2: instantly place new card off-screen on the opposite side (no transition)
      setCurrentIdx(newIdx);
      setUseTransition(false);
      setOffset(enterX);
      setCardOpacity(0);

      // Phase 3: one frame later, animate new card INTO center
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setUseTransition(true);
          setOffset(0);
          setCardOpacity(1);
          setTimeout(() => { isBusy.current = false; }, 320);
        });
      });
    }, 260);
  }

  // ── Drag: card follows finger with no transition ───────────────────────────
  function onDragStart(clientX) {
    if (isBusy.current) return;
    dragStartX.current = clientX;
    setUseTransition(false);
  }

  function onDragMove(clientX) {
    if (dragStartX.current === null || isBusy.current) return;
    const dx = clientX - dragStartX.current;
    setOffset(dx * 0.75); // slight resistance makes it feel natural
    setCardOpacity(1 - Math.min(Math.abs(dx) / 380, 0.35));
  }

  function onDragEnd(clientX) {
    if (dragStartX.current === null) return;
    const dx = clientX - dragStartX.current;
    dragStartX.current = null;

    if (dx < -55 && currentIdx < LEVELS.length - 1) {
      swipeTo(currentIdx + 1, 'left');
    } else if (dx > 55 && currentIdx > 0) {
      swipeTo(currentIdx - 1, 'right');
    } else {
      // Not enough drag — snap back to center
      setUseTransition(true);
      setOffset(0);
      setCardOpacity(1);
    }
  }

  // ── Touch handlers ─────────────────────────────────────────────────────────
  const handleTouchStart = (e) => onDragStart(e.touches[0].clientX);
  const handleTouchMove  = (e) => onDragMove(e.touches[0].clientX);
  const handleTouchEnd   = (e) => onDragEnd(e.changedTouches[0].clientX);

  // ── Mouse handlers (desktop) ───────────────────────────────────────────────
  const handleMouseDown  = (e) => onDragStart(e.clientX);
  const handleMouseMove  = (e) => { if (dragStartX.current !== null) onDragMove(e.clientX); };
  const handleMouseUp    = (e) => onDragEnd(e.clientX);
  const handleMouseLeave = () => {
    if (dragStartX.current !== null) {
      dragStartX.current = null;
      setUseTransition(true);
      setOffset(0);
      setCardOpacity(1);
    }
  };

  // ── Dot click ─────────────────────────────────────────────────────────────
  function handleDotClick(i) {
    if (i === currentIdx || isBusy.current) return;
    swipeTo(i, i > currentIdx ? 'left' : 'right');
  }

  function handleNext() {
    const level = LEVELS[currentIdx];
    const existing = JSON.parse(localStorage.getItem('pending_profile') || '{}');
    localStorage.setItem('pending_profile', JSON.stringify({
      ...existing,
      activity_level: level.key,
      ...(level.isCustom && customKcal ? { custom_kcal: parseInt(customKcal, 10) } : {}),
    }));
    navigate('/weight-goal');
  }

  const level = LEVELS[currentIdx];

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
        <StepIndicator step={2} total={7} />
      </div>

      {/* Title */}
      <div className="px-6 pb-6 text-center">
        <h1 className="font-bold text-white" style={{ fontSize: 28, lineHeight: 1.2 }}>
          Set an Activity Level
        </h1>
        <p className="mt-2 text-sm" style={{ color: '#8B95A7', lineHeight: 1.6 }}>
          We recommend selecting a baseline level that best describes your day-to-day life.
        </p>
      </div>

      {/* Card wrapper — overflow:hidden clips the card while it slides */}
      <div className="flex-1 px-4 flex flex-col" style={{ overflow: 'hidden' }}>
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          style={{
            backgroundColor: '#1A2332',
            borderRadius: 20,
            padding: '28px 20px 24px',
            userSelect: 'none',
            cursor: 'grab',
            minHeight: 340,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            // ── The animation ──────────────────────────────────────────────
            transform: `translateX(${offset}px)`,
            opacity: cardOpacity,
            transition: useTransition
              ? 'transform 0.28s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.28s ease'
              : 'none',
          }}
        >
          {/* Icon */}
          <div style={{ marginBottom: 20 }}>
            <RunIcon />
          </div>

          {/* Level info */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              width: '100%',
            }}
          >
            <h2 className="font-bold text-white" style={{ fontSize: 22, marginBottom: 12 }}>
              {level.label}
            </h2>
            <p style={{ color: '#8B95A7', fontSize: 14, lineHeight: 1.6, marginBottom: level.example ? 16 : 0 }}>
              {level.desc}
            </p>
            {level.example && (
              <>
                <p className="font-bold text-white" style={{ fontSize: 14, marginBottom: 6 }}>Example:</p>
                <p style={{ color: '#8B95A7', fontSize: 14, lineHeight: 1.6 }}>{level.example}</p>
              </>
            )}
            {level.isCustom && (
              <div style={{ marginTop: 16, width: '100%' }}>
                <input
                  type="number"
                  value={customKcal}
                  onChange={(e) => setCustomKcal(e.target.value)}
                  min={500}
                  max={10000}
                  className="text-white text-center font-bold w-full outline-none"
                  style={{
                    backgroundColor: '#0F1626',
                    borderRadius: 12,
                    padding: '12px 16px',
                    border: '1.5px solid #3A4558',
                    fontSize: 24,
                    marginBottom: 6,
                  }}
                />
                <p style={{ color: '#8B95A7', fontSize: 13 }}>kcal</p>
              </div>
            )}
          </div>

          {/* Dot navigation */}
          <div style={{ marginTop: 24, display: 'flex', alignItems: 'center' }}>
            {LEVELS.map((_, i) => {
              const isActive = i === currentIdx;
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleDotClick(i); }}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      border: '2px solid #FF6B3D',
                      backgroundColor: isActive ? '#FF6B3D' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                      padding: 0,
                      transition: 'background-color 0.2s ease',
                    }}
                  >
                    {isActive && (
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M2.5 7L5.5 10L11.5 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </button>
                  {i < LEVELS.length - 1 && (
                    <div style={{ width: 18, height: 2, backgroundColor: '#FF6B3D', flexShrink: 0 }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom buttons */}
      <div className="px-6 pb-10 pt-8 flex flex-col items-center gap-4">
        <button
          type="button"
          onClick={handleNext}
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
        <button
          type="button"
          onClick={() => navigate('/weight-goal')}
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
