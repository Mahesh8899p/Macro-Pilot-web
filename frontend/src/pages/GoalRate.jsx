import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';

function StepIndicator({ step = 4, total = 7 }) {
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

// Rate steps in lbs/week
const RATES = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

function getRateReview(rate, isGain) {
  if (isGain) {
    if (rate <= 0.25) return { title: 'Goal Rate Review', text: 'A very gentle rate of gain. Ideal for minimising fat gain while building lean muscle slowly over time.' };
    if (rate <= 0.5)  return { title: 'Goal Rate Review', text: 'A mild and sustainable rate. You will gradually increase weight while keeping fat gain to a minimum.' };
    if (rate <= 0.75) return { title: 'Goal Rate Review', text: 'A steady rate of gain suitable for most people looking to build strength and size.' };
    if (rate <= 1.0)  return { title: 'Goal Rate Review', text: 'A standard rate recommended for muscle building phases. Ensure adequate protein to support growth.' };
    if (rate <= 1.25) return { title: 'Goal Rate Review', text: 'A faster pace — some additional fat gain is expected. Pair with consistent strength training.' };
    if (rate <= 1.5)  return { title: 'Goal Rate Review', text: 'An aggressive surplus. Consider consulting a nutritionist to optimise muscle-to-fat gain ratio.' };
    return { title: 'Goal Rate Review', text: 'Maximum recommended gain rate. Significant fat gain is likely at this pace. Consult a healthcare professional.' };
  }
  // Loss reviews
  if (rate <= 0.25) return { title: 'Goal Rate Review', text: "You're approaching the lower end of energy intake that supports everyday nourishment, where it can be harder to meet your body's needs. Many people focus on movement or lifestyle changes instead of eating less, and there's no single right pace. A registered dietitian or healthcare professional can help you explore an approach that aligns with your health and goals." };
  if (rate <= 0.5)  return { title: 'Goal Rate Review', text: 'A mild and sustainable rate. You\'ll lose weight gradually while preserving muscle mass and maintaining energy levels. Great for long-term success.' };
  if (rate <= 0.75) return { title: 'Goal Rate Review', text: 'A steady, comfortable pace. You\'ll see consistent results without feeling overly restricted. Recommended for most people starting their journey.' };
  if (rate <= 1.0)  return { title: 'Goal Rate Review', text: 'A standard rate recommended by most health professionals. You\'ll see solid weekly progress while still eating enough to fuel your daily activities.' };
  if (rate <= 1.25) return { title: 'Goal Rate Review', text: 'A faster pace that requires meaningful dietary changes. Make sure you\'re eating nutrient-dense foods to stay energized and avoid muscle loss.' };
  if (rate <= 1.5)  return { title: 'Goal Rate Review', text: 'An aggressive rate that significantly reduces your calorie budget. Focus on protein intake to protect muscle, and consider consulting a nutritionist.' };
  return { title: 'Goal Rate Review', text: 'This is the maximum recommended rate. Losing weight this fast increases the risk of muscle loss and nutritional deficiencies. Please consult a healthcare professional before proceeding.' };
}

export default function GoalRate() {
  const navigate = useNavigate();
  const [rateIdx, setRateIdx] = useState(0); // default 0.25 lbs/week

  const rate = RATES[rateIdx];

  // Determine goal direction
  const pending = JSON.parse(localStorage.getItem('pending_profile') || '{}');
  const isGain = pending.weight_goal_kg && pending.weight_kg
    ? Number(pending.weight_goal_kg) > Number(pending.weight_kg)
    : false;
  const review = getRateReview(rate, isGain);

  const weightGoalKg = pending.weight_goal_kg;
  const weightGoalLbs = weightGoalKg ? (Number(weightGoalKg) * 2.20462).toFixed(1) : null;

  function decrement() {
    setRateIdx((i) => Math.max(0, i - 1));
  }
  function increment() {
    setRateIdx((i) => Math.min(RATES.length - 1, i + 1));
  }

  function handleNext() {
    const existing = JSON.parse(localStorage.getItem('pending_profile') || '{}');
    localStorage.setItem('pending_profile', JSON.stringify({
      ...existing,
      goal_rate_lbs_per_week: rate,
    }));
    navigate('/goal-overview');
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
        <StepIndicator step={4} total={7} />
      </div>

      {/* Title */}
      <div className="px-6 pb-6 text-center">
        <h1 className="font-bold text-white" style={{ fontSize: 28, lineHeight: 1.2 }}>
          Set a Goal Rate
        </h1>
        <p className="mt-2 text-sm" style={{ color: '#8B95A7', lineHeight: 1.6 }}>
          We will calculate your daily calorie budget based on your goals.
        </p>
      </div>

      {/* Main card */}
      <div className="px-4 flex flex-col gap-3 flex-1">
        <div
          style={{
            backgroundColor: '#1A2332',
            borderRadius: 20,
            padding: '24px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          {/* Weight goal header */}
          <div className="text-center">
            <p className="font-bold text-white" style={{ fontSize: 16 }}>
              {isGain ? 'Weight Gain Goal' : 'Weight Loss Goal'}
            </p>
            {weightGoalLbs ? (
              <p style={{ color: '#8B95A7', fontSize: 14, marginTop: 2 }}>
                {weightGoalLbs} lbs
              </p>
            ) : (
              <p style={{ color: '#8B95A7', fontSize: 14, marginTop: 2 }}>—</p>
            )}
          </div>

          {/* Rate stepper row */}
          <div
            style={{
              backgroundColor: '#0F1626',
              borderRadius: 14,
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            {/* Minus */}
            <button
              type="button"
              onClick={decrement}
              disabled={rateIdx === 0}
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                border: `2px solid ${rateIdx === 0 ? '#3A4558' : '#8B95A7'}`,
                backgroundColor: 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: rateIdx === 0 ? 'not-allowed' : 'pointer',
                flexShrink: 0,
              }}
            >
              <svg width="16" height="3" viewBox="0 0 16 3" fill="none">
                <rect width="16" height="3" rx="1.5" fill={rateIdx === 0 ? '#3A4558' : '#8B95A7'} />
              </svg>
            </button>

            {/* Rate label */}
            <p className="font-bold text-white" style={{ fontSize: 16, textAlign: 'center' }}>
              {rate.toFixed(2)} lbs {isGain ? 'gained' : 'lost'} / week
            </p>

            {/* Plus */}
            <button
              type="button"
              onClick={increment}
              disabled={rateIdx === RATES.length - 1}
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                border: `2px solid ${rateIdx === RATES.length - 1 ? '#3A4558' : '#8B95A7'}`,
                backgroundColor: 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: rateIdx === RATES.length - 1 ? 'not-allowed' : 'pointer',
                flexShrink: 0,
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="6.5" width="3" height="16" rx="1.5" fill={rateIdx === RATES.length - 1 ? '#3A4558' : '#8B95A7'} />
                <rect y="6.5" width="16" height="3" rx="1.5" fill={rateIdx === RATES.length - 1 ? '#3A4558' : '#8B95A7'} />
              </svg>
            </button>
          </div>

          {/* Review card */}
          <div
            style={{
              backgroundColor: '#0F1626',
              borderRadius: 14,
              padding: '18px 16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
            }}
          >
            {/* Info icon */}
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                border: '2px solid #8B95A7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <span style={{ color: '#8B95A7', fontSize: 16, fontWeight: 700, lineHeight: 1 }}>!</span>
            </div>

            <p className="font-bold text-white" style={{ fontSize: 14 }}>
              {review.title}
            </p>
            <p
              style={{
                color: '#8B95A7',
                fontSize: 13,
                lineHeight: 1.65,
                textAlign: 'center',
              }}
            >
              {review.text}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom buttons */}
      <div className="px-6 pb-10 pt-6 flex flex-col items-center gap-4">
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
          onClick={() => navigate('/register')}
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
