import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import PhoneIllustration from '../components/PhoneIllustration';

// Progress bar dots — matches the Cronometer onboarding step indicator
function StepBars({ total = 4, active = 2 }) {
  return (
    <div className="flex gap-2 justify-center">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          style={{
            height: 4,
            width: i < active ? 36 : 28,
            borderRadius: 99,
            backgroundColor: i < active ? '#FF6B3D' : '#2A3548',
            transition: 'all 0.3s',
          }}
        />
      ))}
    </div>
  );
}

export default function Signup() {
  return (
    <div
      className="min-h-screen flex flex-col items-center"
      style={{ backgroundColor: '#0F1626', maxWidth: 430, margin: '0 auto' }}
    >
      {/* Top bar */}
      <div className="w-full flex flex-col items-center pt-10 pb-2 px-6">
        <Logo size={34} />
        <div className="mt-5">
          <StepBars total={4} active={2} />
        </div>
      </div>

      {/* Heading */}
      <div className="w-full px-6 text-center mt-4 mb-2">
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
          Track your<br />workouts.
        </h1>
      </div>

      {/* Hero illustration */}
      <div className="w-full flex-1 flex items-center justify-center px-2 mt-2">
        <PhoneIllustration />
      </div>

      {/* Bottom CTA */}
      <div className="w-full px-6 pb-10 flex flex-col items-center gap-4">
        <Link
          to="/onboarding"
          className="w-full text-center text-white font-bold tracking-widest
                     text-base py-5 rounded-full transition active:scale-95"
          style={{ backgroundColor: '#FF6B3D', letterSpacing: '0.12em' }}
        >
          SIGN UP
        </Link>

        <p className="text-sm" style={{ color: '#8B95A7' }}>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-bold"
            style={{ color: '#5FC9C0' }}
          >
            LOG IN
          </Link>
        </p>
      </div>
    </div>
  );
}
