import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

// ── UI primitives ─────────────────────────────────────────────────────────────
function Toggle({ on, onToggle }) {
  return (
    <button type="button" onClick={onToggle} style={{
      width: 50, height: 28, borderRadius: 14, flexShrink: 0,
      backgroundColor: on ? '#FF6B3D' : '#3A4555', border: 'none', cursor: 'pointer',
      position: 'relative', transition: 'background 0.2s',
    }}>
      <div style={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: '#fff', position: 'absolute', top: 3, left: on ? 25 : 3, transition: 'left 0.2s' }} />
    </button>
  );
}

function Radio({ checked, onSelect, label }) {
  return (
    <button type="button" onClick={onSelect} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
      <div style={{ width: 22, height: 22, borderRadius: '50%', border: `2px solid ${checked ? '#FF6B3D' : '#4A5568'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {checked && <div style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#FF6B3D' }} />}
      </div>
      <span style={{ color: '#fff', fontSize: 14 }}>{label}</span>
    </button>
  );
}

function Checkbox({ checked, onToggle, label }) {
  return (
    <button type="button" onClick={onToggle} style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
      <div style={{ width: 22, height: 22, borderRadius: 5, border: `2px solid ${checked ? '#FF6B3D' : '#4A5568'}`, backgroundColor: checked ? '#FF6B3D' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {checked && (
          <svg width="13" height="13" viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      <span style={{ color: '#fff', fontSize: 14 }}>{label}</span>
    </button>
  );
}

function SectionHeader({ label }) {
  return <p style={{ color: '#8B95A7', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', padding: '18px 20px 10px', margin: 0 }}>{label}</p>;
}

function Card({ children, style }) {
  return <div style={{ backgroundColor: '#1A2332', padding: '16px 20px', marginBottom: 2, ...style }}>{children}</div>;
}

// Ratios mode row — editable % input
function RatioRow({ dot, label, pct, grams, onPctChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 14, borderBottom: '1px solid #252F40', marginBottom: 14 }}>
      <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: dot, flexShrink: 0 }} />
      <span style={{ color: '#fff', fontSize: 14, flex: 1 }}>
        {label} <span style={{ color: '#8B95A7' }}>{parseFloat(pct).toFixed(1)}%</span>
      </span>
      <span style={{ color: '#8B95A7', fontSize: 13, marginRight: 6 }}>{grams} g</span>
      <input
        type="number" min="0" max="100" step="0.5"
        value={pct}
        onChange={e => onPctChange(parseFloat(e.target.value) || 0)}
        style={{ width: 68, backgroundColor: 'transparent', border: '1.5px solid #3A4555', borderRadius: 10, padding: '8px 10px', color: '#fff', fontSize: 14, textAlign: 'center', outline: 'none', boxSizing: 'border-box' }}
      />
    </div>
  );
}

// Fixed mode row — editable gram input, computes % + kcal
function FixedRow({ dot, label, grams, kcal, pct, onGramsChange }) {
  const hasValue = grams !== '' && grams !== null && grams !== undefined && String(grams) !== '';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 14, borderBottom: '1px solid #252F40', marginBottom: 14 }}>
      <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: dot, flexShrink: 0 }} />
      <span style={{ color: '#fff', fontSize: 14, flex: 1 }}>
        {label} <span style={{ color: '#8B95A7' }}>{hasValue ? `${pct.toFixed(1)}%` : 'No Target'}</span>
      </span>
      <span style={{ color: '#8B95A7', fontSize: 13, marginRight: 6 }}>{hasValue ? `${kcal} kcal` : 'None'}</span>
      <input
        type="number" min="0" step="1"
        value={grams}
        placeholder="None"
        onChange={e => onGramsChange(e.target.value)}
        style={{ width: 68, backgroundColor: 'transparent', border: '1.5px solid #3A4555', borderRadius: 10, padding: '8px 10px', color: '#fff', fontSize: 14, textAlign: 'center', outline: 'none', boxSizing: 'border-box' }}
      />
      <span style={{ color: '#8B95A7', fontSize: 13 }}>g</span>
    </div>
  );
}

function calcTDEE(profile) {
  if (!profile) return 2000;
  const w = parseFloat(profile.weight_kg) || 70;
  const h = parseFloat(profile.height_cm) || 170;
  const b = profile.birthday ? Math.floor((Date.now() - new Date(profile.birthday + 'T00:00:00')) / (365.25 * 86400000)) : 25;
  const isMale = profile.sex === 'Male';
  const bmr = isMale ? 10 * w + 6.25 * h - 5 * b + 5 : 10 * w + 6.25 * h - 5 * b - 161;
  const mults = { none: 1.2, sedentary: 1.2, light: 1.375, moderate: 1.55, very: 1.725 };
  const mult = (profile.activity_level && mults[profile.activity_level]) || 1.375;
  return Math.round(bmr * mult);
}

export default function MacroEnergyTargets() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [saveStatus, setSaveStatus] = useState(''); // '' | 'saving' | 'saved' | 'error'
  const [showAdvanced, setShowAdvanced] = useState(false);
  const isFirstMount = useRef(true);
  const saveTimerRef = useRef(null);

  // ── state ──────────────────────────────────────────────────────────────────
  const [customEnergyEnabled, setCustomEnergyEnabled] = useState(false);
  const [customKcal, setCustomKcal] = useState('2000');
  const [addExpenditure, setAddExpenditure] = useState(true);
  const [carbMode, setCarbMode] = useState('net');
  const [exFiber, setExFiber] = useState(true);
  const [exSugarAlc, setExSugarAlc] = useState(true);
  const [exAllulose, setExAllulose] = useState(false);
  const [exFructose, setExFructose] = useState(false);
  const [macroMode, setMacroMode] = useState('ratios');
  // ratios mode
  const [proteinPct, setProteinPct] = useState(30);
  const [carbPct, setCarbPct] = useState(54);
  const [fatPct, setFatPct] = useState(16);
  // fixed mode (gram inputs)
  const [fixedProteinG, setFixedProteinG] = useState('');
  const [fixedCarbG, setFixedCarbG] = useState('');
  const [fixedFatG, setFixedFatG] = useState('');

  // ── load profile ───────────────────────────────────────────────────────────
  useEffect(() => {
    api.get('/profile').then(({ data }) => {
      const p = data.profile;
      if (!p) return;
      setProfile(p);
      setCustomEnergyEnabled(!!p.custom_energy_enabled);
      setCustomKcal(p.custom_kcal ? String(p.custom_kcal) : String(calcTDEE(p)));
      setAddExpenditure(p.add_expenditure_above_baseline !== false);
      setCarbMode(p.carb_tracking_mode || 'net');
      setExFiber(p.exclude_fiber !== false);
      setExSugarAlc(p.exclude_sugar_alcohols !== false);
      setExAllulose(!!p.exclude_allulose);
      setExFructose(!!p.exclude_fructose);
      setMacroMode(p.macro_mode || 'ratios');
      setProteinPct(parseFloat(p.protein_pct) || 30);
      setCarbPct(parseFloat(p.carb_pct) || 54);
      setFatPct(parseFloat(p.fat_pct) || 16);
      setFixedProteinG(p.protein_g_fixed != null ? String(p.protein_g_fixed) : '');
      setFixedCarbG(p.carb_g_fixed != null ? String(p.carb_g_fixed) : '');
      setFixedFatG(p.fat_g_fixed != null ? String(p.fat_g_fixed) : '');
    }).catch(() => {});
  }, []);

  // ── auto-save (debounced 800ms) ────────────────────────────────────────────
  useEffect(() => {
    if (isFirstMount.current) { isFirstMount.current = false; return; }
    clearTimeout(saveTimerRef.current);
    setSaveStatus('saving');
    saveTimerRef.current = setTimeout(async () => {
      try {
        await api.patch('/profile', {
          custom_energy_enabled: customEnergyEnabled,
          custom_kcal: customEnergyEnabled ? parseInt(customKcal) || undefined : undefined,
          add_expenditure_above_baseline: addExpenditure,
          carb_tracking_mode: carbMode,
          exclude_fiber: exFiber,
          exclude_sugar_alcohols: exSugarAlc,
          exclude_allulose: exAllulose,
          exclude_fructose: exFructose,
          macro_mode: macroMode,
          protein_pct: proteinPct,
          carb_pct: carbPct,
          fat_pct: fatPct,
          protein_g_fixed: fixedProteinG !== '' ? parseFloat(fixedProteinG) : null,
          carb_g_fixed: fixedCarbG !== '' ? parseFloat(fixedCarbG) : null,
          fat_g_fixed: fixedFatG !== '' ? parseFloat(fixedFatG) : null,
        });
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus(''), 1500);
      } catch {
        setSaveStatus('error');
        setTimeout(() => setSaveStatus(''), 2000);
      }
    }, 800);
    return () => clearTimeout(saveTimerRef.current);
  }, [
    customEnergyEnabled, customKcal, addExpenditure,
    carbMode, exFiber, exSugarAlc, exAllulose, exFructose,
    macroMode, proteinPct, carbPct, fatPct,
    fixedProteinG, fixedCarbG, fixedFatG,
  ]);

  // ── derived values ─────────────────────────────────────────────────────────
  const energy = customEnergyEnabled ? (parseInt(customKcal) || 0) : calcTDEE(profile);

  // Ratios mode
  const pctTotal = proteinPct + carbPct + fatPct || 1;
  const ratioProteinG = Math.round((energy * proteinPct / 100) / 4);
  const ratioCarbG    = Math.round((energy * carbPct / 100) / 4);
  const ratioFatG     = Math.round((energy * fatPct / 100) / 9);

  // Fixed mode
  const fpG = parseFloat(fixedProteinG) || 0;
  const fcG = parseFloat(fixedCarbG) || 0;
  const ffG = parseFloat(fixedFatG) || 0;
  const fpKcal = Math.round(fpG * 4);
  const fcKcal = Math.round(fcG * 4);
  const ffKcal = Math.round(ffG * 9);
  const fixedTotal = fpKcal + fcKcal + ffKcal;
  const fixedTotalKcal = parseFloat(fixedTotal.toFixed(1));
  const totalMatchesEnergy = Math.abs(fixedTotal - energy) < 10;
  const fixedPctDenominator = fixedTotal || 1;
  const fpPct = (fpKcal / fixedPctDenominator) * 100;
  const fcPct = (fcKcal / fixedPctDenominator) * 100;
  const ffPct = (ffKcal / fixedPctDenominator) * 100;

  const netCarbsLabel = carbMode === 'net'
    ? ['Net Carbs = Total Carbs', exFiber && '- Fiber', exSugarAlc && '- Sugar Alcohols', exAllulose && '- Allulose', exFructose && '- Fructose'].filter(Boolean).join(' ')
    : null;

  const carbLabel = carbMode === 'net' ? 'Net Carbs' : 'Carbs';

  return (
    <div style={{ backgroundColor: '#0F1626', minHeight: '100vh', fontFamily: 'Inter, sans-serif', maxWidth: 430, margin: '0 auto', paddingBottom: 100 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '54px 20px 16px', position: 'relative', backgroundColor: '#0F1626' }}>
        <button type="button" onClick={() => navigate('/targets')}
          style={{ position: 'absolute', left: 20, background: 'none', border: 'none', cursor: 'pointer', color: '#fff', fontSize: 22, padding: 0 }}>‹</button>
        <h1 style={{ color: '#fff', fontSize: 18, fontWeight: 700, margin: 0, textAlign: 'center' }}>Macro & Energy Targets</h1>
        {/* Auto-save indicator */}
        <span style={{ position: 'absolute', right: 20, fontSize: 12, fontWeight: 600,
          color: saveStatus === 'saved' ? '#4ADE80' : saveStatus === 'error' ? '#F87171' : '#8B95A7' }}>
          {saveStatus === 'saving' ? 'Saving…' : saveStatus === 'saved' ? 'Saved ✓' : saveStatus === 'error' ? 'Error' : ''}
        </span>
      </div>

      {/* ── ENERGY TARGET SETTINGS ── */}
      <SectionHeader label="ENERGY TARGET SETTINGS" />

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
          <div style={{ flex: 1, marginRight: 12 }}>
            <p style={{ color: '#fff', fontWeight: 700, fontSize: 15, margin: '0 0 4px' }}>Custom Energy Target</p>
            <p style={{ color: '#8B95A7', fontSize: 13, margin: 0 }}>When enabled, your weight goal will be deactivated.</p>
          </div>
          <Toggle on={customEnergyEnabled} onToggle={() => setCustomEnergyEnabled(v => !v)} />
        </div>
        {customEnergyEnabled && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12 }}>
            <input type="number" value={customKcal} onChange={e => setCustomKcal(e.target.value)} min="500" max="10000"
              style={{ width: 90, backgroundColor: '#0F1626', border: '1.5px solid #3A4555', borderRadius: 10, padding: '10px 12px', color: '#fff', fontSize: 16, fontWeight: 700, textAlign: 'center', outline: 'none' }} />
            <span style={{ color: '#8B95A7', fontSize: 15 }}>kcal</span>
          </div>
        )}
        {!customEnergyEnabled && (
          <p style={{ color: '#8B95A7', fontSize: 13, marginTop: 8 }}>
            Calculated from profile: <span style={{ color: '#5FC9C0', fontWeight: 700 }}>{calcTDEE(profile)} kcal</span>
          </p>
        )}
      </Card>

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ flex: 1, marginRight: 12 }}>
            <p style={{ color: '#fff', fontWeight: 700, fontSize: 15, margin: '0 0 6px' }}>Add Expenditure Above Baseline to Energy Target</p>
            <p style={{ color: '#8B95A7', fontSize: 13, margin: 0, lineHeight: 1.5 }}>
              Enable this to add energy expenditure above your Baseline Activity to your daily Energy Target.{' '}
              <span style={{ color: '#fff' }}>We turn this off for you when you set a Custom Energy Target.</span>
            </p>
          </div>
          <Toggle on={addExpenditure} onToggle={() => setAddExpenditure(v => !v)} />
        </div>
      </Card>

      <Card>
        <div style={{ backgroundColor: '#0F1626', borderRadius: 12, padding: '14px 16px', marginBottom: 12, textAlign: 'center' }}>
          <p style={{ color: '#fff', fontWeight: 700, fontSize: 15, margin: '0 0 4px' }}>
            {customEnergyEnabled ? 'Custom Energy Target' : 'Calculated Energy Target'}
          </p>
          <p style={{ color: '#8B95A7', fontSize: 14, margin: 0 }}>{energy} kcal</p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '4px 0', borderBottom: '1px solid #252F40', marginBottom: 6 }}>
          <span style={{ color: '#fff' }}>{customEnergyEnabled ? 'Custom Energy Target' : 'Calculated TDEE'}</span>
          <span style={{ color: '#8B95A7' }}>= {energy} kcal</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
          <span style={{ color: '#fff' }}>Expenditure Above Baseline</span>
          <span style={{ color: '#8B95A7' }}>{addExpenditure ? '+ when logged' : 'disabled'}</span>
        </div>
      </Card>

      {/* ── CARBOHYDRATE SETTINGS ── */}
      <SectionHeader label="CARBOHYDRATE SETTINGS" />

      <Card>
        <p style={{ color: '#fff', fontWeight: 600, fontSize: 15, marginBottom: 14 }}>Track carbohydrates as</p>
        <div style={{ display: 'flex', gap: 24, marginBottom: 16 }}>
          <Radio checked={carbMode === 'net'}   onSelect={() => setCarbMode('net')}   label="Net Carbs (default)" />
          <Radio checked={carbMode === 'total'} onSelect={() => setCarbMode('total')} label="Total Carbs" />
        </div>
        {carbMode === 'net' && (
          <>
            <div style={{ backgroundColor: '#0F1626', borderRadius: 12, padding: '14px 16px', marginBottom: 10 }}>
              <p style={{ color: '#8B95A7', fontSize: 13, marginBottom: 12 }}>Exclude:</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 0' }}>
                <Checkbox checked={exFiber}    onToggle={() => setExFiber(v => !v)}    label="Fiber" />
                <Checkbox checked={exAllulose} onToggle={() => setExAllulose(v => !v)} label="Allulose" />
                <Checkbox checked={exSugarAlc} onToggle={() => setExSugarAlc(v => !v)} label="Sugar Alcohols" />
                <Checkbox checked={exFructose} onToggle={() => setExFructose(v => !v)} label="Fructose" />
              </div>
            </div>
            {netCarbsLabel && <p style={{ color: '#8B95A7', fontSize: 13 }}>{netCarbsLabel}</p>}
          </>
        )}
      </Card>

      {/* ── MACRO TARGETS ── */}
      <SectionHeader label="MACRO TARGETS" />

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <p style={{ color: '#fff', fontWeight: 600, fontSize: 15, margin: 0 }}>Set macros using</p>
          {macroMode === 'fixed' && (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="#4A5568" strokeWidth="1.8" />
              <circle cx="8.5" cy="12" r="1.2" fill="#4A5568" />
              <circle cx="12" cy="12" r="1.2" fill="#4A5568" />
              <circle cx="15.5" cy="12" r="1.2" fill="#4A5568" />
            </svg>
          )}
        </div>

        {/* Segmented control */}
        <div style={{ display: 'flex', backgroundColor: '#252F40', borderRadius: 12, padding: 3, marginBottom: 16 }}>
          {['Ratios', 'Fixed', 'Keto'].map(opt => {
            const val = opt.toLowerCase();
            const active = macroMode === val;
            return (
              <button key={opt} type="button" onClick={() => setMacroMode(val)}
                style={{ flex: 1, padding: '9px 0', borderRadius: 9, border: 'none', cursor: 'pointer', backgroundColor: active ? '#fff' : 'transparent', color: active ? '#0F1626' : '#8B95A7', fontWeight: active ? 700 : 500, fontSize: 14 }}>
                {opt}
              </button>
            );
          })}
        </div>

        {/* Mode description */}
        <div style={{ marginBottom: 16 }}>
          <p style={{ color: '#fff', fontWeight: 700, fontSize: 15, margin: '0 0 4px' }}>
            {macroMode === 'ratios' ? 'Macro Ratios' : macroMode === 'fixed' ? 'Fixed Targets' : 'Keto Macros'}
          </p>
          <p style={{ color: '#8B95A7', fontSize: 13, lineHeight: 1.5, margin: 0 }}>
            {macroMode === 'ratios'
              ? 'Ratios divides energy into protein, carbs, and fat. As your weight changes, so do your targets to keep ratios steady.'
              : macroMode === 'fixed'
              ? 'Fixed Targets are fixed daily amounts of macros you want to consume. They\'re typically utilized by advanced users.'
              : 'Keto sets a very low carb, high fat ratio suitable for ketogenic diets.'}
          </p>
        </div>

        {/* ── RATIOS MODE ── */}
        {macroMode === 'ratios' && (
          <>
            <RatioRow dot="#4ADE80" label="Protein"   pct={proteinPct} grams={ratioProteinG} onPctChange={v => setProteinPct(Math.max(0, Math.min(100, v)))} />
            <RatioRow dot="#5FC9C0" label={carbLabel}  pct={carbPct}    grams={ratioCarbG}    onPctChange={v => setCarbPct(Math.max(0, Math.min(100, v)))} />
            <RatioRow dot="#F87171" label="Fat"        pct={fatPct}     grams={ratioFatG}     onPctChange={v => setFatPct(Math.max(0, Math.min(100, v)))} />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <span style={{ fontSize: 12, color: Math.abs(pctTotal - 100) < 0.5 ? '#4ADE80' : '#F87171', fontWeight: 700 }}>
                Total: {pctTotal.toFixed(1)}% {Math.abs(pctTotal - 100) < 0.5 ? '✓' : '(should equal 100%)'}
              </span>
            </div>
          </>
        )}

        {/* ── FIXED MODE ── */}
        {macroMode === 'fixed' && (
          <>
            <FixedRow dot="#4ADE80" label="Protein"   grams={fixedProteinG} kcal={fpKcal} pct={fpPct} onGramsChange={setFixedProteinG} />
            <FixedRow dot="#5FC9C0" label={carbLabel}  grams={fixedCarbG}    kcal={fcKcal} pct={fcPct} onGramsChange={setFixedCarbG} />
            <FixedRow dot="#F87171" label="Fat"        grams={fixedFatG}     kcal={ffKcal} pct={ffPct} onGramsChange={setFixedFatG} />

            {/* Fixed Targets Total */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4 }}>
              <div>
                <p style={{ color: '#fff', fontWeight: 700, fontSize: 14, margin: '0 0 2px' }}>Fixed Targets Total</p>
                {!totalMatchesEnergy && (
                  <p style={{ color: '#FF6B3D', fontSize: 12, margin: 0 }}>Target totals don't match</p>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {!totalMatchesEnergy && (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M12 3L2 21h20L12 3z" fill="#F5A623" />
                    <path d="M12 10v5" stroke="#1A2332" strokeWidth="2" strokeLinecap="round" />
                    <circle cx="12" cy="17.5" r="1" fill="#1A2332" />
                  </svg>
                )}
                <span style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>{fixedTotalKcal} kcal</span>
              </div>
            </div>
          </>
        )}

        {/* ── KETO MODE ── */}
        {macroMode === 'keto' && (
          <>
            <RatioRow dot="#4ADE80" label="Protein"   pct={proteinPct} grams={ratioProteinG} onPctChange={v => setProteinPct(Math.max(0, Math.min(100, v)))} />
            <RatioRow dot="#5FC9C0" label={carbLabel}  pct={carbPct}    grams={ratioCarbG}    onPctChange={v => setCarbPct(Math.max(0, Math.min(100, v)))} />
            <RatioRow dot="#F87171" label="Fat"        pct={fatPct}     grams={ratioFatG}     onPctChange={v => setFatPct(Math.max(0, Math.min(100, v)))} />
            <p style={{ color: '#8B95A7', fontSize: 12, marginTop: 8 }}>Typical keto: Protein 20%, Carbs 5%, Fat 75%</p>
          </>
        )}

        {/* Advanced settings */}
        {macroMode === 'ratios' && (
          <>
            <button type="button" onClick={() => setShowAdvanced(v => !v)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#5FC9C0', fontWeight: 700, fontSize: 13, letterSpacing: '0.06em', marginTop: 16, padding: 0 }}>
              {showAdvanced ? 'HIDE ADVANCED SETTINGS' : 'SHOW ADVANCED SETTINGS'}
            </button>
            {showAdvanced && (
              <div style={{ marginTop: 14, borderTop: '1px solid #252F40', paddingTop: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <span style={{ color: '#fff', fontSize: 14 }}>Calculate as</span>
                  <div style={{ display: 'flex', gap: 20 }}>
                    <Radio checked={false} onSelect={() => {}} label="%" />
                    <Radio checked={true}  onSelect={() => {}} label="Ratio" />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#fff', fontSize: 14 }}>Ratios of</span>
                  <div style={{ display: 'flex', gap: 20 }}>
                    <Radio checked={false} onSelect={() => {}} label="kcal" />
                    <Radio checked={true}  onSelect={() => {}} label="grams" />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Bottom nav */}
      <div style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 430, backgroundColor: '#1A2332', borderTop: '1px solid #252F40', display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '10px 0 20px', zIndex: 20 }}>
        <button type="button" onClick={() => navigate('/dashboard')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="3" y="12" width="4" height="9" rx="1" fill="#4A5568" /><rect x="10" y="7" width="4" height="14" rx="1" fill="#4A5568" /><rect x="17" y="3" width="4" height="18" rx="1" fill="#4A5568" /></svg>
          <span style={{ fontSize: 10, color: '#4A5568', fontWeight: 600 }}>Discover</span>
        </button>
        <button type="button" onClick={() => navigate('/diary')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="4" y="2" width="16" height="20" rx="2" stroke="#4A5568" strokeWidth="1.8" /><line x1="8" y1="8" x2="16" y2="8" stroke="#4A5568" strokeWidth="1.5" strokeLinecap="round" /><line x1="8" y1="12" x2="16" y2="12" stroke="#4A5568" strokeWidth="1.5" strokeLinecap="round" /><line x1="8" y1="16" x2="12" y2="16" stroke="#4A5568" strokeWidth="1.5" strokeLinecap="round" /></svg>
          <span style={{ fontSize: 10, color: '#4A5568', fontWeight: 600 }}>Diary</span>
        </button>
        <button type="button" onClick={() => navigate('/dashboard')} style={{ width: 52, height: 52, borderRadius: '50%', backgroundColor: '#FF6B3D', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: -12 }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke="white" strokeWidth="2.5" strokeLinecap="round" /><line x1="5" y1="12" x2="19" y2="12" stroke="white" strokeWidth="2.5" strokeLinecap="round" /></svg>
        </button>
        <button type="button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 2C8 2 5 6 5 10c0 5 4 10 7 12 3-2 7-7 7-12 0-4-3-8-7-8z" stroke="#4A5568" strokeWidth="1.8" /><circle cx="12" cy="10" r="2.5" stroke="#4A5568" strokeWidth="1.8" /></svg>
          <span style={{ fontSize: 10, color: '#4A5568', fontWeight: 600 }}>Foods</span>
        </button>
        <button type="button" onClick={() => navigate('/settings')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="5" cy="12" r="1.5" fill="#FF6B3D" /><circle cx="12" cy="12" r="1.5" fill="#FF6B3D" /><circle cx="19" cy="12" r="1.5" fill="#FF6B3D" /></svg>
          <span style={{ fontSize: 10, color: '#FF6B3D', fontWeight: 600 }}>Settings</span>
        </button>
      </div>
    </div>
  );
}
