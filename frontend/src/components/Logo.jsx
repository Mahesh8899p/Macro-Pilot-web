// MacroPilot logo — orange target + leaf, designed to match the mockup vibe
export default function Logo({ size = 32 }) {
  return (
    <div className="flex items-center gap-2 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* leaf */}
        <path
          d="M30 8 C 34 6, 38 8, 38 12 C 36 14, 32 14, 30 12 Z"
          fill="#FF6B3D"
        />
        {/* outer ring */}
        <circle cx="22" cy="28" r="14" stroke="#FF6B3D" strokeWidth="3" fill="none" />
        {/* middle ring */}
        <circle cx="22" cy="28" r="9" stroke="#FF6B3D" strokeWidth="2" fill="none" />
        {/* bullseye */}
        <circle cx="22" cy="28" r="4" fill="#FF6B3D" />
        {/* arrow shaft */}
        <line x1="22" y1="28" x2="40" y2="10" stroke="#FF6B3D" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span className="text-white text-2xl font-bold tracking-tight">
        MacroPilot
      </span>
    </div>
  );
}
