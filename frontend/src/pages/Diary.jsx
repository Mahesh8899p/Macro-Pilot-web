import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

// ── Helpers ────────────────────────────────────────────────────────────────────
const fmt = (n, decimals = 1) => (isNaN(n) ? 0 : parseFloat(n).toFixed(decimals));
const round = (n) => Math.round(n || 0);

function calcBMR(profile) {
  if (!profile) return 0;
  const { sex, birthday, height_cm, weight_kg } = profile;
  if (!sex || !birthday || !height_cm || !weight_kg) return 0;
  const age = Math.floor((Date.now() - new Date(birthday)) / (1000 * 60 * 60 * 24 * 365.25));
  if (sex === 'male') return 10 * weight_kg + 6.25 * height_cm - 5 * age + 5;
  return 10 * weight_kg + 6.25 * height_cm - 5 * age - 161;
}

const ACTIVITY_MULT = {
  none: 1.2,
  sedentary: 1.375,
  light: 1.55,
  moderate: 1.725,
  very: 1.9,
  custom: null,
};

function calcEnergyTarget(profile) {
  if (!profile) return 2000;
  if (profile.activity_level === 'custom' && profile.custom_kcal) return profile.custom_kcal;
  const mult = ACTIVITY_MULT[profile.activity_level] || 1.375;
  let tdee = calcBMR(profile) * mult;
  const rate = parseFloat(profile.goal_rate_lbs_per_week) || 0;
  const goalKg = parseFloat(profile.weight_goal_kg);
  const currKg = parseFloat(profile.weight_kg);
  if (!isNaN(goalKg) && !isNaN(currKg)) {
    if (goalKg < currKg) tdee = Math.max(1200, tdee - rate * 500);
    else if (goalKg > currKg) tdee = tdee + rate * 500;
  }
  return Math.round(tdee);
}

function calcNutrients(log) {
  const f = log.food;
  if (!f) return { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, iron: 0, calcium: 0, vitamin_a: 0, vitamin_c: 0, vitamin_b12: 0, folate: 0, potassium: 0 };
  const g = parseFloat(log.serving_g) / 100;
  return {
    kcal:        parseFloat(f.calories_per_100g)   * g,
    protein:     parseFloat(f.protein_per_100g)    * g,
    carbs:       parseFloat(f.carbs_per_100g)      * g,
    fat:         parseFloat(f.fat_per_100g)        * g,
    fiber:       parseFloat(f.fiber_per_100g)      * g,
    iron:        parseFloat(f.iron_per_100g)       * g,
    calcium:     parseFloat(f.calcium_per_100g)    * g,
    vitamin_a:   parseFloat(f.vitamin_a_per_100g)  * g,
    vitamin_c:   parseFloat(f.vitamin_c_per_100g)  * g,
    vitamin_b12: parseFloat(f.vitamin_b12_per_100g)* g,
    folate:      parseFloat(f.folate_per_100g)     * g,
    potassium:   parseFloat(f.potassium_per_100g)  * g,
  };
}

// Returns YYYY-MM-DD in LOCAL time (toISOString uses UTC and causes date shift in UTC+ zones)
function localDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function todayStr() {
  return localDateStr(new Date());
}

function formatDisplayDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = (d - today) / 86400000;
  if (diff === 0) return 'Today';
  if (diff === -1) return 'Yesterday';
  if (diff === 1) return 'Tomorrow';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ── Donut Ring ────────────────────────────────────────────────────────────────
function DonutRing({ value, max, color, size = 80, strokeWidth = 8, label, sublabel }) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const pct = max > 0 ? Math.min(value / max, 1) : 0;
  const offset = circ * (1 - pct);
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#252F40" strokeWidth={strokeWidth} />
          <circle
            cx={size / 2} cy={size / 2} r={r} fill="none"
            stroke={color} strokeWidth={strokeWidth}
            strokeDasharray={circ} strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-xs font-bold text-white leading-none">{round(value)}</p>
        </div>
      </div>
      <p className="text-[10px] text-gray-400 leading-none">{label}</p>
      {sublabel && <p className="text-[9px] text-gray-500 leading-none">{sublabel}</p>}
    </div>
  );
}

// ── Progress bar row ──────────────────────────────────────────────────────────
function MacroBar({ label, value, target, unit = 'g', color }) {
  const pct = target > 0 ? Math.min((value / target) * 100, 100) : 0;
  return (
    <div className="mb-2">
      <div className="flex justify-between text-xs mb-0.5">
        <span className="text-gray-300">{label}</span>
        <span className="text-gray-400">{fmt(value, 1)} / {round(target)} {unit}</span>
      </div>
      <div className="h-1.5 bg-bg-input rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

// ── Summary cards ─────────────────────────────────────────────────────────────
function NutrientRow({ label, value, target, color }) {
  const pct = target > 0 ? Math.min((value / target) * 100, 100) : 0;
  return (
    <div className="mb-2">
      <div className="flex justify-between text-xs mb-0.5">
        <span className="text-gray-300 text-[11px]">{label}</span>
        <span className="text-gray-500 text-[11px]">{Math.round(pct)}%</span>
      </div>
      <div className="h-1 bg-bg-input rounded-full overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

function SummaryCards({ totals, profile }) {
  const [slide, setSlide] = useState(0);
  const dragRef = useRef({ startX: 0, dragging: false });
  const SLIDES = 4;
  const energyTarget   = calcEnergyTarget(profile);
  const proteinTarget  = profile ? Math.round(parseFloat(profile.weight_kg || 60) * 1.6) : 120;
  const carbsTarget    = profile ? Math.round((energyTarget * 0.45) / 4) : 225;
  const fatTarget      = profile ? Math.round((energyTarget * 0.30) / 9) : 65;

  const handlePointerDown = (e) => { dragRef.current = { startX: e.clientX, dragging: true }; };
  const handlePointerUp = (e) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    if (dx < -40 && slide < SLIDES - 1) setSlide(s => s + 1);
    if (dx > 40 && slide > 0) setSlide(s => s - 1);
    dragRef.current.dragging = false;
  };

  const LEFT_NUTRIENTS = [
    { label: 'Fiber',     value: totals.fiber,     target: 28,   color: '#A78BFA' },
    { label: 'Iron',      value: totals.iron,      target: 18,   color: '#F87171' },
    { label: 'Calcium',   value: totals.calcium,   target: 1000, color: '#60A5FA' },
    { label: 'Vitamin A', value: totals.vitamin_a, target: 3000, color: '#FBBF24' },
  ];
  const RIGHT_NUTRIENTS = [
    { label: 'Vitamin C',     value: totals.vitamin_c,   target: 90,   color: '#34D399' },
    { label: 'B12 (Cobalamin)',value: totals.vitamin_b12, target: 2.4,  color: '#818CF8' },
    { label: 'Folate',        value: totals.folate,      target: 400,  color: '#F472B6' },
    { label: 'Potassium',     value: totals.potassium,   target: 3500, color: '#FB923C' },
  ];

  const slides = [
    // Slide 0 — Energy summary
    <div key="energy" className="flex flex-col items-center px-4 pb-3">
      <p className="text-[10px] tracking-widest text-gray-500 mb-4 mt-1">ENERGY SUMMARY</p>
      <div className="flex justify-around w-full">
        <DonutRing value={totals.kcal} max={energyTarget} color="#5FC9C0" label="Consumed" sublabel="kcal" />
        <DonutRing value={2494} max={2494} color="#9B7FD4" label="Expenditure" sublabel="kcal" />
        <DonutRing value={Math.max(0, energyTarget - totals.kcal)} max={energyTarget} color="#4B5563" label="Remaining" sublabel="kcal" />
      </div>
    </div>,

    // Slide 1 — Macro targets
    <div key="targets" className="px-5 pb-4">
      <p className="text-[10px] tracking-widest text-gray-500 mb-3 mt-1 text-center">TARGETS / CONSUMED</p>
      <MacroBar label="Energy"    value={totals.kcal}                              target={energyTarget} unit="kcal" color="#5FC9C0" />
      <MacroBar label="Protein"   value={totals.protein}                           target={proteinTarget} unit="g"  color="#60A5FA" />
      <MacroBar label="Net Carbs" value={Math.max(0, totals.carbs - totals.fiber)} target={carbsTarget}  unit="g"   color="#FBBF24" />
      <MacroBar label="Fat"       value={totals.fat}                               target={fatTarget}    unit="g"    color="#F87171" />
    </div>,

    // Slide 2 — Nutrition score
    <div key="scores" className="px-5 pb-4">
      <p className="text-[10px] tracking-widest text-gray-500 mb-3 mt-1 text-center">NUTRITION SCORES</p>
      <div className="mb-2">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-300">All Targets</span>
          <span className="text-gray-400">{energyTarget > 0 ? Math.round((totals.kcal / energyTarget) * 100) : 0}%</span>
        </div>
        <div className="h-2 bg-bg-input rounded-full overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${energyTarget > 0 ? Math.min((totals.kcal / energyTarget) * 100, 100) : 0}%`, background: 'linear-gradient(90deg, #FF6B3D, #5FC9C0)' }} />
        </div>
      </div>
      <p className="text-[11px] text-gray-500 mt-3 text-center">Log more foods to improve your score</p>
    </div>,

    // Slide 3 — Highlighted nutrients (2-column grid matching Cronometer)
    <div key="highlights" className="px-4 pb-3">
      <p className="text-[10px] tracking-widest text-gray-500 mb-3 mt-1 text-center">HIGHLIGHTED NUTRIENTS</p>
      <div className="flex gap-4">
        <div className="flex-1">{LEFT_NUTRIENTS.map(n => <NutrientRow key={n.label} {...n} />)}</div>
        <div className="flex-1">{RIGHT_NUTRIENTS.map(n => <NutrientRow key={n.label} {...n} />)}</div>
      </div>
    </div>,
  ];

  return (
    <div className="bg-bg-card rounded-2xl mx-3 mb-3 overflow-hidden select-none" onPointerDown={handlePointerDown} onPointerUp={handlePointerUp}>
      <div className="overflow-hidden">
        <div className="transition-transform duration-300 ease-out" style={{ transform: `translateX(-${slide * 100}%)`, display: 'flex' }}>
          {slides.map((s, i) => <div key={i} className="min-w-full">{s}</div>)}
        </div>
      </div>
      {/* Arrow + dot navigation */}
      <div className="flex items-center justify-center gap-3 pb-3">
        <button onClick={() => setSlide(s => Math.max(0, s - 1))} className={`text-gray-500 hover:text-white transition-colors ${slide === 0 ? 'opacity-30 pointer-events-none' : ''}`}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </button>
        {Array.from({ length: SLIDES }).map((_, i) => (
          <button key={i} onClick={() => setSlide(i)} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === slide ? 'bg-white' : 'bg-gray-600'}`} />
        ))}
        <button onClick={() => setSlide(s => Math.min(SLIDES - 1, s + 1))} className={`text-gray-500 hover:text-white transition-colors ${slide === SLIDES - 1 ? 'opacity-30 pointer-events-none' : ''}`}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </div>
  );
}

// ── Meal Section ──────────────────────────────────────────────────────────────
function MealSection({ title, mealType, logs, onAddFood, onDeleteLog, loading, waterOz }) {
  const [open, setOpen] = useState(mealType === 'uncategorized');
  const waterKcal = 0;
  const waterTotal = mealType === 'uncategorized' && waterOz > 0 ? waterKcal : 0;
  const totalKcal = logs.reduce((sum, l) => sum + calcNutrients(l).kcal, 0) + waterTotal;

  return (
    <div className="mx-3 mb-2 bg-bg-card rounded-2xl overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-4 py-3"
        onClick={() => setOpen(o => !o)}
      >
        <div className="flex items-center gap-2">
          <span className="text-brand text-lg leading-none">+</span>
          <span className="text-white text-sm font-medium">{title}</span>
        </div>
        <div className="flex items-center gap-3">
          {totalKcal > 0 && <span className="text-gray-400 text-xs">{round(totalKcal)} kcal</span>}
          <svg className={`w-4 h-4 text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {open && (
        <div className="border-t border-bg-input">
          {loading ? (
            <div className="px-4 py-3">
              <div className="h-3 bg-bg-input rounded animate-pulse w-3/4 mb-2" />
              <div className="h-3 bg-bg-input rounded animate-pulse w-1/2" />
            </div>
          ) : (
            <>
              {mealType === 'uncategorized' && waterOz > 0 && (
                <div className="flex items-center px-4 py-2.5 border-b border-bg-input">
                  <div className="w-8 h-8 rounded-full bg-accent-teal/20 flex items-center justify-center mr-3 flex-shrink-0">
                    <svg className="w-4 h-4 text-accent-teal" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2C6.48 2 2 9 2 14a10 10 0 0020 0C22 9 17.52 2 12 2z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium">Water</p>
                    <p className="text-gray-500 text-xs">{waterOz} fl oz</p>
                  </div>
                  <span className="text-gray-500 text-sm ml-2">0 kcal</span>
                </div>
              )}
              {logs.map(log => {
                const n = calcNutrients(log);
                return (
                  <div key={log.id} className="flex items-center px-4 py-2.5 border-b border-bg-input last:border-0"
                    onContextMenu={(e) => { e.preventDefault(); onDeleteLog(log.id); }}
                  >
                    <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center mr-3 flex-shrink-0">
                      <span className="text-base leading-none">🍎</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{log.food?.name}</p>
                      <p className="text-gray-500 text-xs truncate">
                        {log.serving_description || `${log.serving_g}g`}
                      </p>
                    </div>
                    <span className="text-gray-300 text-sm font-medium ml-2">{fmt(n.kcal, 1)} kcal</span>
                  </div>
                );
              })}
              <button
                className="w-full py-2.5 text-center text-brand text-sm font-medium"
                onClick={() => onAddFood(mealType)}
              >
                + Add Food
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ── Food Search Modal ─────────────────────────────────────────────────────────

// Segmented donut showing macro composition of a single food serving
function MacroDonut({ kcal, proteinG, netCarbsG, fatG }) {
  const R = 40, CX = 50, CY = 50;
  const C = 2 * Math.PI * R;
  const proteinKcal = proteinG * 4;
  const carbsKcal   = netCarbsG * 4;
  const fatKcal     = fatG * 9;
  const total = proteinKcal + carbsKcal + fatKcal || 1;
  const segs = [
    { pct: proteinKcal / total, color: '#60A5FA' },
    { pct: carbsKcal   / total, color: '#5FC9C0' },
    { pct: fatKcal     / total, color: '#F87171' },
  ];
  let acc = 0;
  return (
    <svg viewBox="0 0 100 100" width={100} height={100}>
      <circle cx={CX} cy={CY} r={R} fill="none" stroke="#252F40" strokeWidth={10} />
      {segs.map((seg, i) => {
        const len = seg.pct * C;
        const off = C / 4 - acc;
        acc += len;
        if (len < 1) return null;
        return (
          <circle key={i} cx={CX} cy={CY} r={R} fill="none"
            stroke={seg.color} strokeWidth={10}
            strokeDasharray={`${len - 1} ${C - len + 1}`}
            strokeDashoffset={off + 0.5}
          />
        );
      })}
      <text x="50" y="46" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">{Math.round(kcal)}</text>
      <text x="50" y="59" textAnchor="middle" fill="#8B95A7" fontSize="8">kcal</text>
    </svg>
  );
}

// Collapsible section wrapper used in FoodDetailModal
function DetailSection({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-bg-card mx-3 mb-2 rounded-2xl overflow-hidden">
      <button className="w-full flex items-center justify-between px-4 py-3.5" onClick={() => setOpen(o => !o)}>
        <span className="text-white font-semibold text-sm">{title}</span>
        <svg className={`w-4 h-4 text-gray-500 transition-transform ${open ? '' : 'rotate-180'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      </button>
      {open && <div className="border-t border-bg-input">{children}</div>}
    </div>
  );
}

// Single nutrient progress row used inside FoodDetailModal
function FoodNutrientRow({ label, value, target, unit, indent = false }) {
  const pct = target > 0 ? Math.min((value / target) * 100, 100) : 0;
  return (
    <div className={`py-2 border-b border-bg-input/40 last:border-0 ${indent ? 'pl-8 pr-4' : 'px-4'}`}>
      <div className="flex items-center justify-between mb-1">
        <span className={`text-xs ${indent ? 'text-gray-400' : 'text-white'}`}>
          {label}
          <span className="text-gray-500"> — {fmt(value, 1)} / {target > 0 ? `${target} ${unit}` : '(No Target)'}</span>
        </span>
        <span className="text-xs text-gray-500 ml-2 flex-shrink-0">{target > 0 ? `${Math.round(pct)}%` : '0%'}</span>
      </div>
      <div className="h-1 bg-bg-input rounded-full overflow-hidden">
        <div className="h-full rounded-full bg-accent-teal" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// Full-screen food detail view (Cronometer-style) — shown after selecting a food
function FoodDetailModal({ food, mealType: initMealType, date, profile, onBack, onSaved }) {
  const [amount, setAmount] = useState('1');
  const [servingIdx, setServingIdx] = useState(0);
  const [meal, setMeal] = useState(initMealType);
  const [saving, setSaving] = useState(false);
  const [showServingDrop, setShowServingDrop] = useState(false);
  const [showMealDrop, setShowMealDrop] = useState(false);

  const rawOptions = (food.servings || [])
    .map(s => ({ label: [s.portionDescription, s.modifier].filter(Boolean).join(' — '), grams: s.gramWeight }))
    .filter(s => s.label && s.grams > 0);
  const options = rawOptions.length > 0 ? [...rawOptions, { label: '100 g', grams: 100 }] : [{ label: '100 g', grams: 100 }];

  const selServing = options[servingIdx] || options[0];
  const servingG   = Math.max(0, (parseFloat(amount) || 0) * selServing.grams);
  const mult       = servingG / 100;

  const n = {
    kcal:        (parseFloat(food.calories_per_100g)    || 0) * mult,
    protein:     (parseFloat(food.protein_per_100g)     || 0) * mult,
    carbs:       (parseFloat(food.carbs_per_100g)       || 0) * mult,
    fat:         (parseFloat(food.fat_per_100g)         || 0) * mult,
    fiber:       (parseFloat(food.fiber_per_100g)       || 0) * mult,
    iron:        (parseFloat(food.iron_per_100g)        || 0) * mult,
    calcium:     (parseFloat(food.calcium_per_100g)     || 0) * mult,
    vitamin_a:   (parseFloat(food.vitamin_a_per_100g)   || 0) * mult,
    vitamin_c:   (parseFloat(food.vitamin_c_per_100g)   || 0) * mult,
    vitamin_b12: (parseFloat(food.vitamin_b12_per_100g) || 0) * mult,
    folate:      (parseFloat(food.folate_per_100g)      || 0) * mult,
    potassium:   (parseFloat(food.potassium_per_100g)   || 0) * mult,
  };
  const netCarbs = Math.max(0, n.carbs - n.fiber);

  const energyTarget  = calcEnergyTarget(profile);
  const proteinTarget = profile ? Math.round(parseFloat(profile.weight_kg || 60) * 1.6) : 120;
  const carbsTarget   = Math.round((energyTarget * 0.45) / 4);
  const fatTarget     = Math.round((energyTarget * 0.30) / 9);

  const macroKcal  = n.protein * 4 + netCarbs * 4 + n.fat * 9 || 1;
  const proteinPct = Math.round((n.protein * 4 / macroKcal) * 100);
  const carbsPct   = Math.round((netCarbs   * 4 / macroKcal) * 100);
  const fatPct     = Math.round((n.fat      * 9 / macroKcal) * 100);

  const handleSave = async () => {
    if (servingG <= 0) return;
    setSaving(true);
    try {
      const saveRes = await api.post('/foods', {
        fdc_id: food.fdc_id, name: food.name, brand: food.brand,
        calories_per_100g: food.calories_per_100g, protein_per_100g: food.protein_per_100g,
        carbs_per_100g: food.carbs_per_100g, fat_per_100g: food.fat_per_100g,
        fiber_per_100g: food.fiber_per_100g, iron_per_100g: food.iron_per_100g,
        calcium_per_100g: food.calcium_per_100g, vitamin_a_per_100g: food.vitamin_a_per_100g,
        vitamin_c_per_100g: food.vitamin_c_per_100g, vitamin_b12_per_100g: food.vitamin_b12_per_100g,
        folate_per_100g: food.folate_per_100g, potassium_per_100g: food.potassium_per_100g,
      });
      const foodId = saveRes.data.data.id;
      const logRes = await api.post('/food-logs', {
        foodId, meal_type: meal, serving_g: servingG,
        serving_description: `${amount} ${selServing.label}`,
        date,
      });
      onSaved(logRes.data.data);
    } catch (err) {
      console.error('Error saving food log:', err);
    } finally {
      setSaving(false);
    }
  };

  const hiLeft  = [
    { label: 'Fiber',     value: n.fiber,     target: 28,   unit: 'g'  },
    { label: 'Iron',      value: n.iron,      target: 18,   unit: 'mg' },
    { label: 'Calcium',   value: n.calcium,   target: 1000, unit: 'mg' },
    { label: 'Vitamin A', value: n.vitamin_a, target: 3000, unit: 'IU' },
  ];
  const hiRight = [
    { label: 'Vitamin C',      value: n.vitamin_c,   target: 90,   unit: 'mg' },
    { label: 'B12 (Cobalamin)',value: n.vitamin_b12, target: 2.4,  unit: 'µg' },
    { label: 'Folate',         value: n.folate,      target: 400,  unit: 'µg' },
    { label: 'Potassium',      value: n.potassium,   target: 3500, unit: 'mg' },
  ];

  return (
    <div className="fixed inset-0 z-[70] bg-bg flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-bg-input flex-shrink-0">
        <button onClick={onBack} className="text-gray-400 hover:text-white p-1 flex-shrink-0">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="flex-1 flex items-center gap-1.5 justify-center min-w-0">
          <svg className="w-4 h-4 text-brand flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
          </svg>
          <h1 className="text-white font-semibold text-base truncate">{food.name}</h1>
        </div>
        <button className="text-gray-400 hover:text-white p-1 flex-shrink-0">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01" />
          </svg>
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto pb-28">
        {/* Amount / Serving / Group */}
        <div className="bg-bg-card mx-3 mt-3 mb-2 rounded-2xl divide-y divide-bg-input">
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-white text-sm">Amount</span>
            <input type="number" value={amount} min="0.1" step="0.5"
              onChange={e => setAmount(e.target.value)}
              className="bg-bg-input text-white text-sm rounded-lg px-3 py-1.5 w-24 text-right outline-none focus:ring-1 ring-accent-teal"
            />
          </div>
          <div className="flex items-center justify-between px-4 py-3 gap-3">
            <span className="text-white text-sm flex-shrink-0">Serving Size</span>
            <div className="relative flex-1 min-w-0">
              <button
                onClick={() => { setShowServingDrop(v => !v); setShowMealDrop(false); }}
                className="w-full flex items-center justify-between bg-bg-input rounded-lg pl-3 pr-2.5 py-1.5">
                <span className="text-white text-xs truncate">{selServing.label} — {selServing.grams}g</span>
                <svg className="w-3.5 h-3.5 text-gray-500 flex-shrink-0 ml-1" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                </svg>
              </button>
              {showServingDrop && (
                <div className="absolute right-0 top-full mt-1 w-full z-20 bg-bg-card border border-white/10 rounded-xl overflow-hidden shadow-2xl">
                  {options.map((s, i) => (
                    <button key={i} onClick={() => { setServingIdx(i); setShowServingDrop(false); }}
                      className={`w-full text-left px-3 py-2.5 text-xs border-b border-white/5 last:border-0 ${
                        i === servingIdx ? 'text-accent-teal bg-white/5' : 'text-white'
                      }`}>
                      {s.label} — {s.grams}g
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-white text-sm">Group</span>
            <div className="relative">
              <button
                onClick={() => { setShowMealDrop(v => !v); setShowServingDrop(false); }}
                className="flex items-center gap-2 bg-bg-input rounded-lg pl-3 pr-2.5 py-1.5">
                <span className="text-white text-sm">{meal.charAt(0).toUpperCase() + meal.slice(1)}</span>
                <svg className="w-3.5 h-3.5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                </svg>
              </button>
              {showMealDrop && (
                <div className="absolute right-0 top-full mt-1 z-20 bg-bg-card border border-white/10 rounded-xl overflow-hidden shadow-2xl min-w-[160px]">
                  {[
                    { value: 'uncategorized', label: 'Uncategorized' },
                    { value: 'breakfast',     label: 'Breakfast' },
                    { value: 'lunch',         label: 'Lunch' },
                    { value: 'dinner',        label: 'Dinner' },
                    { value: 'snacks',        label: 'Snacks' },
                  ].map(opt => (
                    <button key={opt.value} onClick={() => { setMeal(opt.value); setShowMealDrop(false); }}
                      className={`w-full text-left px-4 py-2.5 text-sm border-b border-white/5 last:border-0 ${
                        meal === opt.value ? 'text-accent-teal bg-white/5' : 'text-white'
                      }`}>
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Info line */}
        <p className="text-center text-gray-500 text-xs px-4 py-2 mb-1">
          Nutritional Information per {amount} {selServing.label} — {fmt(servingG, 0)}g
        </p>

        {/* Energy Summary */}
        <DetailSection title="Energy Summary">
          <div className="flex items-center gap-3 px-4 py-4">
            <MacroDonut kcal={n.kcal} proteinG={n.protein} netCarbsG={netCarbs} fatG={n.fat} />
            <div className="flex-1 space-y-2">
              <p className="text-blue-400 text-sm">Protein ({proteinPct}%) — {fmt(n.protein)}g</p>
              <p className="text-accent-teal text-sm">Net Carbs ({carbsPct}%) — {fmt(netCarbs)}g</p>
              <p className="text-red-400 text-sm">Fat ({fatPct}%) — {fmt(n.fat)}g</p>
            </div>
          </div>
        </DetailSection>

        {/* Macronutrient Targets */}
        <DetailSection title="Macronutrient Targets">
          <div className="py-1">
            <FoodNutrientRow label="Energy"    value={n.kcal}    target={energyTarget}  unit="kcal" />
            <FoodNutrientRow label="Protein"   value={n.protein} target={proteinTarget} unit="g" />
            <FoodNutrientRow label="Net Carbs" value={netCarbs}  target={carbsTarget}   unit="g" />
            <FoodNutrientRow label="Fat"       value={n.fat}     target={fatTarget}     unit="g" />
          </div>
        </DetailSection>

        {/* Highlighted Targets — 2-column */}
        <DetailSection title="Highlighted Targets">
          <div className="flex py-3">
            <div className="flex-1 px-4 space-y-3 border-r border-bg-input">
              {hiLeft.map(item => {
                const pct = item.target > 0 ? Math.min((item.value / item.target) * 100, 100) : 0;
                return (
                  <div key={item.label}>
                    <div className="flex justify-between text-xs mb-0.5">
                      <span className="text-white">{item.label}</span>
                      <span className="text-gray-500">{Math.round(pct)}%</span>
                    </div>
                    <div className="h-1 bg-bg-input rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-accent-teal" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex-1 px-4 space-y-3">
              {hiRight.map(item => {
                const pct = item.target > 0 ? Math.min((item.value / item.target) * 100, 100) : 0;
                return (
                  <div key={item.label}>
                    <div className="flex justify-between text-xs mb-0.5">
                      <span className="text-white">{item.label}</span>
                      <span className="text-gray-500">{Math.round(pct)}%</span>
                    </div>
                    <div className="h-1 bg-bg-input rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-accent-teal" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </DetailSection>

        {/* Complete Nutrient Summary */}
        <DetailSection title="Complete Nutrient Summary" defaultOpen={false}>
          <div className="py-1">
            <p className="px-4 pt-2 pb-1 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">General</p>
            <FoodNutrientRow label="Energy (Consumed)" value={n.kcal}    target={energyTarget} unit="kcal" />
            <p className="px-4 pt-3 pb-1 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Vitamins</p>
            <FoodNutrientRow label="Vitamin A"        value={n.vitamin_a}   target={3000} unit="IU"  />
            <FoodNutrientRow label="Vitamin C"        value={n.vitamin_c}   target={90}   unit="mg"  />
            <FoodNutrientRow label="B12 (Cobalamin)"  value={n.vitamin_b12} target={2.4}  unit="µg"  />
            <FoodNutrientRow label="Folate"           value={n.folate}      target={400}  unit="µg"  />
            <p className="px-4 pt-3 pb-1 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Minerals</p>
            <FoodNutrientRow label="Calcium"          value={n.calcium}     target={1000} unit="mg"  />
            <FoodNutrientRow label="Iron"             value={n.iron}        target={18}   unit="mg"  />
            <FoodNutrientRow label="Potassium"        value={n.potassium}   target={3500} unit="mg"  />
            <p className="px-4 pt-3 pb-1 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Carbohydrates</p>
            <FoodNutrientRow label="Carbs (Total)"    value={n.carbs}       target={carbsTarget} unit="g" />
            <FoodNutrientRow label="Fiber"            value={n.fiber}       target={28}   unit="g"   indent />
            <FoodNutrientRow label="Carbs (Net)"      value={netCarbs}      target={carbsTarget} unit="g" indent />
            <p className="px-4 pt-3 pb-1 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Protein</p>
            <FoodNutrientRow label="Protein"          value={n.protein}     target={proteinTarget} unit="g" />
            <p className="px-4 pt-3 pb-1 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Lipids</p>
            <FoodNutrientRow label="Fat"              value={n.fat}         target={fatTarget}     unit="g" />
          </div>
        </DetailSection>
      </div>

      {/* Fixed SAVE button */}
      <div className="absolute bottom-0 left-0 right-0 px-5 pb-8 pt-4 bg-gradient-to-t from-bg to-transparent pointer-events-none">
        <button
          onClick={handleSave}
          disabled={saving || servingG <= 0}
          className="w-full py-4 bg-white text-gray-900 text-sm font-bold rounded-full tracking-widest disabled:opacity-50 active:scale-95 transition-transform pointer-events-auto"
        >
          {saving ? 'SAVING...' : 'SAVE'}
        </button>
      </div>
    </div>
  );
}

function FoodSearchModal({ mealType, date, profile, onClose, onLogged }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const debounceRef = useRef(null);

  const search = useCallback(async (q) => {
    if (!q || q.trim().length < 2) { setResults([]); return; }
    setLoading(true);
    try {
      const { data } = await api.get(`/foods/search?query=${encodeURIComponent(q)}`);
      setResults(data.data || []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleQueryChange = (e) => {
    const v = e.target.value;
    setQuery(v);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(v), 400);
  };

  // When a food is selected → open FoodDetailModal (full screen)
  if (selected) {
    return (
      <FoodDetailModal
        food={selected}
        mealType={mealType}
        date={date}
        profile={profile}
        onBack={() => setSelected(null)}
        onSaved={(newLog) => { onLogged(newLog); onClose(); }}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ background: 'rgba(0,0,0,0.7)' }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="mt-auto bg-bg-card rounded-t-3xl flex flex-col" style={{ maxHeight: '85vh' }}>
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-600 rounded-full" />
        </div>
        <div className="flex items-center justify-between px-4 pb-3 border-b border-bg-input">
          <h2 className="text-white font-semibold text-base">
            Add to {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
          </h2>
          <button onClick={onClose} className="text-gray-400 text-2xl leading-none">&times;</button>
        </div>

        {/* Search input */}
        <div className="px-4 py-3">
          <input
            type="text"
            placeholder="Search food..."
            value={query}
            onChange={handleQueryChange}
            autoFocus
            className="w-full bg-bg-input text-white rounded-xl px-4 py-3 text-sm outline-none placeholder-gray-500"
          />
        </div>
        {/* Results */}
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          {loading && <p className="text-gray-500 text-sm text-center py-4">Searching...</p>}
          {!loading && results.length === 0 && query.length >= 2 && (
            <p className="text-gray-500 text-sm text-center py-4">No results found</p>
          )}
          {results.map((food, i) => (
            <button
              key={food.fdc_id || i}
              onClick={() => setSelected(food)}
              className="w-full text-left flex items-center py-3 border-b border-bg-input last:border-0"
            >
              <div className="w-9 h-9 rounded-full bg-orange-500/20 flex items-center justify-center mr-3 flex-shrink-0">
                <span className="text-sm">🍎</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{food.name}</p>
                {food.brand && <p className="text-gray-500 text-xs truncate">{food.brand}</p>}
                <p className="text-gray-400 text-xs">{round(food.calories_per_100g)} kcal / 100g</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Bottom Nav ────────────────────────────────────────────────────────────────
function BottomNav({ navigate }) {
  return (
    <div style={{
      position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 430, backgroundColor: '#1A2332',
      borderTop: '1px solid #252F40', display: 'flex', alignItems: 'center',
      justifyContent: 'space-around', padding: '10px 0 20px', zIndex: 20,
    }}>
      {/* Discover */}
      <button type="button" onClick={() => navigate('/dashboard')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="12" width="4" height="9" rx="1" fill="#4A5568" />
          <rect x="10" y="7" width="4" height="14" rx="1" fill="#4A5568" />
          <rect x="17" y="3" width="4" height="18" rx="1" fill="#4A5568" />
        </svg>
        <span style={{ fontSize: 10, color: '#4A5568', fontWeight: 600 }}>Discover</span>
      </button>

      {/* Diary — active */}
      <button type="button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <rect x="4" y="3" width="16" height="18" rx="2" stroke="#FF6B3D" strokeWidth="1.8" />
          <path d="M8 8h8M8 12h8M8 16h5" stroke="#FF6B3D" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <span style={{ fontSize: 10, color: '#FF6B3D', fontWeight: 600 }}>Diary</span>
      </button>

      {/* Center + */}
      <button type="button" onClick={() => navigate('/dashboard')} style={{
        width: 52, height: 52, borderRadius: '50%', backgroundColor: '#FF6B3D',
        border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: -12,
      }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <line x1="12" y1="5" x2="12" y2="19" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="5" y1="12" x2="19" y2="12" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>

      {/* Foods */}
      <button type="button" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M12 2C8 2 5 6 5 10c0 5 4 10 7 12 3-2 7-7 7-12 0-4-3-8-7-8z" stroke="#4A5568" strokeWidth="1.8" />
          <circle cx="12" cy="10" r="2.5" stroke="#4A5568" strokeWidth="1.8" />
        </svg>
        <span style={{ fontSize: 10, color: '#4A5568', fontWeight: 600 }}>Foods</span>
      </button>

      {/* Settings */}
      <button type="button" onClick={() => navigate('/settings')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="3" stroke="#4A5568" strokeWidth="1.8" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" stroke="#4A5568" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span style={{ fontSize: 10, color: '#4A5568', fontWeight: 600 }}>Settings</span>
      </button>
    </div>
  );
}

// ── Main Diary Page ───────────────────────────────────────────────────────────
export default function Diary() {
  const navigate = useNavigate();
  const [date, setDate] = useState(todayStr());
  const [profile, setProfile] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [modal, setModal] = useState(null); // { mealType }
  const [waterOz, setWaterOz] = useState(0);       // total fl oz consumed
  const [waterBanner, setWaterBanner] = useState(true);
  const [waterOpen, setWaterOpen] = useState(true);
  const [customOzInput, setCustomOzInput] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [drainingIdx, setDrainingIdx] = useState(null); // cup whose water is animating out
  const [fadingIdx, setFadingIdx] = useState(null);     // cup that shrinks after drain
  const GOAL_OZ = 64;          // daily goal (8 × 8 fl oz)
  const FL_OZ_PER_CUP = 8;

  // Fetch profile once
  useEffect(() => {
    api.get('/profile').then(r => setProfile(r.data.data)).catch(() => {});
  }, []);

  // Fetch food logs for selected date
  useEffect(() => {
    let active = true;
    api.get(`/food-logs?date=${date}`)
      .then(({ data }) => { if (active) setLogs(data.data || []); })
      .catch(() => { if (active) setLogs([]); })
      .finally(() => { if (active) setLoadingLogs(false); });
    return () => { active = false; };
  }, [date]);

  const changeDate = (delta) => {
    const d = new Date(date + 'T00:00:00'); // local midnight
    d.setDate(d.getDate() + delta);
    setLoadingLogs(true);
    setDate(localDateStr(d)); // stay in local time
  };

  const handleLogged = (newLog) => {
    setLogs(prev => [...prev, newLog]);
  };

  const handleDeleteLog = async (logId) => {
    try {
      await api.delete(`/food-logs/${logId}`);
      setLogs(prev => prev.filter(l => l.id !== logId));
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  // Aggregate totals
  const totals = logs.reduce((acc, log) => {
    const n = calcNutrients(log);
    acc.kcal        += n.kcal;
    acc.protein     += n.protein;
    acc.carbs       += n.carbs;
    acc.fat         += n.fat;
    acc.fiber       += n.fiber;
    acc.iron        += n.iron;
    acc.calcium     += n.calcium;
    acc.vitamin_a   += n.vitamin_a;
    acc.vitamin_c   += n.vitamin_c;
    acc.vitamin_b12 += n.vitamin_b12;
    acc.folate      += n.folate;
    acc.potassium   += n.potassium;
    return acc;
  }, { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, iron: 0, calcium: 0, vitamin_a: 0, vitamin_c: 0, vitamin_b12: 0, folate: 0, potassium: 0 });

  const MEALS = [
    { key: 'uncategorized', label: 'Uncategorized' },
    { key: 'breakfast', label: 'Breakfast' },
    { key: 'lunch', label: 'Lunch' },
    { key: 'dinner', label: 'Dinner' },
    { key: 'snacks', label: 'Snacks' },
  ];

  return (
    <div className="min-h-screen bg-bg" style={{ paddingBottom: '80px' }}>
      {/* Header */}
      <div className="sticky top-0 z-30 bg-bg border-b border-bg-input">
        <div className="flex items-center justify-between px-4 py-3 max-w-md mx-auto">
          {/* Checkmark icon */}
          <div className="w-8 h-8 rounded-full border-2 border-accent-teal flex items-center justify-center">
            <svg className="w-4 h-4 text-accent-teal" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          {/* Date navigation */}
          <div className="flex items-center gap-3">
            <button onClick={() => changeDate(-1)} className="text-gray-400 hover:text-white p-1">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="text-white font-semibold text-sm w-24 text-center">{formatDisplayDate(date)}</span>
            <button onClick={() => changeDate(1)} className="text-gray-400 hover:text-white p-1">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Right icons */}
          <div className="flex items-center gap-2">
            <button className="text-gray-400 hover:text-white p-1">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
            <button className="text-gray-400 hover:text-white p-1">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="pt-3 max-w-md mx-auto">
        <SummaryCards totals={totals} profile={profile} />

        {/* Water section */}
        <div className="mx-3 mb-2 bg-bg-card rounded-2xl overflow-hidden">
          {/* Header */}
          <button
            className="w-full flex items-center justify-between px-4 py-3"
            onClick={() => setWaterOpen(o => !o)}
          >
            <div className="flex items-center gap-2">
              <span className="text-white font-semibold text-sm">Water</span>
              <span className="text-gray-400 text-sm">
                {waterOz} / {GOAL_OZ} fl oz
              </span>
            </div>
            <svg className={`w-4 h-4 text-gray-500 transition-transform ${waterOpen ? '' : 'rotate-180'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
          </button>

          {waterOpen && (() => {
            const filledCups   = Math.floor(waterOz / FL_OZ_PER_CUP);
            const partialFrac  = (waterOz % FL_OZ_PER_CUP) / FL_OZ_PER_CUP;
            const hasPartial   = partialFrac > 0;
            // Always show at least 8 cups; grow by 1 whenever the last cup is filled
            const totalDisplay = Math.max(8, filledCups + (hasPartial ? 1 : 0) + 1);
            const progressPct  = GOAL_OZ > 0 ? Math.min((waterOz / GOAL_OZ) * 100, 100) : 0;

            return (
              <div className="px-4 pb-4 border-t border-bg-input">
                {/* Cup grid — wraps when more than 8 */}
                <div className="flex flex-wrap gap-2 mt-3 mb-3">
                  {Array.from({ length: totalDisplay }).map((_, i) => {
                    const fullyFilled = i < filledCups;
                    const partialHere = i === filledCups && hasPartial;
                    const isNext      = i === filledCups + (hasPartial ? 1 : 0);
                    const frac        = partialHere ? partialFrac : (fullyFilled ? 1 : 0);
                    const clipId      = `wclip-${i}`;

                    const isDraining = drainingIdx === i;
                    const isFading   = fadingIdx   === i;

                    return (
                      <button
                        key={i}
                        onClick={() => {
                          if (drainingIdx !== null) return; // block during drain animation
                          if (fullyFilled || partialHere) {
                            // Phase 1: drain water (400ms), Phase 2: cup fades (200ms)
                            setDrainingIdx(i);
                            setTimeout(() => {
                              setDrainingIdx(null);
                              setFadingIdx(i);
                              setTimeout(() => {
                                setWaterOz(i * FL_OZ_PER_CUP);
                                setFadingIdx(null);
                              }, 200);
                            }, 400);
                          } else {
                            setWaterOz((i + 1) * FL_OZ_PER_CUP);
                          }
                        }}
                        style={{
                          width: 40,
                          opacity: isFading ? 0 : 1,
                          transform: isFading ? 'scale(0.5)' : 'scale(1)',
                          transition: isFading ? 'opacity 0.2s ease, transform 0.2s ease' : 'none',
                        }}
                        className="flex flex-col items-center"
                      >
                        <svg viewBox="0 0 40 50" width={40} height={50}>
                          <defs>
                            {/* Clip to cup shape so fill doesn't bleed outside */}
                            <clipPath id={clipId}>
                              <path d="M6 8 L10 46 L30 46 L34 8 Z" />
                            </clipPath>
                          </defs>
                          {/* Cup body outline */}
                          <path d="M6 8 L10 46 L30 46 L34 8 Z" fill="none" stroke="#4B5563" strokeWidth="2" strokeLinejoin="round" />
                          <rect x="4" y="5" width="32" height="5" rx="1" fill="none" stroke="#4B5563" strokeWidth="2" />
                          {/* Teal fill — scaleY from bottom, animates to 0 when draining */}
                          {frac > 0 && (
                            <g clipPath={`url(#${clipId})`}>
                              <rect
                                x="0" y="8" width="40" height="38"
                                fill="#5FC9C0"
                                style={{
                                  transformOrigin: '20px 46px',
                                  transform: isDraining ? 'scaleY(0)' : `scaleY(${frac})`,
                                  transition: isDraining ? 'transform 0.4s ease-in' : 'none',
                                }}
                              />
                            </g>
                          )}
                          {/* Rim fill when full and not draining */}
                          {fullyFilled && !isDraining && (
                            <rect x="4" y="5" width="32" height="5" rx="1" fill="#5FC9C0" />
                          )}
                          {/* − indicator on filled/partial cups */}
                          {(fullyFilled || partialHere) && !isDraining && (
                            <line x1="12" y1="27" x2="28" y2="27" stroke="#0F1626" strokeWidth="3" strokeLinecap="round" />
                          )}
                          {/* + indicator on next empty cup */}
                          {isNext && (
                            <>
                              <line x1="20" y1="18" x2="20" y2="36" stroke="#5FC9C0" strokeWidth="2.5" strokeLinecap="round" />
                              <line x1="12" y1="27" x2="28" y2="27" stroke="#5FC9C0" strokeWidth="2.5" strokeLinecap="round" />
                            </>
                          )}
                        </svg>
                      </button>
                    );
                  })}
                </div>

                {/* Info banner */}
                {waterBanner && (
                  <div className="flex items-start justify-between bg-accent-teal/10 border border-accent-teal/30 rounded-xl px-3 py-2.5 mb-3">
                    <p className="text-accent-teal text-xs leading-snug flex-1 pr-2">
                      Water added here will contribute to your total water nutrient target.
                    </p>
                    <button onClick={() => setWaterBanner(false)} className="text-accent-teal/70 hover:text-accent-teal text-lg leading-none mt-0.5">&times;</button>
                  </div>
                )}

                {/* Total water progress */}
                <div className="bg-bg-input rounded-xl px-4 py-3 mb-3">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-white text-xs font-semibold">
                      Total Water
                      <span className="text-gray-400 font-normal"> – {waterOz}.0 / {GOAL_OZ}.0 fl oz</span>
                    </span>
                    <span className={`text-xs ${waterOz > GOAL_OZ ? 'text-yellow-400' : 'text-gray-400'}`}>
                      {GOAL_OZ > 0 ? Math.round((waterOz / GOAL_OZ) * 100) : 0}%
                    </span>
                  </div>
                  <div className="h-2 bg-bg-card rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent-teal transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Custom oz input */}
                {showCustomInput && (
                  <div className="flex items-center gap-2 mb-3">
                    <input
                      type="number"
                      min="1"
                      max="200"
                      placeholder="fl oz"
                      value={customOzInput}
                      onChange={e => setCustomOzInput(e.target.value)}
                      className="flex-1 bg-bg-input text-white text-sm rounded-lg px-3 py-2 outline-none border border-bg-input focus:border-accent-teal"
                    />
                    <button
                      onClick={() => {
                        const oz = parseFloat(customOzInput);
                        if (!isNaN(oz) && oz > 0) setWaterOz(w => w + oz);
                        setCustomOzInput('');
                        setShowCustomInput(false);
                      }}
                      className="bg-accent-teal text-bg-DEFAULT font-bold text-xs px-4 py-2 rounded-lg"
                    >
                      ADD
                    </button>
                    <button
                      onClick={() => { setCustomOzInput(''); setShowCustomInput(false); }}
                      className="text-gray-500 hover:text-white text-xs px-2 py-2"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex justify-between">
                  <button
                    onClick={() => setShowCustomInput(v => !v)}
                    className="flex items-center gap-1.5 text-accent-teal text-xs font-semibold tracking-wide"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                    </svg>
                    ADD CUSTOM
                  </button>
                  <button className="flex items-center gap-1.5 text-accent-teal text-xs font-semibold tracking-wide">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    WATER SETTINGS
                  </button>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Meal sections */}
        {MEALS.map(meal => (
          <MealSection
            key={meal.key}
            title={meal.label}
            mealType={meal.key}
            logs={logs.filter(l => l.meal_type === meal.key)}
            onAddFood={(mealType) => setModal({ mealType })}
            onDeleteLog={handleDeleteLog}
            loading={loadingLogs}
            waterOz={meal.key === 'uncategorized' ? waterOz : 0}
          />
        ))}
      </div>

      {/* Food search modal */}
      {modal && (
        <FoodSearchModal
          mealType={modal.mealType}
          date={date}
          profile={profile}
          onClose={() => setModal(null)}
          onLogged={handleLogged}
        />
      )}

      <BottomNav navigate={navigate} />
    </div>
  );
}
