import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import {
  Scale, Utensils, Dumbbell, LineChart as LineChartIcon, ShoppingCart, Settings as SettingsIcon,
  Plus, Shuffle, Droplet, Moon, Flame, AlertTriangle, Check, ChevronRight, ChevronLeft, X, Download
} from "lucide-react";

/* ----------------------------- DESIGN TOKENS ----------------------------- */
const STYLE = `
  :root{
    --paper:#EEF2EF;
    --paper-raised:#FFFFFF;
    --ink:#1B2320;
    --ink-soft:#4C5A54;
    --sage:#6B7B74;
    --hairline:#D8E0DB;
    --forest:#1F4B44;
    --forest-deep:#153833;
    --gold:#C79A3C;
    --gold-soft:#F1E3C2;
    --clay:#B5482F;
    --clay-soft:#F5DCD4;
    --good:#3E7C5A;
  }
  .ht-root{
    background:var(--paper);
    color:var(--ink);
    font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
    min-height:100%;
    width:100%;
    box-sizing:border-box;
    padding:0;
  }
  .ht-root *{ box-sizing:border-box; }
  .ht-serif{ font-family:Georgia,"Iowan Old Style","Palatino Linotype",serif; }
  .ht-mono{ font-family:"SF Mono","Courier New",monospace; letter-spacing:0.02em; }

  .ht-shell{ max-width:920px; margin:0 auto; padding:20px 18px 60px; }
  .ht-header{ display:flex; align-items:baseline; justify-content:space-between; margin-bottom:18px; }
  .ht-title{ font-size:22px; font-weight:600; color:var(--forest-deep); }
  .ht-date{ font-size:13px; color:var(--sage); }

  .ht-tabs{ display:flex; gap:2px; border-bottom:1px solid var(--hairline); margin-bottom:20px; overflow-x:auto; }
  .ht-tab{
    display:flex; align-items:center; gap:6px; padding:10px 14px; font-size:13px; font-weight:600;
    color:var(--sage); border-bottom:2px solid transparent; cursor:pointer; white-space:nowrap; background:none; border-top:none; border-left:none; border-right:none;
  }
  .ht-tab.active{ color:var(--forest-deep); border-bottom-color:var(--gold); }

  .ht-card{
    background:var(--paper-raised); border:1px solid var(--hairline); border-radius:10px;
    padding:16px; margin-bottom:16px;
  }
  .ht-card-title{ font-size:12px; text-transform:uppercase; letter-spacing:0.08em; color:var(--sage); font-weight:700; margin-bottom:10px; }

  .ht-gauges{ display:grid; grid-template-columns:repeat(auto-fit,minmax(120px,1fr)); gap:14px; }
  .ht-gauge{ display:flex; flex-direction:column; align-items:center; gap:6px; }
  .ht-gauge-num{ font-size:20px; font-weight:700; font-family:"SF Mono","Courier New",monospace; color:var(--forest-deep); }
  .ht-gauge-label{ font-size:11px; color:var(--sage); text-align:center; }

  .ht-row{ display:flex; align-items:center; justify-content:space-between; padding:8px 0; border-bottom:1px solid var(--hairline); }
  .ht-row:last-child{ border-bottom:none; }

  .ht-btn{
    background:var(--forest); color:#fff; border:none; border-radius:7px; padding:8px 14px;
    font-size:13px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:6px;
  }
  .ht-btn.secondary{ background:transparent; color:var(--forest-deep); border:1px solid var(--hairline); }
  .ht-btn.ghost{ background:transparent; color:var(--sage); border:none; padding:4px 8px; }
  .ht-btn.danger{ background:var(--clay); }
  .ht-btn:disabled{ opacity:0.5; cursor:not-allowed; }

  .ht-input, .ht-select{
    border:1px solid var(--hairline); border-radius:6px; padding:8px 10px; font-size:13px;
    background:#fff; color:var(--ink); width:100%;
  }
  .ht-label{ font-size:12px; color:var(--ink-soft); font-weight:600; margin-bottom:4px; display:block; }
  .ht-field{ margin-bottom:12px; }
  .ht-grid2{ display:grid; grid-template-columns:1fr 1fr; gap:10px; }
  .ht-grid3{ display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px; }

  .ht-pill{ font-size:11px; font-weight:700; padding:2px 8px; border-radius:20px; display:inline-block; }
  .ht-pill.low{ background:#E4EEE8; color:var(--good); }
  .ht-pill.medium{ background:var(--gold-soft); color:#8A6A1E; }
  .ht-pill.high{ background:var(--clay-soft); color:var(--clay); }

  .ht-meal-slot{ border:1px solid var(--hairline); border-radius:8px; padding:12px; margin-bottom:10px; }
  .ht-meal-head{ display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; }
  .ht-meal-name{ font-weight:600; font-size:14px; }
  .ht-meal-slot-label{ font-size:11px; text-transform:uppercase; letter-spacing:0.06em; color:var(--sage); font-weight:700; }
  .ht-macro-line{ font-size:11px; color:var(--sage); font-family:"SF Mono","Courier New",monospace; }

  .ht-alert{ display:flex; gap:8px; align-items:flex-start; background:var(--clay-soft); border:1px solid #E4B8AB; color:var(--clay); border-radius:8px; padding:10px 12px; font-size:12.5px; margin-bottom:14px; }
  .ht-notice{ display:flex; gap:8px; align-items:flex-start; background:var(--gold-soft); border:1px solid #E3CD98; color:#7A5C15; border-radius:8px; padding:10px 12px; font-size:12.5px; margin-bottom:14px; }

  .ht-checkrow{ display:flex; align-items:center; gap:8px; padding:6px 0; font-size:13px; }
  .ht-checkrow input{ width:16px; height:16px; }

  .ht-onboard{ max-width:520px; margin:0 auto; padding:30px 18px; }
  .ht-progress-dots{ display:flex; gap:6px; margin-bottom:20px; }
  .ht-dot{ width:26px; height:4px; border-radius:2px; background:var(--hairline); }
  .ht-dot.active{ background:var(--forest); }

  .ht-empty{ text-align:center; padding:30px 10px; color:var(--sage); font-size:13px; }
  .ht-grocery-cat{ font-size:12px; text-transform:uppercase; letter-spacing:0.06em; color:var(--gold); font-weight:700; margin:14px 0 6px; }
  .ht-grocery-item{ display:flex; justify-content:space-between; padding:5px 0; font-size:13.5px; border-bottom:1px dashed var(--hairline); }

  .ht-modal-backdrop{ position:fixed; inset:0; background:rgba(21,56,51,0.35); display:flex; align-items:center; justify-content:center; z-index:50; padding:16px; }
  .ht-modal{ background:#fff; border-radius:12px; padding:20px; max-width:420px; width:100%; max-height:85vh; overflow-y:auto; }

  @media (max-width:520px){ .ht-grid2, .ht-grid3{ grid-template-columns:1fr; } }
`;

/* ------------------------------- STORAGE --------------------------------- */
async function loadKey(key, fallback) {
  try {
    const res = await window.storage.get(key, false);
    if (!res) return fallback;
    return JSON.parse(res.value);
  } catch (e) {
    return fallback;
  }
}
async function saveKey(key, value) {
  try {
    await window.storage.set(key, JSON.stringify(value), false);
  } catch (e) {
    console.error("storage save failed", key, e);
  }
}

/* -------------------------------- HELPERS --------------------------------- */
function todayStr() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}
function addDays(dateStr, n) {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
function fmtDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}
function dayName(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()];
}
function calcBMR(profile) {
  const { weightKg, heightCm, age, gender } = profile;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return gender === "female" ? base - 161 : base + 5;
}
const ACTIVITY_MULT = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725 };
function calcTDEE(profile) {
  return calcBMR(profile) * (ACTIVITY_MULT[profile.activityLevel] || 1.375);
}
function calcCalorieTarget(profile) {
  const tdee = calcTDEE(profile);
  const paceKgWk = profile.paceKgPerWeek || 0.5;
  const dailyDeficit = (paceKgWk * 7700) / 7;
  const floor = profile.gender === "female" ? 1200 : 1500;
  return Math.max(floor, Math.round(tdee - dailyDeficit));
}
function calcMacroTargets(calorieTarget) {
  return {
    protein: Math.round((calorieTarget * 0.30) / 4),
    carbs: Math.round((calorieTarget * 0.35) / 4),
    fat: Math.round((calorieTarget * 0.35) / 9),
    fiber: 30
  };
}
function calcBMI(profile) {
  const hM = profile.heightCm / 100;
  return profile.weightKg / (hM * hM);
}
function bmiCategory(bmi) {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}
function metCalories(met, weightKg, minutes) {
  return Math.round(met * weightKg * (minutes / 60));
}
function rollingAverage(points, n) {
  return points.map((p, i) => {
    const slice = points.slice(Math.max(0, i - n + 1), i + 1);
    const avg = slice.reduce((s, x) => s + x.value, 0) / slice.length;
    return { ...p, avg: Math.round(avg * 10) / 10 };
  });
}

/* --------------------------------- DATA ----------------------------------- */
const MEAL_SLOTS = ["breakfast","morningSnack","lunch","afternoonSnack","eveningSnack","dinner"];
const SLOT_LABELS = {
  breakfast: "Breakfast", morningSnack: "Morning Snack", lunch: "Lunch",
  afternoonSnack: "Afternoon Snack", eveningSnack: "Evening Snack", dinner: "Dinner"
};

const RECIPES = [
  // ---- INDIAN ----
  { id:"in1", name:"Vegetable Poha", cuisine:"Indian", slot:"breakfast", serving:"1.5 cups", calories:260, protein:6, carbs:46, fiber:5, fat:7, gi:"medium", prep:10, cook:15, steps:["Rinse flattened rice until soft","Sauté mustard seeds, onion, peas, carrots","Fold in poha, turmeric, lemon, coriander"] },
  { id:"in2", name:"Moong Dal Chilla (2 pcs)", cuisine:"Indian", slot:"breakfast", serving:"2 chillas", calories:230, protein:14, carbs:28, fiber:6, fat:6, gi:"low", prep:15, cook:10, steps:["Soak & blend moong dal into batter","Add onion, chili, cumin","Cook thin pancakes on a tawa"] },
  { id:"in3", name:"Vegetable Upma", cuisine:"Indian", slot:"breakfast", serving:"1.5 cups", calories:250, protein:7, carbs:40, fiber:5, fat:8, gi:"medium", prep:10, cook:15, steps:["Dry roast semolina until fragrant","Sauté vegetables with mustard seeds","Add water gradually, stir until fluffy"] },
  { id:"in4", name:"Roasted Chana", cuisine:"Indian", slot:"morningSnack", serving:"1/3 cup", calories:150, protein:8, carbs:20, fiber:6, fat:3, gi:"low", prep:2, cook:0, steps:["Portion roasted chana","Add chaat masala to taste"] },
  { id:"in5", name:"Cucumber Raita", cuisine:"Indian", slot:"morningSnack", serving:"1 bowl", calories:100, protein:6, carbs:9, fiber:1, fat:4, gi:"low", prep:8, cook:0, steps:["Whisk low-fat yogurt","Fold in grated cucumber, cumin, salt"] },
  { id:"in6", name:"Dal, Brown Rice & Sabzi Bowl", cuisine:"Indian", slot:"lunch", serving:"1 bowl dal + 3/4 cup rice + 1 cup sabzi", calories:520, protein:22, carbs:75, fiber:14, fat:12, gi:"low", prep:15, cook:30, steps:["Cook toor dal with turmeric","Steam brown rice","Sauté seasonal vegetable sabzi with light oil"] },
  { id:"in7", name:"Rajma with Quinoa", cuisine:"Indian", slot:"lunch", serving:"1.5 cups rajma + 3/4 cup quinoa", calories:540, protein:24, carbs:80, fiber:16, fat:11, gi:"low", prep:10, cook:35, steps:["Simmer soaked kidney beans in tomato-onion masala","Cook quinoa separately","Serve rajma over quinoa"] },
  { id:"in8", name:"Idli (2) with Sambar", cuisine:"Indian", slot:"lunch", serving:"2 idlis + 1 bowl sambar", calories:340, protein:13, carbs:58, fiber:8, fat:5, gi:"medium", prep:10, cook:20, steps:["Steam idli batter","Cook toor dal with tamarind & vegetables for sambar","Serve hot"] },
  { id:"in9", name:"Chana Masala + Cucumber Salad", cuisine:"Indian", slot:"lunch", serving:"1.5 cups chana + 1 bowl salad", calories:480, protein:20, carbs:64, fiber:15, fat:12, gi:"low", prep:10, cook:25, steps:["Simmer chickpeas in onion-tomato masala","Toss cucumber, onion, lemon for salad"] },
  { id:"in10", name:"Sprouts Chaat", cuisine:"Indian", slot:"afternoonSnack", serving:"1 bowl", calories:180, protein:10, carbs:26, fiber:8, fat:3, gi:"low", prep:10, cook:0, steps:["Steam mixed sprouts lightly","Toss with onion, tomato, lemon, chaat masala"] },
  { id:"in11", name:"Buttermilk + Roasted Makhana", cuisine:"Indian", slot:"afternoonSnack", serving:"1 glass + 1 cup makhana", calories:160, protein:6, carbs:20, fiber:3, fat:5, gi:"low", prep:5, cook:5, steps:["Dry roast fox nuts with a touch of ghee","Whisk buttermilk with cumin & mint"] },
  { id:"in12", name:"Vegetable Soup", cuisine:"Indian", slot:"eveningSnack", serving:"1 bowl", calories:110, protein:4, carbs:16, fiber:4, fat:3, gi:"low", prep:10, cook:15, steps:["Simmer mixed vegetables in light stock","Season with pepper, no cream"] },
  { id:"in13", name:"Masala Chai + 2 Khakhra", cuisine:"Indian", slot:"eveningSnack", serving:"1 cup chai + 2 khakhra", calories:170, protein:5, carbs:24, fiber:3, fat:6, gi:"medium", prep:5, cook:5, steps:["Brew tea with light milk, less sugar","Serve with whole-wheat khakhra"] },
  { id:"in14", name:"Palak Paneer (light) + 1 Roti", cuisine:"Indian", slot:"dinner", serving:"1 cup palak paneer + 1 roti", calories:420, protein:20, carbs:38, fiber:8, fat:20, gi:"low", prep:15, cook:20, steps:["Blanch and purée spinach","Simmer with light paneer cubes, minimal cream","Serve with one whole-wheat roti"] },
  { id:"in15", name:"Mixed Vegetable Curry + Quinoa", cuisine:"Indian", slot:"dinner", serving:"1.5 cups curry + 3/4 cup quinoa", calories:430, protein:15, carbs:60, fiber:12, fat:12, gi:"low", prep:15, cook:25, steps:["Sauté mixed vegetables in onion-tomato base","Cook quinoa separately","Combine and simmer briefly"] },

  // ---- AMERICAN ----
  { id:"us1", name:"Greek Yogurt Berry Parfait with Chia", cuisine:"American", slot:"breakfast", serving:"1 cup", calories:270, protein:20, carbs:32, fiber:7, fat:6, gi:"low", prep:5, cook:0, steps:["Layer plain Greek yogurt, mixed berries, chia seeds","Top with a few almonds"] },
  { id:"us2", name:"Overnight Oats with Peanut Butter", cuisine:"American", slot:"breakfast", serving:"1 cup", calories:320, protein:14, carbs:42, fiber:8, fat:11, gi:"low", prep:5, cook:0, steps:["Soak oats overnight in milk","Stir in 1 tbsp peanut butter, cinnamon"] },
  { id:"us3", name:"Cottage Cheese & Veggie Scramble Bowl", cuisine:"American", slot:"breakfast", serving:"1 bowl", calories:260, protein:22, carbs:18, fiber:4, fat:11, gi:"low", prep:10, cook:10, steps:["Sauté peppers, spinach, onion","Fold in low-fat cottage cheese, warm gently"] },
  { id:"us4", name:"Apple Slices with Almond Butter", cuisine:"American", slot:"morningSnack", serving:"1 apple + 1 tbsp", calories:180, protein:4, carbs:24, fiber:5, fat:9, gi:"low", prep:5, cook:0, steps:["Slice apple","Serve with almond butter for dipping"] },
  { id:"us5", name:"Cottage Cheese with Pineapple", cuisine:"American", slot:"morningSnack", serving:"1 cup", calories:170, protein:16, carbs:18, fiber:1, fat:3, gi:"medium", prep:3, cook:0, steps:["Combine low-fat cottage cheese and pineapple chunks"] },
  { id:"us6", name:"Black Bean & Quinoa Bowl", cuisine:"American", slot:"lunch", serving:"1.5 cups", calories:480, protein:20, carbs:70, fiber:16, fat:11, gi:"low", prep:10, cook:20, steps:["Cook quinoa","Toss with black beans, corn, peppers, lime dressing"] },
  { id:"us7", name:"Veggie Chili with Whole Grain Bread", cuisine:"American", slot:"lunch", serving:"1.5 cups chili + 1 slice bread", calories:460, protein:22, carbs:66, fiber:18, fat:9, gi:"low", prep:10, cook:30, steps:["Simmer kidney & black beans with tomato, cumin, chili powder","Serve with toasted whole grain bread"] },
  { id:"us8", name:"Whole Wheat Veggie Pita Pizza", cuisine:"American", slot:"lunch", serving:"1 pita pizza", calories:410, protein:18, carbs:52, fiber:8, fat:14, gi:"medium", prep:10, cook:12, steps:["Top whole wheat pita with tomato sauce, mozzarella, veggies","Bake until melted"] },
  { id:"us9", name:"Sweet Potato & Black Bean Bowl", cuisine:"American", slot:"lunch", serving:"1.5 cups", calories:440, protein:16, carbs:68, fiber:15, fat:10, gi:"medium", prep:10, cook:25, steps:["Roast diced sweet potato","Combine with black beans, greens, lime-yogurt drizzle"] },
  { id:"us10", name:"Hummus with Veggie Sticks", cuisine:"American", slot:"afternoonSnack", serving:"1/3 cup hummus + veggies", calories:180, protein:7, carbs:18, fiber:6, fat:9, gi:"low", prep:5, cook:0, steps:["Cut carrot, cucumber, celery sticks","Serve with hummus"] },
  { id:"us11", name:"Trail Mix (small portion)", cuisine:"American", slot:"afternoonSnack", serving:"1/4 cup", calories:190, protein:6, carbs:14, fiber:3, fat:13, gi:"low", prep:2, cook:0, steps:["Portion a mix of nuts, seeds, few raisins"] },
  { id:"us12", name:"Air-Popped Popcorn", cuisine:"American", slot:"eveningSnack", serving:"3 cups", calories:100, protein:3, carbs:19, fiber:4, fat:2, gi:"medium", prep:2, cook:5, steps:["Air-pop kernels","Season lightly with salt or nutritional yeast"] },
  { id:"us13", name:"Roasted Edamame", cuisine:"American", slot:"eveningSnack", serving:"1 cup", calories:150, protein:14, carbs:11, fiber:6, fat:6, gi:"low", prep:5, cook:10, steps:["Toss shelled edamame with a little oil, salt","Roast until light golden"] },
  { id:"us14", name:"Grilled Veggie & Tofu Stir-fry with Brown Rice", cuisine:"American", slot:"dinner", serving:"1.5 cups stir-fry + 3/4 cup rice", calories:460, protein:24, carbs:58, fiber:10, fat:13, gi:"low", prep:15, cook:20, steps:["Pan-sear tofu cubes","Stir-fry mixed vegetables with light soy-garlic sauce","Serve over brown rice"] },
  { id:"us15", name:"Lentil Soup with Side Salad", cuisine:"American", slot:"dinner", serving:"1.5 cups soup + 1 bowl salad", calories:400, protein:20, carbs:56, fiber:16, fat:9, gi:"low", prep:10, cook:30, steps:["Simmer lentils with carrot, celery, tomato","Serve with a simple greens salad, lemon dressing"] },
  { id:"us16", name:"Zucchini Noodles with Marinara & Chickpeas", cuisine:"American", slot:"dinner", serving:"2 cups", calories:340, protein:15, carbs:44, fiber:12, fat:10, gi:"low", prep:10, cook:15, steps:["Spiralize zucchini","Warm marinara with chickpeas","Toss together, top with parmesan (optional)"] },
];

const EXERCISE_PLAN = {
  Mon: { name:"Brisk Walk + Mobility", home:{ label:"30–40 min brisk walk + 10 min mobility", met:3.5, min:35 }, gym:{ label:"Treadmill incline walk + mobility", met:4.5, min:35 } },
  Tue: { name:"Full-Body Circuit", home:{ label:"Bodyweight circuit (squats, push-ups, lunges, planks)", met:5.5, min:25 }, gym:{ label:"Machine/dumbbell full-body circuit", met:6.0, min:30 } },
  Wed: { name:"Yoga / Active Recovery", home:{ label:"Yoga flow, 30 min", met:3.0, min:30 }, gym:{ label:"Yoga flow, 30 min", met:3.0, min:30 } },
  Thu: { name:"Strength", home:{ label:"Bodyweight strength: core + lower body", met:5.0, min:30 }, gym:{ label:"Dumbbell/barbell strength session", met:6.0, min:30 } },
  Fri: { name:"Cardio", home:{ label:"Brisk walk or light jog + stretching", met:4.0, min:35 }, gym:{ label:"Treadmill/elliptical cardio + stretching", met:6.5, min:30 } },
};

const GI_LABEL = { low:"Low GI", medium:"Med GI", high:"High GI" };

/* ============================================================================
   ONBOARDING
   ============================================================================ */
function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    weightKg: "", heightCm: "", age: "", gender: "female", activityLevel: "light",
    conditions: [], targetWeightKg: "", paceKgPerWeek: 0.5, durationMonths: 6,
    cuisinePref: "Both", dietRestriction: "Vegetarian"
  });
  const totalSteps = 4;

  function toggleCondition(c) {
    setForm(f => ({
      ...f,
      conditions: f.conditions.includes(c) ? f.conditions.filter(x => x !== c) : [...f.conditions, c]
    }));
  }
  function next() { if (step < totalSteps - 1) setStep(step + 1); else finish(); }
  function back() { if (step > 0) setStep(step - 1); }
  function finish() {
    const profile = {
      ...form,
      weightKg: parseFloat(form.weightKg),
      heightCm: parseFloat(form.heightCm),
      age: parseInt(form.age, 10),
      targetWeightKg: parseFloat(form.targetWeightKg),
      createdAt: todayStr()
    };
    onComplete(profile);
  }
  function isValidNumber(v) {
    return v !== "" && v !== null && v !== undefined && !isNaN(Number(v));
  }
  const canProceed = () => {
    if (step === 0) return isValidNumber(form.weightKg) && isValidNumber(form.heightCm) && isValidNumber(form.age);
    if (step === 1) return true;
    if (step === 2) return isValidNumber(form.targetWeightKg);
    return true;
  };
  function missingReason() {
    if (step === 0) {
      const missing = [];
      if (!isValidNumber(form.weightKg)) missing.push("weight");
      if (!isValidNumber(form.heightCm)) missing.push("height");
      if (!isValidNumber(form.age)) missing.push("age");
      return missing.length ? `Enter a valid ${missing.join(", ")} to continue.` : "";
    }
    if (step === 2 && !isValidNumber(form.targetWeightKg)) return "Enter a valid target weight to continue.";
    return "";
  }

  return (
    <div className="ht-onboard">
      <div className="ht-progress-dots">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <div key={i} className={"ht-dot" + (i <= step ? " active" : "")} />
        ))}
      </div>
      <h2 className="ht-serif" style={{ fontSize:22, marginBottom:6 }}>Let's set up your profile</h2>
      <p style={{ fontSize:13, color:"var(--sage)", marginBottom:20 }}>
        This stays on your device and powers your daily calorie, macro, and workout targets.
      </p>

      {step === 0 && (
        <div className="ht-card">
          <div className="ht-card-title">Your stats</div>
          <div className="ht-grid2">
            <div className="ht-field">
              <label className="ht-label">Current weight (kg)</label>
              <input className="ht-input" type="number" value={form.weightKg} onChange={e=>setForm({...form, weightKg:e.target.value})} placeholder="72" />
            </div>
            <div className="ht-field">
              <label className="ht-label">Height (cm)</label>
              <input className="ht-input" type="number" value={form.heightCm} onChange={e=>setForm({...form, heightCm:e.target.value})} placeholder="168" />
            </div>
            <div className="ht-field">
              <label className="ht-label">Age</label>
              <input className="ht-input" type="number" value={form.age} onChange={e=>setForm({...form, age:e.target.value})} placeholder="34" />
            </div>
            <div className="ht-field">
              <label className="ht-label">Gender</label>
              <select className="ht-select" value={form.gender} onChange={e=>setForm({...form, gender:e.target.value})}>
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </div>
          </div>
          <div className="ht-field">
            <label className="ht-label">Activity level</label>
            <select className="ht-select" value={form.activityLevel} onChange={e=>setForm({...form, activityLevel:e.target.value})}>
              <option value="sedentary">Sedentary (little/no exercise)</option>
              <option value="light">Lightly active</option>
              <option value="moderate">Moderately active</option>
              <option value="active">Very active</option>
            </select>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="ht-card">
          <div className="ht-card-title">Health conditions (optional)</div>
          {["Type 2 diabetes / prediabetes","High cholesterol","Hypertension","PCOS","Thyroid","None of these"].map(c => (
            <div key={c} className="ht-checkrow">
              <input type="checkbox" checked={form.conditions.includes(c)} onChange={()=>toggleCondition(c)} />
              <span>{c}</span>
            </div>
          ))}
          <div className="ht-notice" style={{marginTop:14}}>
            <AlertTriangle size={16} style={{flexShrink:0, marginTop:2}} />
            <span>This app supports your routine but doesn't replace medical care. If you take medication for blood sugar or blood pressure, only your doctor should change your dose — losing weight can lower your medication needs faster than you'd expect.</span>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="ht-card">
          <div className="ht-card-title">Your goal</div>
          <div className="ht-grid2">
            <div className="ht-field">
              <label className="ht-label">Target weight (kg)</label>
              <input className="ht-input" type="number" value={form.targetWeightKg} onChange={e=>setForm({...form, targetWeightKg:e.target.value})} placeholder="62" />
            </div>
            <div className="ht-field">
              <label className="ht-label">Pace (kg/week)</label>
              <select className="ht-select" value={form.paceKgPerWeek} onChange={e=>setForm({...form, paceKgPerWeek:parseFloat(e.target.value)})}>
                <option value={0.25}>0.25 kg/week (gentle)</option>
                <option value={0.5}>0.5 kg/week (standard)</option>
                <option value={0.75}>0.75 kg/week (faster)</option>
              </select>
            </div>
          </div>
          <div className="ht-field">
            <label className="ht-label">Journey length</label>
            <select className="ht-select" value={form.durationMonths} onChange={e=>setForm({...form, durationMonths:parseInt(e.target.value,10)})}>
              <option value={3}>3 months</option>
              <option value={6}>6 months</option>
              <option value={12}>12 months</option>
            </select>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="ht-card">
          <div className="ht-card-title">Food preferences</div>
          <div className="ht-field">
            <label className="ht-label">Cuisine preference</label>
            <select className="ht-select" value={form.cuisinePref} onChange={e=>setForm({...form, cuisinePref:e.target.value})}>
              <option value="Both">Both Indian & American</option>
              <option value="Indian">Mostly Indian</option>
              <option value="American">Mostly American</option>
            </select>
          </div>
          <div className="ht-field">
            <label className="ht-label">Dietary restriction</label>
            <select className="ht-select" value={form.dietRestriction} onChange={e=>setForm({...form, dietRestriction:e.target.value})}>
              <option value="Vegetarian">Vegetarian</option>
              <option value="Vegan">Vegan</option>
              <option value="Eggetarian">Eggetarian</option>
              <option value="Flexible">No restriction</option>
            </select>
          </div>
          <p style={{fontSize:12, color:"var(--sage)"}}>The starter recipe bank is fully vegetarian across both cuisines — you can adjust this later in Settings.</p>
        </div>
      )}

      {!canProceed() && missingReason() && (
        <p style={{ fontSize:12, color:"var(--clay)", marginBottom:8, textAlign:"right" }}>{missingReason()}</p>
      )}
      <div style={{ display:"flex", justifyContent:"space-between", marginTop:10 }}>
        <button className="ht-btn secondary" onClick={back} disabled={step===0}><ChevronLeft size={15}/> Back</button>
        <button className="ht-btn" onClick={next} disabled={!canProceed()}>{step===totalSteps-1 ? "Finish setup" : "Continue"} <ChevronRight size={15}/></button>
      </div>
    </div>
  );
}

/* ============================================================================
   MAIN APP
   ============================================================================ */
export default function App() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [tab, setTab] = useState("today");
  const [logs, setLogs] = useState({});           // { "2026-07-16": {...} }
  const [labs, setLabs] = useState([]);           // [{date, hba1c, ldl, hdl, trig, totalChol, bp, waist}]
  const [usage, setUsage] = useState({});         // { recipeId: lastUsedDateStr }
  const [quickFoods, setQuickFoods] = useState([]); // saved custom quick-add foods
  const [showQuickAdd, setShowQuickAdd] = useState(null); // slot name or null
  const [showLab, setShowLab] = useState(false);
  const date = todayStr();

  useEffect(() => {
    (async () => {
      const p = await loadKey("profile", null);
      const l = await loadKey("logs", {});
      const lb = await loadKey("labs", []);
      const u = await loadKey("recipeUsage", {});
      const qf = await loadKey("quickFoods", []);
      setProfile(p); setLogs(l); setLabs(lb); setUsage(u); setQuickFoods(qf);
      setLoading(false);
    })();
  }, []);

  const todayLog = logs[date] || {
    weight: null, meals: {}, exercise: null, glucose: { fasting:"", postMeal:"" },
    habits: { postMealWalk:false, sleep:"", stress:"", water:"", alcohol:"", medsTaken:false, symptoms:[] },
    notes: ""
  };

  const updateTodayLog = useCallback((patch) => {
    setLogs(prev => {
      const merged = { ...(prev[date]||todayLog), ...patch };
      const next = { ...prev, [date]: merged };
      saveKey("logs", next);
      return next;
    });
  }, [date, logs]);

  function onOnboardComplete(p) {
    setProfile(p);
    saveKey("profile", p);
  }

  if (loading) {
    return <div className="ht-root"><div className="ht-shell"><p style={{padding:40, textAlign:"center", color:"var(--sage)"}}>Loading your dashboard…</p></div></div>;
  }

  if (!profile) {
    return <div className="ht-root"><style>{STYLE}</style><Onboarding onComplete={onOnboardComplete} /></div>;
  }

  const calorieTarget = calcCalorieTarget(profile);
  const macroTargets = calcMacroTargets(calorieTarget);
  const bmi = calcBMI(profile);

  const TABS = [
    { id:"today", label:"Today", icon:Scale },
    { id:"meals", label:"Meals", icon:Utensils },
    { id:"progress", label:"Progress", icon:LineChartIcon },
    { id:"grocery", label:"Grocery", icon:ShoppingCart },
    { id:"settings", label:"Settings", icon:SettingsIcon },
  ];

  return (
    <div className="ht-root">
      <style>{STYLE}</style>
      <div className="ht-shell">
        <div className="ht-header">
          <div>
            <div className="ht-title ht-serif">Reversal Tracker</div>
            <div className="ht-date">{fmtDate(date)}</div>
          </div>
        </div>

        <div className="ht-tabs">
          {TABS.map(t => (
            <button key={t.id} className={"ht-tab" + (tab===t.id ? " active":"")} onClick={()=>setTab(t.id)}>
              <t.icon size={14}/> {t.label}
            </button>
          ))}
        </div>

        {tab === "today" && (
          <TodayTab
            profile={profile} date={date} log={todayLog} update={updateTodayLog}
            calorieTarget={calorieTarget} macroTargets={macroTargets} bmi={bmi}
            usage={usage} setUsage={setUsage}
            onQuickAdd={(slot)=>setShowQuickAdd(slot)}
          />
        )}
        {tab === "meals" && (
          <MealsTab profile={profile} log={todayLog} update={updateTodayLog} usage={usage} setUsage={setUsage}
            onQuickAdd={(slot)=>setShowQuickAdd(slot)} quickFoods={quickFoods} />
        )}
        {tab === "progress" && (
          <ProgressTab logs={logs} labs={labs} onAddLab={()=>setShowLab(true)} profile={profile} />
        )}
        {tab === "grocery" && (
          <GroceryTab logs={logs} date={date} />
        )}
        {tab === "settings" && (
          <SettingsTab profile={profile} onSave={(p)=>{setProfile(p); saveKey("profile", p);}} />
        )}
      </div>

      {showQuickAdd && (
        <QuickAddModal
          slot={showQuickAdd}
          onClose={()=>setShowQuickAdd(null)}
          onSave={(food)=>{
            const nextFoods = [...quickFoods, food];
            setQuickFoods(nextFoods); saveKey("quickFoods", nextFoods);
            const mealsForSlot = (todayLog.meals[showQuickAdd]||[]);
            updateTodayLog({ meals: { ...todayLog.meals, [showQuickAdd]: [...mealsForSlot, food] } });
            setShowQuickAdd(null);
          }}
        />
      )}
      {showLab && (
        <LabEntryModal
          onClose={()=>setShowLab(false)}
          onSave={(entry)=>{
            const next = [...labs, { ...entry, date }];
            setLabs(next); saveKey("labs", next);
            setShowLab(false);
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------ TODAY TAB --------------------------------- */
function TodayTab({ profile, date, log, update, calorieTarget, macroTargets, bmi, usage, setUsage, onQuickAdd }) {
  const day3 = dayName(date);
  const plan = EXERCISE_PLAN[day3];
  const [mode, setMode] = useState(log.exercise?.mode || "home");
  const [duration, setDuration] = useState(log.exercise?.duration || (plan ? plan[log.exercise?.mode||"home"].min : 30));

  const allMeals = MEAL_SLOTS.flatMap(s => log.meals[s] || []);
  const totals = allMeals.reduce((acc, m) => ({
    calories: acc.calories + (m.calories||0), protein: acc.protein + (m.protein||0),
    carbs: acc.carbs + (m.carbs||0), fiber: acc.fiber + (m.fiber||0), fat: acc.fat + (m.fat||0)
  }), { calories:0, protein:0, carbs:0, fiber:0, fat:0 });

  function logExercise(completed) {
    const met = plan ? plan[mode].met : 4;
    const cals = metCalories(met, profile.weightKg, duration);
    update({ exercise: { day: day3, mode, duration, completed, caloriesBurned: cals } });
  }

  function glucoseFlag(val, type) {
    if (!val) return null;
    const n = parseFloat(val);
    if (type === "fasting") {
      if (n < 70) return "low";
      if (n > 130) return "high";
    } else {
      if (n > 180) return "high";
      if (n < 70) return "low";
    }
    return null;
  }
  const fastingFlag = glucoseFlag(log.glucose?.fasting, "fasting");
  const postFlag = glucoseFlag(log.glucose?.postMeal, "post");

  return (
    <div>
      {(fastingFlag || postFlag) && (
        <div className="ht-alert">
          <AlertTriangle size={16} style={{flexShrink:0, marginTop:2}}/>
          <span>A glucose reading today is outside the typical range. This isn't a diagnosis — if it persists, check in with your doctor.</span>
        </div>
      )}

      <div className="ht-card">
        <div className="ht-card-title">Today's numbers</div>
        <div className="ht-gauges">
          <div className="ht-gauge"><div className="ht-gauge-num">{Math.round(totals.calories)}<span style={{fontSize:12, color:"var(--sage)"}}>/{calorieTarget}</span></div><div className="ht-gauge-label">Calories</div></div>
          <div className="ht-gauge"><div className="ht-gauge-num">{Math.round(totals.protein)}g</div><div className="ht-gauge-label">Protein / {macroTargets.protein}g goal</div></div>
          <div className="ht-gauge"><div className="ht-gauge-num">{Math.round(totals.fiber)}g</div><div className="ht-gauge-label">Fiber / {macroTargets.fiber}g goal</div></div>
          <div className="ht-gauge"><div className="ht-gauge-num">{bmi.toFixed(1)}</div><div className="ht-gauge-label">{bmiCategory(bmi)} BMI</div></div>
        </div>
      </div>

      <div className="ht-card">
        <div className="ht-card-title">Morning weight</div>
        <div style={{display:"flex", gap:10}}>
          <input className="ht-input" type="number" placeholder="kg" value={log.weight||""} onChange={e=>update({weight: e.target.value ? parseFloat(e.target.value) : null})} />
          <button className="ht-btn" onClick={()=>update({weight: log.weight})}><Check size={14}/> Save</button>
        </div>
      </div>

      <div className="ht-card">
        <div className="ht-card-title">Today's meals ({day3})</div>
        {MEAL_SLOTS.map(slot => {
          const items = log.meals[slot] || [];
          return (
            <div key={slot} className="ht-meal-slot">
              <div className="ht-meal-head">
                <span className="ht-meal-slot-label">{SLOT_LABELS[slot]}</span>
                <button className="ht-btn ghost" onClick={()=>onQuickAdd(slot)}><Plus size={13}/> Quick add</button>
              </div>
              {items.length === 0 && <div style={{fontSize:12, color:"var(--sage)"}}>Nothing logged yet — see the Meals tab for suggestions.</div>}
              {items.map((it, i) => (
                <div key={i} className="ht-row">
                  <span style={{fontSize:13}}>{it.name}</span>
                  <span className="ht-macro-line">{it.calories} kcal</span>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      <div className="ht-card">
        <div className="ht-card-title">Exercise — {plan ? plan.name : "Rest / optional light activity"}</div>
        {plan ? (
          <>
            <div className="ht-grid2" style={{marginBottom:10}}>
              <div>
                <label className="ht-label">Mode</label>
                <select className="ht-select" value={mode} onChange={e=>{setMode(e.target.value); setDuration(plan[e.target.value].min);}}>
                  <option value="home">Home (bodyweight)</option>
                  <option value="gym">Gym today</option>
                </select>
              </div>
              <div>
                <label className="ht-label">Duration (min)</label>
                <input className="ht-input" type="number" value={duration} onChange={e=>setDuration(parseInt(e.target.value,10)||0)} />
              </div>
            </div>
            <p style={{fontSize:13, marginBottom:10}}>{plan[mode].label}</p>
            <button className="ht-btn" onClick={()=>logExercise(true)}><Dumbbell size={14}/> Mark completed</button>
            {log.exercise?.completed && <span style={{marginLeft:10, fontSize:12, color:"var(--good)"}}>✓ {log.exercise.caloriesBurned} kcal burned</span>}
          </>
        ) : <p style={{fontSize:13, color:"var(--sage)"}}>Optional light activity today — walk if you feel like it.</p>}
      </div>

      <div className="ht-card">
        <div className="ht-card-title">Glucose & daily habits</div>
        <div className="ht-grid2" style={{marginBottom:10}}>
          <div>
            <label className="ht-label">Fasting glucose (mg/dL)</label>
            <input className="ht-input" type="number" value={log.glucose?.fasting||""} onChange={e=>update({glucose:{...log.glucose, fasting:e.target.value}})} />
          </div>
          <div>
            <label className="ht-label">Post-meal glucose (mg/dL)</label>
            <input className="ht-input" type="number" value={log.glucose?.postMeal||""} onChange={e=>update({glucose:{...log.glucose, postMeal:e.target.value}})} />
          </div>
        </div>
        <div className="ht-checkrow">
          <input type="checkbox" checked={log.habits?.postMealWalk||false} onChange={e=>update({habits:{...log.habits, postMealWalk:e.target.checked}})} />
          <span>10–15 min walk after a meal</span>
        </div>
        <div className="ht-checkrow">
          <input type="checkbox" checked={log.habits?.medsTaken||false} onChange={e=>update({habits:{...log.habits, medsTaken:e.target.checked}})} />
          <span>Took medication/supplements as planned</span>
        </div>
        <div className="ht-grid3" style={{marginTop:10}}>
          <div>
            <label className="ht-label">Sleep (hrs)</label>
            <input className="ht-input" type="number" value={log.habits?.sleep||""} onChange={e=>update({habits:{...log.habits, sleep:e.target.value}})} />
          </div>
          <div>
            <label className="ht-label">Stress (1-5)</label>
            <input className="ht-input" type="number" min="1" max="5" value={log.habits?.stress||""} onChange={e=>update({habits:{...log.habits, stress:e.target.value}})} />
          </div>
          <div>
            <label className="ht-label">Water (cups)</label>
            <input className="ht-input" type="number" value={log.habits?.water||""} onChange={e=>update({habits:{...log.habits, water:e.target.value}})} />
          </div>
        </div>
        <div className="ht-field" style={{marginTop:10}}>
          <label className="ht-label">Notes</label>
          <input className="ht-input" placeholder="Anything worth remembering today?" value={log.notes||""} onChange={e=>update({notes:e.target.value})} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ MEALS TAB --------------------------------- */
function pickSuggestion(slot, cuisinePref, usage, date) {
  let pool = RECIPES.filter(r => r.slot === slot);
  if (cuisinePref !== "Both") pool = pool.filter(r => r.cuisine === cuisinePref);
  const fresh = pool.filter(r => {
    const last = usage[r.id];
    if (!last) return true;
    const daysSince = (new Date(date) - new Date(last)) / 86400000;
    return daysSince >= 5;
  });
  const candidates = fresh.length ? fresh : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function MealsTab({ profile, log, update, usage, setUsage, onQuickAdd, quickFoods }) {
  const [openRecipe, setOpenRecipe] = useState(null);
  const [suggestions, setSuggestions] = useState(() => {
    const date = todayStr();
    const s = {};
    MEAL_SLOTS.forEach(slot => { s[slot] = pickSuggestion(slot, profile.cuisinePref, usage, date); });
    return s;
  });

  function shuffle(slot) {
    const date = todayStr();
    setSuggestions(prev => ({ ...prev, [slot]: pickSuggestion(slot, profile.cuisinePref, usage, date) }));
  }

  function addToLog(slot, recipe) {
    const date = todayStr();
    const mealsForSlot = log.meals[slot] || [];
    update({ meals: { ...log.meals, [slot]: [...mealsForSlot, recipe] } });
    const nextUsage = { ...usage, [recipe.id]: date };
    setUsage(nextUsage); saveKey("recipeUsage", nextUsage);
  }

  return (
    <div>
      <div className="ht-notice">
        <Utensils size={16} style={{flexShrink:0, marginTop:2}}/>
        <span>Suggestions avoid repeating a recipe within 5 days. Tap shuffle for an alternate that still fits your macros, or add it straight to today's log.</span>
      </div>
      {MEAL_SLOTS.map(slot => {
        const r = suggestions[slot];
        if (!r) return null;
        return (
          <div key={slot} className="ht-meal-slot">
            <div className="ht-meal-head">
              <span className="ht-meal-slot-label">{SLOT_LABELS[slot]}</span>
              <div style={{display:"flex", gap:6}}>
                <button className="ht-btn ghost" onClick={()=>shuffle(slot)}><Shuffle size={13}/></button>
                <button className="ht-btn ghost" onClick={()=>onQuickAdd(slot)}><Plus size={13}/></button>
              </div>
            </div>
            <div className="ht-meal-name" style={{cursor:"pointer"}} onClick={()=>setOpenRecipe(r)}>{r.name}</div>
            <div className="ht-macro-line">{r.serving} · {r.calories} kcal · P{r.protein} C{r.carbs} F{r.fiber} Fat{r.fat} <span className={"ht-pill "+r.gi} style={{marginLeft:6}}>{GI_LABEL[r.gi]}</span></div>
            <div style={{display:"flex", gap:6, marginTop:8}}>
              <span style={{fontSize:11, color:"var(--sage)"}}>{r.cuisine}</span>
              <button className="ht-btn secondary" style={{marginLeft:"auto", padding:"4px 10px", fontSize:12}} onClick={()=>addToLog(slot, r)}>Add to today</button>
            </div>
          </div>
        );
      })}

      {openRecipe && (
        <div className="ht-modal-backdrop" onClick={()=>setOpenRecipe(null)}>
          <div className="ht-modal" onClick={e=>e.stopPropagation()}>
            <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
              <h3 className="ht-serif" style={{fontSize:18}}>{openRecipe.name}</h3>
              <button className="ht-btn ghost" onClick={()=>setOpenRecipe(null)}><X size={16}/></button>
            </div>
            <p className="ht-macro-line" style={{margin:"8px 0"}}>{openRecipe.serving} · {openRecipe.calories} kcal · Prep {openRecipe.prep}min / Cook {openRecipe.cook}min</p>
            <p style={{fontSize:12, color:"var(--sage)", marginBottom:10}}>Protein {openRecipe.protein}g · Carbs {openRecipe.carbs}g · Fiber {openRecipe.fiber}g · Fat {openRecipe.fat}g</p>
            <ol style={{paddingLeft:18, fontSize:13.5}}>
              {openRecipe.steps.map((s,i)=><li key={i} style={{marginBottom:6}}>{s}</li>)}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}

/* ----------------------------- QUICK ADD MODAL ----------------------------- */
function QuickAddModal({ slot, onClose, onSave }) {
  const [form, setForm] = useState({ name:"", calories:"", protein:"", carbs:"", fiber:"", fat:"" });
  function save() {
    if (!form.name || !form.calories) return;
    onSave({
      id: "quick-" + Date.now(), name: form.name, cuisine:"Custom", slot,
      serving: "1 serving",
      calories: parseFloat(form.calories)||0, protein: parseFloat(form.protein)||0,
      carbs: parseFloat(form.carbs)||0, fiber: parseFloat(form.fiber)||0, fat: parseFloat(form.fat)||0,
      gi:"medium", prep:0, cook:0, steps:[]
    });
  }
  return (
    <div className="ht-modal-backdrop" onClick={onClose}>
      <div className="ht-modal" onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10}}>
          <h3 className="ht-serif" style={{fontSize:18}}>Quick add — {SLOT_LABELS[slot]}</h3>
          <button className="ht-btn ghost" onClick={onClose}><X size={16}/></button>
        </div>
        <div className="ht-field">
          <label className="ht-label">Food name</label>
          <input className="ht-input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Restaurant paneer wrap" />
        </div>
        <div className="ht-grid2">
          <div className="ht-field"><label className="ht-label">Calories</label><input className="ht-input" type="number" value={form.calories} onChange={e=>setForm({...form,calories:e.target.value})}/></div>
          <div className="ht-field"><label className="ht-label">Protein (g)</label><input className="ht-input" type="number" value={form.protein} onChange={e=>setForm({...form,protein:e.target.value})}/></div>
          <div className="ht-field"><label className="ht-label">Carbs (g)</label><input className="ht-input" type="number" value={form.carbs} onChange={e=>setForm({...form,carbs:e.target.value})}/></div>
          <div className="ht-field"><label className="ht-label">Fiber (g)</label><input className="ht-input" type="number" value={form.fiber} onChange={e=>setForm({...form,fiber:e.target.value})}/></div>
          <div className="ht-field"><label className="ht-label">Fat (g)</label><input className="ht-input" type="number" value={form.fat} onChange={e=>setForm({...form,fat:e.target.value})}/></div>
        </div>
        <button className="ht-btn" style={{width:"100%", justifyContent:"center", marginTop:8}} onClick={save}>Add to log</button>
      </div>
    </div>
  );
}

/* ----------------------------- LAB ENTRY MODAL ------------------------------ */
function LabEntryModal({ onClose, onSave }) {
  const [form, setForm] = useState({ hba1c:"", ldl:"", hdl:"", trig:"", totalChol:"", bp:"", waist:"" });
  return (
    <div className="ht-modal-backdrop" onClick={onClose}>
      <div className="ht-modal" onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10}}>
          <h3 className="ht-serif" style={{fontSize:18}}>Add lab results</h3>
          <button className="ht-btn ghost" onClick={onClose}><X size={16}/></button>
        </div>
        <div className="ht-grid2">
          <div className="ht-field"><label className="ht-label">HbA1c (%)</label><input className="ht-input" value={form.hba1c} onChange={e=>setForm({...form,hba1c:e.target.value})}/></div>
          <div className="ht-field"><label className="ht-label">LDL</label><input className="ht-input" value={form.ldl} onChange={e=>setForm({...form,ldl:e.target.value})}/></div>
          <div className="ht-field"><label className="ht-label">HDL</label><input className="ht-input" value={form.hdl} onChange={e=>setForm({...form,hdl:e.target.value})}/></div>
          <div className="ht-field"><label className="ht-label">Triglycerides</label><input className="ht-input" value={form.trig} onChange={e=>setForm({...form,trig:e.target.value})}/></div>
          <div className="ht-field"><label className="ht-label">Total Cholesterol</label><input className="ht-input" value={form.totalChol} onChange={e=>setForm({...form,totalChol:e.target.value})}/></div>
          <div className="ht-field"><label className="ht-label">Blood Pressure</label><input className="ht-input" placeholder="120/80" value={form.bp} onChange={e=>setForm({...form,bp:e.target.value})}/></div>
          <div className="ht-field"><label className="ht-label">Waist (cm)</label><input className="ht-input" value={form.waist} onChange={e=>setForm({...form,waist:e.target.value})}/></div>
        </div>
        <button className="ht-btn" style={{width:"100%", justifyContent:"center", marginTop:8}} onClick={()=>onSave(form)}>Save lab entry</button>
      </div>
    </div>
  );
}

/* ----------------------------- PROGRESS TAB -------------------------------- */
function ProgressTab({ logs, labs, onAddLab, profile }) {
  const dates = Object.keys(logs).sort();
  const weightPoints = dates.filter(d => logs[d].weight).map(d => ({ date:d.slice(5), value: logs[d].weight }));
  const weightRolling = rollingAverage(weightPoints, 7);
  const glucosePoints = dates.filter(d => logs[d].glucose?.fasting).map(d => ({
    date: d.slice(5), fasting: parseFloat(logs[d].glucose.fasting), postMeal: parseFloat(logs[d].glucose.postMeal)||null
  }));

  function exportCSV() {
    const rows = ["date,weight,fasting_glucose,post_meal_glucose,sleep,stress,water,exercise_completed,calories_burned"];
    dates.forEach(d => {
      const l = logs[d];
      rows.push([d, l.weight||"", l.glucose?.fasting||"", l.glucose?.postMeal||"", l.habits?.sleep||"", l.habits?.stress||"", l.habits?.water||"", l.exercise?.completed?"yes":"no", l.exercise?.caloriesBurned||""].join(","));
    });
    const blob = new Blob([rows.join("\n")], { type:"text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "health-tracker-export.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="ht-card">
        <div className="ht-card-title">Weight trend</div>
        {weightRolling.length ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={weightRolling}>
              <CartesianGrid stroke="var(--hairline)" strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{fontSize:11}} />
              <YAxis tick={{fontSize:11}} domain={["auto","auto"]} />
              <Tooltip />
              <Legend wrapperStyle={{fontSize:12}}/>
              <Line type="monotone" dataKey="value" stroke="var(--sage)" strokeWidth={1} dot={false} name="Daily" />
              <Line type="monotone" dataKey="avg" stroke="var(--forest)" strokeWidth={2} dot={false} name="7-day avg" />
            </LineChart>
          </ResponsiveContainer>
        ) : <div className="ht-empty">Log your weight on the Today tab to start a trend.</div>}
      </div>

      <div className="ht-card">
        <div className="ht-card-title">Glucose trend</div>
        {glucosePoints.length ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={glucosePoints}>
              <CartesianGrid stroke="var(--hairline)" strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{fontSize:11}} />
              <YAxis tick={{fontSize:11}} />
              <Tooltip />
              <Legend wrapperStyle={{fontSize:12}}/>
              <Line type="monotone" dataKey="fasting" stroke="var(--gold)" strokeWidth={2} dot={{r:2}} name="Fasting" />
              <Line type="monotone" dataKey="postMeal" stroke="var(--clay)" strokeWidth={2} dot={{r:2}} name="Post-meal" />
            </LineChart>
          </ResponsiveContainer>
        ) : <div className="ht-empty">No glucose readings logged yet.</div>}
      </div>

      <div className="ht-card">
        <div className="ht-card-title" style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
          <span>Lab history</span>
          <button className="ht-btn secondary" style={{padding:"4px 10px", fontSize:12}} onClick={onAddLab}><Plus size={12}/> Add entry</button>
        </div>
        {labs.length === 0 && <div className="ht-empty">Add your HbA1c, lipid panel, BP, or waist measurements here every few months.</div>}
        {labs.slice().reverse().map((l,i) => (
          <div key={i} className="ht-row">
            <span style={{fontSize:12, color:"var(--sage)"}}>{fmtDate(l.date)}</span>
            <span className="ht-macro-line">A1c {l.hba1c||"–"} · LDL {l.ldl||"–"} · BP {l.bp||"–"} · Waist {l.waist||"–"}cm</span>
          </div>
        ))}
      </div>

      <div className="ht-card">
        <div className="ht-card-title">Doctor-visit export</div>
        <p style={{fontSize:13, marginBottom:10}}>Download your full log history as a CSV to bring to an appointment or open in a spreadsheet.</p>
        <button className="ht-btn" onClick={exportCSV}><Download size={14}/> Export CSV</button>
      </div>
    </div>
  );
}

/* ------------------------------ GROCERY TAB -------------------------------- */
function GroceryTab({ logs, date }) {
  const weekDates = Array.from({length:7}).map((_,i)=>addDays(date, i));
  const items = {};
  weekDates.forEach(d => {
    const l = logs[d];
    if (!l) return;
    MEAL_SLOTS.forEach(slot => {
      (l.meals?.[slot]||[]).forEach(m => {
        const cat = m.cuisine === "Custom" ? "Other" : "Ingredients";
        items[cat] = items[cat] || {};
        items[cat][m.name] = (items[cat][m.name]||0) + 1;
      });
    });
  });
  const cats = Object.keys(items);
  return (
    <div className="ht-card">
      <div className="ht-card-title">This week's grocery list</div>
      <p style={{fontSize:12, color:"var(--sage)", marginBottom:10}}>Built from meals already added to your log this week. Add meals on the Meals tab to populate this.</p>
      {cats.length === 0 && <div className="ht-empty">No meals logged for this week yet.</div>}
      {cats.map(cat => (
        <div key={cat}>
          <div className="ht-grocery-cat">{cat}</div>
          {Object.entries(items[cat]).map(([name,count]) => (
            <div key={name} className="ht-grocery-item"><span>{name}</span><span>×{count}</span></div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------ SETTINGS TAB ------------------------------- */
function SettingsTab({ profile, onSave }) {
  const [form, setForm] = useState(profile);
  return (
    <div>
      <div className="ht-card">
        <div className="ht-card-title">Profile</div>
        <div className="ht-grid2">
          <div className="ht-field"><label className="ht-label">Weight (kg)</label><input className="ht-input" type="number" value={form.weightKg} onChange={e=>setForm({...form, weightKg:parseFloat(e.target.value)})}/></div>
          <div className="ht-field"><label className="ht-label">Target weight (kg)</label><input className="ht-input" type="number" value={form.targetWeightKg} onChange={e=>setForm({...form, targetWeightKg:parseFloat(e.target.value)})}/></div>
          <div className="ht-field"><label className="ht-label">Height (cm)</label><input className="ht-input" type="number" value={form.heightCm} onChange={e=>setForm({...form, heightCm:parseFloat(e.target.value)})}/></div>
          <div className="ht-field"><label className="ht-label">Age</label><input className="ht-input" type="number" value={form.age} onChange={e=>setForm({...form, age:parseInt(e.target.value,10)})}/></div>
        </div>
        <div className="ht-field">
          <label className="ht-label">Journey length</label>
          <select className="ht-select" value={form.durationMonths} onChange={e=>setForm({...form, durationMonths:parseInt(e.target.value,10)})}>
            <option value={3}>3 months</option><option value={6}>6 months</option><option value={12}>12 months</option>
          </select>
        </div>
        <div className="ht-field">
          <label className="ht-label">Cuisine preference</label>
          <select className="ht-select" value={form.cuisinePref} onChange={e=>setForm({...form, cuisinePref:e.target.value})}>
            <option value="Both">Both Indian & American</option><option value="Indian">Mostly Indian</option><option value="American">Mostly American</option>
          </select>
        </div>
        <button className="ht-btn" onClick={()=>onSave(form)}><Check size={14}/> Save changes</button>
      </div>

      <div className="ht-card">
        <div className="ht-card-title">Apple Health sync (steps & active calories)</div>
        <p style={{fontSize:13, marginBottom:8}}>This dashboard runs in the browser, so it can't read Apple Health directly. Set up a free Shortcuts automation once on your phone to send today's steps and active calories here automatically:</p>
        <ol style={{paddingLeft:18, fontSize:13}}>
          <li style={{marginBottom:6}}>Open the <b>Shortcuts</b> app → Automation → + → Personal Automation → Time of Day (e.g. 9 PM)</li>
          <li style={{marginBottom:6}}>Add action: <b>Find Health Samples</b> → Steps, today</li>
          <li style={{marginBottom:6}}>Add another for <b>Active Energy</b>, today</li>
          <li style={{marginBottom:6}}>Add action: <b>Get Contents of URL</b> → POST to your sync endpoint, with a JSON body containing steps, active calories, and today's date</li>
          <li>Turn off "Ask Before Running" once you've tested it</li>
        </ol>
        <p style={{fontSize:12, color:"var(--sage)"}}>This requires the backend sync endpoint described in the setup guide provided alongside this app — the frontend alone can't receive it.</p>
      </div>

      <div className="ht-card">
        <div className="ht-card-title">Reminders</div>
        <p style={{fontSize:13}}>Daily email reminders to log your weight and habits require the backend email service described in the setup guide. Configure your preferred times there once it's deployed.</p>
      </div>

      <div className="ht-notice">
        <AlertTriangle size={16} style={{flexShrink:0, marginTop:2}}/>
        <span>This app is a personal tracking tool, not medical advice. Always involve your doctor in decisions about medication, especially as your weight and blood sugar change.</span>
      </div>
    </div>
  );
}
