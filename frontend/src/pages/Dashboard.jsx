import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Logo from '../components/Logo';

// ── Bottom nav items ──────────────────────────────────────────────────────────
function DiscoverIcon({ active }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="12" width="4" height="9" rx="1" fill={active ? '#FF6B3D' : '#4A5568'} />
      <rect x="10" y="7" width="4" height="14" rx="1" fill={active ? '#FF6B3D' : '#4A5568'} />
      <rect x="17" y="3" width="4" height="18" rx="1" fill={active ? '#FF6B3D' : '#4A5568'} />
    </svg>
  );
}
function DiaryIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="4" y="2" width="16" height="20" rx="2" stroke="#4A5568" strokeWidth="1.8" />
      <line x1="8" y1="8" x2="16" y2="8" stroke="#4A5568" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="8" y1="12" x2="16" y2="12" stroke="#4A5568" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="8" y1="16" x2="12" y2="16" stroke="#4A5568" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
function FoodsIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M12 2a7 7 0 0 0-7 7c0 3.87 3.13 7 7 7s7-3.13 7-7a7 7 0 0 0-7-7Z" stroke="#4A5568" strokeWidth="1.8" />
      <path d="M12 16v6M9 22h6" stroke="#4A5568" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function SettingsIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="3" stroke="#4A5568" strokeWidth="1.8" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" stroke="#4A5568" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ── Simple empty line chart ───────────────────────────────────────────────────
function EmptyLineChart() {
  const yLabels = [10, 8, 6, 4, 2, 0];
  const today = new Date();
  const xLabels = [-6, -3, 0].map((d) => {
    const dt = new Date(today);
    dt.setDate(today.getDate() + d);
    return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  });
  return (
    <div style={{ position: 'relative', padding: '8px 0 24px 28px' }}>
      {/* Y axis labels + grid lines */}
      {yLabels.map((v, i) => (
        <div key={v} style={{ display: 'flex', alignItems: 'center', marginBottom: i < yLabels.length - 1 ? 18 : 0 }}>
          <span style={{ position: 'absolute', left: 0, fontSize: 11, color: '#4A5568', width: 24, textAlign: 'right' }}>{v}</span>
          <div style={{ flex: 1, height: 1, backgroundColor: '#252F40', marginLeft: 8 }} />
        </div>
      ))}
      {/* X axis labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, paddingLeft: 8 }}>
        {xLabels.map((l) => (
          <span key={l} style={{ fontSize: 11, color: '#4A5568' }}>{l}</span>
        ))}
      </div>
      {/* Legend */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 12, paddingLeft: 8 }}>
        {[['#4ADE80', 'Protein'], ['#5FC9C0', 'Carbs'], ['#FF6B3D', 'Fat'], ['#FBBF24', 'Alcohol']].map(([color, label]) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 2.5, backgroundColor: color, borderRadius: 2 }} />
            <span style={{ fontSize: 12, color: '#8B95A7' }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Weight chart (single horizontal line at current weight) ───────────────────
function WeightChart({ weightKg }) {
  if (!weightKg) return <div style={{ height: 60 }} />;
  const w = Number(weightKg);
  return (
    <div style={{ padding: '12px 0 4px 40px', position: 'relative' }}>
      <span style={{ position: 'absolute', left: 0, top: 10, fontSize: 11, color: '#FF6B3D', fontWeight: 700 }}>
        {w.toFixed(1)}
      </span>
      <div style={{ height: 1.5, backgroundColor: '#FF6B3D', borderRadius: 2 }} />
    </div>
  );
}

// ── Section card ──────────────────────────────────────────────────────────────
function Card({ children, style }) {
  return (
    <div
      style={{
        backgroundColor: '#1A2332',
        borderRadius: 18,
        padding: '18px 16px',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ── Calories lollipop chart (SVG, no library) ─────────────────────────────────
function CaloriesChartSVG({ data }) {
  if (!data || data.length === 0) return (
    <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ color: '#4A5568', fontSize: 13 }}>No data for this period</span>
    </div>
  );
  const W = 300, H = 140, padL = 40, padR = 6, padT = 10, padB = 22;
  const cW = W - padL - padR, cH = H - padT - padB;
  const maxRaw = Math.max(...data.map(d => d.kcal), 1);
  const mag = Math.pow(10, Math.floor(Math.log10(maxRaw)));
  const maxVal = Math.ceil(maxRaw / (mag / 2)) * (mag / 2);
  const steps = 5;
  const yLabels = Array.from({ length: steps + 1 }, (_, i) => Math.round((maxVal / steps) * i));
  const n = data.length;
  const xPos = (i) => padL + (n === 1 ? cW / 2 : (i / (n - 1)) * cW);
  const yPos = (v) => padT + cH - (v / maxVal) * cH;
  const baseY = padT + cH;
  const fmtDate = (s) => { const d = new Date(s + 'T00:00:00'); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
  const xLabelIdx = [0, Math.floor(n / 2), n - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }}>
      {yLabels.map(v => (
        <g key={v}>
          <line x1={padL} y1={yPos(v)} x2={W - padR} y2={yPos(v)} stroke="#252F40" strokeWidth="1" />
          <text x={padL - 4} y={yPos(v) + 3.5} textAnchor="end" fontSize="8.5" fill="#4A5568">{v}</text>
        </g>
      ))}
      {data.map((d, i) => {
        if (d.kcal <= 0) return null;
        const x = xPos(i), vy = yPos(d.kcal);
        return (
          <g key={d.date}>
            <line x1={x} y1={baseY} x2={x} y2={vy} stroke="#5FC9C0" strokeWidth="2.5" />
            <circle cx={x} cy={vy}   r="4" fill="#FF6B3D" />
            <circle cx={x} cy={baseY} r="3" fill="#4ADE80" />
          </g>
        );
      })}
      {xLabelIdx.map(i => (
        <text key={i} x={xPos(i)} y={H - 4} textAnchor="middle" fontSize="8.5" fill="#4A5568">{fmtDate(data[i].date)}</text>
      ))}
    </svg>
  );
}

// ── Weight flat-line chart (SVG) ──────────────────────────────────────────────
function WeightChartFull({ weightKg, startDate, endDate }) {
  const w = parseFloat(weightKg) || 0;
  if (!w) return (
    <div style={{ height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ color: '#4A5568', fontSize: 13 }}>No weight data</span>
    </div>
  );
  const W = 300, H = 160, padL = 40, padR = 6, padT = 10, padB = 22;
  const cH = H - padT - padB;
  const step = Math.max(0.1, Math.round(w * 0.005 * 10) / 10);
  const levels = [-2, -1, 0, 1, 2].map(i => Math.round((w + i * step) * 10) / 10);
  const minY = levels[0], maxY = levels[4];
  const yPos = (v) => padT + cH - ((v - minY) / (maxY - minY)) * cH;
  const weightY = yPos(w);
  const fmtDate = (s) => new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', display: 'block' }}>
      {levels.map(v => (
        <g key={v}>
          <line x1={padL} y1={yPos(v)} x2={W - padR} y2={yPos(v)} stroke="#252F40" strokeWidth="1" />
          <text x={padL - 4} y={yPos(v) + 3.5} textAnchor="end" fontSize="8.5" fill={Math.abs(v - w) < 0.01 ? '#FF6B3D' : '#4A5568'}>{v.toFixed(1)}</text>
        </g>
      ))}
      <line x1={padL} y1={weightY} x2={W - padR} y2={weightY} stroke="#FF6B3D" strokeWidth="2" />
      <circle cx={padL}     cy={weightY} r="4" fill="#FF6B3D" />
      <circle cx={W - padR} cy={weightY} r="4" fill="#FF6B3D" />
      {startDate && <text x={padL}     y={H - 4} textAnchor="start"  fontSize="8.5" fill="#4A5568">{fmtDate(startDate)}</text>}
      {endDate   && <text x={W - padR} y={H - 4} textAnchor="end"    fontSize="8.5" fill="#4A5568">{fmtDate(endDate)}</text>}
    </svg>
  );
}



// ── Compute daily macro targets from profile (same logic as Diary) ────────────
function calcDashboardTargets(profile) {
  if (!profile) return { energy: 2000, protein: 120, carbs: 225, fat: 67 };
  const w   = parseFloat(profile.weight_kg)  || 70;
  const h   = parseFloat(profile.height_cm)  || 170;
  const age = profile.date_of_birth
    ? Math.floor((Date.now() - new Date(profile.date_of_birth)) / (365.25 * 24 * 3600 * 1000))
    : 25;
  const isMale = (profile.gender || 'male') === 'male';
  const bmr    = isMale ? 10*w + 6.25*h - 5*age + 5 : 10*w + 6.25*h - 5*age - 161;
  const mult   = { none:1.2, sedentary:1.375, light:1.55, moderate:1.725, very:1.9 }[profile.activity_level] || 1.55;
  const energy = Math.round(bmr * mult);
  return {
    bmr: Math.round(bmr),
    energy,
    protein: Math.round(w * 1.6),
    carbs:   Math.round((energy * 0.45) / 4),
    fat:     Math.round((energy * 0.30) / 9),
  };
}

// ── Report: SVG segmented donut ───────────────────────────────────────────────
function ReportDonut({ segments, centerVal, centerLabel }) {
  const R = 48, SW = 11;
  const C = 2 * Math.PI * R;
  // build geometry via reduce — avoids mutable `let` inside render
  const computed = segments.reduce(({ cum, items }, seg) => {
    const dashLen = (seg.pct / 100) * C;
    const offset  = C * (0.25 - cum / 100);
    return { cum: cum + seg.pct, items: [...items, { ...seg, dashLen, offset }] };
  }, { cum: 0, items: [] }).items;
  return (
    <svg width="116" height="116" viewBox="0 0 116 116">
      <circle cx="58" cy="58" r={R} fill="none" stroke="#252F40" strokeWidth={SW} />
      {computed.map((seg, i) => {
        if (seg.dashLen <= 0) return null;
        return (
          <circle key={i} cx="58" cy="58" r={R} fill="none"
            stroke={seg.color} strokeWidth={SW}
            strokeDasharray={`${seg.dashLen} ${C}`}
            strokeDashoffset={seg.offset}
          />
        );
      })}
      <text x="58" y="53" textAnchor="middle" fontSize="17" fontWeight="700" fill="white">{centerVal}</text>
      <text x="58" y="68" textAnchor="middle" fontSize="10" fill="#8B95A7">{centerLabel}</text>
    </svg>
  );
}

// ── Report: nutrient progress row ─────────────────────────────────────────────
function ReportNutrientRow({ label, value, target, unit, color }) {
  const pct = target > 0 ? Math.min(Math.round((value / target) * 100), 100) : 0;
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>
          {label}&nbsp;<span style={{ color: '#8B95A7', fontWeight: 400 }}>- {value.toFixed(1)} / {target} {unit}</span>
        </span>
        <span style={{ color: '#8B95A7', fontSize: 13 }}>{pct}%</span>
      </div>
      <div style={{ height: 4, backgroundColor: '#252F40', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, backgroundColor: color || '#5FC9C0', borderRadius: 2 }} />
      </div>
    </div>
  );
}

// ── Full Report tab ───────────────────────────────────────────────────────────
function ReportTab({ summary, profile, range, onOpenRangePicker }) {
  const [summaryOpen, setSummaryOpen] = useState(false);

  const targets = calcDashboardTargets(profile);
  const a = summary || {};
  const avgKcal    = a.avgKcal    || 0;
  const avgProtein = a.avgProtein || 0;
  const avgCarbs   = a.avgCarbs   || 0;
  const avgFat     = a.avgFat     || 0;
  const avgFiber   = a.avgFiber   || 0;
  const avgIron    = a.avgIron    || 0;
  const avgCalcium = a.avgCalcium || 0;
  const avgVitA    = a.avgVitaminA  || 0;
  const avgVitC    = a.avgVitaminC  || 0;
  const avgB12     = a.avgVitaminB12 || 0;
  const avgFolate  = a.avgFolate  || 0;
  const avgPotassium = a.avgPotassium || 0;

  // Consumed macro split
  const pKcal = Math.round(avgProtein * 4);
  const cKcal = Math.round(avgCarbs * 4);
  const fKcal = Math.round(avgFat * 9);
  const totalMacroKcal = pKcal + cKcal + fKcal || 1;
  const proteinPct = Math.round(pKcal / totalMacroKcal * 100);
  const carbsPct   = Math.round(cKcal / totalMacroKcal * 100);
  const fatPct     = Math.max(0, 100 - proteinPct - carbsPct);

  // Expenditure
  const tdee = targets.energy;
  const bmr  = targets.bmr;
  const activityKcal = tdee - bmr;
  const bmrPct = Math.round(bmr / (tdee || 1) * 100);
  const actPct = 100 - bmrPct;

  // Budget / Deficit
  const deficit = Math.round(tdee - avgKcal);

  // Date range label
  const DAYS_MAP = { '7d': 7, '14d': 14, '28d': 28, '1m': 30, '3m': 90, '6m': 180, '1y': 365 };
  const days = DAYS_MAP[range] || 7;
  const endD  = new Date();
  const startD = new Date(); startD.setDate(endD.getDate() - days + 1);
  const fmt = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const dateLabel = `${fmt(startD)} – ${fmt(endD)}`;

  const macroRow = (dot, label, kcal, pct) => (
    <div key={label} style={{ display: 'flex', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #1A2332' }}>
      <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: dot, flexShrink: 0, marginRight: 10 }} />
      <span style={{ color: '#fff', fontSize: 14, flex: 1 }}>{label}</span>
      <span style={{ color: '#8B95A7', fontSize: 14, marginRight: 14 }}>{kcal} kcal</span>
      <span style={{ color: '#8B95A7', fontSize: 14, width: 34, textAlign: 'right' }}>{pct}%</span>
    </div>
  );

  return (
    <>
      {/* Date range header */}
      <button type="button" onClick={onOpenRangePicker}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px 0 10px', display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ color: '#5FC9C0', fontSize: 14, fontWeight: 700 }}>Daily Average for {dateLabel}</span>
        <span style={{ color: '#5FC9C0', fontSize: 16 }}>›</span>
      </button>

      {/* Consumed */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>Consumed</span>
          <ReportDonut
            segments={[{ color: '#4ADE80', pct: proteinPct }, { color: '#5FC9C0', pct: carbsPct }, { color: '#F87171', pct: fatPct }]}
            centerVal={Math.round(avgKcal)} centerLabel="kcal"
          />
        </div>
        <div style={{ borderTop: '1px solid #252F40' }}>
          {macroRow('#4ADE80', 'Protein', pKcal, proteinPct)}
          {macroRow('#5FC9C0', 'Carbs',   cKcal, carbsPct)}
          {macroRow('#F87171', 'Fat',     fKcal, fatPct)}
        </div>
      </Card>

      {/* Expenditure */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>Expenditure</span>
          <ReportDonut
            segments={[{ color: '#A78BFA', pct: bmrPct }, { color: '#5FC9C0', pct: actPct }]}
            centerVal={tdee} centerLabel="kcal"
          />
        </div>
        <div style={{ borderTop: '1px solid #252F40' }}>
          {macroRow('#A78BFA', 'BMR', bmr, bmrPct)}
          {macroRow('#5FC9C0', 'Baseline Activity', activityKcal, actPct)}
          <div style={{ display: 'flex', alignItems: 'center', padding: '10px 0' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#FBBF24', flexShrink: 0, marginRight: 10 }} />
            <span style={{ color: '#fff', fontSize: 14, flex: 1 }}>Exercise</span>
            <span style={{ color: '#8B95A7', fontSize: 13 }}>Added when logged</span>
          </div>
        </div>
      </Card>

      {/* Budget */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>Budget</span>
          <ReportDonut
            segments={[{ color: '#4A5568', pct: 98 }, { color: '#fff', pct: 2 }]}
            centerVal={deficit} centerLabel="kcal"
          />
        </div>
        <div style={{ borderTop: '1px solid #252F40' }}>
          {[['Expenditure', tdee], ['Consumed', `- ${Math.round(avgKcal)}`], ['Deficit', deficit]].map(([label, val]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #1A2332' }}>
              <span style={{ color: '#fff', fontSize: 14 }}>{label}</span>
              <span style={{ color: '#8B95A7', fontSize: 14 }}>{val} kcal</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Macronutrient Targets */}
      <Card>
        <p style={{ color: '#fff', fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Macronutrient Targets</p>
        <ReportNutrientRow label="Energy"    value={avgKcal}    target={tdee}          unit="kcal" color="#5FC9C0" />
        <ReportNutrientRow label="Protein"   value={avgProtein} target={targets.protein} unit="g"  color="#4ADE80" />
        <ReportNutrientRow label="Net Carbs" value={avgCarbs}   target={targets.carbs}  unit="g"   color="#5FC9C0" />
        <ReportNutrientRow label="Fat"       value={avgFat}     target={targets.fat}    unit="g"   color="#F87171" />
      </Card>

      {/* Highlighted Targets */}
      <Card>
        <p style={{ color: '#fff', fontWeight: 700, fontSize: 16, marginBottom: 14 }}>Highlighted Targets</p>
        <div style={{ display: 'flex', gap: 14 }}>
          <div style={{ flex: 1 }}>
            {[['Fiber', avgFiber, 28], ['Iron', avgIron, 18], ['Calcium', avgCalcium, 1000], ['Vitamin A', avgVitA, 900]].map(([label, val, tgt]) => {
              const pct = tgt > 0 ? Math.min(Math.round((val / tgt) * 100), 100) : 0;
              return (
                <div key={label} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ color: '#fff', fontSize: 12 }}>{label}</span>
                    <span style={{ color: '#8B95A7', fontSize: 12 }}>{pct}%</span>
                  </div>
                  <div style={{ height: 4, backgroundColor: '#252F40', borderRadius: 2 }}>
                    <div style={{ height: '100%', width: `${pct}%`, backgroundColor: '#5FC9C0', borderRadius: 2 }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ flex: 1 }}>
            {[['Vitamin C', avgVitC, 90], ['B12 (Cobalamin)', avgB12, 2.4], ['Folate', avgFolate, 400], ['Potassium', avgPotassium, 3500]].map(([label, val, tgt]) => {
              const pct = tgt > 0 ? Math.min(Math.round((val / tgt) * 100), 100) : 0;
              return (
                <div key={label} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ color: '#fff', fontSize: 12 }}>{label}</span>
                    <span style={{ color: '#8B95A7', fontSize: 12 }}>{pct}%</span>
                  </div>
                  <div style={{ height: 4, backgroundColor: '#252F40', borderRadius: 2 }}>
                    <div style={{ height: '100%', width: `${pct}%`, backgroundColor: '#5FC9C0', borderRadius: 2 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Complete Nutrient Summary */}
      <Card>
        <button type="button" onClick={() => setSummaryOpen(v => !v)}
          style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', marginBottom: summaryOpen ? 16 : 0 }}>
          <span style={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>Complete Nutrient Summary</span>
          <span style={{ color: '#8B95A7', fontSize: 16, transform: summaryOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }}>∧</span>
        </button>
        {summaryOpen && (
          <>
            <p style={{ color: '#8B95A7', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', marginBottom: 12 }}>GENERAL</p>
            <ReportNutrientRow label="Energy (Consumed)" value={avgKcal}    target={tdee}          unit="kcal" />
            <ReportNutrientRow label="Carbohydrates"     value={avgCarbs}   target={targets.carbs}  unit="g" />
            <ReportNutrientRow label="Fat"               value={avgFat}     target={targets.fat}    unit="g" />
            <ReportNutrientRow label="Protein"           value={avgProtein} target={targets.protein} unit="g" />
            <ReportNutrientRow label="Fiber"             value={avgFiber}   target={28}             unit="g" />

            <p style={{ color: '#8B95A7', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', margin: '16px 0 12px' }}>VITAMINS</p>
            <ReportNutrientRow label="Vitamin A"         value={avgVitA}   target={900}  unit="μg" />
            <ReportNutrientRow label="Vitamin C"         value={avgVitC}   target={90}   unit="mg" />
            <ReportNutrientRow label="B12 (Cobalamin)"   value={avgB12}    target={2.4}  unit="μg" />
            <ReportNutrientRow label="Folate"            value={avgFolate} target={400}  unit="μg" />

            <p style={{ color: '#8B95A7', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', margin: '16px 0 12px' }}>MINERALS</p>
            <ReportNutrientRow label="Iron"              value={avgIron}      target={18}   unit="mg" />
            <ReportNutrientRow label="Calcium"           value={avgCalcium}   target={1000} unit="mg" />
            <ReportNutrientRow label="Potassium"         value={avgPotassium} target={3500} unit="mg" />
          </>
        )}
      </Card>
    </>
  );
}

// ── Consumed Average range options ───────────────────────────────────────────
const RANGES = [
  { value: '7d',     label: 'Last 7 Days' },
  { value: '14d',    label: 'Last 2 Weeks' },
  { value: '21d',    label: 'Last 3 Weeks' },
  { value: '28d',    label: 'Last 4 Weeks' },
  { value: '56d',    label: 'Last 8 Weeks' },
  { value: '1m',     label: 'Last Month' },
  { value: '3m',     label: 'Last 3 Months' },
  { value: '6m',     label: 'Last 6 Months' },
  { value: '1y',     label: 'Last Year' },
  { value: 'all',    label: 'All Time' },
  { value: 'custom', label: 'Custom' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
  });
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('Dashboard');

  // Consumed Average
  const [range, setRange] = useState('7d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [summary, setSummary] = useState(undefined); // undefined=loading, null=no data
  const [showRangePicker, setShowRangePicker] = useState(false);
  const [showRemaining, setShowRemaining] = useState(false);

  // Charts tab
  const [chartRange, setChartRange] = useState('7d');
  const [chartData, setChartData] = useState(null); // null=loading, []=no data

  // Snaps tab
  const [snaps, setSnaps] = useState(null); // null=loading
  const [showAddSnap, setShowAddSnap] = useState(false);
  const [snapMenuId, setSnapMenuId] = useState(null);
  const [snapForm, setSnapForm] = useState({ date: new Date().toISOString().slice(0, 10), weight_kg: '', notes: '', photo_data: '' });

  // Add action sheet (+ button)
  const [showAddSheet, setShowAddSheet] = useState(false);

  useEffect(() => {
    api.get('/auth/me')
      .then(({ data }) => { setUser(data.user); })
      .catch(() => { localStorage.clear(); navigate('/login'); });

    api.get('/profile')
      .then(({ data }) => setProfile(data.profile))
      .catch(() => {});
  }, [navigate]);

  // Fetch consumed average whenever range changes
  useEffect(() => {
    if (range === 'custom' && (!customStart || !customEnd)) return;
    const params = { range };
    if (range === 'custom') { params.startDate = customStart; params.endDate = customEnd; }
    api.get('/food-logs/summary', { params })
      .then(({ data }) => setSummary(data.data))
      .catch(() => setSummary(null));
  }, [range, customStart, customEnd]);

  // Fetch daily chart data when Charts tab is active
  useEffect(() => {
    if (activeTab !== 'Charts') return;
    api.get('/food-logs/daily', { params: { range: chartRange } })
      .then(({ data }) => setChartData(data.data || []))
      .catch(() => setChartData([]));
  }, [activeTab, chartRange]);

  // Fetch snapshots when Snaps tab is opened
  useEffect(() => {
    if (activeTab !== 'Snaps') return;
    api.get('/snapshots')
      .then(({ data }) => setSnaps(data.data || []))
      .catch(() => setSnaps([]));
  }, [activeTab]);

  const logout = () => { localStorage.clear(); navigate('/login'); };

  const tabs = ['Dashboard', 'Charts', 'Report', 'Snaps'];


  return (
    <div
      style={{
        backgroundColor: '#0F1626',
        minHeight: '100vh',
        fontFamily: 'Inter, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        maxWidth: 430,
        margin: '0 auto',
        position: 'relative',
      }}
    >
      {/* ── Sticky header ── */}
      <div
        style={{
          backgroundColor: '#0F1626',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          padding: '14px 16px 0',
        }}
      >
        {/* Logo row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Logo />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Announcement bell */}
            <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, position: 'relative' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {/* Notification dot */}
              <span style={{ position: 'absolute', top: 0, right: 0, width: 7, height: 7, borderRadius: '50%', backgroundColor: '#FF6B3D', border: '1.5px solid #0F1626' }} />
            </button>
            {/* Settings */}
            <button
              type="button"
              onClick={logout}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
              title="Settings / Logout"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="3" stroke="#8B95A7" strokeWidth="1.8" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" stroke="#8B95A7" strokeWidth="1.8" />
              </svg>
            </button>
          </div>
        </div>

        {/* Tab bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 0,
            backgroundColor: '#1A2332',
            borderRadius: 12,
            padding: '4px 6px',
            marginBottom: 4,
          }}
        >
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              style={{
                flex: 1,
                padding: '8px 4px',
                borderRadius: 8,
                border: 'none',
                fontSize: 13,
                fontWeight: activeTab === tab ? 700 : 500,
                backgroundColor: activeTab === tab ? '#fff' : 'transparent',
                color: activeTab === tab ? '#0F1626' : '#8B95A7',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ── Scrollable content ── */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px 12px 100px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        {/* ── Dashboard tab ── */}
        {activeTab === 'Dashboard' && (<>
        {/* Report Summary */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <span className="font-bold text-white" style={{ fontSize: 16 }}>Report Summary</span>
            <button type="button" onClick={() => setShowRangePicker(true)}
              style={{ color: '#5FC9C0', fontSize: 13, fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer' }}>
              EDIT
            </button>
          </div>
          <div style={{ backgroundColor: '#252F40', borderRadius: 12, padding: '14px 14px' }}>
            {/* Header row: label + swap button */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <p style={{ color: '#8B95A7', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', margin: 0 }}>
                {showRemaining ? 'REMAINING AVERAGE' : 'CONSUMED AVERAGE'}
              </p>
              <button
                type="button"
                onClick={() => setShowRemaining(v => !v)}
                title={showRemaining ? 'Show consumed' : 'Show remaining'}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: showRemaining ? '#5FC9C0' : '#8B95A7', display: 'flex' }}
              >
                {/* Swap / crisscross arrows icon */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 16V4m0 0L3 8m4-4l4 4" />
                  <path d="M17 8v12m0 0l4-4m-4 4l-4-4" />
                </svg>
              </button>
            </div>
            {/* kcal + range selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              {summary === undefined ? (
                <div style={{ height: 28, width: 100, backgroundColor: '#1A2332', borderRadius: 6 }} />
              ) : (() => {
                const targets = calcDashboardTargets(profile);
                const displayKcal = showRemaining && summary
                  ? Math.max(0, targets.energy - summary.avgKcal).toFixed(1)
                  : (summary ? summary.avgKcal.toFixed(1) : '0');
                return (
                  <span className="font-bold text-white" style={{ fontSize: 26, lineHeight: 1 }}>
                    {displayKcal} kcal
                  </span>
                );
              })()}
              <button type="button" onClick={() => setShowRangePicker(true)}
                style={{ display: 'flex', alignItems: 'center', gap: 3, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                <span style={{ color: '#8B95A7', fontSize: 13 }}>
                  {RANGES.find(r => r.value === range)?.label || 'Last 7 Days'}
                </span>
                <svg width="12" height="12" viewBox="0 0 20 20" fill="#8B95A7">
                  <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            {/* Macro rows */}
            <div style={{ backgroundColor: '#1A2332', borderRadius: 10, overflow: 'hidden', marginBottom: 14 }}>
              {summary ? (() => {
                const targets = calcDashboardTargets(profile);
                const pKcal = showRemaining ? Math.max(0, Math.round((targets.protein - summary.avgProtein) * 4)) : Math.round(summary.avgProtein * 4);
                const cKcal = showRemaining ? Math.max(0, Math.round((targets.carbs   - summary.avgCarbs)   * 4)) : Math.round(summary.avgCarbs   * 4);
                const fKcal = showRemaining ? Math.max(0, Math.round((targets.fat     - summary.avgFat)     * 9)) : Math.round(summary.avgFat     * 9);
                const pG    = showRemaining ? Math.max(0, targets.protein - summary.avgProtein) : summary.avgProtein;
                const cG    = showRemaining ? Math.max(0, targets.carbs   - summary.avgCarbs)   : summary.avgCarbs;
                const fG    = showRemaining ? Math.max(0, targets.fat     - summary.avgFat)     : summary.avgFat;
                const total = pKcal + cKcal + fKcal || 1;
                return [
                  { dot: '#4ADE80', label: 'Protein', kcal: pKcal, g: pG, pct: Math.round(pKcal / total * 100) },
                  { dot: '#5FC9C0', label: 'Carbs',   kcal: cKcal, g: cG, pct: Math.round(cKcal / total * 100) },
                  { dot: '#F87171', label: 'Fat',     kcal: fKcal, g: fG, pct: Math.round(fKcal / total * 100) },
                ].map((m, i, arr) => (
                  <div key={m.label} style={{
                    display: 'flex', alignItems: 'center', padding: '11px 14px',
                    borderBottom: i < arr.length - 1 ? '1px solid #252F40' : 'none',
                  }}>
                    <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: m.dot, flexShrink: 0, marginRight: 10 }} />
                    <span style={{ color: '#fff', fontSize: 13, flex: 1 }}>
                      {m.label}&nbsp;&nbsp;
                      <span style={{ color: '#8B95A7' }}>{m.kcal} kcal - {m.g.toFixed(1)} g</span>
                    </span>
                    <span style={{ color: '#8B95A7', fontSize: 13 }}>{m.pct}%</span>
                  </div>
                ));
              })() : (
                <div style={{ padding: '12px 14px' }}>
                  <p style={{ color: '#8B95A7', fontSize: 13, lineHeight: 1.6 }}>
                    Averages for consumed macros will appear here once enough data has been logged.
                  </p>
                </div>
              )}
            </div>
            <p style={{ color: '#5FC9C0', fontSize: 13, fontWeight: 700, textAlign: 'center', cursor: 'pointer', letterSpacing: '0.06em' }}>
              VIEW FULL REPORT
            </p>
          </div>
        </Card>

        {/* Your Streaks */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <span className="font-bold text-white" style={{ fontSize: 16 }}>Your Streaks</span>
            <span style={{ color: '#8B95A7', fontSize: 18 }}>›</span>
          </div>
          <div
            style={{
              backgroundColor: '#252F40',
              borderRadius: 12,
              padding: '24px 16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              position: 'relative',
            }}
          >
            {/* share icon */}
            <svg
              width="18" height="18" viewBox="0 0 24 24" fill="none"
              style={{ position: 'absolute', top: 12, right: 12, cursor: 'pointer' }}
            >
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" />
              <polyline points="16 6 12 2 8 6" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="12" y1="2" x2="12" y2="15" stroke="#8B95A7" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            {/* Calendar icon */}
            <div
              style={{
                width: 52, height: 52, borderRadius: '50%',
                backgroundColor: 'rgba(95, 201, 192, 0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="4" width="18" height="18" rx="2" stroke="#5FC9C0" strokeWidth="1.8" />
                <line x1="16" y1="2" x2="16" y2="6" stroke="#5FC9C0" strokeWidth="1.8" strokeLinecap="round" />
                <line x1="8" y1="2" x2="8" y2="6" stroke="#5FC9C0" strokeWidth="1.8" strokeLinecap="round" />
                <line x1="3" y1="10" x2="21" y2="10" stroke="#5FC9C0" strokeWidth="1.8" />
                <rect x="7" y="14" width="3" height="3" rx="0.5" fill="#5FC9C0" />
              </svg>
            </div>
            <p className="font-bold text-white" style={{ fontSize: 36, lineHeight: 1 }}>0</p>
            <p style={{ color: '#8B95A7', fontSize: 14 }}>day streak</p>
            <p style={{ color: '#8B95A7', fontSize: 13 }}>Start logging to begin your streak!</p>
          </div>
        </Card>

        {/* Energy History */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="font-bold text-white" style={{ fontSize: 16 }}>Energy History (kcal)</span>
            <span style={{ color: '#8B95A7', fontSize: 18 }}>›</span>
          </div>
          <EmptyLineChart />
        </Card>

        {/* Weight Change */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="font-bold text-white" style={{ fontSize: 16 }}>
              Weight Change: {profile?.weight_kg ? `${Number(profile.weight_kg).toFixed(1)} kg` : '0.0 kg'}
            </span>
            <span style={{ color: '#8B95A7', fontSize: 18 }}>›</span>
          </div>
          <WeightChart weightKg={profile?.weight_kg} />
        </Card>

        {/* Welcome / quick-start card */}
        <Card style={{ backgroundColor: '#1A2E2B' }}>
          <p className="font-bold text-white" style={{ fontSize: 16, marginBottom: 8 }}>
            Welcome, {user?.name?.split(' ')[0] || 'Athlete'}! 👋
          </p>
          <p style={{ color: '#8B95A7', fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>
            Your profile is set up. Start logging your workouts and meals to see your stats here.
          </p>
          <button
            type="button"
            style={{
              width: '100%',
              backgroundColor: '#fff',
              color: '#0F1626',
              border: 'none',
              borderRadius: 99,
              height: 46,
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: '0.1em',
              cursor: 'pointer',
            }}
          >
            LOG A WORKOUT
          </button>
        </Card>
        </>)}

        {/* ── Charts tab ── */}
        {activeTab === 'Charts' && (() => {
          const CHART_RANGES = [
            { value: '7d', label: 'Last 7 Days' }, { value: '14d', label: 'Last 2 Weeks' },
            { value: '28d', label: 'Last 4 Weeks' }, { value: '1m', label: 'Last Month' },
            { value: '3m', label: 'Last 3 Months' }, { value: '6m', label: 'Last 6 Months' },
            { value: '1y', label: 'Last Year' },
          ];
          const startDate = chartData?.[0]?.date;
          const endDate   = chartData?.at(-1)?.date;
          const fmtFull = (s) => s ? new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
          return (
            <>
              {/* Manage / Add row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#5FC9C0', fontSize: 12, fontWeight: 700, letterSpacing: '0.07em', padding: 0 }}>
                  MANAGE CHARTS &nbsp;›
                </button>
                <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#5FC9C0', fontSize: 12, fontWeight: 700, letterSpacing: '0.07em', padding: 0 }}>
                  + ADD CHART
                </button>
              </div>

              {/* Range pills */}
              <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
                {CHART_RANGES.map(r => (
                  <button key={r.value} type="button"
                    onClick={() => setChartRange(r.value)}
                    style={{
                      flexShrink: 0, padding: '5px 12px', borderRadius: 99, border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 600,
                      backgroundColor: chartRange === r.value ? '#5FC9C0' : '#1A2332',
                      color: chartRange === r.value ? '#0F1626' : '#8B95A7',
                    }}>
                    {r.label}
                  </button>
                ))}
              </div>

              {/* Calories Consumed chart */}
              <Card>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span className="font-bold text-white" style={{ fontSize: 15 }}>Calories Consumed (kcals)</span>
                  <span style={{ color: '#8B95A7', fontSize: 18 }}>›</span>
                </div>
                {chartData === null
                  ? <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ color: '#4A5568' }}>Loading…</span></div>
                  : <CaloriesChartSVG data={chartData} />
                }
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 12 }}>
                  {[['#4ADE80','Protein'],['#5FC9C0','Carbs'],['#FF6B3D','Fat'],['#FBBF24','Alcohol']].map(([color, label]) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 16, height: 2.5, backgroundColor: color, borderRadius: 2 }} />
                      <span style={{ fontSize: 12, color: '#8B95A7' }}>{label}</span>
                    </div>
                  ))}
                </div>
                {startDate && <p style={{ color: '#8B95A7', fontSize: 12, marginTop: 10 }}>{fmtFull(startDate)} – {fmtFull(endDate)}</p>}
              </Card>

              {/* Weight chart */}
              <Card>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span className="font-bold text-white" style={{ fontSize: 15 }}>Weight</span>
                  <span style={{ color: '#8B95A7', fontSize: 18 }}>›</span>
                </div>
                <WeightChartFull weightKg={profile?.weight_kg} startDate={startDate} endDate={endDate} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 16, height: 2.5, backgroundColor: '#FF6B3D', borderRadius: 2 }} />
                    <span style={{ fontSize: 12, color: '#8B95A7' }}>Weight (kg)</span>
                  </div>
                  <span style={{ fontSize: 12, color: '#8B95A7', paddingLeft: 24 }}>Fasting</span>
                </div>
                {startDate && <p style={{ color: '#8B95A7', fontSize: 12, marginTop: 10 }}>{fmtFull(startDate)} – {fmtFull(endDate)}</p>}
              </Card>
            </>
          );
        })()}

        {/* ── Report tab ── */}
        {activeTab === 'Report' && (
          <ReportTab summary={summary} profile={profile} range={range} onOpenRangePicker={() => setShowRangePicker(true)} />
        )}

        {/* ── Snaps tab ── */}
        {activeTab === 'Snaps' && (
          <>
            {/* Add Snapshot button */}
            <button
              type="button"
              onClick={() => {
                setSnapForm({ date: new Date().toISOString().slice(0, 10), weight_kg: '', notes: '', photo_data: '' });
                setShowAddSnap(true);
              }}
              style={{
                width: '100%', padding: '16px 0', borderRadius: 99, border: 'none', cursor: 'pointer',
                backgroundColor: '#E8EAF0', color: '#0F1626', fontWeight: 800, fontSize: 15,
                letterSpacing: '0.08em', marginBottom: 18,
              }}
            >
              ADD SNAPSHOT
            </button>

            {/* Snapshot cards */}
            {snaps === null && (
              <div style={{ textAlign: 'center', color: '#4A5568', paddingTop: 40 }}>Loading…</div>
            )}
            {snaps !== null && snaps.length === 0 && (
              <div style={{ textAlign: 'center', color: '#4A5568', paddingTop: 40 }}>
                No snapshots yet. Tap ADD SNAPSHOT to get started.
              </div>
            )}
            {snaps !== null && snaps.map(snap => {
              const snapDate = new Date(snap.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
              const bmi = (profile?.weight_kg && profile?.height_cm)
                ? (parseFloat(snap.weight_kg || profile.weight_kg) / Math.pow(parseFloat(profile.height_cm) / 100, 2)).toFixed(0)
                : null;
              const age = profile?.birthday
                ? Math.floor((new Date() - new Date(profile.birthday)) / (365.25 * 24 * 3600 * 1000))
                : null;
              return (
                <div key={snap.id} style={{ backgroundColor: '#1A2332', borderRadius: 18, padding: '16px 16px 20px', marginBottom: 16, position: 'relative' }}>
                  {/* Date + menu */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <span style={{ color: '#fff', fontWeight: 700, fontSize: 15 }}>{snapDate}</span>
                    <div style={{ position: 'relative' }}>
                      <button
                        type="button"
                        onClick={() => setSnapMenuId(snapMenuId === snap.id ? null : snap.id)}
                        style={{ background: 'none', border: '1.5px solid #4A5568', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', color: '#8B95A7', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >⋯</button>
                      {snapMenuId === snap.id && (
                        <div style={{ position: 'absolute', right: 0, top: 36, backgroundColor: '#252F40', borderRadius: 12, border: '1px solid #3A4555', zIndex: 30, minWidth: 120, boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.delete(`/snapshots/${snap.id}`);
                              setSnaps(prev => (prev || []).filter(s => s.id !== snap.id));
                              setSnapMenuId(null);
                            }}
                            style={{ width: '100%', padding: '12px 16px', background: 'none', border: 'none', cursor: 'pointer', color: '#F87171', fontSize: 14, textAlign: 'left', borderRadius: 12 }}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Photo */}
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                    <img
                      src={snap.photo_data}
                      alt="snapshot"
                      style={{ width: 220, height: 260, objectFit: 'cover', borderRadius: 4, border: '2px solid #3A4555' }}
                    />
                  </div>

                  {/* Stats */}
                  <div style={{ textAlign: 'right' }}>
                    {age !== null && <p style={{ color: '#fff', fontSize: 14, margin: '2px 0' }}>Age: {age}</p>}
                    <p style={{ color: '#fff', fontSize: 14, margin: '2px 0' }}>Weight: {snap.weight_kg || profile?.weight_kg || '—'} kg</p>
                    {bmi && <p style={{ color: '#fff', fontSize: 14, margin: '2px 0' }}>BMI: {bmi}</p>}
                    {snap.notes ? <p style={{ color: '#8B95A7', fontSize: 13, marginTop: 6 }}>{snap.notes}</p> : null}
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* ── Add Action Sheet (+ button) ── */}
      {showAddSheet && (
        <div
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.65)', zIndex: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
          onClick={() => setShowAddSheet(false)}
        >
          <div onClick={e => e.stopPropagation()}
            style={{ backgroundColor: '#1A2332', borderRadius: '24px 24px 0 0', padding: '20px 24px 44px', width: '100%', maxWidth: 430 }}>
            {/* Handle */}
            <div style={{ width: 36, height: 4, backgroundColor: '#4A5568', borderRadius: 2, margin: '0 auto 24px' }} />

            {/* Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '28px 12px' }}>
              {[
                {
                  label: 'Add Food', bg: '#C0390C',
                  icon: (
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <path d="M12 2C8 2 5 6 5 10c0 5 4 10 7 12 3-2 7-7 7-12 0-4-3-8-7-8z" fill="#FF6B3D" />
                      <circle cx="12" cy="9" r="2.5" fill="#fff" opacity="0.4" />
                      <path d="M12 2v3" stroke="#4ADE80" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  ),
                  action: () => { setShowAddSheet(false); navigate('/diary'); },
                },
                {
                  label: 'Quick Scan', bg: '#2E3A4E',
                  icon: (
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <rect x="3" y="7" width="2" height="10" rx="1" fill="white" />
                      <rect x="7" y="5" width="1.5" height="14" rx="0.75" fill="white" />
                      <rect x="10" y="7" width="2.5" height="10" rx="1" fill="white" />
                      <rect x="14" y="5" width="1.5" height="14" rx="0.75" fill="white" />
                      <rect x="17" y="7" width="2" height="10" rx="1" fill="white" />
                      <path d="M2 4h4M2 20h4M18 4h4M18 20h4" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  ),
                  action: () => { setShowAddSheet(false); navigate('/diary'); },
                },
                {
                  label: 'Body Stats', bg: '#2E3A4E',
                  icon: (
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <path d="M12 21C12 21 4 13.5 4 8.5a5 5 0 0 1 8-4 5 5 0 0 1 8 4c0 5-8 12.5-8 12.5z" fill="#F472B6" />
                      <path d="M2 12h3l2-4 3 8 2-5 2 3h4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ),
                  action: () => { setShowAddSheet(false); navigate('/profile'); },
                },
                {
                  label: 'Mind Notes', bg: '#2E3A4E',
                  icon: (
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <rect x="4" y="3" width="16" height="18" rx="2" fill="#FBBF24" />
                      <path d="M8 8h8M8 12h8M8 16h5" stroke="#1A2332" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  ),
                  action: () => setShowAddSheet(false),
                },
                {
                  label: 'Start Fast', bg: '#2E3A4E',
                  icon: (
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="13" r="8" stroke="#5FC9C0" strokeWidth="1.8" />
                      <path d="M12 9v4l2.5 2.5" stroke="#5FC9C0" strokeWidth="1.8" strokeLinecap="round" />
                      <path d="M9 2h6" stroke="#5FC9C0" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  ),
                  action: () => setShowAddSheet(false),
                },
                {
                  label: 'Burn Mode', bg: '#2E3A4E',
                  icon: (
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <circle cx="14" cy="4" r="1.5" fill="#5FC9C0" />
                      <path d="M6 12l3-4 3 3 2-3 3 4" stroke="#5FC9C0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M4 19l4-5 2 2 4-6 4 4" stroke="#5FC9C0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
                    </svg>
                  ),
                  action: () => setShowAddSheet(false),
                },
                {
                  label: 'Snap & Track', bg: '#2E3A4E',
                  icon: (
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <rect x="2" y="7" width="20" height="14" rx="3" fill="#334155" />
                      <circle cx="12" cy="14" r="4" stroke="#5FC9C0" strokeWidth="1.8" />
                      <circle cx="12" cy="14" r="1.5" fill="#5FC9C0" />
                      <path d="M9 7l1.5-2h3L15 7" stroke="#5FC9C0" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M19 9l1-1.5M20 11l1.5-.5" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
                    </svg>
                  ),
                  action: () => {
                    setShowAddSheet(false);
                    setActiveTab('Snaps');
                    setSnapForm({ date: new Date().toISOString().slice(0, 10), weight_kg: '', notes: '', photo_data: '' });
                    setShowAddSnap(true);
                  },
                },
              ].map(({ label, bg, icon, action }) => (
                <button key={label} type="button" onClick={action}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer' }}>
                  <div style={{ width: 64, height: 64, borderRadius: '50%', backgroundColor: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {icon}
                  </div>
                  <span style={{ color: '#fff', fontSize: 12, fontWeight: 600, textAlign: 'center', lineHeight: 1.3 }}>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Add Snapshot bottom sheet ── */}
      {showAddSnap && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.65)', zIndex: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
          onClick={() => setShowAddSnap(false)}>
          <div onClick={e => e.stopPropagation()}
            style={{ backgroundColor: '#1A2332', borderRadius: '24px 24px 0 0', padding: '24px 20px 40px', width: '100%', maxWidth: 430 }}>
            <div style={{ width: 36, height: 4, backgroundColor: '#4A5568', borderRadius: 2, margin: '0 auto 20px' }} />
            <p style={{ color: '#fff', fontWeight: 700, fontSize: 17, marginBottom: 20 }}>Add Snapshot</p>

            {/* Photo picker */}
            <label style={{ display: 'block', marginBottom: 14 }}>
              <span style={{ color: '#8B95A7', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>Photo *</span>
              {snapForm.photo_data ? (
                <div style={{ position: 'relative', display: 'inline-block' }}>
                  <img src={snapForm.photo_data} alt="preview" style={{ width: 100, height: 120, objectFit: 'cover', borderRadius: 8, border: '2px solid #5FC9C0' }} />
                  <button type="button" onClick={() => setSnapForm(f => ({ ...f, photo_data: '' }))}
                    style={{ position: 'absolute', top: -8, right: -8, width: 22, height: 22, borderRadius: '50%', backgroundColor: '#F87171', border: 'none', cursor: 'pointer', color: '#fff', fontSize: 14, fontWeight: 700, lineHeight: '22px', textAlign: 'center', padding: 0 }}>×</button>
                </div>
              ) : (
                <div style={{ width: '100%', height: 100, border: '2px dashed #4A5568', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative' }}>
                  <span style={{ color: '#8B95A7', fontSize: 14 }}>Tap to select photo</span>
                  <input type="file" accept="image/*" style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = ev => setSnapForm(f => ({ ...f, photo_data: ev.target.result }));
                      reader.readAsDataURL(file);
                    }}
                  />
                </div>
              )}
            </label>

            {/* Date */}
            <label style={{ display: 'block', marginBottom: 14 }}>
              <span style={{ color: '#8B95A7', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>Date</span>
              <input
                type="date"
                value={snapForm.date}
                onChange={e => setSnapForm(f => ({ ...f, date: e.target.value }))}
                style={{ width: '100%', backgroundColor: '#252F40', border: '1px solid #3A4555', borderRadius: 10, padding: '10px 12px', color: '#fff', fontSize: 14, boxSizing: 'border-box' }}
              />
            </label>

            {/* Weight */}
            <label style={{ display: 'block', marginBottom: 14 }}>
              <span style={{ color: '#8B95A7', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>Weight (kg) — optional</span>
              <input
                type="number"
                placeholder="e.g. 70"
                value={snapForm.weight_kg}
                onChange={e => setSnapForm(f => ({ ...f, weight_kg: e.target.value }))}
                style={{ width: '100%', backgroundColor: '#252F40', border: '1px solid #3A4555', borderRadius: 10, padding: '10px 12px', color: '#fff', fontSize: 14, boxSizing: 'border-box' }}
              />
            </label>

            {/* Notes */}
            <label style={{ display: 'block', marginBottom: 22 }}>
              <span style={{ color: '#8B95A7', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>Notes — optional</span>
              <textarea
                rows={2}
                placeholder="How are you feeling?"
                value={snapForm.notes}
                onChange={e => setSnapForm(f => ({ ...f, notes: e.target.value }))}
                style={{ width: '100%', backgroundColor: '#252F40', border: '1px solid #3A4555', borderRadius: 10, padding: '10px 12px', color: '#fff', fontSize: 14, boxSizing: 'border-box', resize: 'none' }}
              />
            </label>

            <button
              type="button"
              disabled={!snapForm.photo_data}
              onClick={async () => {
                const { data } = await api.post('/snapshots', {
                  date: snapForm.date,
                  photo_data: snapForm.photo_data,
                  weight_kg: snapForm.weight_kg ? parseFloat(snapForm.weight_kg) : undefined,
                  notes: snapForm.notes || undefined,
                });
                setSnaps(prev => [data.data, ...(prev || [])]);
                setShowAddSnap(false);
              }}
              style={{
                width: '100%', padding: '14px 0', borderRadius: 99, border: 'none', cursor: snapForm.photo_data ? 'pointer' : 'not-allowed',
                backgroundColor: snapForm.photo_data ? '#FF6B3D' : '#3A4555',
                color: '#fff', fontWeight: 700, fontSize: 15,
              }}
            >
              Save Snapshot
            </button>
          </div>
        </div>
      )}

      {/* ── Bottom nav ── */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100%',
          maxWidth: 430,
          backgroundColor: '#1A2332',
          borderTop: '1px solid #252F40',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          padding: '10px 0 20px',
          zIndex: 20,
        }}
      >
        {/* Discover */}
        <button type="button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <DiscoverIcon active />
          <span style={{ fontSize: 10, color: '#FF6B3D', fontWeight: 600 }}>Discover</span>
        </button>
        {/* Diary */}
        <button type="button" onClick={() => navigate('/diary')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <DiaryIcon />
          <span style={{ fontSize: 10, color: '#4A5568', fontWeight: 600 }}>Diary</span>
        </button>
        {/* Center + */}
        <button
          type="button"
          onClick={() => setShowAddSheet(true)}
          style={{
            width: 52, height: 52, borderRadius: '50%',
            backgroundColor: '#FF6B3D',
            border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginTop: -12,
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <line x1="12" y1="5" x2="12" y2="19" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="5" y1="12" x2="19" y2="12" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>
        {/* Foods */}
        <button type="button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <FoodsIcon />
          <span style={{ fontSize: 10, color: '#4A5568', fontWeight: 600 }}>Foods</span>
        </button>
        {/* Settings */}
        <button type="button" onClick={() => navigate('/settings')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <SettingsIcon />
          <span style={{ fontSize: 10, color: '#4A5568', fontWeight: 600 }}>Settings</span>
        </button>
      </div>

      {/* ── Range Picker Bottom Sheet ── */}
      {showRangePicker && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}
          onClick={() => setShowRangePicker(false)}
        >
          {/* Backdrop */}
          <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)' }} />
          {/* Sheet */}
          <div
            style={{ position: 'relative', backgroundColor: '#1A2332', borderRadius: '20px 20px 0 0', maxHeight: '85vh', overflowY: 'auto', paddingBottom: 32 }}
            onClick={e => e.stopPropagation()}
          >
            {/* Handle */}
            <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 12, paddingBottom: 4 }}>
              <div style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: '#252F40' }} />
            </div>
            {/* Title */}
            <div style={{ padding: '12px 20px 16px' }}>
              <p style={{ color: '#fff', fontWeight: 700, fontSize: 17, marginBottom: 4 }}>Edit Report Summary</p>
              <p style={{ color: '#8B95A7', fontSize: 13 }}>Adjust the date range for the consumed average widget.</p>
            </div>
            {/* Date Range label */}
            <div style={{ borderTop: '1px solid #252F40', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#fff', fontWeight: 600, fontSize: 15 }}>Date Range</span>
              <span style={{ color: '#8B95A7', fontSize: 13 }}>{RANGES.find(r => r.value === range)?.label}</span>
            </div>
            {/* Options */}
            <div style={{ borderTop: '1px solid #252F40' }}>
              <p style={{ color: '#8B95A7', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', padding: '12px 20px 6px' }}>SELECT RANGE</p>
              {RANGES.map((r, i) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => { setRange(r.value); if (r.value !== 'custom') setShowRangePicker(false); }}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: 14,
                    padding: '14px 20px',
                    borderTop: i > 0 ? '1px solid #252F40' : 'none',
                    background: 'none', border: 'none', cursor: 'pointer',
                  }}
                >
                  {/* Radio circle */}
                  <span style={{
                    width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                    border: `2px solid ${range === r.value ? '#FF6B3D' : '#4A5568'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {range === r.value && <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#FF6B3D' }} />}
                  </span>
                  <span style={{ color: '#fff', fontSize: 15 }}>{r.label}</span>
                </button>
              ))}
              {/* Custom date inputs */}
              {range === 'custom' && (
                <div style={{ padding: '12px 20px 4px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ color: '#8B95A7', fontSize: 13, width: 40 }}>From</span>
                    <input type="date" value={customStart} onChange={e => setCustomStart(e.target.value)}
                      style={{ flex: 1, backgroundColor: '#252F40', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontSize: 14, outline: 'none', colorScheme: 'dark' }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ color: '#8B95A7', fontSize: 13, width: 40 }}>To</span>
                    <input type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)}
                      style={{ flex: 1, backgroundColor: '#252F40', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontSize: 14, outline: 'none', colorScheme: 'dark' }} />
                  </div>
                  <button type="button"
                    onClick={() => { if (customStart && customEnd) setShowRangePicker(false); }}
                    style={{ marginTop: 4, backgroundColor: '#FF6B3D', color: '#fff', border: 'none', borderRadius: 99, padding: '10px 0', fontWeight: 700, fontSize: 14, cursor: 'pointer', width: '100%' }}>
                    Apply
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
