// CSS phone mockup illustration — matches the Cronometer-style hero image
export default function PhoneIllustration() {
  return (
    <div className="relative flex justify-center items-center w-full" style={{ height: 320 }}>

      {/* Decorative dot grid background */}
      <div className="absolute inset-0 flex items-center justify-center opacity-20">
        <div
          style={{
            width: 340,
            height: 300,
            backgroundImage: 'radial-gradient(circle, #8B95A7 1.2px, transparent 1.2px)',
            backgroundSize: '18px 18px',
            borderRadius: 24,
          }}
        />
      </div>

      {/* Decorative arc rings (bottom-right) */}
      {[180, 140, 100, 60].map((size, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            bottom: -20,
            right: 10,
            width: size,
            height: size,
            borderRadius: '50%',
            border: '1.5px solid rgba(139,149,167,0.18)',
          }}
        />
      ))}

      {/* Phone frame */}
      <div
        className="relative z-10 flex flex-col overflow-hidden"
        style={{
          width: 195,
          height: 290,
          backgroundColor: '#0F1626',
          borderRadius: 28,
          border: '2.5px solid #2A3548',
          boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
        }}
      >
        {/* Phone top notch */}
        <div className="flex justify-center pt-2 pb-1">
          <div style={{ width: 40, height: 5, backgroundColor: '#2A3548', borderRadius: 4 }} />
        </div>

        {/* Macro progress bars */}
        <div className="px-3 pt-1 pb-2 space-y-1.5">
          {/* Protein bar */}
          <div style={{ height: 7, backgroundColor: '#1A2332', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ width: '72%', height: '100%', backgroundColor: '#4ECDC4', borderRadius: 4 }} />
          </div>
          {/* Carbs bar */}
          <div style={{ height: 7, backgroundColor: '#1A2332', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ width: '55%', height: '100%', backgroundColor: '#45B7D1', borderRadius: 4 }} />
          </div>
          {/* Fat bar */}
          <div style={{ height: 7, backgroundColor: '#1A2332', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ width: '40%', height: '100%', backgroundColor: '#96CEB4', borderRadius: 4 }} />
          </div>
          {/* Calories bar */}
          <div style={{ height: 7, backgroundColor: '#1A2332', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ width: '85%', height: '100%', backgroundColor: '#FF6B3D', borderRadius: 4 }} />
          </div>
        </div>

        {/* Food log rows */}
        <div className="flex-1 px-2 space-y-1.5">
          {[{ w: '80%' }, { w: '60%' }, { w: '70%' }].map((item, i) => (
            <div key={i} className="flex items-center gap-1.5" style={{ backgroundColor: '#1A2332', borderRadius: 8, padding: '5px 7px' }}>
              {/* Apple icon */}
              <div style={{ width: 16, height: 16, backgroundColor: '#FF6B3D', borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: 8, height: 8, backgroundColor: '#FF8C5A', borderRadius: '50%' }} />
              </div>
              {/* Text skeleton */}
              <div style={{ flex: 1 }}>
                <div style={{ height: 4, backgroundColor: '#2A3548', borderRadius: 3, width: item.w }} />
              </div>
              {/* Value */}
              <div style={{ width: 18, height: 4, backgroundColor: '#2A3548', borderRadius: 3 }} />
            </div>
          ))}
        </div>

        {/* Bottom nav */}
        <div className="flex items-center justify-around px-2 py-2" style={{ borderTop: '1px solid #1A2332' }}>
          {/* Nav icons */}
          {['♡', '☰', '', '◎', '⚙'].map((icon, i) => (
            i === 2 ? (
              <div key={i} style={{ width: 26, height: 26, backgroundColor: '#FF6B3D', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: 'white', fontSize: 14, lineHeight: 1 }}>+</span>
              </div>
            ) : (
              <span key={i} style={{ fontSize: 10, color: i === 1 ? '#FF6B3D' : '#4A5568' }}>{icon}</span>
            )
          ))}
        </div>
      </div>

      {/* Floating food log cards (left side) */}
      <div className="absolute z-20" style={{ left: 12, top: 60 }}>
        {[{ w: 100 }, { w: 80 }, { w: 90 }].map((card, i) => (
          <div
            key={i}
            className="flex items-center gap-1.5 mb-2"
            style={{
              backgroundColor: '#1A2332',
              borderRadius: 10,
              padding: '6px 10px',
              width: card.w + 30,
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              marginLeft: i * 4,
            }}
          >
            <div style={{ width: 14, height: 14, backgroundColor: '#FF6B3D', borderRadius: '50%', flexShrink: 0 }} />
            <div style={{ height: 4, backgroundColor: '#2A3548', borderRadius: 3, flex: 1 }} />
            <div style={{ width: 12, height: 4, backgroundColor: '#2A3548', borderRadius: 3 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
