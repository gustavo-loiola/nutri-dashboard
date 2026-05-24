// ============================================================
// Diário Nutricional - lógica principal
// Backend: Flask local em /api/data
// ============================================================

const DEFAULT_GOALS = {
  kcal: 2200, protein: 150, carb: 250, fat: 70, fiber: 25, sodium: 2000,
};

const DEFAULT_PROFILE = {
  sex: null, age: null, heightCm: null, weightKg: null,
  activityLevel: "moderate",
  goalType: "maintain",
  macroDist: { protein: 30, carb: 40, fat: 30 },
  trainingDays: [],
  trainingKcalBonus: 0,
};

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_ADJUSTMENTS = {
  cut: 0.8,
  maintain: 1.0,
  bulk: 1.1,
};

const MACRO_PRESETS = {
  cut:       { protein: 40, carb: 35, fat: 25 },
  balanced:  { protein: 30, carb: 40, fat: 30 },
  lowcarb:   { protein: 35, carb: 25, fat: 40 },
  bulk:      { protein: 25, carb: 50, fat: 25 },
};

const MEAL_LABELS = {
  cafe: "Café da manhã",
  lanche_manha: "Lanche da manhã",
  almoco: "Almoço",
  lanche_tarde: "Lanche da tarde",
  jantar: "Jantar",
  ceia: "Ceia",
};
// Cor de acento sutil por refeição (border-left no meal-block, gradient no header)
const MEAL_ACCENT = {
  cafe: "#fb923c",
  lanche_manha: "#84cc16",
  almoco: "#fbbf24",
  lanche_tarde: "#a3e635",
  jantar: "#818cf8",
  ceia: "#a78bfa",
};
const MEAL_ORDER = ["cafe", "lanche_manha", "almoco", "lanche_tarde", "jantar", "ceia"];

const MACRO_DEFS = [
  { key: "kcal",    label: "Calorias",   unit: "kcal", reverse: false, color: "#4ade80" },
  { key: "protein", label: "Proteína",   unit: "g",    reverse: false, color: "#60a5fa" },
  { key: "carb",    label: "Carboidrato",unit: "g",    reverse: false, color: "#fbbf24" },
  { key: "fat",     label: "Gordura",    unit: "g",    reverse: false, color: "#f87171" },
  { key: "fiber",   label: "Fibra",      unit: "g",    reverse: false, color: "#a855f7" },
  { key: "sodium",  label: "Sódio",      unit: "mg",   reverse: true,  color: "#94a3b8" },
];

// Micronutrientes — RDA = EU NRV (valores de refer. para rotulagem)
const MICRO_DEFS = [
  { key: "calcium",   label: "Cálcio",         unit: "mg", rda: 1000, color: "#e0e7ff" },
  { key: "iron",      label: "Ferro",          unit: "mg", rda: 14,   color: "#fca5a5" },
  { key: "magnesium", label: "Magnésio",       unit: "mg", rda: 375,  color: "#fcd34d" },
  { key: "zinc",      label: "Zinco",          unit: "mg", rda: 10,   color: "#a7f3d0" },
  { key: "potassium", label: "Potássio",       unit: "mg", rda: 3500, color: "#c4b5fd" },
  { key: "vitA",      label: "Vit. A",         unit: "µg", rda: 800,  color: "#fdba74" },
  { key: "vitC",      label: "Vit. C",         unit: "mg", rda: 80,   color: "#86efac" },
  { key: "vitD",      label: "Vit. D",         unit: "µg", rda: 15,   color: "#fde047" },
  { key: "vitB12",    label: "Vit. B12",       unit: "µg", rda: 2.5,  color: "#f9a8d4" },
];

// --------------------------------------------------------------
// Estado em memória
// --------------------------------------------------------------
let state = {
  currentDate: toISODate(new Date()),
  selectedFood: null,
  selectedIngredient: null,
  ingredientList: [],          // ingredientes da receita em edição
  editingRecipeId: null,
  customFoods: [],
  recipes: [],
  diary: {},
  goals: { ...DEFAULT_GOALS },
  profile: { ...DEFAULT_PROFILE },
  weightLog: [],
  editingCustomFoodId: null,
};

let charts = { trend: null, pie: null, goals: null, weight: null };

// --------------------------------------------------------------
// Helpers
// --------------------------------------------------------------
function toISODate(d) {
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

function formatDateBR(iso) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function normalize(s) {
  return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function round1(n) { return Math.round(n * 10) / 10; }
function round2(n) { return Math.round(n * 100) / 100; }
function round0(n) { return Math.round(n); }

function formatGoal(value, def) {
  // Calorias e sódio: inteiro. Outros macros: até 2 casas decimais.
  if (def.key === "kcal" || def.key === "sodium") return round0(value);
  return round2(value);
}

function toast(msg, kind = "success") {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.className = `toast ${kind}`;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 2200);
}

// --------------------------------------------------------------
// Persistência via API Flask
// --------------------------------------------------------------
async function loadData() {
  try {
    const r = await fetch("/api/data");
    if (!r.ok) throw new Error("API offline");
    const data = await r.json();
    state.customFoods = data.customFoods || [];
    state.diary = data.diary || {};
    state.recipes = data.recipes || [];
    state.goals = { ...DEFAULT_GOALS, ...(data.goals || {}) };
    state.profile = {
      ...DEFAULT_PROFILE,
      ...(data.profile || {}),
      macroDist: { ...DEFAULT_PROFILE.macroDist, ...((data.profile || {}).macroDist || {}) },
    };
    state.weightLog = Array.isArray(data.weightLog) ? data.weightLog : [];
  } catch (e) {
    document.getElementById("server-warning").classList.remove("hidden");
    throw e;
  }
}

let saveTimer = null;
async function saveData() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try {
      const r = await fetch("/api/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customFoods: state.customFoods,
          diary: state.diary,
          recipes: state.recipes,
          goals: state.goals,
          profile: state.profile,
          weightLog: state.weightLog,
        }),
      });
      if (!r.ok) throw new Error();
    } catch (e) {
      toast("Erro ao salvar no servidor!", "error");
    }
  }, 200);
}

// --------------------------------------------------------------
// Alimentos / receitas (tudo unificado pra busca)
// --------------------------------------------------------------
function getAllFoods() {
  // Receitas viram "alimentos virtuais" com macros computados por 100 g.
  const recipeFoods = state.recipes.map(r => {
    const macros = computeRecipeMacros(r);
    const out = {
      id: r.id,
      name: r.name,
      category: "Receita",
      kcal: macros.per100.kcal,
      protein: macros.per100.protein,
      carb: macros.per100.carb,
      fat: macros.per100.fat,
      fiber: macros.per100.fiber,
      sodium: macros.per100.sodium,
      isRecipe: true,
    };
    if (macros.densityGperMl) out.densityGperMl = round2(macros.densityGperMl);
    return out;
  });
  return [...TACO_FOODS, ...FRENCH_FOODS, ...state.customFoods, ...recipeFoods];
}

function findFood(id) {
  return getAllFoods().find(f => f.id === id);
}

function foodSourceLabel(food) {
  if (food.isRecipe) return "recipe";
  if (food.id.startsWith("custom_off_")) return "off";
  if (food.id.startsWith("custom_")) return "custom";
  if (food.id.startsWith("fr_")) return "FR";
  if (food.id.startsWith("taco_") || food.id.startsWith("supl_")) return "TACO";
  return "other";
}

function badgeFor(food) {
  const src = foodSourceLabel(food);
  let out = "";
  if (src === "recipe") out += '<span class="badge badge-recipe">RECEITA</span>';
  if (src === "off") out += '<span class="badge badge-off">OFF</span>';
  if (src === "custom") out += '<span class="badge badge-custom">CUSTOM</span>';
  if (food.nutriscore) {
    const grade = food.nutriscore.toLowerCase();
    out += `<span class="nutriscore nutriscore-${grade}" title="Nutri-Score ${food.nutriscore.toUpperCase()}">${food.nutriscore.toUpperCase()}</span>`;
  }
  return out;
}

function computeMacrosFor(food, grams) {
  const f = grams / 100;
  const out = {
    kcal: (food.kcal || 0) * f,
    protein: (food.protein || 0) * f,
    carb: (food.carb || 0) * f,
    fat: (food.fat || 0) * f,
    fiber: (food.fiber || 0) * f,
    sodium: (food.sodium || 0) * f,
  };
  for (const def of MICRO_DEFS) {
    out[def.key] = (food[def.key] || 0) * f;
  }
  return out;
}

function emptyMacroAccumulator() {
  const acc = { kcal: 0, protein: 0, carb: 0, fat: 0, fiber: 0, sodium: 0 };
  for (const def of MICRO_DEFS) acc[def.key] = 0;
  return acc;
}

function computeEntryMacros(entry) {
  const food = findFood(entry.foodId);
  if (!food) return emptyMacroAccumulator();
  return computeMacrosFor(food, entry.grams);
}

function computeDayTotals(dateISO) {
  const entries = state.diary[dateISO] || [];
  return entries.reduce((acc, e) => {
    const m = computeEntryMacros(e);
    for (const k of Object.keys(m)) acc[k] = (acc[k] || 0) + m[k];
    return acc;
  }, emptyMacroAccumulator());
}

// --------------------------------------------------------------
// Receitas
// --------------------------------------------------------------
function computeRecipeMacros(recipe) {
  // Totais somando ingredientes (cada ingrediente: foodId, grams).
  const total = { kcal: 0, protein: 0, carb: 0, fat: 0, fiber: 0, sodium: 0 };
  let totalGrams = 0;
  let totalMl = 0;
  let allHaveDensity = true;
  for (const ing of recipe.ingredients || []) {
    // Buscar nos alimentos sem incluir receitas (evita recursão).
    const food = [...TACO_FOODS, ...FRENCH_FOODS, ...state.customFoods].find(f => f.id === ing.foodId);
    if (!food) continue;
    const m = computeMacrosFor(food, ing.grams);
    for (const k of Object.keys(total)) total[k] += m[k];
    totalGrams += ing.grams;
    if (food.densityGperMl) totalMl += ing.grams / food.densityGperMl;
    else allHaveDensity = false;
  }
  const yieldG = recipe.yieldGrams && recipe.yieldGrams > 0 ? recipe.yieldGrams : totalGrams;
  const per100 = {};
  for (const k of Object.keys(total)) per100[k] = yieldG > 0 ? (total[k] / yieldG) * 100 : 0;
  // Densidade derivada da mistura: só quando todos os ingredientes têm densidade E o
  // yield bate com a soma de massas (cozimento com evaporação invalidaria a derivação).
  let densityGperMl = null;
  if (allHaveDensity && totalGrams > 0 && totalMl > 0) {
    const yieldDeviates = recipe.yieldGrams && Math.abs(recipe.yieldGrams - totalGrams) / totalGrams > 0.05;
    if (!yieldDeviates) densityGperMl = totalGrams / totalMl;
  }
  return { total, per100, totalGrams, yieldG, densityGperMl };
}

// --------------------------------------------------------------
// Renderização: Diário
// --------------------------------------------------------------
const WEEKDAY_LABELS_PT = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
const MONTH_LABELS_PT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function renderDiary() {
  document.getElementById("current-date").value = state.currentDate;
  renderWeekdayLabel();
  renderDateSparkline();
  renderTotals();
  renderMeals();
}

function renderWeekdayLabel() {
  const el = document.getElementById("date-weekday");
  if (!el) return;
  const [y, m, d] = state.currentDate.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const weekday = WEEKDAY_LABELS_PT[dt.getDay()];
  const monthName = MONTH_LABELS_PT[dt.getMonth()];
  const todayISO = toISODate(new Date());
  const isToday = state.currentDate === todayISO;
  el.textContent = `${weekday} · ${d} de ${monthName}${isToday ? " (hoje)" : ""}`;
  el.classList.toggle("is-today", isToday);
}

function renderDateSparkline() {
  const svg = document.getElementById("date-sparkline");
  const labelEl = document.getElementById("date-sparkline-label");
  if (!svg) return;
  // Pega 7 dias terminando no dia selecionado
  const dates = [];
  const [y, m, d] = state.currentDate.split("-").map(Number);
  const cur = new Date(y, m - 1, d);
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(cur); dt.setDate(cur.getDate() - i);
    dates.push(toISODate(dt));
  }
  const values = dates.map(iso => computeDayTotals(iso).kcal);
  const goal = (getEffectiveGoals(state.currentDate).kcal) || 2200;
  const yMax = Math.max(goal * 1.2, ...values, 1);
  const W = 140, H = 36, PAD = 3;
  const xStep = (W - PAD * 2) / 6;
  const pts = values.map((v, i) => ({
    x: PAD + i * xStep,
    y: H - PAD - (v / yMax) * (H - PAD * 2),
  }));
  const pathLine = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const pathArea = pathLine + ` L${pts[pts.length - 1].x.toFixed(1)} ${H - PAD} L${pts[0].x.toFixed(1)} ${H - PAD} Z`;
  const goalY = H - PAD - (goal / yMax) * (H - PAD * 2);
  const dotsHtml = pts.map((p, i) => {
    const isCurrent = i === pts.length - 1;
    const r = isCurrent ? 3 : 1.8;
    return `<circle class="spark-dot${isCurrent ? " current" : ""}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}"/>`;
  }).join("");
  svg.innerHTML = `
    <line class="spark-baseline" x1="${PAD}" x2="${W - PAD}" y1="${goalY.toFixed(1)}" y2="${goalY.toFixed(1)}"/>
    <path class="spark-area" d="${pathArea}"/>
    <path class="spark-line" d="${pathLine}"/>
    ${dotsHtml}`;
  // Resumo: média dos 7 dias com dados
  const withData = values.filter(v => v > 0);
  if (labelEl) {
    if (withData.length === 0) labelEl.textContent = "últimos 7 dias · sem dados";
    else {
      const avg = withData.reduce((a, b) => a + b, 0) / withData.length;
      labelEl.textContent = `7 dias · média ${round0(avg)} kcal`;
    }
  }
}

const RING_CIRCUMFERENCE = 326.73; // 2 * π * 52

// --------------------------------------------------------------
// Sistema de ícones — SVG stroke, currentColor, escala via font-size
// Padrão: 24×24 viewBox, fill="none", stroke="currentColor", stroke-width:1.7
// Usados na bottom-nav, empty states, streak e ações; coesos com o design.
// --------------------------------------------------------------
const ICONS = {
  diary: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H18a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6.5A1.5 1.5 0 0 1 5 19.5v-15z"/><path d="M5 7h14"/><path d="M9 11h6M9 14h6M9 17h4"/></svg>',
  trends: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17 9 11l4 4 8-9"/><path d="M15 6h6v6"/></svg>',
  recipes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10v18l-5-3-5 3z"/><path d="M10 10l1.5 1.5L15 8"/></svg>',
  foods: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21c-4 0-7-3-7-7 0-5 4-10 9-10 3 0 5 2 5 5 0 6-3 12-7 12z"/><path d="M8 16c0-4 3-7 7-8"/></svg>',
  goals: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>',
  profile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6"/></svg>',
  history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16"/><path d="M8 3v4M16 3v4"/><path d="M9 14h2M9 17h6M13 14h2"/></svg>',
  plate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="7"/><circle cx="12" cy="13" r="3.5"/><path d="M12 3v3"/></svg>',
  notebook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10v18l-5-3-5 3z"/><path d="M10 10l1.5 1.5L15 8"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16"/><path d="M8 3v4M16 3v4"/></svg>',
  scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M12 6v3"/><path d="M8 13c0-2 2-3 4-3s4 1 4 3"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c0 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 1 1 2 2 3 4z"/><path d="M10 16c0-1.5 1-2.5 2-2.5s2 1 2 2.5"/></svg>',
};

function icon(name, opts = {}) {
  const svg = ICONS[name] || "";
  if (!svg) return "";
  const size = opts.size ? ` style="width:${opts.size}px;height:${opts.size}px"` : "";
  const cls = opts.cls ? ` class="${opts.cls}"` : "";
  // Insere atributos na tag svg de abertura
  return svg.replace("<svg", `<svg${cls}${size} aria-hidden="true"`);
}

let _lastKcalHitGoal = null; // null = primeiro render (não celebra)

function renderTotals() {
  const totals = computeDayTotals(state.currentDate);
  const effectiveGoals = getEffectiveGoals(state.currentDate);
  const grid = document.getElementById("totals-grid");

  // ---- Anel de calorias ----
  const kcalDef = MACRO_DEFS.find(d => d.key === "kcal");
  const kcalValue = totals.kcal;
  const kcalGoal = effectiveGoals.kcal || 0;
  const kcalPct = kcalGoal > 0 ? (kcalValue / kcalGoal) * 100 : 0;
  const kcalProgressEl = document.getElementById("kcal-ring-progress");
  const kcalValueEl = document.getElementById("kcal-ring-value");
  const kcalMetaEl = document.getElementById("kcal-ring-meta");
  const kcalWrapEl = document.getElementById("kcal-ring-wrap");
  if (kcalProgressEl && kcalValueEl && kcalMetaEl) {
    const clampedPct = Math.min(kcalPct, 100);
    kcalProgressEl.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - clampedPct / 100));
    kcalProgressEl.classList.remove("over", "way-over");
    if (kcalPct > 110) kcalProgressEl.classList.add("way-over");
    else if (kcalPct > 100) kcalProgressEl.classList.add("over");
    kcalValueEl.textContent = round0(kcalValue);
    if (kcalGoal > 0) {
      const remaining = kcalGoal - kcalValue;
      kcalMetaEl.textContent = remaining > 0
        ? `${round0(remaining)} restantes`
        : `+${round0(-remaining)} acima`;
    } else {
      kcalMetaEl.textContent = "sem meta";
    }
    // Celebração: dispara só na transição false→true (não no primeiro render)
    const hitGoal = kcalGoal > 0 && kcalPct >= 100 && kcalPct <= 115;
    if (hitGoal && _lastKcalHitGoal === false && kcalWrapEl) {
      kcalWrapEl.classList.remove("celebrate");
      void kcalWrapEl.offsetWidth; // reflow para reiniciar animação
      kcalWrapEl.classList.add("celebrate");
      setTimeout(() => kcalWrapEl.classList.remove("celebrate"), 800);
    }
    _lastKcalHitGoal = hitGoal;
  }

  // Tag de "dia de treino" visível antes do grid
  const trainingTag = isTrainingDay(state.currentDate) && (state.profile.trainingKcalBonus || 0) > 0
    ? `<div class="hint" style="margin:0 0 4px; grid-column: 1 / -1"><span class="training-day-tag">DIA DE TREINO</span> +${state.profile.trainingKcalBonus} kcal aplicadas à meta de hoje.</div>`
    : "";
  // Grid mostra macros principais (target goals): proteína, carbo, gordura, fibra.
  // Kcal está no anel; sódio (limite) vai numa strip separada abaixo.
  grid.innerHTML = trainingTag + MACRO_DEFS.filter(d => d.key !== "kcal" && !d.reverse).map(def => {
    const value = totals[def.key];
    const goal = effectiveGoals[def.key] || 0;
    const pct = goal > 0 ? (value / goal) * 100 : 0;
    let cls = "";
    let onTarget = false;
    if (pct > 110) cls = "way-over"; else if (pct > 100) cls = "over";
    if (pct >= 90 && pct <= 110) onTarget = true;
    const v = round1(value);
    const targetPct = Math.min(pct, 100);
    return `
      <div class="total-item${onTarget ? " on-target" : ""}">
        <div class="total-label">${def.label}</div>
        <div class="total-value">${v} <span style="font-size:var(--text-sm);color:var(--text-dim);font-weight:500">${def.unit}</span></div>
        <div class="total-goal">Meta: ${formatGoal(goal, def)} ${def.unit} (${round0(pct)}%)</div>
        <div class="progress-bar"><div class="progress-fill ${cls}" data-target-pct="${targetPct}" style="width:0%"></div></div>
      </div>`;
  }).join("");

  // Limit strip: sódio (e qualquer outro reverse-goal). Visualmente subordinado.
  const sodiumStripEl = document.getElementById("sodium-strip");
  if (sodiumStripEl) {
    sodiumStripEl.innerHTML = MACRO_DEFS.filter(d => d.reverse).map(def => {
      const value = totals[def.key];
      const goal = effectiveGoals[def.key] || 0;
      const pct = goal > 0 ? (value / goal) * 100 : 0;
      let cls = "";
      if (pct > 100) cls = "way-over"; else if (pct > 80) cls = "over";
      const v = round0(value);
      const targetPct = Math.min(pct, 100);
      return `
        <div class="limit-strip">
          <div class="limit-strip-label">${def.label} <span style="opacity:0.7">(limite)</span></div>
          <div class="limit-strip-bar"><div class="progress-fill ${cls}" data-target-pct="${targetPct}" style="width:0%"></div></div>
          <div class="limit-strip-value">${v} / ${formatGoal(goal, def)} ${def.unit}<span class="pct">${round0(pct)}%</span></div>
        </div>`;
    }).join("");
    animateProgressFills(sodiumStripEl);
  }

  // Anima barras: width:0 → target no próximo frame (dispara transition CSS)
  animateProgressFills(grid);

  // Micronutrientes (collapsible)
  const microsGrid = document.getElementById("micros-grid");
  if (microsGrid) {
    microsGrid.innerHTML = MICRO_DEFS.map(def => {
      const value = totals[def.key] || 0;
      const pct = def.rda > 0 ? (value / def.rda) * 100 : 0;
      let cls = "";
      if (pct > 200) cls = "way-over"; else if (pct > 110) cls = "over";
      const displayVal = value < 1 ? round2(value) : round1(value);
      const targetPct = Math.min(pct, 100);
      return `
        <div class="micro-item">
          <div class="micro-label">${def.label}</div>
          <div class="micro-value">${displayVal} <span class="micro-unit">${def.unit}</span></div>
          <div class="micro-rda">RDA ${def.rda} ${def.unit} (${round0(pct)}%)</div>
          <div class="progress-bar"><div class="progress-fill ${cls}" data-target-pct="${targetPct}" style="background:${def.color}; width:0%"></div></div>
        </div>`;
    }).join("");
    animateProgressFills(microsGrid);
  }
}

function animateProgressFills(container) {
  // Lê os data-target-pct e, no próximo frame, aplica os widths reais.
  // O CSS transition em .progress-fill (width 0.5s ease) faz a animação.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      container.querySelectorAll(".progress-fill[data-target-pct]").forEach(el => {
        el.style.width = el.dataset.targetPct + "%";
      });
    });
  });
}

function renderMeals() {
  const container = document.getElementById("meals-container");
  const entries = state.diary[state.currentDate] || [];
  if (entries.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">${icon("plate")}</div>
        <div class="empty-state-title">Nenhuma refeição registrada</div>
        <div class="empty-state-hint">Use o campo acima para buscar e adicionar seu primeiro alimento do dia.</div>
      </div>`;
    return;
  }
  const byMeal = {};
  entries.forEach((e, idx) => {
    if (!byMeal[e.meal]) byMeal[e.meal] = [];
    byMeal[e.meal].push({ entry: e, idx });
  });

  container.innerHTML = MEAL_ORDER.filter(m => byMeal[m]).map(meal => {
    const items = byMeal[meal];
    const mealTotals = items.reduce((acc, { entry }) => {
      const m = computeEntryMacros(entry);
      acc.kcal += m.kcal; acc.protein += m.protein;
      acc.carb += m.carb; acc.fat += m.fat; acc.fiber += m.fiber;
      return acc;
    }, { kcal: 0, protein: 0, carb: 0, fat: 0, fiber: 0 });

    const rows = items.map(({ entry, idx }) => {
      const food = findFood(entry.foodId);
      const macros = computeEntryMacros(entry);
      const qtyLabel = entry.unit === "ml"
        ? `${round1(entry.amount)} ml (${round0(entry.grams)} g)`
        : `${round0(entry.grams)} g`;
      return `
        <div class="entry" data-entry-idx="${idx}">
          <div>
            <div class="entry-name">${food ? food.name : "(alimento removido)"} ${food ? badgeFor(food) : ""}</div>
            <div class="entry-meta clickable" data-edit-idx="${idx}" title="Clicar para editar">${qtyLabel}</div>
          </div>
          <div class="entry-macros">
            <span class="em-kcal">${round0(macros.kcal)} kcal</span>
            <span class="em-detail">P ${round1(macros.protein)}g · C ${round1(macros.carb)}g · G ${round1(macros.fat)}g</span>
          </div>
          <button class="remove-btn" data-remove-idx="${idx}" title="Remover">&times;</button>
        </div>`;
    }).join("");

    return `
      <div class="meal-block" style="--meal-accent: ${MEAL_ACCENT[meal]}">
        <div class="meal-header">
          <span class="meal-title">${MEAL_LABELS[meal]}</span>
          <span class="meal-macros-detail">
            <span><strong style="color:var(--text)">${round0(mealTotals.kcal)}</strong> kcal</span>
            <span>P <strong style="color:var(--text)">${round1(mealTotals.protein)}</strong>g</span>
            <span>C <strong style="color:var(--text)">${round1(mealTotals.carb)}</strong>g</span>
            <span>G <strong style="color:var(--text)">${round1(mealTotals.fat)}</strong>g</span>
            <span>Fibra <strong style="color:var(--text)">${round1(mealTotals.fiber)}</strong>g</span>
          </span>
        </div>
        ${rows}
      </div>`;
  }).join("");

  container.querySelectorAll("[data-remove-idx]").forEach(btn => {
    btn.addEventListener("click", () => removeEntry(parseInt(btn.dataset.removeIdx, 10)));
  });
  container.querySelectorAll("[data-edit-idx]").forEach(el => {
    el.addEventListener("click", () => startInlineEdit(parseInt(el.dataset.editIdx, 10), el));
  });
}

function startInlineEdit(idx, metaEl) {
  const entries = state.diary[state.currentDate] || [];
  const entry = entries[idx];
  if (!entry) return;
  const food = findFood(entry.foodId);
  const allowMl = !!(food && food.densityGperMl);
  const currentAmount = entry.amount != null ? entry.amount : entry.grams;
  const currentUnit = entry.unit || "g";

  metaEl.outerHTML = `
    <div class="entry-edit-form" data-edit-row="${idx}">
      <input type="number" min="0" step="0.1" value="${currentAmount}" id="edit-amount-${idx}">
      <select id="edit-unit-${idx}">
        <option value="g" ${currentUnit === "g" ? "selected" : ""}>g</option>
        <option value="ml" ${currentUnit === "ml" ? "selected" : ""} ${allowMl ? "" : "disabled"}>ml</option>
      </select>
      <button class="primary-btn" data-save-edit="${idx}">OK</button>
      <button class="secondary-btn" data-cancel-edit="${idx}">×</button>
    </div>`;

  const amountInput = document.getElementById(`edit-amount-${idx}`);
  amountInput.focus();
  amountInput.select();

  const save = () => {
    const newAmount = parseFloat(document.getElementById(`edit-amount-${idx}`).value);
    const newUnit = document.getElementById(`edit-unit-${idx}`).value;
    if (!newAmount || newAmount <= 0) { toast("Quantidade inválida.", "error"); return; }
    let newGrams;
    try { newGrams = resolveGrams(food, newAmount, newUnit); }
    catch (e) { toast(e.message, "error"); return; }
    entry.amount = newAmount;
    entry.unit = newUnit;
    entry.grams = newGrams;
    saveData();
    renderDiary();
    toast("Quantidade atualizada.");
  };
  const cancel = () => renderDiary();

  document.querySelector(`[data-save-edit="${idx}"]`).addEventListener("click", save);
  document.querySelector(`[data-cancel-edit="${idx}"]`).addEventListener("click", cancel);
  amountInput.addEventListener("keydown", e => {
    if (e.key === "Enter") save();
    if (e.key === "Escape") cancel();
  });
}

function removeEntry(idx) {
  const entries = state.diary[state.currentDate];
  if (!entries) return;
  entries.splice(idx, 1);
  if (entries.length === 0) delete state.diary[state.currentDate];
  saveData();
  renderDiary();
}

// --------------------------------------------------------------
// Busca de alimentos (genérico — reutilizado para diário e receitas)
// --------------------------------------------------------------
function getRecentFoodIds(days = 7) {
  // Retorna Map<foodId, count> baseado nas entradas dos últimos N dias.
  const today = new Date();
  const limit = new Date(today); limit.setDate(today.getDate() - days);
  const counts = new Map();
  for (const [dateISO, entries] of Object.entries(state.diary)) {
    const d = new Date(dateISO);
    if (d < limit) continue;
    for (const e of entries) {
      counts.set(e.foodId, (counts.get(e.foodId) || 0) + 1);
    }
  }
  return counts;
}

function buildSearchHandler({ inputId, resultsId, onSelect, includeRecipes = true }) {
  const input = document.getElementById(inputId);
  const results = document.getElementById(resultsId);

  const renderResults = () => {
    const q = normalize(input.value.trim());
    const recent = getRecentFoodIds(7);
    let pool = includeRecipes ? getAllFoods() : [...TACO_FOODS, ...FRENCH_FOODS, ...state.customFoods];

    let matches;
    if (q.length < 2) {
      // Sem query: só mostra recentes (top 8).
      const recentIds = [...recent.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id]) => id);
      matches = recentIds.map(id => pool.find(f => f.id === id)).filter(Boolean);
      if (matches.length === 0) { results.classList.remove("show"); return; }
    } else {
      matches = pool.filter(f => normalize(f.name).includes(q) || normalize(f.category).includes(q));
      // Ordena: recentes primeiro (por contagem desc), depois resto.
      matches.sort((a, b) => {
        const ra = recent.get(a.id) || 0;
        const rb = recent.get(b.id) || 0;
        if (ra !== rb) return rb - ra;
        return a.name.localeCompare(b.name, "pt-BR");
      });
      matches = matches.slice(0, 15);
    }

    if (matches.length === 0) {
      results.innerHTML = `<li style="color:var(--text-dim)">Nenhum resultado local. Use "Buscar online" para produtos industrializados.</li>`;
    } else {
      results.innerHTML = matches.map(f => {
        const isRecent = recent.has(f.id);
        return `
          <li data-id="${f.id}">
            <div class="food-name">${f.name} ${badgeFor(f)} ${f.densityGperMl ? '<span class="badge badge-ml">ml</span>' : ""} ${isRecent ? '<span class="badge badge-recent">recente</span>' : ""}</div>
            <div class="food-meta">${f.category} · ${round0(f.kcal)} kcal · P ${round1(f.protein)}g · C ${round1(f.carb)}g · G ${round1(f.fat)}g / 100g</div>
          </li>`;
      }).join("");
    }
    results.classList.add("show");
    results.querySelectorAll("li[data-id]").forEach(li => {
      li.addEventListener("click", () => {
        const food = findFood(li.dataset.id);
        if (food) onSelect(food);
        results.classList.remove("show");
      });
    });
  };

  input.addEventListener("input", renderResults);
  input.addEventListener("focus", renderResults);
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".form-row") && !e.target.closest(".ingredient-add")) {
      results.classList.remove("show");
    }
  });
}

function getPortionsFor(food) {
  return (typeof FOOD_PORTIONS !== "undefined" && FOOD_PORTIONS[food.id]) || [];
}

function applyPortionToForm(portion, amountId, unitId) {
  document.getElementById(amountId).value = portion.amount;
  const unitSel = document.getElementById(unitId);
  unitSel.value = portion.unit;
}

function selectFoodForDiary(food) {
  state.selectedFood = food;
  document.getElementById("food-search").value = food.name;
  const preview = document.getElementById("selected-food-preview");
  const dInfo = food.densityGperMl
    ? ` · densidade ${food.densityGperMl} g/ml (aceita ml)`
    : "";
  const portions = getPortionsFor(food);
  const chipsHtml = portions.length
    ? `<div class="portions-chips">${portions.map((p, i) =>
        `<button class="chip" data-portion-idx="${i}">${p.label} (${p.amount} ${p.unit})</button>`
      ).join("")}</div>`
    : "";
  preview.innerHTML = `<span class="selected-name">${food.name}</span> — por 100g: ${round0(food.kcal)} kcal · P ${round1(food.protein)}g · C ${round1(food.carb)}g · G ${round1(food.fat)}g · Fibra ${round1(food.fiber)}g${dInfo}${chipsHtml}`;
  preview.classList.remove("hidden");
  updateUnitSelect("food-unit", food);
  preview.querySelectorAll("[data-portion-idx]").forEach(btn => {
    btn.addEventListener("click", () => {
      applyPortionToForm(portions[parseInt(btn.dataset.portionIdx, 10)], "food-amount", "food-unit");
      document.getElementById("food-amount").focus();
    });
  });
  document.getElementById("food-amount").focus();
}

function updateUnitSelect(selectId, food) {
  const sel = document.getElementById(selectId);
  const mlOpt = sel.querySelector('option[value="ml"]');
  if (food && food.densityGperMl) {
    mlOpt.disabled = false;
  } else {
    mlOpt.disabled = true;
    if (sel.value === "ml") sel.value = "g";
  }
}

function resolveGrams(food, amount, unit) {
  // Converte a quantidade informada (g ou ml) para gramas, usando densidade quando ml.
  if (unit === "ml") {
    if (!food.densityGperMl) {
      throw new Error("Alimento sem densidade — informe em gramas.");
    }
    return amount * food.densityGperMl;
  }
  return amount;
}

function addEntry() {
  if (!state.selectedFood) { toast("Selecione um alimento na busca.", "error"); return; }
  const amount = parseFloat(document.getElementById("food-amount").value);
  if (!amount || amount <= 0) { toast("Informe a quantidade.", "error"); return; }
  const unit = document.getElementById("food-unit").value;
  let grams;
  try { grams = resolveGrams(state.selectedFood, amount, unit); }
  catch (e) { toast(e.message, "error"); return; }
  const meal = document.getElementById("food-meal").value;

  if (!state.diary[state.currentDate]) state.diary[state.currentDate] = [];
  state.diary[state.currentDate].push({
    foodId: state.selectedFood.id,
    grams,
    amount,
    unit,
    meal,
    addedAt: new Date().toISOString(),
  });
  saveData();

  state.selectedFood = null;
  document.getElementById("food-search").value = "";
  document.getElementById("food-amount").value = "";
  document.getElementById("food-unit").value = "g";
  document.getElementById("selected-food-preview").classList.add("hidden");
  renderDiary();
  toast("Alimento adicionado!");
}

// --------------------------------------------------------------
// Cadastro de alimento personalizado
// --------------------------------------------------------------
function _readCustomFoodForm() {
  const density = parseFloat(document.getElementById("cf-density").value);
  const food = {
    name: document.getElementById("cf-name").value.trim(),
    category: document.getElementById("cf-category").value.trim() || "Personalizado",
    kcal: parseFloat(document.getElementById("cf-kcal").value) || 0,
    protein: parseFloat(document.getElementById("cf-protein").value) || 0,
    carb: parseFloat(document.getElementById("cf-carb").value) || 0,
    fat: parseFloat(document.getElementById("cf-fat").value) || 0,
    fiber: parseFloat(document.getElementById("cf-fiber").value) || 0,
    sodium: parseFloat(document.getElementById("cf-sodium").value) || 0,
  };
  if (density > 0) food.densityGperMl = density;
  for (const def of MICRO_DEFS) {
    const v = parseFloat(document.getElementById(`cf-${def.key}`).value);
    if (v > 0) food[def.key] = v;
  }
  return food;
}

function _clearCustomFoodForm() {
  ["cf-name","cf-category","cf-kcal","cf-protein","cf-carb","cf-fat","cf-fiber","cf-sodium","cf-density",
   ...MICRO_DEFS.map(d => `cf-${d.key}`)]
    .forEach(id => document.getElementById(id).value = "");
}

function _setEditMode(food) {
  // food=null encerra modo edição. food={...} entra em modo edição.
  const banner = document.getElementById("cf-edit-banner");
  const title = document.getElementById("cf-form-title");
  const saveBtn = document.getElementById("save-custom-food");
  const cancelBtn = document.getElementById("cancel-edit-food");
  if (food) {
    state.editingCustomFoodId = food.id;
    banner.innerHTML = `Editando <strong>${food.name}</strong>. As alterações vão refletir automaticamente em todas as refeições passadas que usam este alimento.`;
    banner.classList.remove("hidden");
    title.textContent = "Editar alimento personalizado";
    saveBtn.textContent = "Salvar alterações";
    cancelBtn.classList.remove("hidden");
  } else {
    state.editingCustomFoodId = null;
    banner.classList.add("hidden");
    title.textContent = "Cadastrar alimento personalizado";
    saveBtn.textContent = "Salvar alimento";
    cancelBtn.classList.add("hidden");
  }
}

function editCustomFood(id) {
  const food = state.customFoods.find(f => f.id === id);
  if (!food) { toast("Alimento não encontrado.", "error"); return; }
  // Popular form
  document.getElementById("cf-name").value = food.name || "";
  document.getElementById("cf-category").value = food.category || "";
  document.getElementById("cf-kcal").value = food.kcal ?? "";
  document.getElementById("cf-protein").value = food.protein ?? "";
  document.getElementById("cf-carb").value = food.carb ?? "";
  document.getElementById("cf-fat").value = food.fat ?? "";
  document.getElementById("cf-fiber").value = food.fiber ?? "";
  document.getElementById("cf-sodium").value = food.sodium ?? "";
  document.getElementById("cf-density").value = food.densityGperMl ?? "";
  for (const def of MICRO_DEFS) {
    document.getElementById(`cf-${def.key}`).value = food[def.key] ?? "";
  }
  _setEditMode(food);
  // Scroll suave até o form
  document.getElementById("cf-form-title").scrollIntoView({ behavior: "smooth", block: "start" });
}

function cancelEditCustomFood() {
  _clearCustomFoodForm();
  _setEditMode(null);
}

function saveCustomFood() {
  const data = _readCustomFoodForm();
  if (!data.name) { toast("Informe o nome do alimento.", "error"); return; }

  if (state.editingCustomFoodId) {
    // UPDATE: preserva id e sourceCode/nutriscore se existiam
    const idx = state.customFoods.findIndex(f => f.id === state.editingCustomFoodId);
    if (idx < 0) { toast("Alimento desapareceu.", "error"); cancelEditCustomFood(); return; }
    const old = state.customFoods[idx];
    const merged = { ...old, ...data, id: old.id };
    // Limpar campos zerados que não foram preenchidos (cf-vitB12 vazio → não sobrescreve com 0)
    // _readCustomFoodForm já omite micros 0 e density 0, mas precisa também remover do merged se vazio.
    // Simplificação: se o usuário limpou o campo (deixou vazio), remover do food.
    for (const def of MICRO_DEFS) {
      if (!(def.key in data)) delete merged[def.key];
    }
    if (!("densityGperMl" in data)) delete merged.densityGperMl;
    state.customFoods[idx] = merged;
    saveData();
    const name = merged.name;
    _setEditMode(null);
    _clearCustomFoodForm();
    renderFoodsTable();
    renderDiary(); // re-render porque macros das entradas podem ter mudado
    toast(`"${name}" atualizado em todas as refeições.`);
  } else {
    // CREATE
    const food = { id: "custom_" + Date.now(), ...data };
    state.customFoods.push(food);
    saveData();
    _clearCustomFoodForm();
    renderFoodsTable();
    toast(`"${food.name}" cadastrado.`);
  }
}

function renderFoodsTable() {
  const wrapper = document.getElementById("foods-table-wrapper");
  const filter = normalize(document.getElementById("foods-filter").value.trim());
  const source = document.getElementById("foods-source").value;
  let foods = getAllFoods();
  if (source !== "all") foods = foods.filter(f => foodSourceLabel(f) === source || (source === "custom" && foodSourceLabel(f) === "off"));
  if (filter) foods = foods.filter(f => normalize(f.name).includes(filter) || normalize(f.category).includes(filter));
  foods = foods.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  wrapper.innerHTML = `
    <table class="foods-table">
      <thead><tr>
        <th>Alimento</th><th>Categoria</th>
        <th class="num">kcal</th><th class="num">Prot</th><th class="num">Carb</th><th class="num">Gord</th><th class="num">Fibra</th><th class="num">g/ml</th><th></th>
      </tr></thead>
      <tbody>
        ${foods.map(f => `
          <tr>
            <td>${f.name} ${badgeFor(f)}</td>
            <td>${f.category}</td>
            <td class="num">${round0(f.kcal)}</td>
            <td class="num">${round1(f.protein)}</td>
            <td class="num">${round1(f.carb)}</td>
            <td class="num">${round1(f.fat)}</td>
            <td class="num">${round1(f.fiber)}</td>
            <td class="num">${f.densityGperMl ? f.densityGperMl : "—"}</td>
            <td>${foodSourceLabel(f) === "custom" || foodSourceLabel(f) === "off"
              ? `<button class="edit-btn" data-edit-food="${f.id}" title="Editar">✎</button><button class="remove-btn" data-del-food="${f.id}" title="Remover">&times;</button>`
              : ""}</td>
          </tr>`).join("")}
      </tbody>
    </table>
    <p class="hint" style="margin-top:12px">${foods.length} alimentos · valores por 100 g</p>`;

  wrapper.querySelectorAll("[data-del-food]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (!confirm("Remover este alimento da base? Entradas antigas do diário com ele ficarão com valores zerados.")) return;
      state.customFoods = state.customFoods.filter(f => f.id !== btn.dataset.delFood);
      // Se estava editando esse, cancela
      if (state.editingCustomFoodId === btn.dataset.delFood) cancelEditCustomFood();
      saveData();
      renderFoodsTable();
    });
  });
  wrapper.querySelectorAll("[data-edit-food]").forEach(btn => {
    btn.addEventListener("click", () => editCustomFood(btn.dataset.editFood));
  });
}

// --------------------------------------------------------------
// Metas
// --------------------------------------------------------------
function loadGoalsForm() {
  for (const k of Object.keys(DEFAULT_GOALS)) {
    document.getElementById(`goal-${k}`).value = state.goals[k];
  }
}

function saveGoals() {
  for (const k of Object.keys(DEFAULT_GOALS)) {
    state.goals[k] = parseFloat(document.getElementById(`goal-${k}`).value) || 0;
  }
  saveData();
  toast("Metas salvas.");
  renderDiary();
}

// --------------------------------------------------------------
// Receitas (módulo)
// --------------------------------------------------------------
function selectIngredient(food) {
  state.selectedIngredient = food;
  document.getElementById("ingredient-search").value = food.name;
  updateUnitSelect("ingredient-unit", food);
  document.getElementById("ingredient-amount").focus();
}

function addIngredient() {
  if (!state.selectedIngredient) { toast("Selecione um ingrediente.", "error"); return; }
  const amount = parseFloat(document.getElementById("ingredient-amount").value);
  if (!amount || amount <= 0) { toast("Informe a quantidade.", "error"); return; }
  const unit = document.getElementById("ingredient-unit").value;
  let grams;
  try { grams = resolveGrams(state.selectedIngredient, amount, unit); }
  catch (e) { toast(e.message, "error"); return; }
  state.ingredientList.push({ foodId: state.selectedIngredient.id, grams, amount, unit });
  state.selectedIngredient = null;
  document.getElementById("ingredient-search").value = "";
  document.getElementById("ingredient-amount").value = "";
  document.getElementById("ingredient-unit").value = "g";
  renderIngredientList();
}

function renderIngredientList() {
  const list = document.getElementById("ingredients-list");
  const preview = document.getElementById("recipe-preview");
  if (state.ingredientList.length === 0) {
    list.innerHTML = `<p class="hint" style="margin:0">Nenhum ingrediente.</p>`;
    preview.classList.add("hidden");
    return;
  }
  list.innerHTML = state.ingredientList.map((ing, idx) => {
    const food = [...TACO_FOODS, ...FRENCH_FOODS, ...state.customFoods].find(f => f.id === ing.foodId);
    const macros = food ? computeMacrosFor(food, ing.grams) : null;
    const qtyLabel = ing.unit === "ml"
      ? `${round1(ing.amount)} ml (${round0(ing.grams)} g)`
      : `${round0(ing.grams)} g`;
    return `
      <div class="ingredient-row">
        <span>${food ? food.name : "?"} — ${qtyLabel} ${macros ? `<span style="color:var(--text-dim)">(${round0(macros.kcal)} kcal · P ${round1(macros.protein)}g)</span>` : ""}</span>
        <button class="remove-btn" data-del-ing="${idx}">&times;</button>
      </div>`;
  }).join("");
  list.querySelectorAll("[data-del-ing]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.ingredientList.splice(parseInt(btn.dataset.delIng, 10), 1);
      renderIngredientList();
    });
  });

  // Preview da receita
  const yieldG = parseFloat(document.getElementById("recipe-yield").value) || 0;
  const dummy = { ingredients: state.ingredientList, yieldGrams: yieldG };
  const m = computeRecipeMacros(dummy);
  preview.innerHTML = `
    <strong>Total bruto (${round0(m.totalGrams)} g de ingredientes):</strong>
    ${round0(m.total.kcal)} kcal · P ${round1(m.total.protein)}g · C ${round1(m.total.carb)}g · G ${round1(m.total.fat)}g<br>
    <strong>Por 100 g de receita pronta (${round0(m.yieldG)} g):</strong>
    ${round0(m.per100.kcal)} kcal · P ${round1(m.per100.protein)}g · C ${round1(m.per100.carb)}g · G ${round1(m.per100.fat)}g`;
  preview.classList.remove("hidden");
}

function saveRecipe() {
  const name = document.getElementById("recipe-name").value.trim();
  if (!name) { toast("Informe o nome da receita.", "error"); return; }
  if (state.ingredientList.length === 0) { toast("Adicione pelo menos um ingrediente.", "error"); return; }
  const yieldGrams = parseFloat(document.getElementById("recipe-yield").value) || null;

  const recipe = {
    id: state.editingRecipeId || "recipe_" + Date.now(),
    name,
    ingredients: [...state.ingredientList],
    yieldGrams,
    createdAt: new Date().toISOString(),
  };

  if (state.editingRecipeId) {
    state.recipes = state.recipes.map(r => r.id === state.editingRecipeId ? recipe : r);
  } else {
    state.recipes.push(recipe);
  }
  saveData();

  // Reset
  state.ingredientList = [];
  state.editingRecipeId = null;
  document.getElementById("recipe-name").value = "";
  document.getElementById("recipe-yield").value = "";
  renderIngredientList();
  renderRecipesList();
  toast(`Receita "${name}" salva.`);
}

function renderRecipesList() {
  const list = document.getElementById("recipes-list");
  if (state.recipes.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">${icon("notebook")}</div>
        <div class="empty-state-title">Nenhuma receita ainda</div>
        <div class="empty-state-hint">Combine ingredientes que você come com frequência em uma receita reutilizável — ela vai aparecer na busca do diário.</div>
      </div>`;
    return;
  }
  list.innerHTML = state.recipes.map(r => {
    const m = computeRecipeMacros(r);
    const ingNames = r.ingredients.map(ing => {
      const f = [...TACO_FOODS, ...FRENCH_FOODS, ...state.customFoods].find(x => x.id === ing.foodId);
      return `${f ? f.name : "?"} (${ing.grams}g)`;
    }).join(", ");
    return `
      <div class="recipe-card">
        <div class="recipe-card-header">
          <div>
            <div class="recipe-card-name">${r.name}</div>
            <div class="recipe-card-meta">${round0(m.yieldG)} g · ${round0(m.per100.kcal)} kcal · P ${round1(m.per100.protein)}g / 100g</div>
          </div>
          <div>
            <button class="secondary-btn" data-edit-recipe="${r.id}">Editar</button>
            <button class="remove-btn" data-del-recipe="${r.id}">&times;</button>
          </div>
        </div>
        <div class="recipe-card-ingredients">${ingNames}</div>
      </div>`;
  }).join("");

  list.querySelectorAll("[data-edit-recipe]").forEach(btn => {
    btn.addEventListener("click", () => editRecipe(btn.dataset.editRecipe));
  });
  list.querySelectorAll("[data-del-recipe]").forEach(btn => {
    btn.addEventListener("click", () => deleteRecipe(btn.dataset.delRecipe));
  });
}

function editRecipe(id) {
  const r = state.recipes.find(x => x.id === id);
  if (!r) return;
  state.editingRecipeId = id;
  state.ingredientList = [...r.ingredients];
  document.getElementById("recipe-name").value = r.name;
  document.getElementById("recipe-yield").value = r.yieldGrams || "";
  renderIngredientList();
  window.scrollTo({ top: 0, behavior: "smooth" });
  toast(`Editando "${r.name}"`);
}

function deleteRecipe(id) {
  if (!confirm("Remover esta receita? Entradas do diário com ela ficarão zeradas.")) return;
  state.recipes = state.recipes.filter(r => r.id !== id);
  saveData();
  renderRecipesList();
}

// --------------------------------------------------------------
// Open Food Facts (busca online)
// --------------------------------------------------------------
async function fetchWithRetry(url, { attempts = 3, timeoutMs = 12000, onAttempt } = {}) {
  let lastErr;
  for (let i = 1; i <= attempts; i++) {
    if (onAttempt) onAttempt(i, attempts);
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const r = await fetch(url, { signal: ctrl.signal });
      clearTimeout(t);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      clearTimeout(t);
      lastErr = e;
      if (i < attempts) {
        // espera curta entre tentativas (1s, 2s)
        await new Promise(res => setTimeout(res, 1000 * i));
      }
    }
  }
  throw lastErr;
}

async function searchOnline() {
  const q = document.getElementById("online-query").value.trim();
  if (!q) return;
  const results = document.getElementById("online-results");
  results.innerHTML = `<p class="hint">Buscando…</p>`;
  try {
    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&action=process&json=1&page_size=20&fields=code,product_name,brands,nutriments,image_small_url,countries,nutriscore_grade`;
    const data = await fetchWithRetry(url, {
      attempts: 3,
      timeoutMs: 12000,
      onAttempt: (n, total) => {
        if (n > 1) results.innerHTML = `<p class="hint">Buscando… (tentativa ${n}/${total})</p>`;
      },
    });
    const products = (data.products || []).filter(p =>
      p.nutriments && p.nutriments["energy-kcal_100g"] !== undefined && p.product_name
    );
    if (products.length === 0) {
      results.innerHTML = `<p class="hint">Nenhum produto encontrado com informações nutricionais.</p>`;
      return;
    }
    results.innerHTML = products.map((p, idx) => {
      const n = p.nutriments;
      const ns = p.nutriscore_grade
        ? `<span class="nutriscore nutriscore-${p.nutriscore_grade}" title="Nutri-Score ${p.nutriscore_grade.toUpperCase()}">${p.nutriscore_grade.toUpperCase()}</span>`
        : "";
      return `
        <div class="online-result">
          ${p.image_small_url ? `<img src="${p.image_small_url}" alt="">` : '<div style="width:56px;height:56px;background:var(--bg);border-radius:6px"></div>'}
          <div class="online-result-info">
            <div class="online-result-name">${p.product_name} ${ns}</div>
            <div class="online-result-brand">${p.brands || ""} · ${p.code || ""}</div>
            <div class="online-result-macros">
              ${round0(n["energy-kcal_100g"] || 0)} kcal ·
              P ${round1(n.proteins_100g || 0)}g · C ${round1(n.carbohydrates_100g || 0)}g · G ${round1(n.fat_100g || 0)}g
              · Fibra ${round1(n.fiber_100g || 0)}g / 100g
            </div>
          </div>
          <button class="primary-btn" data-add-off="${idx}">Adicionar</button>
        </div>`;
    }).join("");
    results.querySelectorAll("[data-add-off]").forEach(btn => {
      btn.addEventListener("click", () => {
        const p = products[parseInt(btn.dataset.addOff, 10)];
        addOpenFoodFacts(p);
      });
    });
  } catch (e) {
    const reason = e.name === "AbortError" ? "tempo esgotado" : e.message;
    results.innerHTML = `<p class="hint" style="color:var(--danger)">Falha após 3 tentativas (${reason}). Verifique sua conexão e tente de novo.</p>`;
  }
}

function addOpenFoodFacts(p) {
  const n = p.nutriments;
  const food = {
    id: "custom_off_" + (p.code || Date.now()),
    name: `${p.product_name}${p.brands ? " (" + p.brands.split(",")[0].trim() + ")" : ""}`,
    category: "Open Food Facts",
    kcal: n["energy-kcal_100g"] || 0,
    protein: n.proteins_100g || 0,
    carb: n.carbohydrates_100g || 0,
    fat: n.fat_100g || 0,
    fiber: n.fiber_100g || 0,
    sodium: (n.sodium_100g || 0) * 1000, // OFF: g/100g → mg/100g
    // Micros — OFF entrega vários quando disponíveis (mg ou g por 100g; vit em mg)
    calcium:   (n.calcium_100g || 0) * 1000,    // g→mg
    iron:      (n.iron_100g || 0) * 1000,
    magnesium: (n.magnesium_100g || 0) * 1000,
    zinc:      (n.zinc_100g || 0) * 1000,
    potassium: (n.potassium_100g || 0) * 1000,
    vitA:      (n["vitamin-a_100g"] || 0) * 1e6,   // g→µg
    vitC:      (n["vitamin-c_100g"] || 0) * 1000,  // g→mg
    vitD:      (n["vitamin-d_100g"] || 0) * 1e6,
    vitB12:    (n["vitamin-b12_100g"] || 0) * 1e6,
    nutriscore: p.nutriscore_grade || null,
    sourceCode: p.code,
  };
  if (state.customFoods.some(f => f.id === food.id)) {
    toast("Esse produto já está na sua base."); return;
  }
  state.customFoods.push(food);
  saveData();
  toast(`"${food.name}" adicionado à base.`);
}

// --------------------------------------------------------------
// Histórico
// --------------------------------------------------------------
function renderHistory() {
  const list = document.getElementById("history-list");
  const dates = Object.keys(state.diary).sort().reverse();
  if (dates.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">${icon("calendar")}</div>
        <div class="empty-state-title">Nenhum dia registrado</div>
        <div class="empty-state-hint">Conforme você registrar refeições, os dias passados vão aparecer aqui com totais resumidos.</div>
      </div>`;
    return;
  }
  list.innerHTML = dates.map(d => {
    const t = computeDayTotals(d);
    const entries = state.diary[d] || [];
    return `
      <div class="history-day" data-jump="${d}">
        <div class="history-day-header">
          <div>
            <div class="history-date">${formatDateBR(d)}</div>
            <div class="history-summary">${entries.length} entradas · ${round0(t.kcal)} kcal · P ${round1(t.protein)}g · C ${round1(t.carb)}g · G ${round1(t.fat)}g</div>
          </div>
          <button class="secondary-btn">Abrir</button>
        </div>
      </div>`;
  }).join("");
  list.querySelectorAll("[data-jump]").forEach(el => {
    el.addEventListener("click", () => {
      state.currentDate = el.dataset.jump;
      renderDiary();
      switchTab("diary");
    });
  });
}

// --------------------------------------------------------------
// Tendências / Gráficos
// --------------------------------------------------------------
function getRangeDates(days) {
  const out = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    out.push(toISODate(d));
  }
  return out;
}

function renderTrends() {
  const days = parseInt(document.getElementById("trend-period").value, 10);
  const metric = document.getElementById("trend-metric").value;
  const agg = document.getElementById("trend-agg").value;
  const def = MACRO_DEFS.find(m => m.key === metric);
  const dates = getRangeDates(days);
  const values = dates.map(d => computeDayTotals(d)[metric]);

  let labels = dates.map(formatDateBR);
  let data = values;
  if (agg === "weekly") {
    labels = []; data = [];
    for (let i = 0; i < values.length; i += 7) {
      const chunk = values.slice(i, i + 7);
      const avg = chunk.reduce((a, b) => a + b, 0) / chunk.length;
      labels.push(`${formatDateBR(dates[i])} - ${formatDateBR(dates[Math.min(i + 6, dates.length - 1)])}`);
      data.push(avg);
    }
  }

  if (charts.trend) charts.trend.destroy();
  const ctx = document.getElementById("trend-chart").getContext("2d");
  charts.trend = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: `${def.label} (${def.unit})`,
          data,
          borderColor: def.color,
          backgroundColor: def.color + "33",
          tension: 0.25,
          fill: true,
          pointRadius: 3,
        },
        {
          label: "Meta",
          data: labels.map(() => state.goals[metric]),
          borderColor: "#94a3b8",
          borderDash: [6, 4],
          pointRadius: 0,
          fill: false,
        },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: "#e4e9f2" } } },
      scales: {
        x: { ticks: { color: "#9aa5b8", maxRotation: 45 }, grid: { color: "#2d3748" } },
        y: { ticks: { color: "#9aa5b8" }, grid: { color: "#2d3748" }, beginAtZero: true },
      },
    },
  });

  renderMacroPie(dates);
  renderGoalsBar(dates);
  renderWeightChart();
  renderStreakAndInsights();
  renderHeatmap();
  renderWeekComparison();
}

function renderMacroPie(dates) {
  let prot = 0, carb = 0, fat = 0;
  for (const d of dates) {
    const t = computeDayTotals(d);
    prot += t.protein; carb += t.carb; fat += t.fat;
  }
  const kcalP = prot * 4, kcalC = carb * 4, kcalF = fat * 9;
  const total = kcalP + kcalC + kcalF;

  if (charts.pie) charts.pie.destroy();
  const ctx = document.getElementById("macro-pie").getContext("2d");
  charts.pie = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Proteína", "Carboidrato", "Gordura"],
      datasets: [{
        data: [kcalP, kcalC, kcalF],
        backgroundColor: ["#60a5fa", "#fbbf24", "#f87171"],
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: "#e4e9f2" } } },
    },
  });

  const sum = document.getElementById("macro-summary");
  if (total > 0) {
    sum.textContent = `Distribuição calórica: ${round0(kcalP / total * 100)}% prot · ${round0(kcalC / total * 100)}% carb · ${round0(kcalF / total * 100)}% gord (${round0(total)} kcal de macros)`;
  } else {
    sum.textContent = "Sem dados no período.";
  }
}

function renderGoalsBar(dates) {
  // % médio das metas atingidas no período
  const sums = { kcal: 0, protein: 0, carb: 0, fat: 0, fiber: 0, sodium: 0 };
  let count = 0;
  for (const d of dates) {
    const entries = state.diary[d];
    if (!entries || entries.length === 0) continue;
    const t = computeDayTotals(d);
    for (const k of Object.keys(sums)) sums[k] += t[k];
    count++;
  }
  const avgPct = MACRO_DEFS.map(def => {
    const goal = state.goals[def.key];
    if (!count || !goal) return 0;
    return ((sums[def.key] / count) / goal) * 100;
  });

  if (charts.goals) charts.goals.destroy();
  const ctx = document.getElementById("goals-bar").getContext("2d");
  charts.goals = new Chart(ctx, {
    type: "bar",
    data: {
      labels: MACRO_DEFS.map(d => d.label),
      datasets: [{
        label: "% da meta (média diária no período)",
        data: avgPct.map(v => round0(v)),
        backgroundColor: MACRO_DEFS.map(d => d.color),
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: "#9aa5b8" }, grid: { display: false } },
        y: { ticks: { color: "#9aa5b8", callback: v => v + "%" }, grid: { color: "#2d3748" }, beginAtZero: true,
             suggestedMax: 120 },
      },
    },
  });
}

// --------------------------------------------------------------
// Análise e insights (Fase 4)
// --------------------------------------------------------------
function loggedDays(rangeDays) {
  // Retorna dias dentro do range com pelo menos 1 entrada, do mais novo ao mais velho.
  const today = new Date();
  const out = [];
  for (let i = 1; i <= rangeDays; i++) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    const iso = toISODate(d);
    if ((state.diary[iso] || []).length > 0) out.push(iso);
  }
  return out;
}

function computeKcalStreak(tolerance = 0.10) {
  // Streak = dias consecutivos a partir de ontem (ou hoje se já tem dados) com kcal dentro de ±tolerance da meta.
  let streak = 0;
  const today = new Date();
  let startOffset = (state.diary[toISODate(today)] || []).length > 0 ? 0 : 1;
  for (let i = startOffset; i < 365; i++) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    const iso = toISODate(d);
    const entries = state.diary[iso] || [];
    if (entries.length === 0) break;
    const totals = computeDayTotals(iso);
    const goals = getEffectiveGoals(iso);
    if (!goals.kcal) break;
    const ratio = totals.kcal / goals.kcal;
    if (Math.abs(ratio - 1) <= tolerance) streak++;
    else break;
  }
  return streak;
}

function computeBestStreak(tolerance = 0.10) {
  const dates = Object.keys(state.diary).sort();
  if (dates.length === 0) return 0;
  let best = 0, cur = 0;
  let prevDate = null;
  for (const iso of dates) {
    const totals = computeDayTotals(iso);
    const goals = getEffectiveGoals(iso);
    if (!goals.kcal) { cur = 0; prevDate = iso; continue; }
    const ratio = totals.kcal / goals.kcal;
    const inRange = Math.abs(ratio - 1) <= tolerance;
    // Consecutividade real (dias seguidos)
    if (prevDate) {
      const gap = (new Date(iso) - new Date(prevDate)) / 86400000;
      if (gap !== 1) cur = 0;
    }
    cur = inRange ? cur + 1 : 0;
    if (cur > best) best = cur;
    prevDate = iso;
  }
  return best;
}

function generateInsights() {
  const insights = [];
  const today = new Date();
  const last7 = [];
  for (let i = 1; i <= 7; i++) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    last7.push(toISODate(d));
  }
  const daysData = last7.map(d => ({
    date: d,
    entries: (state.diary[d] || []).length,
    totals: computeDayTotals(d),
    goals: getEffectiveGoals(d),
  }));
  const logged = daysData.filter(d => d.entries > 0);

  // Não logado
  const empty = daysData.filter(d => d.entries === 0).length;
  if (empty >= 3) {
    insights.push({ level: "warn", icon: "📭", msg: `Você não registrou refeições em ${empty} dos últimos 7 dias.` });
  }

  if (logged.length >= 3) {
    // Macros (não-reverse) abaixo/acima da meta
    for (const def of MACRO_DEFS.filter(d => !d.reverse && d.key !== "kcal")) {
      const ratios = logged.map(d => (d.totals[def.key] || 0) / Math.max(d.goals[def.key] || 1, 1));
      const avg = ratios.reduce((a, b) => a + b, 0) / ratios.length;
      const below = ratios.filter(r => r < 0.7).length;
      const above = ratios.filter(r => r > 1.3).length;
      if (below >= Math.max(3, Math.ceil(logged.length * 0.5))) {
        insights.push({ level: "warn", icon: "⬇", msg: `${def.label} ${round0(avg * 100)}% da meta em média (${below}/${logged.length} dias abaixo).` });
      } else if (above >= Math.max(3, Math.ceil(logged.length * 0.5))) {
        insights.push({ level: above >= 5 ? "alert" : "warn", icon: "⬆", msg: `${def.label} ${round0(avg * 100)}% da meta em média (${above}/${logged.length} dias acima).` });
      }
    }

    // Sódio (reverse)
    const sodOver = logged.filter(d => d.totals.sodium > d.goals.sodium).length;
    if (sodOver >= 3) {
      insights.push({ level: "alert", icon: "🧂", msg: `Sódio acima do limite em ${sodOver} dos últimos ${logged.length} dias com log.` });
    }

    // Calorias na faixa
    const kcalInRange = logged.filter(d => {
      const r = d.totals.kcal / Math.max(d.goals.kcal, 1);
      return Math.abs(r - 1) <= 0.1;
    }).length;
    if (kcalInRange >= 5) {
      insights.push({ level: "positive", icon: "🎯", msg: `${kcalInRange}/${logged.length} dias com calorias na meta (±10%).` });
    }
  }

  // Micros (média semanal abaixo de 50% RDA)
  if (logged.length >= 5) {
    for (const def of MICRO_DEFS) {
      const avg = logged.reduce((a, d) => a + (d.totals[def.key] || 0), 0) / logged.length;
      const pct = (avg / def.rda) * 100;
      if (pct < 50) {
        insights.push({ level: "warn", icon: "💊", msg: `${def.label} médio em ${round0(pct)}% da RDA (${round1(avg)} ${def.unit}/dia).` });
      }
    }
  }

  // Streak positivo
  const streak = computeKcalStreak();
  if (streak >= 3) {
    insights.push({ level: "positive", icon: "🔥", msg: `Streak de ${streak} dia(s) consecutivos dentro da meta calórica!` });
  }

  if (insights.length === 0) {
    insights.push({ level: "info", icon: "ℹ", msg: "Registre mais dias para gerar insights automáticos." });
  }
  return insights;
}

function renderStreakAndInsights() {
  const streakEl = document.getElementById("streak-display");
  const insightsEl = document.getElementById("insights-list");
  if (!streakEl || !insightsEl) return;

  const streak = computeKcalStreak();
  const best = computeBestStreak();
  const last7 = loggedDays(7).length;

  streakEl.innerHTML = `
    <div>
      <div class="streak-item-label">Streak atual</div>
      <div class="streak-item-value"><span class="streak-num">${streak}</span><span class="streak-flame">${icon("flame")}</span></div>
      <div class="streak-item-sub">dias dentro da meta calórica</div>
    </div>
    <div>
      <div class="streak-item-label">Melhor streak</div>
      <div class="streak-item-value">${best}</div>
      <div class="streak-item-sub">dias consecutivos</div>
    </div>
    <div>
      <div class="streak-item-label">Logs últimos 7 dias</div>
      <div class="streak-item-value">${last7}/7</div>
      <div class="streak-item-sub">consistência</div>
    </div>
  `;

  insightsEl.innerHTML = generateInsights().map(i => `
    <div class="insight insight-${i.level}">
      <span class="insight-icon">${i.icon}</span>
      <span>${i.msg}</span>
    </div>
  `).join("");
}

function renderHeatmap() {
  const metricSel = document.getElementById("heatmap-metric");
  const metric = metricSel ? metricSel.value : "kcal";
  const grid = document.getElementById("heatmap-grid");
  if (!grid) return;

  const weeks = 26;
  const today = new Date();
  // Coluna mais à direita = semana atual (ISO). Começamos do domingo mais antigo.
  const startOffset = today.getDay(); // 0=dom
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - startOffset - (weeks - 1) * 7);
  // Mapeia: dias da semana exibidos Seg..Dom (linhas 0..6). Date.getDay() retorna 0=dom...6=sáb → mapear para Mon=0.
  const dowRow = d => (d.getDay() + 6) % 7;

  // Construir células coluna por coluna (semana), com 7 linhas (Seg..Dom)
  const cells = [];
  for (let w = 0; w < weeks; w++) {
    for (let r = 0; r < 7; r++) {
      const date = new Date(startDate);
      // Domingo de início ajustar para começar a coluna na Seg da semana correspondente
      // startDate é um domingo; semana 0 começa na seg seguinte
      // Simplificar: gerar grid Mon-Sun com base no startMonday
      date.setDate(startDate.getDate() + w * 7 + r + 1); // +1 pra ir do domingo pra segunda
      if (date > today) { cells.push({ future: true }); continue; }
      const iso = toISODate(date);
      const entries = state.diary[iso] || [];
      const totals = computeDayTotals(iso);
      const goals = getEffectiveGoals(iso);
      const value = totals[metric] || 0;
      const goal = goals[metric] || 0;
      const pct = goal > 0 ? value / goal : 0;
      cells.push({ date: iso, entries: entries.length, value, goal, pct });
    }
  }

  grid.innerHTML = cells.map(c => {
    if (c.future) return `<div class="hm-cell hm-future"></div>`;
    if (c.entries === 0) {
      return `<div class="hm-cell hm-empty" data-date="${c.date}" data-value="sem dados" data-jump="${c.date}"></div>`;
    }
    let cls = "hm-good";
    if (c.pct < 0.7 || c.pct > 1.3) cls = "hm-bad";
    else if (c.pct < 0.9 || c.pct > 1.1) cls = "hm-meh";
    return `<div class="hm-cell ${cls}" data-date="${c.date}" data-value="${round1(c.value)}/${round1(c.goal)} (${round0(c.pct * 100)}%)" data-jump="${c.date}"></div>`;
  }).join("");

  // Labels de mês — coluna onde o mês muda em relação à anterior
  const xLabels = document.getElementById("heatmap-labels-x");
  if (xLabels) {
    const monthChanges = [];
    let lastMonth = -1;
    for (let w = 0; w < weeks; w++) {
      // Pega a primeira segunda da coluna w (linha r=0 corresponde ao "+ w*7 + 1" do loop acima)
      const colDate = new Date(startDate);
      colDate.setDate(startDate.getDate() + w * 7 + 1);
      if (colDate.getMonth() !== lastMonth) {
        monthChanges.push({ w, label: MONTH_LABELS_PT[colDate.getMonth()] });
        lastMonth = colDate.getMonth();
      }
    }
    // Posiciona absolutamente. Cell size + gap = 17px (14+3) ou 21px (18+3 no mobile).
    // Usa CSS var lida do computed style do .hm-cell pra acertar
    const sample = grid.querySelector(".hm-cell");
    const cellW = sample ? sample.getBoundingClientRect().width : 14;
    const gridStyle = getComputedStyle(grid);
    const gap = parseFloat(gridStyle.columnGap) || parseFloat(gridStyle.gap) || 3;
    const stride = cellW + gap;
    xLabels.innerHTML = monthChanges.map(m =>
      `<div class="hm-month" style="left:${m.w * stride}px">${m.label}</div>`
    ).join("");
  }

  // Tooltip customizado (substitui o title nativo, fica mais bonito)
  const tooltip = document.getElementById("heatmap-tooltip");
  grid.querySelectorAll("[data-jump]").forEach(el => {
    el.addEventListener("click", () => {
      state.currentDate = el.dataset.jump;
      renderDiary();
      switchTab("diary");
    });
    if (tooltip) {
      el.addEventListener("mouseenter", (e) => {
        const r = el.getBoundingClientRect();
        tooltip.innerHTML = `
          <div class="heatmap-tooltip-date">${formatDateBR(el.dataset.date)}</div>
          <div class="heatmap-tooltip-value">${el.dataset.value}</div>`;
        tooltip.style.left = `${r.left + r.width / 2}px`;
        tooltip.style.top = `${r.top}px`;
        tooltip.classList.remove("hidden");
      });
      el.addEventListener("mouseleave", () => tooltip.classList.add("hidden"));
    }
  });
}

function renderWeekComparison() {
  const container = document.getElementById("week-comparison");
  if (!container) return;
  const today = new Date();
  const days = (offset, n) => {
    const out = [];
    for (let i = offset; i < offset + n; i++) {
      const d = new Date(today); d.setDate(today.getDate() - i);
      out.push(toISODate(d));
    }
    return out;
  };
  const avgFor = (dates, key) => {
    const vals = dates.map(d => computeDayTotals(d)[key] || 0).filter(v => v > 0);
    return vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  };
  const cur = days(0, 7);
  const prev = days(7, 7);

  const rows = MACRO_DEFS.map(def => {
    const c = avgFor(cur, def.key);
    const p = avgFor(prev, def.key);
    const delta = p > 0 ? ((c - p) / p) * 100 : null;
    const goodDirection = def.reverse ? "down" : "up";
    let deltaCls = "wc-delta-neutral";
    if (delta != null && Math.abs(delta) >= 1) {
      const isUp = delta > 0;
      deltaCls = (goodDirection === "up" ? isUp : !isUp) ? "wc-delta-down" : "wc-delta-up";
      // wc-delta-down = verde (bom); wc-delta-up = vermelho (ruim). Ajuste:
      deltaCls = (goodDirection === "up" ? isUp : !isUp) ? "wc-delta-down" : "wc-delta-up";
    }
    const deltaStr = delta == null ? "—" : `${delta > 0 ? "+" : ""}${round1(delta)}%`;
    const fmt = def.key === "kcal" || def.key === "sodium" ? round0 : round1;
    return `
      <div class="wc-row">
        <div class="wc-label">${def.label} (${def.unit})</div>
        <div class="wc-cur">${fmt(c)}</div>
        <div class="wc-prev">${fmt(p)}</div>
        <div class="wc-delta ${deltaCls}">${deltaStr}</div>
      </div>`;
  }).join("");

  container.innerHTML = `
    <div class="wc-row">
      <div class="wc-header">Métrica</div>
      <div class="wc-header" style="text-align:right">Esta semana</div>
      <div class="wc-header" style="text-align:right">Anterior</div>
      <div class="wc-header" style="text-align:right">Δ</div>
    </div>
    ${rows}
  `;
}

// --------------------------------------------------------------
// Export CSV
// --------------------------------------------------------------
function csvEscape(cell) {
  const s = String(cell == null ? "" : cell);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function downloadCSV(rows, filename) {
  // BOM pra Excel reconhecer UTF-8
  const csv = "﻿" + rows.map(r => r.map(csvEscape).join(",")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function exportEntriesCSV() {
  const microKeys = MICRO_DEFS.map(d => d.key);
  const header = ["date","meal","food","amount","unit","grams","kcal","protein_g","carb_g","fat_g","fiber_g","sodium_mg", ...microKeys];
  const rows = [header];
  for (const date of Object.keys(state.diary).sort()) {
    for (const e of state.diary[date]) {
      const food = findFood(e.foodId);
      const m = computeEntryMacros(e);
      rows.push([
        date,
        MEAL_LABELS[e.meal] || e.meal,
        food ? food.name : "(removido)",
        e.amount != null ? e.amount : "",
        e.unit || "g",
        round2(e.grams),
        round1(m.kcal), round2(m.protein), round2(m.carb), round2(m.fat), round2(m.fiber), round1(m.sodium),
        ...microKeys.map(k => round2(m[k] || 0)),
      ]);
    }
  }
  downloadCSV(rows, `nutri-entradas-${toISODate(new Date())}.csv`);
  toast(`Exportadas ${rows.length - 1} entradas.`);
}

function exportDailyCSV() {
  const microKeys = MICRO_DEFS.map(d => d.key);
  const header = ["date","entries","kcal","kcal_goal","protein_g","carb_g","fat_g","fiber_g","sodium_mg", ...microKeys];
  const rows = [header];
  for (const date of Object.keys(state.diary).sort()) {
    const t = computeDayTotals(date);
    const g = getEffectiveGoals(date);
    rows.push([
      date,
      state.diary[date].length,
      round1(t.kcal), round0(g.kcal),
      round2(t.protein), round2(t.carb), round2(t.fat), round2(t.fiber), round1(t.sodium),
      ...microKeys.map(k => round2(t[k] || 0)),
    ]);
  }
  downloadCSV(rows, `nutri-diario-${toISODate(new Date())}.csv`);
  toast(`Exportados ${rows.length - 1} dias.`);
}

function exportWeightCSV() {
  const rows = [["date","weight_kg","note"]];
  for (const w of sortedWeightLog()) {
    rows.push([w.date, w.weightKg, w.note || ""]);
  }
  downloadCSV(rows, `nutri-peso-${toISODate(new Date())}.csv`);
  toast(`Exportadas ${rows.length - 1} pesagens.`);
}

// --------------------------------------------------------------
// Backup
// --------------------------------------------------------------
function exportData() {
  const payload = {
    exportedAt: new Date().toISOString(),
    customFoods: state.customFoods,
    diary: state.diary,
    recipes: state.recipes,
    goals: state.goals,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `nutri-backup-${toISODate(new Date())}.json`;
  a.click();
  URL.revokeObjectURL(url);
  toast("Backup exportado.");
}

function importData(file) {
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if (!confirm("Isto substituirá TODOS os dados atuais. Continuar?")) return;
      state.customFoods = data.customFoods || [];
      state.diary = data.diary || {};
      state.recipes = data.recipes || [];
      state.goals = { ...DEFAULT_GOALS, ...(data.goals || {}) };
      saveData();
      loadGoalsForm(); renderDiary(); renderFoodsTable(); renderHistory(); renderRecipesList();
      toast("Dados importados.");
    } catch (err) {
      toast("Arquivo inválido.", "error");
    }
  };
  reader.readAsText(file);
}

async function snapshotData() {
  try {
    const r = await fetch("/api/backup", { method: "POST" });
    const data = await r.json();
    toast(`Snapshot salvo em ${data.file}`);
  } catch (e) {
    toast("Erro ao gerar snapshot.", "error");
  }
}

function resetAll() {
  if (!confirm("Apagar TODOS os dados (diário, receitas, alimentos personalizados, metas)?")) return;
  if (!confirm("Tem certeza? Não dá pra desfazer.")) return;
  state.customFoods = []; state.diary = {}; state.recipes = []; state.goals = { ...DEFAULT_GOALS };
  saveData();
  loadGoalsForm(); renderDiary(); renderFoodsTable(); renderHistory(); renderRecipesList();
  toast("Dados apagados.");
}

// --------------------------------------------------------------
// Tabs
// --------------------------------------------------------------
function switchTab(name) {
  document.querySelectorAll(".tab-btn, .bottom-nav-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === name));
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === `tab-${name}`));
  // Rola pro topo ao trocar de aba (UX comum em mobile)
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (name === "foods") renderFoodsTable();
  if (name === "history") renderHistory();
  if (name === "goals") loadGoalsForm();
  if (name === "recipes") { renderIngredientList(); renderRecipesList(); }
  if (name === "trends") renderTrends();
  if (name === "profile") { loadProfileForm(); renderWeightLog(); }
}

// --------------------------------------------------------------
// Perfil: TMB, TDEE, macros (Mifflin-St Jeor)
// --------------------------------------------------------------
function computeBMR(profile) {
  const p = profile || {};
  if (!p.sex || !p.age || !p.heightCm || !p.weightKg) return null;
  // Mifflin-St Jeor
  const base = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age;
  return p.sex === "M" ? base + 5 : base - 161;
}

function computeTDEE(profile) {
  const bmr = computeBMR(profile);
  if (bmr == null) return null;
  const mult = ACTIVITY_MULTIPLIERS[profile.activityLevel] || 1.55;
  return bmr * mult;
}

function computeTargetKcal(profile) {
  const tdee = computeTDEE(profile);
  if (tdee == null) return null;
  const adj = GOAL_ADJUSTMENTS[profile.goalType] || 1.0;
  return tdee * adj;
}

function computeMacrosFromKcal(kcal, dist) {
  // dist: {protein%, carb%, fat%}; retorna gramas
  return {
    protein: (kcal * (dist.protein || 0) / 100) / 4,
    carb:    (kcal * (dist.carb || 0)    / 100) / 4,
    fat:     (kcal * (dist.fat || 0)     / 100) / 9,
  };
}

function isTrainingDay(dateISO) {
  if (!state.profile || !state.profile.trainingDays) return false;
  const d = new Date(dateISO).getDay(); // 0=domingo
  return state.profile.trainingDays.includes(d);
}

function getEffectiveGoals(dateISO) {
  // Retorna goals do dia: base = state.goals; se for dia de treino e tiver bonus, adiciona kcal extras + macros proporcionais.
  const base = { ...state.goals };
  if (!isTrainingDay(dateISO)) return base;
  const bonus = state.profile.trainingKcalBonus || 0;
  if (bonus <= 0) return base;
  const dist = state.profile.macroDist || DEFAULT_PROFILE.macroDist;
  const extra = computeMacrosFromKcal(bonus, dist);
  return {
    ...base,
    kcal: base.kcal + bonus,
    protein: base.protein + extra.protein,
    carb: base.carb + extra.carb,
    fat: base.fat + extra.fat,
  };
}

function loadProfileForm() {
  const p = state.profile || {};
  document.getElementById("pf-sex").value = p.sex || "";
  document.getElementById("pf-age").value = p.age || "";
  document.getElementById("pf-height").value = p.heightCm || "";
  document.getElementById("pf-weight").value = p.weightKg || "";
  document.getElementById("pf-activity").value = p.activityLevel || "moderate";
  document.getElementById("pf-goal").value = p.goalType || "maintain";
  const dist = p.macroDist || DEFAULT_PROFILE.macroDist;
  document.getElementById("md-protein").value = dist.protein;
  document.getElementById("md-carb").value = dist.carb;
  document.getElementById("md-fat").value = dist.fat;
  document.getElementById("pf-training-bonus").value = p.trainingKcalBonus || "";
  const days = p.trainingDays || [];
  document.querySelectorAll("#weekday-toggles input[type=checkbox]").forEach(cb => {
    cb.checked = days.includes(parseInt(cb.dataset.dow, 10));
  });
  renderProfileCalculations();
}

function readProfileForm() {
  return {
    sex: document.getElementById("pf-sex").value || null,
    age: parseFloat(document.getElementById("pf-age").value) || null,
    heightCm: parseFloat(document.getElementById("pf-height").value) || null,
    weightKg: parseFloat(document.getElementById("pf-weight").value) || null,
    activityLevel: document.getElementById("pf-activity").value,
    goalType: document.getElementById("pf-goal").value,
    macroDist: {
      protein: parseFloat(document.getElementById("md-protein").value) || 0,
      carb: parseFloat(document.getElementById("md-carb").value) || 0,
      fat: parseFloat(document.getElementById("md-fat").value) || 0,
    },
    trainingDays: [...document.querySelectorAll("#weekday-toggles input[type=checkbox]:checked")]
      .map(cb => parseInt(cb.dataset.dow, 10)),
    trainingKcalBonus: parseFloat(document.getElementById("pf-training-bonus").value) || 0,
  };
}

function renderProfileCalculations() {
  const p = readProfileForm();
  const bmr = computeBMR(p);
  const tdee = computeTDEE(p);
  const target = computeTargetKcal(p);

  // Validação da soma de macros
  const sum = (p.macroDist.protein || 0) + (p.macroDist.carb || 0) + (p.macroDist.fat || 0);
  document.getElementById("macro-dist-warn").style.display = Math.abs(sum - 100) > 0.5 ? "block" : "none";

  const bmrEl = document.getElementById("bmr-display");
  if (bmr == null) {
    bmrEl.innerHTML = `<p class="hint" style="margin:0">Preencha sexo, idade, altura e peso para ver os cálculos.</p>`;
    bmrEl.classList.remove("calc-chain");
  } else {
    const actMult = ACTIVITY_MULTIPLIERS[p.activityLevel] || 1.55;
    const goalMult = GOAL_ADJUSTMENTS[p.goalType] || 1.0;
    const goalLabel = p.goalType === "cut" ? "déficit" : p.goalType === "bulk" ? "superávit" : "manutenção";
    bmrEl.classList.add("calc-chain");
    bmrEl.innerHTML = `
      <div class="calc-step">
        <div class="calc-step-label">TMB</div>
        <div class="calc-step-value">${round0(bmr)}</div>
        <div class="calc-step-unit">kcal basal</div>
        <div class="calc-step-detail">Mifflin-St Jeor</div>
      </div>
      <div class="calc-arrow">
        <div class="calc-mult">× ${actMult}</div>
        <div class="calc-arrow-line"></div>
        <div class="calc-mult-label">atividade</div>
      </div>
      <div class="calc-step">
        <div class="calc-step-label">TDEE</div>
        <div class="calc-step-value">${round0(tdee)}</div>
        <div class="calc-step-unit">kcal/dia</div>
        <div class="calc-step-detail">gasto total</div>
      </div>
      <div class="calc-arrow">
        <div class="calc-mult">× ${goalMult}</div>
        <div class="calc-arrow-line"></div>
        <div class="calc-mult-label">${goalLabel}</div>
      </div>
      <div class="calc-step is-final">
        <div class="calc-step-label">META</div>
        <div class="calc-step-value">${round0(target)}</div>
        <div class="calc-step-unit">kcal/dia</div>
        <div class="calc-step-detail">objetivo: ${p.goalType}</div>
      </div>`;
  }

  // Metas calculadas (com macros)
  const goalsEl = document.getElementById("calculated-goals");
  if (target == null) {
    goalsEl.innerHTML = `<p class="hint" style="margin:0">Preencha o perfil para ver as metas sugeridas.</p>`;
  } else {
    const macros = computeMacrosFromKcal(target, p.macroDist);
    const fiber = (target / 1000) * 14; // 14g por 1000 kcal
    const trainTarget = target + (p.trainingKcalBonus || 0);
    const trainMacros = computeMacrosFromKcal(trainTarget, p.macroDist);
    const hasTraining = p.trainingDays.length > 0 && p.trainingKcalBonus > 0;
    goalsEl.innerHTML = `
      <div class="calc-goal-item">
        <div class="label">Calorias</div>
        <div class="value">${round0(target)}</div>
        <div class="sub">kcal/dia</div>
      </div>
      <div class="calc-goal-item">
        <div class="label">Proteína</div>
        <div class="value">${round0(macros.protein)}g</div>
        <div class="sub">${p.macroDist.protein}% das kcal</div>
      </div>
      <div class="calc-goal-item">
        <div class="label">Carboidrato</div>
        <div class="value">${round0(macros.carb)}g</div>
        <div class="sub">${p.macroDist.carb}% das kcal</div>
      </div>
      <div class="calc-goal-item">
        <div class="label">Gordura</div>
        <div class="value">${round0(macros.fat)}g</div>
        <div class="sub">${p.macroDist.fat}% das kcal</div>
      </div>
      <div class="calc-goal-item">
        <div class="label">Fibra (sug.)</div>
        <div class="value">${round0(fiber)}g</div>
        <div class="sub">14g por 1000 kcal</div>
      </div>
      ${hasTraining ? `
      <div class="calc-goal-item" style="border:1px dashed var(--warning)">
        <div class="label">Dia de treino</div>
        <div class="value">${round0(trainTarget)}</div>
        <div class="sub">+${p.trainingKcalBonus} kcal (P${round0(trainMacros.protein)}/C${round0(trainMacros.carb)}/G${round0(trainMacros.fat)})</div>
      </div>` : ""}`;
  }
}

function saveProfile() {
  state.profile = readProfileForm();
  saveData();
  toast("Perfil salvo.");
  renderDiary(); // re-render porque metas efetivas podem mudar (dia de treino)
}

function applyCalculatedGoals() {
  const p = readProfileForm();
  const target = computeTargetKcal(p);
  if (target == null) { toast("Preencha sexo, idade, altura e peso primeiro.", "error"); return; }
  const sum = (p.macroDist.protein || 0) + (p.macroDist.carb || 0) + (p.macroDist.fat || 0);
  if (Math.abs(sum - 100) > 0.5) { toast("Distribuição de macros deve somar 100%.", "error"); return; }
  const macros = computeMacrosFromKcal(target, p.macroDist);
  state.profile = p;
  state.goals = {
    ...state.goals,
    kcal: round0(target),
    protein: round0(macros.protein),
    carb: round0(macros.carb),
    fat: round0(macros.fat),
    fiber: round0((target / 1000) * 14),
  };
  saveData();
  loadGoalsForm();
  renderDiary();
  toast("Metas atualizadas pelo perfil!");
}

// --------------------------------------------------------------
// Histórico de peso
// --------------------------------------------------------------
function sortedWeightLog() {
  return [...state.weightLog].sort((a, b) => a.date.localeCompare(b.date));
}

function addWeight() {
  const date = document.getElementById("weight-date").value || toISODate(new Date());
  const kg = parseFloat(document.getElementById("weight-kg").value);
  const note = document.getElementById("weight-note").value.trim();
  if (!kg || kg <= 0) { toast("Informe o peso.", "error"); return; }

  // Upsert pelo date (uma pesagem por dia)
  const existing = state.weightLog.findIndex(w => w.date === date);
  const entry = { date, weightKg: kg, note: note || null };
  if (existing >= 0) state.weightLog[existing] = entry;
  else state.weightLog.push(entry);

  // Atualiza peso do perfil com a pesagem mais recente
  const sorted = sortedWeightLog();
  if (sorted.length > 0) {
    state.profile.weightKg = sorted[sorted.length - 1].weightKg;
  }

  saveData();
  document.getElementById("weight-kg").value = "";
  document.getElementById("weight-note").value = "";
  document.getElementById("pf-weight").value = state.profile.weightKg;
  renderWeightLog();
  renderProfileCalculations();
  toast("Peso registrado.");
}

function deleteWeight(date) {
  if (!confirm(`Remover pesagem de ${formatDateBR(date)}?`)) return;
  state.weightLog = state.weightLog.filter(w => w.date !== date);
  // Sincroniza perfil com último valor restante
  const sorted = sortedWeightLog();
  state.profile.weightKg = sorted.length ? sorted[sorted.length - 1].weightKg : state.profile.weightKg;
  saveData();
  document.getElementById("pf-weight").value = state.profile.weightKg || "";
  renderWeightLog();
  renderProfileCalculations();
}

function renderWeightLog() {
  const dateInput = document.getElementById("weight-date");
  if (dateInput && !dateInput.value) dateInput.value = toISODate(new Date());

  const table = document.getElementById("weight-log-table");
  const summary = document.getElementById("weight-summary");
  const log = sortedWeightLog();

  if (log.length === 0) {
    summary.textContent = "";
    table.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">${icon("scale")}</div>
        <div class="empty-state-title">Nenhuma pesagem registrada</div>
        <div class="empty-state-hint">Registre seu peso no formulário acima. A primeira entrada vira sua linha de base; depois você vê tendência semanal e mensal.</div>
      </div>`;
    return;
  }

  // Resumo: atual, variação total, variação 30 dias
  const first = log[0];
  const last = log[log.length - 1];
  const totalDelta = last.weightKg - first.weightKg;
  const now = new Date();
  const ref30 = new Date(now); ref30.setDate(now.getDate() - 30);
  const ref30iso = toISODate(ref30);
  const recent30 = log.filter(w => w.date >= ref30iso);
  const delta30 = recent30.length >= 2 ? last.weightKg - recent30[0].weightKg : null;

  summary.innerHTML = `
    Atual: <strong>${round1(last.weightKg)} kg</strong>
    ${formatDateBR(last.date)}
    · Total ${totalDelta >= 0 ? "+" : ""}${round1(totalDelta)} kg desde ${formatDateBR(first.date)}
    ${delta30 != null ? ` · Últimos 30d ${delta30 >= 0 ? "+" : ""}${round1(delta30)} kg` : ""}
  `;

  // Tabela: últimas 15 pesagens, mais recentes primeiro
  const recent = [...log].reverse().slice(0, 15);
  table.innerHTML = `
    <table class="weight-table">
      <thead><tr>
        <th>Data</th><th class="num">Peso</th><th class="num">Δ</th><th>Nota</th><th></th>
      </tr></thead>
      <tbody>
        ${recent.map((w, i) => {
          const prevIdx = log.findIndex(x => x.date === w.date) - 1;
          const prev = prevIdx >= 0 ? log[prevIdx] : null;
          const delta = prev ? w.weightKg - prev.weightKg : null;
          const deltaCls = delta == null ? "" : (delta > 0 ? "weight-delta-up" : "weight-delta-down");
          const deltaStr = delta == null ? "—" : `${delta > 0 ? "+" : ""}${round1(delta)}`;
          return `
            <tr>
              <td>${formatDateBR(w.date)}</td>
              <td class="num">${round1(w.weightKg)} kg</td>
              <td class="num ${deltaCls}">${deltaStr}</td>
              <td>${w.note || ""}</td>
              <td><button class="remove-btn" data-del-weight="${w.date}">&times;</button></td>
            </tr>`;
        }).join("")}
      </tbody>
    </table>
    ${log.length > 15 ? `<p class="hint" style="margin-top:8px">Mostrando 15 mais recentes de ${log.length} pesagens.</p>` : ""}
  `;
  table.querySelectorAll("[data-del-weight]").forEach(btn => {
    btn.addEventListener("click", () => deleteWeight(btn.dataset.delWeight));
  });
}

function renderWeightChart() {
  const ctx = document.getElementById("weight-chart").getContext("2d");
  const summary = document.getElementById("weight-trend-summary");
  const log = sortedWeightLog();

  if (charts.weight) charts.weight.destroy();

  if (log.length === 0) {
    summary.textContent = "Registre pesagens na aba Perfil para ver a evolução.";
    return;
  }

  const labels = log.map(w => formatDateBR(w.date));
  const data = log.map(w => w.weightKg);

  // Média móvel 7 pontos (centralizada nas últimas 7)
  const ma7 = data.map((_, i) => {
    const slice = data.slice(Math.max(0, i - 6), i + 1);
    return slice.reduce((a, b) => a + b, 0) / slice.length;
  });

  charts.weight = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Peso (kg)",
          data,
          borderColor: "#60a5fa",
          backgroundColor: "#60a5fa33",
          tension: 0.2,
          pointRadius: 3,
          fill: false,
        },
        {
          label: "Média móvel 7 pontos",
          data: ma7,
          borderColor: "#fbbf24",
          borderDash: [6, 4],
          pointRadius: 0,
          fill: false,
        },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: "#e4e9f2" } } },
      scales: {
        x: { ticks: { color: "#9aa5b8", maxRotation: 45 }, grid: { color: "#2d3748" } },
        y: { ticks: { color: "#9aa5b8" }, grid: { color: "#2d3748" } },
      },
    },
  });

  const last = log[log.length - 1];
  const first = log[0];
  const span = Math.round((new Date(last.date) - new Date(first.date)) / 86400000);
  summary.innerHTML = `
    ${log.length} pesagens em ${span} dia(s) · variação total ${(last.weightKg - first.weightKg) >= 0 ? "+" : ""}${round1(last.weightKg - first.weightKg)} kg
    · média móvel atual ${round1(ma7[ma7.length - 1])} kg
  `;
}

// --------------------------------------------------------------
// Copiar refeições de outro dia
// --------------------------------------------------------------
function openCopyModal() {
  const modal = document.getElementById("copy-modal");
  const sourceDateInput = document.getElementById("copy-source-date");
  // default: ontem
  const y = new Date(state.currentDate); y.setDate(y.getDate() - 1);
  sourceDateInput.value = toISODate(y);
  renderCopySourceMeals();
  modal.classList.remove("hidden");
}

function renderCopySourceMeals() {
  const sourceDate = document.getElementById("copy-source-date").value;
  const container = document.getElementById("copy-source-meals");
  const entries = state.diary[sourceDate] || [];
  if (entries.length === 0) {
    container.innerHTML = `<p class="hint">Nenhuma refeição registrada nesta data.</p>`;
    return;
  }
  const byMeal = {};
  entries.forEach(e => { (byMeal[e.meal] = byMeal[e.meal] || []).push(e); });
  container.innerHTML = MEAL_ORDER.filter(m => byMeal[m]).map(m => {
    const items = byMeal[m];
    const kcal = items.reduce((a, e) => a + computeEntryMacros(e).kcal, 0);
    return `
      <div class="copy-meal-card">
        <input type="checkbox" id="copy-meal-${m}" data-meal="${m}" checked>
        <label for="copy-meal-${m}" class="copy-meal-card-info">
          <div class="copy-meal-card-name">${MEAL_LABELS[m]}</div>
          <div class="copy-meal-card-detail">${items.length} item(s) · ${round0(kcal)} kcal</div>
        </label>
      </div>`;
  }).join("");
}

function applyCopy(replace) {
  const sourceDate = document.getElementById("copy-source-date").value;
  const sourceEntries = state.diary[sourceDate] || [];
  const selectedMeals = new Set(
    [...document.querySelectorAll("#copy-source-meals input[type=checkbox]:checked")].map(cb => cb.dataset.meal)
  );
  if (selectedMeals.size === 0) { toast("Selecione ao menos uma refeição.", "error"); return; }

  const cloned = sourceEntries.filter(e => selectedMeals.has(e.meal)).map(e => ({
    ...e, addedAt: new Date().toISOString(),
  }));

  if (replace) {
    state.diary[state.currentDate] = cloned;
  } else {
    if (!state.diary[state.currentDate]) state.diary[state.currentDate] = [];
    state.diary[state.currentDate].push(...cloned);
  }
  if (state.diary[state.currentDate].length === 0) delete state.diary[state.currentDate];
  saveData();
  document.getElementById("copy-modal").classList.add("hidden");
  renderDiary();
  toast(`${cloned.length} entrada(s) ${replace ? "substituíram o dia" : "copiadas"}.`);
}

// --------------------------------------------------------------
// Atalhos de teclado
// --------------------------------------------------------------
function setupKeyboardShortcuts() {
  document.addEventListener("keydown", e => {
    // Esc fecha modais abertos
    if (e.key === "Escape") {
      ["online-modal", "copy-modal"].forEach(id => {
        document.getElementById(id)?.classList.add("hidden");
      });
      return;
    }
    // "/" foca busca do diário (se não estiver já digitando em outro input)
    if (e.key === "/" && !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      e.preventDefault();
      switchTab("diary");
      document.getElementById("food-search").focus();
    }
  });
}

// --------------------------------------------------------------
// Init
// --------------------------------------------------------------
async function init() {
  try { await loadData(); } catch (e) { return; }

  // Injeta ícones SVG em todos os [data-icon]
  document.querySelectorAll("[data-icon]").forEach(el => {
    el.innerHTML = ICONS[el.dataset.icon] || "";
  });

  // Remove skeleton overlay e revela o conteúdo real
  document.body.classList.remove("loading");

  // Header colapsa quando rola pra baixo — com histerese pra evitar flicker.
  // Threshold pra ADICIONAR (120px) é maior que pra REMOVER (40px). A zona morta
  // entre 40 e 120 mantém o estado, mesmo que o colapso do h1 mexa no layout.
  let scrollTicking = false;
  const updateScrolled = () => {
    const y = window.scrollY;
    const hasClass = document.body.classList.contains("scrolled");
    if (!hasClass && y > 120) document.body.classList.add("scrolled");
    else if (hasClass && y < 40) document.body.classList.remove("scrolled");
    scrollTicking = false;
  };
  const onScroll = () => {
    if (!scrollTicking) {
      requestAnimationFrame(updateScrolled);
      scrollTicking = true;
    }
  };
  updateScrolled();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Tabs
  document.querySelectorAll(".tab-btn, .bottom-nav-btn").forEach(b =>
    b.addEventListener("click", () => switchTab(b.dataset.tab))
  );

  // Date
  document.getElementById("current-date").addEventListener("change", e => {
    state.currentDate = e.target.value; renderDiary();
  });
  document.getElementById("prev-day").addEventListener("click", () => {
    const d = new Date(state.currentDate); d.setDate(d.getDate() - 1);
    state.currentDate = toISODate(d); renderDiary();
  });
  document.getElementById("next-day").addEventListener("click", () => {
    const d = new Date(state.currentDate); d.setDate(d.getDate() + 1);
    state.currentDate = toISODate(d); renderDiary();
  });
  document.getElementById("today-btn").addEventListener("click", () => {
    state.currentDate = toISODate(new Date()); renderDiary();
  });

  // Diary food search
  buildSearchHandler({
    inputId: "food-search",
    resultsId: "search-results",
    onSelect: selectFoodForDiary,
    includeRecipes: true,
  });
  document.getElementById("add-entry-btn").addEventListener("click", addEntry);
  document.getElementById("food-amount").addEventListener("keydown", e => { if (e.key === "Enter") addEntry(); });

  // Recipes
  buildSearchHandler({
    inputId: "ingredient-search",
    resultsId: "ingredient-results",
    onSelect: selectIngredient,
    includeRecipes: false,
  });
  document.getElementById("add-ingredient-btn").addEventListener("click", addIngredient);
  document.getElementById("ingredient-amount").addEventListener("keydown", e => { if (e.key === "Enter") addIngredient(); });
  document.getElementById("save-recipe-btn").addEventListener("click", saveRecipe);
  document.getElementById("recipe-yield").addEventListener("input", renderIngredientList);

  // Custom food
  document.getElementById("save-custom-food").addEventListener("click", saveCustomFood);
  document.getElementById("cancel-edit-food").addEventListener("click", cancelEditCustomFood);
  document.getElementById("foods-filter").addEventListener("input", renderFoodsTable);
  document.getElementById("foods-source").addEventListener("change", renderFoodsTable);

  // Goals
  document.getElementById("save-goals").addEventListener("click", saveGoals);

  // Backup
  document.getElementById("export-data").addEventListener("click", exportData);
  document.getElementById("import-data").addEventListener("change", e => {
    if (e.target.files[0]) importData(e.target.files[0]);
  });
  document.getElementById("snapshot-data").addEventListener("click", snapshotData);
  document.getElementById("reset-data").addEventListener("click", resetAll);

  // Online search modal
  document.getElementById("online-search-btn").addEventListener("click", () => {
    document.getElementById("online-modal").classList.remove("hidden");
    document.getElementById("online-query").focus();
  });
  document.getElementById("online-close").addEventListener("click", () => {
    document.getElementById("online-modal").classList.add("hidden");
  });
  document.getElementById("online-go").addEventListener("click", searchOnline);
  document.getElementById("online-query").addEventListener("keydown", e => { if (e.key === "Enter") searchOnline(); });

  // Trends filters
  ["trend-period", "trend-metric", "trend-agg"].forEach(id =>
    document.getElementById(id).addEventListener("change", renderTrends)
  );
  document.getElementById("heatmap-metric").addEventListener("change", renderHeatmap);

  // CSV exports
  document.getElementById("export-csv-entries").addEventListener("click", exportEntriesCSV);
  document.getElementById("export-csv-daily").addEventListener("click", exportDailyCSV);
  document.getElementById("export-csv-weight").addEventListener("click", exportWeightCSV);

  // Copiar dia
  document.getElementById("copy-from-btn").addEventListener("click", openCopyModal);
  document.getElementById("copy-close").addEventListener("click", () =>
    document.getElementById("copy-modal").classList.add("hidden"));
  document.getElementById("copy-source-date").addEventListener("change", renderCopySourceMeals);
  document.getElementById("copy-apply").addEventListener("click", () => applyCopy(false));
  document.getElementById("copy-apply-replace").addEventListener("click", () => applyCopy(true));

  // Perfil
  const profileInputs = [
    "pf-sex", "pf-age", "pf-height", "pf-weight", "pf-activity", "pf-goal",
    "md-protein", "md-carb", "md-fat", "pf-training-bonus",
  ];
  profileInputs.forEach(id =>
    document.getElementById(id).addEventListener("input", renderProfileCalculations)
  );
  document.querySelectorAll("#weekday-toggles input[type=checkbox]").forEach(cb =>
    cb.addEventListener("change", renderProfileCalculations)
  );
  document.querySelectorAll(".dist-presets [data-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      const preset = MACRO_PRESETS[btn.dataset.preset];
      if (!preset) return;
      document.getElementById("md-protein").value = preset.protein;
      document.getElementById("md-carb").value = preset.carb;
      document.getElementById("md-fat").value = preset.fat;
      renderProfileCalculations();
    });
  });
  document.getElementById("pf-save").addEventListener("click", saveProfile);
  document.getElementById("pf-apply").addEventListener("click", applyCalculatedGoals);

  // Peso
  document.getElementById("weight-add").addEventListener("click", addWeight);
  document.getElementById("weight-kg").addEventListener("keydown", e => { if (e.key === "Enter") addWeight(); });

  // Atalhos de teclado
  setupKeyboardShortcuts();

  renderDiary();
}

document.addEventListener("DOMContentLoaded", init);

// Registra service worker (habilita instalação como PWA no Edge/Chrome).
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(err => console.warn("SW falhou:", err));
  });
}
