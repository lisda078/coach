"use strict";
const APP_VERSION = "3.19.0";
/* ============ helpers ============ */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-5);
const pad = n => String(n).padStart(2, "0");
const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dkey(d); };
const r1 = n => Math.round(n * 10) / 10;
const fmtKg = n => n == null || isNaN(n) ? "–" : (Math.round(n * 100) / 100).toString().replace(/\.0+$/, "");
const r2 = x => Math.round(x * 100) / 100;
const uniqSort = l => [...new Set(l.map(Number).filter(x => x > 0).map(r2))].sort((a, b) => a - b);
const fmtN = n => Math.round(n || 0).toLocaleString("en-US").replace(/,/g, " ");
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmtDay = k => { const t = dkey(); if (k === t) return "Today"; if (k === addDays(t, -1)) return "Yesterday"; if (k === addDays(t, 1)) return "Tomorrow"; const d = parseKey(k); return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
const fmtDur = ms => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return h ? `${h}:${pad(m)}:${pad(ss)}` : `${m}:${pad(ss)}`; };
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
function num(v) {
  if (v == null) return NaN; if (typeof v === "number") return v;
  let s = String(v).replace(/[^\d.,-]/g, "");
  if (s.includes(".") && s.includes(",")) { s = s.lastIndexOf(",") > s.lastIndexOf(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, ""); }
  else if (s.includes(",")) { const parts = s.split(","); s = parts.length === 2 && parts[1].length === 3 ? parts.join("") : s.replace(",", "."); }
  return parseFloat(s);
}

/* ============ icons ============ */
const IC = {
  cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a4.75 4.75 0 0 1-.5 9.5z"/></svg>',
  spkOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h3l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  spkBeep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h3l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>',
  spkOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h3l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6"/></svg>',
  focus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/></svg>',
  xmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  dumbbell: '<svg viewBox="0 0 28 26" fill="currentColor"><rect x="1" y="9" width="3" height="8" rx="1.2"/><rect x="4.5" y="5.5" width="4" height="15" rx="1.6"/><rect x="8.5" y="11.5" width="11" height="3" rx="1"/><rect x="19.5" y="5.5" width="4" height="15" rx="1.6"/><rect x="24" y="9" width="3" height="8" rx="1.2"/></svg>',
  fork: '<svg viewBox="0 0 28 26" fill="currentColor"><path d="M8 2c.6 0 1 .4 1 1v6c0 .6.4 1 1 1V3c0-.6.4-1 1-1s1 .4 1 1v7c.6 0 1-.4 1-1V3c0-.6.4-1 1-1s1 .4 1 1v6.5c0 2-1.4 3.6-3.3 4l.3 9.5c0 .9-.7 1.5-1.5 1.5S9.5 24 9.5 23.1l.3-9.6C8 13 6.8 11.4 6.8 9.5V3c0-.6.6-1 1.2-1z"/><path d="M20.5 2C22.6 2 24 5.4 24 9.4c0 2.4-1 4-2.3 4.7l.3 9c0 .9-.7 1.5-1.5 1.5s-1.5-.6-1.5-1.5L19.3 2.8c0-.5.6-.8 1.2-.8z"/></svg>',
  rings: '<svg viewBox="0 0 28 26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="14" cy="13" r="10.5"/><circle cx="14" cy="13" r="6.2"/><circle cx="14" cy="13" r="2" fill="currentColor"/></svg>',
  back: '<svg viewBox="0 0 12 21" width="12" height="21" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2L2 10.5 10 19"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5L6.5 7l-5 5.5"/></svg>',
  next: '<svg viewBox="0 0 12 21" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 2l8 8.5L2 19"/></svg>',
  prev: '<svg viewBox="0 0 12 21" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2L2 10.5 10 19"/></svg>',
  plus: '<svg viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M11 3v16M3 11h16"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5l1.6 2.3 2.8-.6.6 2.8 2.5 1.3-1 2.7 1 2.7-2.5 1.3-.6 2.8-2.8-.6L12 21.5l-1.6-2.3-2.8.6-.6-2.8-2.5-1.3 1-2.7-1-2.7 2.5-1.3.6-2.8 2.8.6z" stroke-linejoin="round"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13c0 .8.9 1.3 1.6.9l10.4-6.5c.6-.4.6-1.4 0-1.8L9.6 4.6C8.9 4.2 8 4.7 8 5.5z"/></svg>',
  camera: '<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 8.5c0-1.1.9-2 2-2h3l1.8-2.5h6.4L18 6.5h3c1.1 0 2 .9 2 2V20c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2z"/><circle cx="13" cy="13.5" r="4.3"/></svg>',
  check: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5l4 4 8-9"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 21v.01M17 21h.01M21 14v3M14 21v.01" stroke-linecap="round"/></svg>',
  minus: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M7 12h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9zM19 14l.9 2.6 2.6.9-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9z"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 3.5 5.5 6 5.5 11.2A5.5 5.5 0 0 1 12 22a5.5 5.5 0 0 1-5.5-5.5c0-2.6 1.3-4 2.5-5.2.2 1.6.9 2.7 2 3.2C10.5 10.5 11 6 12 2z"/></svg>',
  walk: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="13.5" cy="3.8" r="2.2"/><path d="M11 7.5l3.2.4c.6.1 1.1.5 1.4 1l1.4 3 2.5 1.2c.5.2.7.8.5 1.3s-.8.7-1.3.5l-2.9-1.4-.9-1.8-.8 3.8 2.4 2.4c.2.2.3.4.3.6l.6 4.4c.1.6-.3 1.1-.9 1.1-.5.1-1-.3-1-.8l-.6-4.1-2.3-2.1-1.4 4.2-2.6 3.1c-.4.4-1 .5-1.4.1-.4-.3-.5-1-.1-1.4l2.3-2.8 2.2-10-1.5.6-1 3c-.2.5-.7.8-1.3.6s-.8-.7-.6-1.3L7.5 9.3c.1-.3.4-.6.7-.7z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2.2"/></svg>',
  scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 9a5.5 5.5 0 0 1 8 0l-2.6 2.6a2 2 0 0 0-2.8 0z"/></svg>',
  search: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="7" cy="7" r="5"/><path d="M11 11l3.5 3.5"/></svg>',
  video: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 7c0-1.1.9-2 2-2h9c1.1 0 2 .9 2 2v10c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2zM17 10l4-2.5v9L17 14z"/></svg>',
  watch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="3.5"/><path d="M8.5 6l.8-3.5h5.4l.8 3.5M8.5 18l.8 3.5h5.4l.8-3.5M12 9.5V12l1.5 1.5"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6.5h16M9.5 6.5V4h5v2.5M6.5 6.5l1 13.5h9l1-13.5"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 3h10v2h3v2.5A4.5 4.5 0 0 1 16 12a5 5 0 0 1-3 2.8V18h3v3H8v-3h3v-3.2A5 5 0 0 1 8 12a4.5 4.5 0 0 1-4-4.5V5h3zm-1 4v.5c0 1 .5 1.9 1.3 2.4A7 7 0 0 1 7 8V7zm12 0h-1v1c0 .7-.1 1.3-.3 1.9.8-.5 1.3-1.4 1.3-2.4z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2L4 13.5h6.5L9.5 22 20 10h-6.5z"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H20"/></svg>',
  history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5"/><path d="M3.5 4v4.5H8M12 7.5V12l3 2"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 19a5 5 0 0 1-.6-10A6 6 0 0 1 18 8.5 4.5 4.5 0 0 1 17.5 19z"/></svg>',
  down2: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9l7 7 7-7"/></svg>',
};
const icoBox = (name, bg) => `<span class="ico" style="background:${bg}">${IC[name]}</span>`;

/* ============ state ============ */
const LS = "coach.v1", LS_SECRET = "coach.secret.v1";
function defaults() {
  return {
    v: 1, savedAt: 0,
    settings: { name: "", skin: "easysport", skinsHidden: [], bodyWeight: 75, goal: "build", kcalGoal: 2600, proteinGoal: 150, stepGoal: 10000, activeGoal: 500, restingEst: 1750, topSessions: 1, defaultRest: 90, gistId: "", lastSync: 0, warmups: true, barWeight: 20, autoBackup: false, lastBackup: 0, waterGoal: 2500, deloadEvery: 8, voice: true, sex: "m" },
    custom: [], exNotes: {}, exVideo: {}, prog: {}, routines: [], workouts: [], active: null,
    meals: {}, health: {}, body: {}, customFoods: [], recentFoods: [], savedMeals: [], badges: [], levelUps: 0, plan: {}, water: {}, deload: {}, measure: {}, reportSeen: "", shop: { counts: {}, ticks: {}, extra: [] },
  };
}
function loadState() {
  try { const s = JSON.parse(localStorage.getItem(LS)); if (s && s.v) { stLoaded = s.savedAt || 1; const d = defaults(); return { ...d, ...s, settings: { ...d.settings, ...(s.settings || {}) } }; } } catch (e) { }
  return defaults();
}
let S = loadState();
function secrets() { try { return JSON.parse(localStorage.getItem(LS_SECRET)) || {}; } catch (e) { return {}; } }
function setSecret(k, v) { const s = secrets(); s[k] = v; try { localStorage.setItem(LS_SECRET, JSON.stringify(s)); } catch (e) { } }
function save() { S.savedAt = Date.now(); stSaveSmall(); cloudQueue(); badgeTick(); widgetQueue(); }
let wgTimer = null, wgLast = "";
let _bt = 0;
function badgeTick() { clearTimeout(_bt); _bt = setTimeout(() => { try { if (S.active || $(".fin")) return; const fresh = checkBadges(); if (fresh.length) { const b = BADGES.find(x => x[0] === fresh[0]); toast(`${b[1]} Badge unlocked: ${b[2]}${fresh.length > 1 ? ` (+${fresh.length - 1})` : ""}`); if (navigator.vibrate) navigator.vibrate(30); setTimeout(rankCheck, 2500); } } catch (e) { } }, 1200); }

/* ---- optional cloud copy (when running inside Claude) ---- */
let DB = null, UIDV = null, pushTimer = null; const lastPushed = {};
function splitDocs() {
  const core = { ...S, workouts: undefined, meals: undefined, health: undefined };
  delete core.workouts; delete core.meals; delete core.health;
  const docs = { core: { key: "core", savedAt: S.savedAt, data: JSON.stringify(core) } };
  const months = {};
  const m = k => (months[k] = months[k] || { workouts: [], meals: {}, health: {} });
  S.workouts.forEach(w => m(w.date.slice(0, 7)).workouts.push(w));
  Object.entries(S.meals).forEach(([d, v]) => m(d.slice(0, 7)).meals[d] = v);
  Object.entries(S.health).forEach(([d, v]) => m(d.slice(0, 7)).health[d] = v);
  Object.entries(months).forEach(([k, v]) => docs["m-" + k] = { key: "m-" + k, savedAt: S.savedAt, data: JSON.stringify(v) });
  return docs;
}
function cloudQueue() { if (!DB) return; clearTimeout(pushTimer); pushTimer = setTimeout(cloudPush, 1500); }
async function cloudPush() {
  if (!DB) return;
  const docs = splitDocs();
  for (const [k, d] of Object.entries(docs)) {
    if (lastPushed[k] === d.data) continue;
    try { await DB.doc(`data/users/${UIDV}/${k}`).set(d); lastPushed[k] = d.data; } catch (e) { console.warn("cloud push", e); }
  }
}
async function cloudInit() {
  try {
    if (!window.claude || !window.claude.use) return;
    const [db, user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const snap = await db.collection(`data/users/${id}`).get();
    DB = db; UIDV = id;
    const docs = (snap.docs || []).map(d => d.data()).filter(Boolean);
    const core = docs.find(d => d.key === "core");
    if (core && core.savedAt > (S.savedAt || 0)) {
      const c = JSON.parse(core.data); const d0 = defaults();
      const ns = { ...d0, ...c, settings: { ...d0.settings, ...(c.settings || {}) }, workouts: [], meals: {}, health: {} };
      docs.filter(d => d.key.startsWith("m-")).forEach(d => { const v = JSON.parse(d.data); ns.workouts.push(...(v.workouts || [])); Object.assign(ns.meals, v.meals || {}); Object.assign(ns.health, v.health || {}); });
      ns.workouts.sort((a, b) => a.start - b.start);
      S = ns; docs.forEach(d => lastPushed[d.key] = d.data);
      try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { }
      rerender();
    } else { if (S.savedAt) cloudPush(); }
  } catch (e) { console.warn("cloud init", e); }
}

/* ============ exercise library ============ */
const IMG_BASE = "https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/";
const LIB = new Map();
let fullLoaded = false, libDone = false;
BUILTIN.forEach(([name, muscle, equip, dbId, cues, inc]) => {
  LIB.set("b:" + slug(name), { id: "b:" + slug(name), name, muscle, equipment: equip, dbId, cues: cues.split("|"), inc, images: [], instructions: [] });
});
function addCustomToLib() { S.custom.forEach(c => LIB.set(c.id, { ...c, custom: true, images: c.images || [], instructions: [], cues: c.cues || [] })); }
addCustomToLib();
function mapMuscle(e) {
  if (e.category === "cardio") return "Cardio";
  const m = (e.primaryMuscles || [])[0] || "";
  return ({ chest: "Chest", lats: "Back", "middle back": "Back", "lower back": "Back", traps: "Back", shoulders: "Shoulders", biceps: "Biceps", triceps: "Triceps", forearms: "Forearms", quadriceps: "Legs", hamstrings: "Legs", calves: "Legs", adductors: "Legs", abductors: "Glutes", glutes: "Glutes", abdominals: "Core" })[m] || "Full body";
}
const cap = s => s ? s.replace(/\b\w/g, c => c.toUpperCase()) : "";
async function loadFullLibrary() {
  try {
    const r = await fetch("https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/dist/exercises.json", { cache: "force-cache" });
    if (!r.ok) return;
    const arr = await r.json();
    const byId = new Map(arr.map(e => [e.id, e])), byName = new Map(arr.map(e => [norm(e.name), e]));
    const used = new Set();
    for (const b of LIB.values()) {
      if (b.custom) continue;
      const e = byId.get(b.dbId) || byName.get(norm(b.name));
      if (e) { b.images = (e.images || []).map(p => IMG_BASE + p); b.instructions = e.instructions || []; b.mechanic = e.mechanic || null; used.add(e.id); }
    }
    arr.forEach(e => {
      if (used.has(e.id) || e.category === "stretching") return;
      LIB.set("db:" + e.id, { id: "db:" + e.id, name: e.name, muscle: mapMuscle(e), equipment: cap(e.equipment || "Other"), cues: [], inc: /barbell|machine|cable/.test(e.equipment || "") ? 2.5 : 2, images: (e.images || []).map(p => IMG_BASE + p), instructions: e.instructions || [], mechanic: e.mechanic || null, level: e.level });
    });
    fullLoaded = true;
    const top = cur(); if (top && (top.r === "lib" || top.r === "ex" || top.r === "gymHome" || top.r === "routine" || top.r === "muscles" || top.r === "sumHome")) rerender();
    if (sheets.length) sheets.forEach(sh => sh.refresh && sh.refresh());
  } catch (e) { console.warn("library", e); }
  finally { if (!libDone) { libDone = true; const t = cur(); if (t && t.r === "ex") rerender(); } if (!S.settings.restV && S.routines.length && fullLoaded) { applySmartRest(false); rerender(); } }
}
const EX = id => LIB.get(id) || { id, name: "Deleted exercise", muscle: "Full body", equipment: "", cues: [], images: [], instructions: [], inc: 2.5 };
function thumb(ex) {
  if (ex.images && ex.images[0]) return `<span class="thumb"><img loading="lazy" src="${esc(ex.images[0])}" alt="" onerror="this.remove()"></span>`;
  const c = MUSCLE_COLOR[ex.muscle] || "#8e8e93";
  return `<span class="thumb" style="background:${c}22;color:${c}">${esc(ex.name.split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase())}</span>`;
}

/* ============ progression coach ============ */
function P(id) {
  if (!S.prog[id]) { const e = EX(id); S.prog[id] = { sets: 3, min: 8, max: 12, weight: null, inc: e.inc ?? 2.5, rest: S.settings.defaultRest, topHits: 0, ready: false, stall: 0, lastTotal: 0 }; }
  return S.prog[id];
}
/* ---- your gym's real weights: every suggestion snaps to something that exists ---- */
const GYM_DEF = { dbMin: 2, dbStep: 2, dbMax: 50, plate: 1.25, ez: 10, machStep: 5, machMin: 5, cableStep: 2.5, cableMin: 2.5, kb: "8, 12, 16, 20, 24, 28, 32" };
const gymCfg = () => S.settings.gym = S.settings.gym || {};
const GV = k => gymCfg()[k] ?? GYM_DEF[k];
function eqFamily(id) { const q = (EX(id).equipment || "").toLowerCase(); return /dumbbell/.test(q) ? "db" : /e-?z/.test(q) ? "ez" : /barbell/.test(q) ? "bb" : /kettle/.test(q) ? "kb" : /cable/.test(q) ? "cable" : /machine|smith|lever|sled/.test(q) ? "mach" : null; }
function dbGrid() { return gymCfg().dbList && gymCfg().dbList.length ? { list: gymCfg().dbList } : { min: GV("dbMin"), step: GV("dbStep"), max: GV("dbMax") }; }
function weightGrid(id) {
  const p = S.prog[id];
  if (p && p.wMode === "plates") return { list: plateMachineWeights(id) };
  if (p && p.wMode === "db") return dbGrid();
  if (p && Array.isArray(p.wList) && p.wList.length) return { list: p.wList };
  if (p && p.step > 0) return { min: p.stepMin ?? p.step, step: p.step, max: 999 };
  switch (eqFamily(id)) {
    case "db": return dbGrid();
    case "bb": return { min: S.settings.barWeight || 20, step: 2 * GV("plate"), max: 999 };
    case "ez": return { min: GV("ez"), step: 2 * GV("plate"), max: 999 };
    case "mach": return { min: GV("machMin"), step: GV("machStep"), max: 999 };
    case "cable": return { min: GV("cableMin"), step: GV("cableStep"), max: 999 };
    case "kb": { const l = String(GV("kb")).split(/[^\d.]+/).map(Number).filter(x => x > 0).sort((a, b) => a - b); return l.length ? { list: l } : null; }
  }
  return null;
}
// dir 0 = nearest, 1 = up (≥ w), -1 = down (≤ w)
function snapW(id, w, dir = 0) {
  const g = weightGrid(id); if (!g || !(w > 0)) return r1(w);
  const list = g.list || (() => { const out = []; for (let x = g.min; x <= Math.min(g.max, Math.max(w * 2 + g.step * 2, g.min)) + 1e-6 && out.length < 2000; x = Math.round((x + g.step) * 1000) / 1000) out.push(x); return out; })();
  if (!list.length) return r1(w);
  if (dir > 0) return list.find(x => x >= w - 1e-6) ?? list[list.length - 1];
  if (dir < 0) return [...list].reverse().find(x => x <= w + 1e-6) ?? list[0];
  return list.reduce((b, x) => Math.abs(x - w) < Math.abs(b - w) ? x : b, list[0]);
}
// next step up from a working weight: the smallest real weight that's a meaningful jump (a double jump aims for 2× the increase)
function nextW(id, base, mult = 1) {
  const inc = (S.prog[id] && S.prog[id].inc) || 2.5;
  if (!weightGrid(id)) return r1(base + inc * mult);
  const up = snapW(id, base + (mult > 1 ? inc * mult - 1e-6 : Math.max(.01, inc * .4)), 1);
  return up > base ? up : r1(base);
}
const nextWeight = p => { if (p.weight == null) return null; const id = Object.keys(S.prog).find(k => S.prog[k] === p); return id ? nextW(id, p.weight, p.bigJump ? 2 : 1) : Math.round((p.weight + (p.inc || 2.5) * (p.bigJump ? 2 : 1)) * 100) / 100; };
const isW = s => !s.wu;
// You did a working set lighter than planned (couldn't reach it): the sets still to come shouldn't ask for more than that
function capLater(ae, si) {
  const s = ae.sets[si], w = +s.w; if (s.wu || s.t === "drop" || !(w > 0)) return;
  ae.sets.forEach((x, i) => { if (i > si && !x.done && !x.wu && x.t !== "drop" && +x.w > w) x.w = String(w); });
}
function warmupSets(id, w, force) {
  w = +w; const e = EX(id), pp = P(id), mode = pp.wuMode;
  if (mode === "off" && !force) return [];
  if (mode === "auto") force = true;
  if (mode === "custom" && (pp.wuList || []).length) return pp.wuList.map(x => ({ w: x.pct != null && w > 0 ? Math.max(0, roundStep(w * x.pct, id)) : x.w, r: "", ph: x.r, done: false, wu: true }));
  if (force ? !(w >= 8) : (!S.settings.warmups || !(w >= 20) || !(e.equipment === "Barbell" || w >= 40))) return [];
  const bar = e.equipment === "Barbell" ? (S.settings.barWeight || 20) : 0, step = e.equipment === "Barbell" ? 2.5 : e.equipment === "Dumbbell" ? 2 : 5;
  const plan = w >= 60 ? [[.5, 10], [.7, 5], [.85, 2]] : [[.5, 10], [.75, 5]];
  const out = []; plan.forEach(([pc, r]) => { const x = Math.max(bar, weightGrid(id) ? snapW(id, w * pc, 0) : Math.round(w * pc / step) * step); if (x < w && !out.some(o => o.w === x)) out.push({ w: x, r: "", ph: r, done: false, wu: true }); });
  return out;
}
function resetWarmups(ae, w) { if (ae.sets.some(s => s.wu && s.done)) return; ae.sets = [...warmupSets(ae.exId, w), ...ae.sets.filter(isW)]; }
// After a machine's available weights change (photo / plates / list), re-snap the LIVE session's
// not-done sets to the new grid so warm-ups and remaining sets use weights you can actually load.
function resnapActive(id) {
  const a = S.active; if (!a) return;
  a.exercises.forEach(ae => {
    if (ae.exId !== id) return;
    ae.sets.forEach(s => { if (!s.done && !s.wu && +s.w > 0) s.w = String(snapW(id, +s.w, 0)); });
    if (!ae.sets.some(s => s.wu && s.done)) {
      const wk = +(ae.sets.find(s => !s.wu && +s.w > 0) || {}).w || +(P(id).weight) || 0;
      if (wk > 0) resetWarmups(ae, wk);
    } else ae.sets.forEach(s => { if (s.wu && !s.done && +s.w > 0) s.w = String(snapW(id, +s.w, 0)); });
  });
}
function lastSession(id, beforeTs = Infinity) {
  for (let i = S.workouts.length - 1; i >= 0; i--) {
    const w = S.workouts[i]; if (w.start >= beforeTs) continue;
    const e = w.exercises.find(x => x.exId === id && x.sets.some(s => s.done));
    if (e) return { w, e };
  }
  return null;
}
function history(id) {
  const out = [];
  S.workouts.forEach(w => w.exercises.forEach(e => { if (e.exId === id) { const done = e.sets.filter(s => s.done && +s.r > 0 && !s.wu); if (done.length) out.push({ date: w.date, start: w.start, sets: done, best: Math.max(...done.map(s => +s.w || 0)), e1rm: Math.max(...done.map(s => (+s.w || 0) * (1 + (+s.r) / 30))), vol: done.reduce((a, s) => a + (+s.w || 0) * (+s.r), 0) }); } }));
  return out;
}
function coachStatus(id) {
  const p = P(id);
  if (p.weight == null) return { kind: "new", text: "No working weight yet — your first session sets it." };
  if (p.ready) return { kind: "up", text: `Ready to go heavier: ${fmtKg(p.weight)} → ${LD(id, nextWeight(p))} next session.` };
  if (p.stall >= 3) return { kind: "stall", text: `No progress for ${p.stall} sessions. Consider a lighter week at ${LD(id, r1(p.weight * 0.9))}.` };
  return { kind: "build", text: `Building at ${LD(id, p.weight)}: reach ${p.sets} × ${p.max} reps to unlock ${LD(id, nextWeight(p))}.` };
}
function makeActiveExercise(id, tpl) {
  const p = P(id), last = lastSession(id), kd = kindOf(id);
  if (kd === "cardio" || kd === "time") {
    const prev = last ? last.e.sets.filter(s => s.done) : [];
    const n = kd === "cardio" ? Math.max(1, tpl ? tpl.sets.length : 1) : Math.max(p.sets, tpl ? tpl.sets.length : 0);
    const sets = Array.from({ length: n }, (_, i) => kd === "cardio" ? { min: "", km: "", kmh: "", inc: "", done: false, phMin: (prev[i] && prev[i].min) || S.settings.cardioMin || 35, phKm: (prev[i] && prev[i].km) || "", phKmh: (prev[i] && prev[i].kmh) || (isTread(id) ? "5" : ""), phInc: (prev[i] && prev[i].inc) || (isTread(id) ? "5" : "") } : { sec: "", done: false, ph: (prev[i] && prev[i].sec) || 30 });
    return { exId: id, note: "", sets, coach: { kind: kd, best: kd === "time" && prev.length ? Math.max(...prev.map(s => +s.sec || 0)) : null }, ...(tpl && tpl.ss ? { ss: tpl.ss } : {}) };
  }
  let w = p.weight, coach = null;
  if (w == null && last) w = Math.max(...last.e.sets.filter(s => s.done && !s.wu).map(s => +s.w || 0));
  if (w == null && kd === "bw") w = 0;
  const dl = (deloadActive() || S.lightDay === dkey()) && p.weight != null;
  if (dl) { w = Math.max(0, roundStep(p.weight * .9, id)); coach = { kind: "deloadweek", w, day: !deloadActive() }; }
  else if (p.weight == null) coach = { kind: "new" };
  else if (p.ready) { w = nextWeight(p); coach = { kind: "up", from: p.weight, to: w }; }
  else if (p.stall >= 3) coach = { kind: "stall", w: p.weight };
  else if (last) coach = { kind: "beat", total: last.e.sets.filter(s => s.done && !s.wu).reduce((a, s) => a + (+s.r || 0), 0) };
  const prev = last ? last.e.sets.filter(s => s.done && !s.wu) : [];
  const n = Math.max(p.sets, tpl ? tpl.sets.filter(isW).length : 0);
  const sets = [...warmupSets(id, w), ...Array.from({ length: n }, (_, i) => ({ w: w ?? "", r: "", done: false, ph: prev[i] ? prev[i].r : p.min }))];
  return { exId: id, note: "", sets, coach, ...(tpl && tpl.ss ? { ss: tpl.ss } : {}), ...(dl ? { deload: true } : {}) };
}
function evaluate(ae) {
  const p = P(ae.exId), kd = kindOf(ae.exId);
  if (kd === "cardio" || kd === "time") {
    const ds = ae.sets.filter(s => s.done); if (!ds.length) return null;
    if (kd === "cardio") { const m = ds.reduce((a, s) => a + (+s.min || 0), 0), km = ds.reduce((a, s) => a + (+s.km || 0), 0); return { exId: ae.exId, kind: "info", msg: `<b>${fmtN(m)} min</b>${km ? ` · ${r1(km)} km` : ""} logged${km && m ? ` (${r1(km / (m / 60))} km/h)` : ""}.` }; }
    const best = Math.max(...ds.map(s => +s.sec || 0)), prev = ae.coach && ae.coach.best;
    return { exId: ae.exId, kind: "info", msg: `Longest hold <b>${best} s</b>${prev ? (best > prev ? ` — <b>+${best - prev} s</b> vs last time 💪` : ` (last time ${prev} s)`) : ""}. Try 5 seconds more next time.` };
  }
  const done = ae.sets.filter(s => s.done && +s.r > 0 && !s.wu && s.t !== "drop");
  if (!done.length) return null;
  const W = Math.max(...done.map(s => +s.w || 0));
  const atW = done.filter(s => Math.abs((+s.w || 0) - W) < 0.01);
  const reps = atW.map(s => +s.r), total = reps.reduce((a, b) => a + b, 0);
  const base = p.weight;
  const res = { exId: ae.exId, W, reps, total, base };
  if (ae.deload) return { ...res, kind: "deload", msg: `Lighter-week session logged (${LD(ae.exId, W)}). Your working weight stays at ${LD(ae.exId, base)} — progress picks up again after the week.` };
  if (base == null || (ae.coach && ae.coach.kind === "swap")) { // first time on this exercise (a swap's weight was only an estimate)
    if (kd === "bw" && W <= 0 && reps.every(r => r < p.min)) return { ...res, kind: "first", top: false, setW: -10, msg: `Below ${p.min} reps on bodyweight — normal at the start. Next time the coach sets you up <b>assisted at −10 kg</b> (assisted machine or a band) and builds you up to the full bodyweight.` };
    const top = atW.length >= p.sets && reps.slice(0, p.sets).every(r => r >= p.max);
    return { ...res, kind: "first", top, msg: `Working weight set to <b>${LD(ae.exId, W)}</b>. Target: ${p.sets} × ${p.min}–${p.max} reps.` + (top ? ` You already hit the top — next time you'll try ${LD(ae.exId, nextW(ae.exId, W))}.` : "") };
  }
  if (W > base + 0.01) {
    const ok = atW.length >= Math.min(p.sets, ae.sets.filter(isW).length) && reps.every(r => r >= p.min);
    return { ...res, kind: "heavier", choice: ok, ok, msg: ok ? `You did <b>${reps.join(", ")}</b> reps at <b>${LD(ae.exId, W)}</b> — that's a successful jump.` : `At <b>${LD(ae.exId, W)}</b> you got ${reps.join(", ")} reps — below the ${p.min}-rep minimum on some sets.` };
  }
  if (W < base - 0.01) return { ...res, kind: "lighter", choice: false, msg: `You went lighter today (${LD(ae.exId, W)}). Your working weight stays at ${LD(ae.exId, base)} unless you change it.` };
  const top = atW.length >= p.sets && reps.slice(0, p.sets).every(r => r >= p.max);
  // how hard was it? your own tap wins; otherwise "reps left in the tank" / failure sets decide
  const rirs = atW.filter(s => s.rir != null).map(s => +s.rir), failed = atW.some(s => s.t === "fail");
  const fromRir = !ae.feel && (failed || rirs.length) ? (failed || (rirs.length && rirs.reduce((x, y) => x + y, 0) / rirs.length <= .5) ? "hard" : rirs.length && Math.min(...rirs) >= 3 ? "easy" : null) : null;
  const fe = ae.feel || fromRir;
  if (top) {
    const hits = p.topHits + 1, need = S.settings.topSessions + (fe === "hard" ? 1 : 0), big = fe === "easy" && (p.inc || 2.5) <= 2.5;
    const ready = fe === "easy" ? true : hits >= need, nw = nextW(ae.exId, base, big ? 2 : 1);
    if (fe === "hard" && !ready) return { ...res, kind: "top", hits, ready, big: false, msg: `All sets at ${p.max}+ reps, but ${fromRir ? (failed ? "you went to failure" : "you had nothing left in the tank") : "it felt hard"} — one more session at ${LD(ae.exId, base)} to lock it in, then you move up.` };
    return { ...res, kind: "top", hits, ready, big, msg: ready ? `All sets at ${p.max}+ reps${fe === "easy" ? (fromRir ? " with 3+ reps left in the tank" : " and it felt easy") : ""} 🎯 Next session the coach puts you on <b>${LD(ae.exId, nw)}</b>${big ? " — a double jump" : ""}${kd === "bw" && base === 0 ? " — use a dip belt or hold a dumbbell between your feet" : ""}.` : `Top of the range! Do it ${S.settings.topSessions - hits} more time${S.settings.topSessions - hits > 1 ? "s" : ""} and you'll move up.` };
  }
  if (!ae.feel && rirs.length >= p.sets && Math.min(...rirs) >= 4 && reps.every(r => r >= p.min)) return { ...res, kind: "better", msg: `${reps.join(", ")} reps with 4+ left in the tank every set — this weight is light for you. Go for ${p.max} reps next time, so the coach can move you up.` };
  if (total > (p.lastTotal || 0)) return { ...res, kind: "better", msg: p.lastTotal ? `<b>+${total - p.lastTotal} reps</b> vs last time (${total} total). Keep building towards ${p.sets} × ${p.max}.` : `${total} total reps at ${LD(ae.exId, W)}. Beat it next time.` };
  const stall = (p.stall || 0) + 1;
  return { ...res, kind: "same", stall, msg: stall >= 3 ? `No rep gains for ${stall} sessions. Sleep, food and a lighter week at ${LD(ae.exId, r1(base * 0.9))} usually break a plateau.` : `Same or fewer reps than last time (${total} vs ${p.lastTotal}). Normal — push for one more rep next session.` };
}
function applyEval(ev) {
  const p = P(ev.exId);
  switch (ev.kind) {
    case "info": break;
    case "first": p.weight = ev.setW ?? ev.W; p.lastTotal = ev.total; p.topHits = ev.top ? 1 : 0; p.ready = ev.top && 1 >= S.settings.topSessions; p.stall = 0; break;
    case "heavier": p.bigJump = false; if (ev.choice) { S.levelUps = (S.levelUps || 0) + 1; p.weight = ev.W; p.lastTotal = ev.total; p.stall = 0; } p.ready = false; p.topHits = 0; break;
    case "lighter": if (ev.choice) { p.weight = ev.W; p.lastTotal = ev.total; p.ready = false; p.topHits = 0; p.stall = 0; } break;
    case "top": p.topHits = ev.hits; p.ready = ev.ready; p.bigJump = !!ev.big; p.lastTotal = ev.total; p.stall = 0; break;
    case "deload": break;
    case "better": p.lastTotal = ev.total; p.stall = 0; p.topHits = 0; break;
    case "same": p.stall = ev.stall; p.topHits = 0; break;
  }
}
const isTread = id => /treadmill/i.test(EX(id).name);
const nz = v => parseFloat(String(v ?? "").replace(",", ".")) || 0;
// ACSM equations: walking below 7 km/h, running above; speed in m/min, incline as a fraction. Gross kcal/min = VO2 × kg / 1000 × 5
function treadKcalMin(kmh, inc, bw) { const v = kmh * 1000 / 60, g = Math.max(0, inc) / 100; const vo2 = kmh < 7 ? .1 * v + 1.8 * v * g + 3.5 : .2 * v + .9 * v * g + 3.5; return vo2 * bw / 1000 * 5; }
function setKcal(exId, s, bw) { const m = nz(s.min); if (!m) return 0; if (isTread(exId) && nz(s.kmh)) return treadKcalMin(nz(s.kmh), nz(s.inc), bw) * m; return 7 * bw * m / 60; }
const trainingKcal = w => { const bw = S.settings.bodyWeight || 75; let cm = 0, ck = 0; w.exercises.forEach(e => e.sets.forEach(s => { if (s.done === false) return; const m = nz(s.min); if (!m) return; cm += m; ck += setKcal(e.exId, s, bw); })); const tot = Math.max(0, (w.end - w.start) / 60000); return Math.round(ck + 5 * bw * Math.max(0, tot - cm) / 60); };

/* ============ navigation ============ */
const stacks = { gym: [{ r: "gymHome" }], food: [{ r: "foodHome" }], sum: [{ r: "sumHome" }] };
let tab = "gym";
const cur = () => stacks[tab][stacks[tab].length - 1];
const view = () => $("#v-" + tab);
function render(anim) {
  const v = view(), top = cur();
  const html = SCR[top.r] ? SCR[top.r](top) : "";
  v.innerHTML = `<div class="screen ${anim === "pop" ? "pop" : ""}" style="${anim ? "" : "animation:none"}">${html}</div>`;
  onScroll(v);
  placeStrip(v);
  if (top.after) top.after();
}
let stripPos = null;
function placeStrip(v) {
  const el = v.querySelector(".daystrip"); if (!el) return;
  const on = el.querySelector(".on"), w = el.firstElementChild ? el.firstElementChild.offsetWidth : 0;
  if (stripPos == null || !on) el.scrollLeft = el.scrollWidth;
  else { el.scrollLeft = stripPos; if (on.offsetLeft < el.scrollLeft || on.offsetLeft + w > el.scrollLeft + el.clientWidth) el.scrollLeft = on.offsetLeft - el.clientWidth + w * 2; }
  el.addEventListener("scroll", () => { stripPos = el.scrollLeft; }, { passive: true });
}
function rerender() { const v = view(); const st = v.scrollTop; render(); v.scrollTop = st; sheets.forEach(s => s.refresh && s.refresh()); }
function push(r, p = {}) { stacks[tab].push({ r, ...p }); render("push"); enterFx(view()); view().scrollTop = 0; }
function pop() { if (stacks[tab].length > 1) { stacks[tab].pop(); render("pop"); view().scrollTop = 0; } }
function switchTab(t) {
  if (t === tab) { if (stacks[t].length > 1) { stacks[t] = [stacks[t][0]]; render("pop"); } view().scrollTo({ top: 0, behavior: "smooth" }); return; }
  tab = t; applyTheme(); $$(".view").forEach(v => v.classList.toggle("hidden", v.id !== "v-" + t)); $$(".tabbar button").forEach(b => b.classList.toggle("on", b.dataset.t === t)); render(); enterFx(view()); document.body.classList.toggle("scrolled", (view().scrollTop || 0) > 8);
  if (t === "sum") syncGist(false);
  if (t === "food") gumSync();
}
function onScroll(v) { const sc = v.scrollTop > 8; const n = v.querySelector(".nav"); if (n) n.classList.toggle("scrolled", sc); if (v.classList.contains("view") && !v.classList.contains("hidden")) document.body.classList.toggle("scrolled", sc); }
function nav(title, { back, right = "", left = "" } = {}) {
  const b = back ? `<button class="navbtn" data-a="pop">${IC.back}<span>${esc(back)}</span></button>` : left || "<span></span>";
  return `<div class="nav ${back ? "small" : ""} ${!back && !left && !right ? "bare" : ""}"><div class="navrow">${b}<div class="ttl">${esc(title)}</div><div style="display:flex">${right}</div></div></div>`;
}
const row = ({ ico, bg, t, s, v, chev, a, d = {}, cls = "", lead = "", tail = "", sdel, sdup }) => {
  const attrs = Object.entries(d).map(([k, x]) => ` data-${k}="${esc(x)}"`).join("") + (sdel ? ` data-sdel="${sdel}"` : "") + (sdup ? ` data-sdup="${sdup}"` : "");
  const tag = a ? "button" : "div";
  return `<${tag} class="row ${ico || lead ? "ind" : ""} ${cls} ${sdel || sdup ? "swipe" : ""}" ${a ? `data-a="${a}"` : ""}${attrs}>${ico ? icoBox(ico, bg) : ""}${lead}<div class="grow"><div class="t ell">${t}</div>${s ? `<div class="s">${s}</div>` : ""}</div>${v != null ? `<span class="v">${v}</span>` : ""}${tail}${chev ? IC.chev : ""}</${tag}>`;
};

/* ============ sheets / alerts / toast ============ */
const sheets = [];
function openSheet(renderFn, { cls = "", onClose } = {}) {
  const wrap = document.createElement("div"); wrap.className = "sheetwrap";
  wrap.innerHTML = `<div class="sheet ${cls}"></div>`;
  const sh = { wrap, el: wrap.firstChild, renderFn, onClose, refresh() { const st = sh.el.scrollTop; sh.el.innerHTML = sh.renderFn(sh); sh.el.scrollTop = st; if (sh.after) sh.after(); } };
  sh.el.innerHTML = renderFn(sh);
  if (sh.after) sh.after();
  wrap.addEventListener("click", e => { if (e.target === wrap) closeSheet(sh); });
  swipeToClose(sh);
  document.body.appendChild(wrap); sheets.push(sh); return sh;
}
/* pick up new releases as soon as the app comes back to the foreground */
let updT = 0;
async function checkUpdate() {
  if (typeof BUILD === "undefined" || !/^https:/.test(location.protocol) || Date.now() - updT < 20000) return; updT = Date.now();
  try {
    const html = await (await fetch("index.html?v=" + Date.now(), { cache: "no-store" })).text();
    const m = html.match(/const BUILD = "(\d+)"/);
    if (m && m[1] !== BUILD) { if (sheets.length || $(".alertwrap,.aswrap")) { updT = 0; return; } toast("Updating Coach…"); setTimeout(() => location.reload(), 700); }
  } catch (e) { }
}
/* pull down at the top of a page to refresh, Apple-style, with the Coach logo */
async function doRefresh() {
  updT = 0; const jobs = [cloudInit(), checkUpdate(), new Promise(r => setTimeout(r, 900))];
  try { await Promise.race([Promise.all(jobs), new Promise(r => setTimeout(r, 6000))]); } catch (e) { }
  try { checkBadges(); } catch (e) { }
  rerender();
}
function pullRefresh() {
  const TH = 72; let st = null, busy = false;
  const ind = document.createElement("div"); ind.className = "ptr"; document.body.appendChild(ind);
  const scr = v => v.querySelector(".screen");
  const set = (v, d, anim) => { const s = scr(v); if (!s) return; d = Math.round(d); const tr = anim ? "transform .3s cubic-bezier(.2,.8,.2,1)" : "none"; s.style.transition = tr; ind.style.transition = anim ? "transform .3s cubic-bezier(.2,.8,.2,1), opacity .3s" : "none"; s.style.transform = d ? `translateY(${d}px)` : ""; const p = Math.min(1, d / TH); ind.style.opacity = d > 4 ? Math.min(1, p * 1.4) : 0; ind.style.transform = `translate(-50%, ${d * .5}px) scale(${.5 + p * .5}) rotate(${p * 270}deg)`; };
  document.addEventListener("touchstart", e => {
    if (busy || e.touches.length !== 1 || sheets.length || $(".alertwrap,.aswrap")) return;
    const v = e.target.closest && e.target.closest(".view"); if (!v || v.scrollTop > 0 || v.classList.contains("swiping")) return;
    const x = e.touches[0].clientX; if (x < 24) return;
    st = { v, y: e.touches[0].clientY, x, d: 0, on: false };
  }, { passive: true });
  document.addEventListener("touchmove", e => {
    if (!st) return; const t = e.touches[0], dy = t.clientY - st.y, dx = Math.abs(t.clientX - st.x);
    if (!st.on) { if (dx > 10 && dx > dy) { st = null; return; } if (dy < -2 || st.v.scrollTop > 0) { st = null; return; } if (dy > 8) { st.on = true; ind.innerHTML = loadLogo(); ind.classList.remove("spin"); } else return; }
    e.preventDefault(); st.d = Math.max(0, dy - 8) * .5; if (st.d > 140) st.d = 140 + (st.d - 140) * .2;
    const was = st.ready; st.ready = st.d >= TH; if (st.ready && !was && navigator.vibrate) navigator.vibrate(10);
    set(st.v, st.d);
  }, { passive: false });
  const end = async () => {
    if (!st) return; const s = st; st = null; if (!s.on) return;
    if (!s.ready) { set(s.v, 0, true); setTimeout(() => { const sc = scr(s.v); if (sc && !st) { sc.style.transform = ""; sc.style.transition = ""; } }, 320); return; }
    busy = true; set(s.v, 56, true); ind.style.transform = `translate(-50%, 28px) scale(1)`; ind.style.opacity = 1;
    setTimeout(() => ind.classList.add("spin"), 300);
    await doRefresh();
    ind.classList.remove("spin"); const v = view(); set(v, 0, true); ind.style.opacity = 0; setTimeout(() => { busy = false; const sc = scr(v); if (sc) { sc.style.transform = ""; sc.style.transition = ""; } }, 320);
  };
  document.addEventListener("touchend", end); document.addEventListener("touchcancel", end);
}
/* swipe a row, Apple-style: swipe left to reveal Delete (tap it) or swipe all the way to delete; swipe right to duplicate (sets) */
function rowSwipe() {
  let st = null, open = null; const OPEN = 88;
  const closeOpen = (except) => { if (open && open !== except) { const o = open; o.style.transition = "transform .25s ease"; o.style.transform = ""; o.classList.remove("sw-open"); setTimeout(() => { o.style.transition = ""; o.classList.remove("swiping-row"); }, 260); open = null; } };
  const run = (el, act) => { if (act && A[act]) A[act](el.dataset, el); };
  // taps while a row is open: on the red area = delete, anywhere else = just close
  document.addEventListener("click", ev => {
    if (!open) return; const el = open, inRow = el.contains(ev.target);
    ev.stopPropagation(); ev.preventDefault();
    if (inRow && ev.clientX > el.getBoundingClientRect().right - 2) { el.style.transition = "transform .2s ease"; el.style.transform = "translateX(-110%)"; open = null; setTimeout(() => { el.style.transition = ""; el.style.transform = ""; el.classList.remove("sw-open", "swiping-row"); run(el, el.dataset.sdel); }, 190); }
    else closeOpen();
  }, true);
  document.addEventListener("touchstart", e => {
    const el = e.target.closest("[data-sdel],[data-sdup]"); st = null;
    if (open && el !== open) return; // first touch just closes (handled by click)
    if (!el || e.touches.length > 1) return;
    const t0 = e.touches[0]; if (t0.clientX < 30) return; // leave the screen edge to swipe-back
    st = { el, x0: t0.clientX, y0: t0.clientY, dx: 0, on: false, base: el === open ? -OPEN : 0, t: Date.now() };
  }, { passive: true });
  document.addEventListener("touchmove", e => {
    if (!st) return; const t0 = e.touches[0], dx = t0.clientX - st.x0, dy = t0.clientY - st.y0;
    if (!st.on) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { st = null; return; }
      if (Math.abs(dx) < 10) return;
      if (!st.base && ((dx > 0 && !st.el.dataset.sdup) || (dx < 0 && !st.el.dataset.sdel))) { st = null; return; }
      st.on = true; st.el.classList.add("swiping-row"); st.el.style.transition = "";
      if (document.activeElement && st.el.contains(document.activeElement)) document.activeElement.blur();
    }
    e.preventDefault();
    let x = st.base + dx; if (!st.el.dataset.sdup && x > 0) x = x / 4; st.dx = x;
    st.el.style.transform = `translateX(${x}px)`;
    const w = st.el.getBoundingClientRect().width;
    st.el.classList.toggle("sw-arm-del", x < -w * .5); st.el.classList.toggle("sw-arm-dup", x > 90);
  }, { passive: false });
  const end = () => {
    if (!st || !st.on) { st = null; return; }
    const { el, dx, t } = st; st = null; const w = el.getBoundingClientRect().width, fast = Math.abs(dx) / Math.max(1, Date.now() - t) > .9;
    el.classList.remove("sw-arm-del", "sw-arm-dup");
    const anim = (to, then, ms = 230) => { el.style.transition = `transform ${ms}ms ease`; el.style.transform = to; setTimeout(() => { el.style.transition = ""; then && then(); }, ms); };
    const block = ev => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener("click", block, true); setTimeout(() => document.removeEventListener("click", block, true), 350);
    if (dx < -w * .5 || (fast && dx < -140)) { open = null; anim("translateX(-110%)", () => { el.style.transform = ""; el.classList.remove("sw-open", "swiping-row"); run(el, el.dataset.sdel); }, 200); return; }
    if (dx < -40 && el.dataset.sdel) { closeOpen(el); open = el; el.classList.add("sw-open"); anim(`translateX(${-OPEN}px)`); return; }
    if (dx > 90 && el.dataset.sdup) { anim("", () => { el.classList.remove("swiping-row"); run(el, el.dataset.sdup); }); return; }
    if (open === el) open = null; el.classList.remove("sw-open"); anim("", () => el.classList.remove("swiping-row"));
  };
  document.addEventListener("touchend", end); document.addEventListener("touchcancel", end);
  window.addEventListener("scroll", () => closeOpen(), true);
}

/* iPhone sometimes leaves the whole page shifted after the keyboard or camera closes; taps then hit
   the wrong place. Put the page back whenever nothing is being typed. */
function fixViewport() {
  const typing = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); };
  const reset = () => { if (!typing() && (window.scrollY || window.scrollX || document.documentElement.scrollTop || document.body.scrollTop)) { window.scrollTo(0, 0); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } };
  document.addEventListener("focusout", () => setTimeout(reset, 60));
  if (window.visualViewport) { visualViewport.addEventListener("resize", () => setTimeout(reset, 60)); visualViewport.addEventListener("scroll", () => { if (!typing()) reset(); }); }
  window.addEventListener("scroll", () => { if (!typing()) reset(); }, { passive: true });
  document.addEventListener("visibilitychange", () => setTimeout(reset, 100));
  document.addEventListener("touchstart", () => { if (!typing()) reset(); }, { passive: true, capture: true });
}

/* iOS-style edge swipe back: drag from the left edge, the previous screen slides in underneath */
function edgeSwipeBack() {
  let st = null;
  const W = () => window.innerWidth;
  document.addEventListener("touchstart", e => {
    st = null; const t = e.touches[0];
    if (e.touches.length > 1 || t.clientX > 44 || stacks[tab].length < 2 || sheets.length || $(".alertwrap,.aswrap")) return;
    st = { x0: t.clientX, y0: t.clientY, t0: Date.now(), dx: 0, on: false };
  }, { passive: true });
  document.addEventListener("touchmove", e => {
    if (!st) return; const t = e.touches[0], dx = t.clientX - st.x0, dy = t.clientY - st.y0;
    if (!st.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { st = null; return; }
      if (dx < 8) return;
      const v = view(), prev = stacks[tab][stacks[tab].length - 2];
      const u = document.createElement("div"); u.className = "backunder";
      u.innerHTML = `<div class="screen" style="animation:none">${SCR[prev.r] ? SCR[prev.r](prev) : ""}</div><i></i>`;
      v.parentNode.insertBefore(u, v); v.classList.add("swiping");
      Object.assign(st, { on: true, v, u, x0: st.x0 + dx });
    }
    e.preventDefault();
    st.dx = Math.max(0, t.clientX - st.x0); const f = st.dx / W();
    st.v.style.transform = `translateX(${st.dx}px)`;
    st.u.style.transform = `translateX(${-30 * (1 - f)}%)`; st.u.lastChild.style.opacity = String(1 - f);
  }, { passive: false });
  const end = () => {
    if (!st || !st.on) { st = null; return; }
    const { v, u, dx, t0 } = st; st = null;
    const go = dx > W() * .35 || (dx > 30 && dx / Math.max(1, Date.now() - t0) > .45);
    const tr = "transform .26s cubic-bezier(.2,.9,.25,1)";
    v.style.transition = tr; u.style.transition = tr + ",opacity .26s"; u.lastChild.style.transition = "opacity .26s";
    v.style.transform = go ? "translateX(100%)" : ""; u.style.transform = go ? "translateX(0)" : "translateX(-30%)"; u.lastChild.style.opacity = go ? "0" : "1";
    setTimeout(() => {
      if (go) { stacks[tab].pop(); render(); v.scrollTop = 0; }
      v.style.transition = ""; v.style.transform = ""; v.classList.remove("swiping"); u.remove();
    }, 270);
  };
  document.addEventListener("touchend", end); document.addEventListener("touchcancel", end);
}
/* Hold & drag to reorder — anything with data-drag="group" data-di="index" (siblings with the same group form the list).
   Workout cards only start from their header; buttons, inputs and switches keep working normally. */
let exDrag = null;
const DRAGS = {
  wk: (from, to) => { const L = S.active.exercises, [x] = L.splice(from, 1); L.splice(to, 0, x); if (x.ss) { const g = x.ss; x.ss = null; const left = L.filter(y => y.ss === g); if (left.length < 2) left.forEach(y => y.ss = null); } save(); wkSheet && wkSheet.refresh(); },
  rt: (from, to) => { const r = S.routines.find(x => x.id === cur().id); if (!r) return; const [x] = r.items.splice(from, 1); r.items.splice(to, 0, x); save(); rerender(); },
  tab: (from, to) => { const o = tabOrder(), [x] = o.splice(from, 1); o.splice(to, 0, x); tabCfg().order = o; save(); applyTabs(); rerender(); },
  lay: (from, to, el) => { const g = el.dataset.g, o = layOrder(g), [x] = o.splice(from, 1); o.splice(to, 0, x); layCfg(g).order = o; save(); rerender(); sheets.forEach(s => s.refresh && s.refresh()); },
};
(() => {
  let timer = null, start = null, justDragged = 0;
  const NO = "input,textarea,select,button:not([data-drag]),.switch,a";
  document.addEventListener("touchstart", e => {
    const t = e.target; if (!t.closest || e.touches.length > 1) return;
    const item = t.closest("[data-drag]"); if (!item) return;
    if (item.classList.contains("excard") ? !t.closest(".exhead") || t.closest(".more") : t.closest(NO) && !t.closest("[data-grip]")) return;
    const key = item.dataset.drag + "|" + (item.dataset.g || ""), sc = item.closest(".sheet") || item.closest(".view"); if (!sc) return;
    start = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    clearTimeout(timer); timer = setTimeout(() => {
      const items = [...item.parentElement.children].filter(c => c.dataset && c.dataset.drag && c.dataset.drag + "|" + (c.dataset.g || "") === key); if (items.length < 2) return;
      const st0 = sc.scrollTop, rects = items.map(c => { const r = c.getBoundingClientRect(); return { top: r.top + st0, h: r.height }; });
      exDrag = { sc, items, rects, me: items.indexOf(item), to: items.indexOf(item), y0: start.y, st0, el: item };
      item.classList.add("lifted"); items.forEach(c => { if (c !== item) c.style.transition = "transform .18s"; });
      if (navigator.vibrate) navigator.vibrate(15);
    }, 380);
  }, { passive: true });
  document.addEventListener("touchmove", e => {
    if (timer && !exDrag && start && Math.hypot(e.touches[0].clientX - start.x, e.touches[0].clientY - start.y) > 8) { clearTimeout(timer); timer = null; }
    if (!exDrag) return; e.preventDefault();
    const d = exDrag, y = e.touches[0].clientY, dy = y - d.y0 + (d.sc.scrollTop - d.st0), me = d.rects[d.me], ctr = me.top + me.h / 2 + dy;
    d.items[d.me].style.transform = `translateY(${dy}px) scale(1.02)`;
    let to = d.me; d.rects.forEach((r, i) => { if (i < d.me && ctr < r.top + r.h / 2) to = Math.min(to, i); if (i > d.me && ctr > r.top + r.h / 2) to = Math.max(to, i); });
    d.to = to;
    d.items.forEach((c, i) => { if (i === d.me) return; const gap = (i < d.me ? d.rects[i + 1].top - d.rects[i].top : d.rects[i].top - d.rects[i - 1].top); c.style.transform = i >= to && i < d.me ? `translateY(${me.h + (gap - d.rects[i].h)}px)` : i <= to && i > d.me ? `translateY(${-(me.h + (gap - d.rects[i].h))}px)` : ""; });
    if (y < 90) d.sc.scrollTop -= 10; else if (y > innerHeight - 90) d.sc.scrollTop += 10;
  }, { passive: false });
  const end = () => {
    clearTimeout(timer); timer = null; if (!exDrag) return;
    const d = exDrag; exDrag = null; justDragged = Date.now();
    d.items.forEach(c => { c.style.transform = ""; c.style.transition = ""; c.classList.remove("lifted"); });
    if (d.to !== d.me) { const f = DRAGS[d.el.dataset.drag]; f && f(+d.items[d.me].dataset.di, +d.items[d.to].dataset.di, d.el); }
  };
  document.addEventListener("touchend", end); document.addEventListener("touchcancel", end);
  document.addEventListener("click", e => { if (Date.now() - justDragged < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener("contextmenu", e => { if (e.target.closest && e.target.closest("[data-drag]")) e.preventDefault(); });
})();
/* iOS-style pull-down to dismiss: drag from the grabber/header anywhere, or from the content when it's scrolled to the top */
function swipeToClose(sh) {
  const el = sh.el; let y0 = 0, x0 = 0, t0 = 0, dy = 0, drag = false, fromHead = false, active = false;
  el.addEventListener("touchstart", e => {
    if (!el.querySelector(".grab") || e.touches.length > 1) { active = false; return; }
    active = true; drag = false; dy = 0; y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; t0 = Date.now();
    fromHead = !!e.target.closest(".grab,.sheethead"); el.style.transition = "";
  }, { passive: true });
  el.addEventListener("touchmove", e => {
    if (exDrag) { active = false; return; }
    if (!active) return; dy = e.touches[0].clientY - y0; const dxs = Math.abs(e.touches[0].clientX - x0);
    if (!drag) { if (dxs > 6 && dxs > dy) { active = false; return; } if (dy > 3 && dy > dxs && (fromHead || el.scrollTop <= 0) && !e.target.closest("input,textarea,select")) { drag = true; y0 += dy; dy = 0; } else if (dy < 0) { active = false; return; } else return; }
    e.preventDefault(); const d = Math.max(0, dy);
    el.style.transform = `translateY(${d}px)`; sh.wrap.style.background = `rgba(0,0,0,${.35 * Math.max(0, 1 - d / 500)})`;
  }, { passive: false });
  const end = () => {
    if (!active) return; active = false; if (!drag) return; drag = false;
    const v = dy / Math.max(1, Date.now() - t0);
    if (dy > 120 || (dy > 40 && v > .5)) { closeSheet(sh); return; }
    el.style.transition = "transform .3s cubic-bezier(.2,.9,.25,1)"; el.style.transform = ""; sh.wrap.style.background = "";
    setTimeout(() => { el.style.transition = ""; }, 320);
  };
  el.addEventListener("touchend", end); el.addEventListener("touchcancel", end);
}
function closeSheet(sh = sheets[sheets.length - 1]) {
  if (!sh) return; const i = sheets.indexOf(sh); if (i >= 0) sheets.splice(i, 1);
  sh.wrap.classList.add("closing"); setTimeout(() => sh.wrap.remove(), 240);
  if (sh.onClose) sh.onClose();
}
const topSheet = () => sheets[sheets.length - 1];
function alertBox({ title, msg = "", buttons = [{ t: "OK", b: true }], input, vertical }) {
  return new Promise(res => {
    const w = document.createElement("div"); w.className = "alertwrap";
    w.innerHTML = `<div class="alert"><div class="ab"><h3>${esc(title)}</h3>${msg ? `<p>${msg}</p>` : ""}${input ? `<input id="alin" type="${input.type || "text"}" inputmode="${input.mode || "text"}" placeholder="${esc(input.ph || "")}" value="${esc(input.value ?? "")}">` : ""}</div><div class="abtns ${vertical || buttons.length > 2 ? "v" : ""}">${buttons.map((b, i) => `<button data-i="${i}" class="${b.b ? "b" : ""} ${b.d ? "d" : ""}">${esc(b.t)}</button>`).join("")}</div></div>`;
    document.body.appendChild(w);
    const inp = w.querySelector("#alin"); if (inp) setTimeout(() => { inp.focus(); inp.select(); }, 60);
    w.querySelectorAll("button").forEach(btn => btn.onclick = () => { const b = buttons[+btn.dataset.i]; w.remove(); res({ i: +btn.dataset.i, v: inp ? inp.value : null, b }); });
  });
}
async function ask(title, value, { mode = "decimal", ph = "", msg = "" } = {}) {
  const r = await alertBox({ title, msg, input: { value, mode, ph, type: "text" }, buttons: [{ t: "Cancel" }, { t: "Save", b: true }] });
  return r.i === 1 ? r.v : null;
}
async function confirmBox(title, msg, okText = "Delete") { const r = await alertBox({ title, msg, buttons: [{ t: "Cancel" }, { t: okText, d: true, b: true }] }); return r.i === 1; }
let toastT;
function toastUndo(msg, undo) { $$(".toast").forEach(t => t.remove()); const t = document.createElement("div"); t.className = "toast"; t.innerHTML = `<span>${esc(msg)}</span><button class="undo">Undo</button>`; t.querySelector("button").onclick = () => { t.remove(); undo(); }; document.body.appendChild(t); clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 5000); }
function toast(msg, icon = "") { $$(".toast").forEach(t => t.remove()); const t = document.createElement("div"); t.className = "toast"; t.innerHTML = icon + `<span>${esc(msg)}</span>`; document.body.appendChild(t); clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 2400); }
function actionSheet(title, opts) {
  return new Promise(res => {
    const w = document.createElement("div"); w.className = "aswrap";
    w.innerHTML = `<div class="as"><div class="asg">${title ? `<div class="ast">${esc(title)}</div>` : ""}${opts.map((o, i) => `<button data-i="${i}" class="${o.d ? "d" : ""}">${esc(o.t)}</button>`).join("")}</div><div class="asg cancel"><button data-i="-1">Cancel</button></div></div>`;
    let done = false;
    const close = i => { if (done) return; done = true; w.classList.add("closing"); setTimeout(() => w.remove(), 220); res(i); };
    w.addEventListener("click", e => { const b = e.target.closest("button"); if (b) close(+b.dataset.i); else if (e.target === w) close(-1); });
    document.body.appendChild(w);
  });
}

/* ============ charts ============ */
function lineChart(pts, color, unit = "kg") {
  if (pts.length < 2) return `<div class="muted" style="font-size:14px;padding:8px 0">Log at least two sessions to see your progress line.</div>`;
  const W = 340, H = 150, pl = 34, pr = 10, pt = 12, pb = 22;
  const ys = pts.map(p => p.y), mn = Math.min(...ys), mx = Math.max(...ys), span = (mx - mn) || 1;
  const lo = mn - span * .15, hi = mx + span * .15;
  const X = i => pl + i * (W - pl - pr) / (pts.length - 1), Y = y => pt + (1 - (y - lo) / (hi - lo)) * (H - pt - pb);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join("");
  const area = d + `L${X(pts.length - 1)},${H - pb}L${X(0)},${H - pb}Z`;
  const ticks = [lo + (hi - lo) * .15, (lo + hi) / 2, hi - (hi - lo) * .15];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="g${color.replace(/\W/g, "")}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
  ${ticks.map(t => `<line x1="${pl}" x2="${W - pr}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--sep)" stroke-dasharray="3 3"/><text x="${pl - 6}" y="${Y(t) + 4}" text-anchor="end" font-size="10" fill="var(--sub)">${Math.round(t * 10) / 10}</text>`).join("")}
  <path d="${area}" fill="url(#g${color.replace(/\W/g, "")})"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
  ${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.y)}" r="3" fill="var(--card)" stroke="${color}" stroke-width="2"/>`).join("")}
  <text x="${pl}" y="${H - 5}" font-size="10" fill="var(--sub)">${esc(pts[0].x)}</text><text x="${W - pr}" y="${H - 5}" font-size="10" fill="var(--sub)" text-anchor="end">${esc(pts[pts.length - 1].x)}</text></svg>`;
}
function ring(cx, r, w, frac, color) {
  const c = 2 * Math.PI * r, f = Math.max(0, frac), shown = Math.min(f, 1) * c;
  let s = `<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${color}" stroke-opacity=".22" stroke-width="${w}"/>`;
  s += `<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${shown} ${c}" transform="rotate(-90 ${cx} ${cx})"/>`;
  if (f > 1) s += `<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${Math.min(f - 1, 1) * c} ${c}" transform="rotate(-90 ${cx} ${cx})" style="filter:brightness(1.15) drop-shadow(0 0 2px rgba(0,0,0,.4))"/>`;
  return s;
}
function rings3(a, b, c, size = 130) {
  const cx = size / 2, w = size * .11;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${ring(cx, cx - w / 2 - 1, w, a, "var(--c1)")}${ring(cx, cx - w * 1.6 - 1, w, b, "var(--r2)")}${ring(cx, cx - w * 2.7 - 1, w, c, "var(--r3)")}</svg>`;
}
function miniRing(frac, color = "var(--c1)") { return `<svg width="30" height="30" viewBox="0 0 30 30">${ring(15, 12, 5, frac, color)}</svg>`; }

/* ============ day data ============ */
function dayFood(k) {
  const items = S.meals[k] || [];
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  items.forEach(i => { const g = (+i.grams || 0) / 100; t.kcal += i.kcal100 * g; t.p += i.p100 * g; t.c += i.c100 * g; t.f += i.f100 * g; });
  return t;
}
function dayData(k) {
  const food = dayFood(k), h = S.health[k] || null;
  const ws = S.workouts.filter(w => w.date === k);
  const trainMin = ws.reduce((a, w) => a + (w.end - w.start) / 60000, 0), trainKcal = ws.reduce((a, w) => a + (w.kcal || 0), 0);
  const watch = h && (h.active != null || h.resting != null || h.steps != null);
  const steps = h && h.steps != null ? h.steps : null;
  // walking always burns: ~0.035 kcal per step at 70 kg, scaled to body weight
  const stepKcal = steps > 0 ? Math.round(steps * .035 * (S.settings.bodyWeight || 75) / 70) : 0;
  const resting = h && h.resting != null ? h.resting : S.settings.restingEst;
  // active burn built from its real parts — your logged gym session + walking — instead of the watch's single lumped "active energy"
  const active = trainKcal + stepKcal;
  const burned = active + resting;
  return { k, food, h, ws, trainMin, trainKcal, watch, active, resting, burned, steps, balance: food.kcal - burned, stepKcal, logged: food.kcal > 0 };
}
/* targets per day: rest days drop calories (from carbs); protein stays */
function isRestDay(day) { try { return (S.savedMeals || []).length && menus().length > 1 ? dayMenu(day).id === "rest" : !isGymDay(day); } catch (e) { return false; } }
// cheat day (Sunday by default): no calorie target, no nudges, not counted against you
const DAYNAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function cheatDow() { const c = S.settings.cheatDay; return c == null ? 0 : +c; }
function isCheatDay(day) { const c = cheatDow(); return c >= 0 && parseKey(day).getDay() === c; }
function goalsFor(day) {
  const g = S.settings, rest = isRestDay(day), drop = rest ? Math.max(0, +(g.restDrop ?? 300)) : 0;
  const kcal = Math.max(1000, g.kcalGoal - drop), fat = Math.round(g.kcalGoal * .25 / 9), protein = g.proteinGoal;
  return { kcal, protein, fat, carbs: Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4)), rest, drop, cheat: isCheatDay(day) };
}
function goalBand() { return ({ build: [150, 500], maintain: [-200, 200], lose: [-650, -250] })[S.settings.goal] || [150, 500]; }
function verdict(d) {
  if (!d.logged) return null;
  const [lo, hi] = goalBand(), b = Math.round(d.balance), protein = Math.round(d.food.p), pg = S.settings.proteinGoal;
  const sign = b > 0 ? "+" : "";
  const goalTxt = { build: "muscle growth", maintain: "maintenance", lose: "fat loss" }[S.settings.goal];
  if (isCheatDay(d.k)) return { cls: "orange", t: "Cheat day 🍕", m: `No targets today — enjoy it. ${fmtN(d.food.kcal)} kcal eaten, ${protein} g protein. Back on plan tomorrow.`, cheat: true };
  if (b >= lo && b <= hi) return { cls: "green", t: `On target for ${goalTxt}`, m: `${sign}${b} kcal balance${protein >= pg * .9 ? ` with ${protein} g protein. 💪` : `, but protein is ${protein}/${pg} g — add a bit more.`}` };
  if (b < lo && d.k === dkey()) return { cls: "blue", t: "Day in progress", m: `${fmtN(lo - b)} kcal more to reach your target for ${goalTxt}. Protein so far: ${protein}/${pg} g.` };
  if (b < lo) return { cls: "orange", t: S.settings.goal === "lose" ? "Bigger deficit than planned" : "Under-fuelled day", m: `${sign}${b} kcal. For ${goalTxt} aim for ${lo > 0 ? "+" : ""}${lo} to ${hi > 0 ? "+" : ""}${hi} kcal.` };
  return { cls: "orange", t: "Above your target", m: `${sign}${b} kcal. For ${goalTxt} aim for ${lo > 0 ? "+" : ""}${lo} to ${hi > 0 ? "+" : ""}${hi} kcal.` };
}

/* ============ SCREENS ============ */
const SCR = {};

/* ---- Page layouts: every tab's sections can be hidden and reordered ---- */
// [key, title, subtitle, pinned?]  pinned = can move but not hide
const LAYOUTS = {
  gym: { title: "Gym page", items: [["active", "Workout in progress", "Blue bar while a workout runs"], ["readiness", "Take it easier today", "Only after a short night"], ["plancard", "Up next: Coach …", "With the Start button"], ["weekchips", "Coach 1 · 2 · 3 chips", "This week's routines, ticked off"], ["notices", "Weekly report · lighter week", "Only when one is due"], ["heavier", "Coach: time to go heavier", "Only when an increase is due"], ["tiles", "This week · Coach", "Two tiles"], ["routines", "My routines · Empty workout", "Two buttons"], ["menu", "List of pages", "Weekly plan, Exercise library, History…"], ["recent", "Recent", "Your last three workouts"]] },
  gymMenu: { title: "List of pages", items: [["plan", "Weekly plan", "list", "var(--green)"], ["lib", "Exercise library", "book", "var(--blue)"], ["history", "History", "history", "var(--teal)"], ["recap", "Year recap", "trophy", "var(--yellow)"], ["muscles", "Muscle balance", "bolt", "var(--red)"], ["strength", "Strength level", "trophy", "var(--orange)"], ["badges", "Badges", "spark", "var(--purple)"]], icons: 1 },
  food: { title: "Food page", items: [["nudge", "Time for lunch / dinner…", "Only at meal times"], ["day", "‹ Today ›", "Date bar to go to other days"], ["calories", "Calories ring", "kcal left, protein, carbs, fat"], ["water", "💧 Water", "Glasses and + ml buttons"], ["addfood", "Add food", "Search, scan, describe or pick a food"], ["myfoods", "My foods & meals", "Your saved foods and meals"], ["shop", "Shopping list", "Built from your saved meals"], ["tip", "Protein tip", "Only when protein is low"], ["suggest", "Suggested meal", "Only when there is one"], ["scan", "Scan your meal", "Red camera button"], ["saved", "Gym day / No gym day", "Your usual meals for today"], ["meals", "Breakfast · Lunch · Dinner…", "Your meals of the day"]] },
  sum: { title: "Summary page", items: [["watchwarn", "No watch data warning", "Only when the sync is missing"], ["backup", "Backup reminder", "Only when not backed up"], ["recovery", "Rest-day recovery", "Only on rest days"], ["week", "M T W T F S S", "Days of this week"], ["rings", "Activity rings", "Eaten, active burn, steps"], ["report", "Weekly report", "Only when a new one is ready"], ["verdict", "Coach verdict", "Above / on / below your target"], ["tiles", "Day tiles", "Eaten, Burned, Balance…"], ["chart", "This week · eaten vs burned", "Bar chart"], ["last7", "Last 7 days", "Averages"], ["links", "Weekly reports · Measurements & photos", "Two lines"], ["bodyweight", "Body weight", "Log weight and see the trend"], ["watch", "Amazfit watch", "Sync and manual entry"]] },
  sumTiles: { title: "Day tiles", items: [["eaten", "Eaten"], ["burned", "Burned"], ["balance", "Balance"], ["steps", "Steps"], ["sleep", "Sleep"], ["training", "Training"], ["water", "Water"], ["weight", "Weight"], ["protein", "Protein"]] },
};
const PAGE_GROUPS = { gym: ["gym", "gymMenu"], food: ["food"], sum: ["sum", "sumTiles"] };
const SUB_GROUPS = { gym: { menu: "gymMenu" }, sum: { tiles: "sumTiles" } }; // shown right under their section in the editor
function layCfg(g) { const L = S.settings.lay = S.settings.lay || {}; return L[g] = L[g] || { order: [], hide: [] }; }
function layOrder(g) {
  if (g === "gym" && !S.settings.startMovedV1) { const o = layCfg("gym").order; const i = o.indexOf("start"), j = o.indexOf("routines"); if (i >= 0 && j > i) { o.splice(i, 1); o.splice(o.indexOf("routines") + 1, 0, "start"); } S.settings.startMovedV1 = 1; } const keys = LAYOUTS[g].items.map(x => x[0]), o = layCfg(g).order.filter(k => keys.includes(k)); if (!o.length) return keys;
  // a section added in an update lands right after the one it follows by default, not at the bottom
  keys.forEach((k, n) => { if (!o.includes(k)) { const prev = keys.slice(0, n).reverse().find(x => o.includes(x)); o.splice(prev ? o.indexOf(prev) + 1 : 0, 0, k); } }); return o;
}
const layHidden = (g, k) => { const it = LAYOUTS[g].items.find(x => x[0] === k); return !(it && it[3] === 1 && !LAYOUTS[g].icons) && layCfg(g).hide.includes(k); };
// html contains <!--b:key--> (or <!--t:key-->) markers; text before the first marker stays on top, keys starting with _ stay at the end
function applyLayout(g, html, tag = "b") {
  const parts = html.split(new RegExp(`<!--${tag}:(\\w+)-->`)), head = parts[0], chunks = {}, tail = [];
  for (let i = 1; i < parts.length; i += 2) { if (parts[i][0] === "_") tail.push(parts[i + 1]); else chunks[parts[i]] = (chunks[parts[i]] || "") + parts[i + 1]; }
  return head + layOrder(g).filter(k => !layHidden(g, k)).map(k => chunks[k] || "").join("") + tail.join("");
}
(() => { const st = S.settings; if (st.homeHide || st.menuOrder) { const menuKeys = LAYOUTS.gymMenu.items.map(x => x[0]); layCfg("gym").hide = (st.homeHide || []).filter(k => !menuKeys.includes(k)); layCfg("gymMenu").hide = (st.homeHide || []).filter(k => menuKeys.includes(k)); layCfg("gymMenu").order = st.menuOrder || []; delete st.homeHide; delete st.menuOrder; } })();
const sw = (on, a, d, dis) => `<button class="switch ${on ? "on" : ""}" data-a="${a}" ${Object.entries(d).map(([k, v]) => `data-${k}="${v}"`).join(" ")} ${dis ? 'disabled style="opacity:.4"' : ""} aria-label="Show"><i></i></button>`;
function pageEditor(tab) {
  openSheet(() => {
    const L = LAYOUTS[tab], ord = layOrder(tab), subs = SUB_GROUPS[tab] || {};
    const mv = () => "";
    let h = `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="resetPage" data-t="${tab}">Reset</button><div class="ttl">Edit ${L.title}</div><button class="navbtn bold" data-a="closeSheet">Done</button></div>
    <div class="secfoot" style="padding-top:0">Same order as on the page. Hold a row and drag it to move it.</div><div class="sec"><div class="group">`;
    ord.forEach((k, i) => {
      const it = L.items.find(x => x[0] === k), off = layHidden(tab, k);
      h += `<div class="row edrow ${off ? "dimrow" : ""}" data-drag="lay" data-g="${tab}" data-di="${i}"><span class="ednum">${i + 1}</span><div class="grow"><div class="t">${esc(it[1])}</div><div class="s">${esc(it[2] || "")}</div></div>${mv(tab, k, i, ord.length)}${sw(!off, "layToggle", { g: tab, k })}</div>`;
      const sg = subs[k]; if (sg) { const SL = LAYOUTS[sg], so = layOrder(sg); so.forEach((sk, si) => { const st = SL.items.find(x => x[0] === sk), soff = layHidden(sg, sk);
        h += `<div class="row edrow subrow ${off || soff ? "dimrow" : ""}" data-drag="lay" data-g="${sg}" data-di="${si}">${SL.icons ? icoBox(st[2], st[3]) : `<span class="ednum">·</span>`}<div class="grow"><div class="t">${esc(st[1])}</div></div>${mv(sg, sk, si, so.length)}${sw(!soff, "layToggle", { g: sg, k: sk })}</div>`; }); }
    });
    return h + `</div></div><div class="secfoot">Switch off what you don't need; the arrows move things up or down. Changes show straight away.</div>`;
  });
}

/* ---- Gym home ---- */
SCR.gymHome = () => {
  const now = new Date();
  const ready = Object.entries(S.prog).filter(([id, p]) => p.ready && p.weight != null && LIB.has(id));
  const wk0 = addDays(dkey(), -((now.getDay() + 6) % 7));
  const weekW = S.workouts.filter(w => w.date >= wk0);
  const vol = weekW.reduce((a, w) => a + wVol(w), 0);
  let h = nav("Workouts", { right: `<button class="navbtn" data-a="gymOpen" aria-label="Enter gym">${IC.qr}</button>` + gearBtn() });
  h += `<div class="large">Workouts</div><div class="subhead">${["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][now.getDay()]} ${now.getDate()} ${MONTHS[now.getMonth()]}${S.settings.name ? " · Let's go, " + esc(S.settings.name) : ""}</div>`;
  h += "<!--b:active-->"; if (S.active) h += `<div class="sec"><button class="coach blue" data-a="openActive" style="width:100%;text-align:left"><span class="cicon">${IC.play}</span><span class="cbody"><b>Workout in progress</b><br><span data-elapsed>${fmtDur(Date.now() - S.active.start)}</span> · ${esc(S.active.name)} — tap to resume</span></button></div>`;
  h += "<!--b:readiness-->" + readinessCard() + "<!--b:plancard-->" + planCard() + "<!--b:weekchips-->" + weekChips() + "<!--b:notices-->" + reportCard() + deloadCard() + "<!--b:heavier-->";
  if (ready.length && !deloadActive()) {
    h += `<div class="sec"><div class="coach"><span class="cicon">${IC.spark}</span><div class="cbody"><b>Coach: time to go heavier</b><br>${ready.slice(0, 4).map(([id, p]) => `${esc(EX(id).name)}: ${LD(id, p.weight).replace(" (assisted)", "")} → <b>${LD(id, nextWeight(p)).replace(" (assisted)", "")}</b>`).join("<br>")}${ready.length > 4 ? `<br>+${ready.length - 4} more` : ""}</div></div></div>`;
  }
  h += `<!--b:tiles--><div class="sec grid2"><div class="tile"><div class="tl" style="color:var(--orange)">${IC.flame}This week</div><div><div class="tv">${weekW.length}<small>workout${weekW.length === 1 ? "" : "s"}</small></div><div class="ts">${fmtN(vol)} kg lifted</div></div></div>
    <div class="tile" data-tour="coach"><div class="tl" style="color:var(--purple)">${IC.spark}Coach</div><div><div class="tv">${ready.length}<small>ready</small></div><div class="ts">to increase weight</div></div></div></div>`;
  h += `<!--b:routines--><div class="sec grid2 qtiles" data-tour="routines"><button class="qtile" data-a="openRoutinesList">${IC.list}<b>My routines</b><span>${S.routines.length ? `${S.routines.length} routine${S.routines.length > 1 ? "s" : ""}` : "Create one"}</span></button><button class="qtile" data-a="startEmpty" data-tour="start">${IC.plus}<b>Empty workout</b><span>Start from scratch</span></button></div>`;
  const MENU = {
    plan: () => row({ ico: "list", bg: "var(--green)", t: "Weekly plan", s: (() => { const n = Object.values(S.plan || {}).filter(id => S.routines.some(r => r.id === id)).length; return n ? `${n} training day${n > 1 ? "s" : ""} a week` : "Plan which routine goes on which day"; })(), chev: 1, a: "openPlan" }),
    lib: () => row({ ico: "book", bg: "var(--blue)", t: "Exercise library", s: fullLoaded ? `${LIB.size} exercises with photos & how-to` : `${LIB.size} exercises · loading full library…`, chev: 1, a: "openLib" }),
    history: () => row({ ico: "history", bg: "var(--teal)", t: "History", s: `${S.workouts.length} workouts logged · tap one to redo it`, chev: 1, a: "openHistory" }),
    recap: () => row({ ico: "trophy", bg: "var(--yellow)", t: `${now.getFullYear()} recap`, s: "Your year in the gym", chev: 1, a: "openRecap" }),
    muscles: () => (() => { const m = muscleStats(7); return row({ ico: "bolt", bg: "var(--red)", t: "Muscle balance", s: m.neglected.length ? `<span style="color:var(--orange)">⚠︎ ${m.neglected.slice(0, 3).join(", ")} need${m.neglected.length === 1 ? "s" : ""} work</span>` : "Sets per muscle this week", chev: 1, a: "openMuscles" }); })(),
    strength: () => row({ ico: "trophy", bg: "var(--orange)", t: "Strength level", s: (() => { const ls = LIFTS.map(([id]) => strengthOf(id)).filter(x => x && x.has); return ls.length ? ls.map(x => `${EX(LIFTS.find(l => l[1] === x.key)[0]).name.split(" ")[0]}: ${x.name}`).slice(0, 3).join(" · ") : "How strong you are for your body weight"; })(), chev: 1, a: "openStrength" }),
    badges: () => row({ ico: "spark", bg: "var(--purple)", t: "Profile & badges", s: `Level ${levelInfo().lv} · ${(S.badges || []).length} of ${BADGES.length} badges`, chev: 1, a: "openBadges" })
  };
  const mItems = layOrder("gymMenu").filter(k => !layHidden("gymMenu", k)).map(k => MENU[k]()).join("");
  h += `<!--b:menu-->${mItems ? `<div class="sec" data-tour="libhist"><div class="group">${mItems}</div></div>` : ""}`;
  const recent = S.workouts.slice(-3).reverse();
  h += "<!--b:recent-->"; if (recent.length) h += `<div class="sechead"><span>Recent</span></div><div class="sec"><div class="group">${recent.map(wRow).join("")}</div></div>`;
  h += `<!--b:_end--><div class="sec"><div class="secfoot center"><button class="linkbtn" data-a="editPage" data-t="gym">Edit this page</button></div></div>`;
  return applyLayout("gym", h);
};
const wVol = w => w.exercises.reduce((b, e) => b + e.sets.filter(s => s.done && !s.wu && +s.r > 0).reduce((c, s) => c + loadOf(e.exId, s.w) * (+s.r || 0), 0), 0);
const wRow = w => row({ t: esc(w.name), s: `${fmtDay(w.date)} · ${Math.round((w.end - w.start) / 60000)} min · ${fmtN(wVol(w))} kg lifted${w.prs ? ` · 🏆 ${w.prs}` : ""}`, chev: 1, a: "openWorkout", d: { id: w.id }, sdel: "delWorkout" });

/* ---- Year recap ---- */
SCR.recap = ({ year }) => {
  const ws = S.workouts.filter(w => w.date.startsWith(String(year)));
  const years = [...new Set(S.workouts.map(w => +w.date.slice(0, 4)))].sort();
  let h = nav(`${year} recap`, { back: "Back" }) + `<div class="large">${year} in review</div>`;
  if (years.length > 1) h += `<div class="chips">${years.map(y => `<button class="pill ${y === year ? "on" : ""}" data-a="recapYear" data-y="${y}">${y}</button>`).join("")}</div>`;
  if (!ws.length) return h + `<div class="empty">${IC.trophy}<br>No workouts in ${year} yet. Your recap fills up as you train.</div>`;
  h += `<div class="sec"><button class="btn" style="background:linear-gradient(135deg,#5e5ce6,#ff2d55)" data-a="storyPlay" data-y="${year}">${IC.play}Play your ${year} story</button></div>`;
  const dur = w => (w.end - w.start) / 60000;
  const days = new Set(ws.map(w => w.date));
  const totalMin = ws.reduce((a, w) => a + dur(w), 0), totalKg = ws.reduce((a, w) => a + wVol(w), 0);
  const longest = ws.reduce((a, w) => dur(w) > dur(a) ? w : a), shortest = ws.reduce((a, w) => dur(w) < dur(a) ? w : a);
  const byDay = {}; ws.forEach(w => { byDay[w.date] = (byDay[w.date] || 0) + wVol(w); });
  const heavyDay = Object.entries(byDay).sort((a, b) => b[1] - a[1])[0];
  const wd = Array(7).fill(0); days.forEach(k => wd[parseKey(k).getDay()]++);
  const favWd = wd.indexOf(Math.max(...wd));
  const mo = Array(12).fill(0); days.forEach(k => mo[+k.slice(5, 7) - 1]++);
  const bestMo = mo.indexOf(Math.max(...mo));
  const exCount = {}, heaviest = {}; ws.forEach(w => w.exercises.forEach(e => { exCount[e.exId] = (exCount[e.exId] || 0) + 1; e.sets.forEach(s => { if ((+s.w || 0) > (heaviest[e.exId] || 0)) heaviest[e.exId] = +s.w; }); }));
  const topEx = Object.entries(exCount).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const prs = ws.reduce((a, w) => a + (w.prs || 0), 0);
  const elapsed = String(year) === dkey().slice(0, 4) ? Math.ceil((Date.now() - new Date(year, 0, 1)) / 864e5) : 365;
  // longest weekly streak
  const weeks = new Set([...days].map(k => { const d = parseKey(k); return dkey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7)); }));
  let streak = 0, run = 0, prevW = null; [...weeks].sort().forEach(k => { run = prevW && addDays(prevW, 7) === k ? run + 1 : 1; streak = Math.max(streak, run); prevW = k; });
  const t = (ico, color, label, val, unit, sub) => `<div class="tile"><div class="tl" style="color:${color}">${IC[ico]}${label}</div><div><div class="tv">${val}<small>${unit}</small></div>${sub ? `<div class="ts">${sub}</div>` : ""}</div></div>`;
  h += `<div class="sec"><div class="coach"><span class="cicon">${IC.trophy}</span><div class="cbody"><b>${days.size} gym days</b> out of ${elapsed} — that's ${Math.round(days.size / elapsed * 100)}% of the year, and <b>${fmtN(totalKg)} kg</b> moved in total. 🔥</div></div></div>`;
  h += `<div class="sec grid2">
   ${t("flame", "var(--orange)", "Days trained", days.size, "days", `${ws.length} workouts`)}
   ${t("dumbbell", "var(--blue)", "Total lifted", r1(totalKg / 1000), "t", `${fmtN(totalKg)} kg`)}
   ${t("clock", "var(--teal)", "Time in gym", Math.round(totalMin / 60), "h", `${fmtN(totalMin)} min`)}
   ${t("clock", "var(--indigo)", "Average session", Math.round(totalMin / ws.length), "min", "")}
   ${t("trophy", "var(--yellow)", "Records", prs, "PRs", "")}
   ${t("bolt", "var(--pink)", "Best streak", streak, "weeks", "in a row")}</div>`;
  h += `<div class="sechead"><span>Highlights</span></div><div class="sec"><div class="group">
   ${row({ ico: "dumbbell", bg: "var(--blue)", t: "Heaviest day", s: (d => `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`)(parseKey(heavyDay[0])), v: fmtN(heavyDay[1]) + " kg" })}
   ${row({ ico: "clock", bg: "var(--teal)", t: "Longest session", s: `${esc(longest.name)} · ${fmtDay(longest.date)}`, v: Math.round(dur(longest)) + " min", a: "openWorkout", d: { id: longest.id } })}
   ${row({ ico: "clock", bg: "var(--sub)", t: "Shortest session", s: `${esc(shortest.name)} · ${fmtDay(shortest.date)}`, v: Math.round(dur(shortest)) + " min", a: "openWorkout", d: { id: shortest.id } })}
   ${row({ ico: "history", bg: "var(--purple)", t: "Favourite day", v: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][favWd] + "s" })}
   ${row({ ico: "flame", bg: "var(--orange)", t: "Busiest month", v: `${MONTHS[bestMo]} · ${mo[bestMo]} days` })}
  </div></div>`;
  // weekday + month charts
  const bars = (vals, labels, color) => { const mx = Math.max(1, ...vals), W = 340, H = 120, bw = W / vals.length; return `<svg class="chart" viewBox="0 0 ${W} ${H}">${vals.map((v, i) => { const bh = v / mx * (H - 34); return `<rect x="${i * bw + bw * .2}" y="${H - 18 - bh}" width="${bw * .6}" height="${Math.max(bh, 1)}" rx="3" fill="${color}"/>${v ? `<text x="${i * bw + bw / 2}" y="${H - 22 - bh}" text-anchor="middle" font-size="10" fill="var(--sub)">${v}</text>` : ""}<text x="${i * bw + bw / 2}" y="${H - 4}" text-anchor="middle" font-size="10" fill="var(--sub)">${labels[i]}</text>`; }).join("")}</svg>`; };
  h += `<div class="sechead"><span>Gym days per month</span></div><div class="sec"><div class="card">${bars(mo, MONTHS.map(m => m[0]), "var(--c2)")}</div></div>`;
  h += `<div class="sechead"><span>Gym days per weekday</span></div><div class="sec"><div class="card">${bars([1, 2, 3, 4, 5, 6, 0].map(i => wd[i]), ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], "var(--c3)")}</div></div>`;
  h += `<div class="sechead"><span>Most trained exercises</span></div><div class="sec"><div class="group">${topEx.map(([id, n]) => `<button class="row ind" data-a="openEx" data-id="${esc(id)}">${thumb(EX(id))}<div class="grow"><div class="t ell">${esc(EX(id).name)}</div><div class="s">${n} sessions · heaviest ${fmtKg(heaviest[id] || 0)} kg</div></div>${IC.chev}</button>`).join("")}</div></div>`;
  return h;
};

/* ---- Routine ---- */
SCR.routine = ({ id, edit }) => {
  const r = S.routines.find(x => x.id === id); if (!r) return nav("", { back: "Workouts" });
  let h = nav(r.name, { back: "Workouts", right: `<button class="navbtn ${edit ? "bold" : ""}" data-a="toggleEdit">${edit ? "Done" : "Edit"}</button>` });
  h += `<div class="large ell">${esc(r.name)}</div><div class="sec"><button class="btn green" data-a="startRoutine" data-id="${r.id}">${IC.play}Start workout</button></div>`;
  h += `<div class="sechead"><span>Exercises</span></div><div class="sec"><div class="group">`;
  h += r.items.map((exId, i) => {
    const e = EX(exId), p = P(exId), st = coachStatus(exId);
    const tail = "";
    return `<div class="row ind ${edit ? "swipe" : "tap"}" ${edit ? `data-drag="rt" data-di="${i}" data-sdel="removeItem" data-i="${i}" data-a="tplEx" data-id="${exId}"` : `data-a="openEx" data-id="${exId}"`} style="cursor:pointer">${thumb(e)}<div class="grow"><div class="t ell">${esc(e.name)}</div><div class="s">${p.sets} × ${p.min}–${p.max}${p.weight != null ? ` · ${fmtKg(p.weight)} kg` : ""}${edit && wuLabel(exId) ? ` · ${wuLabel(exId)}` : ""} ${st.kind === "up" ? `<span class="badge p">↑ ${fmtKg(nextWeight(p))} kg</span>` : ""}</div></div>${tail}${edit ? "" : IC.chev}</div>`;
  }).join("");
  h += row({ t: "Add exercises", a: "addToRoutine", cls: "link", lead: `<span class="ico" style="background:var(--green)">${IC.plus}</span>` });
  h += `</div><div class="secfoot">${edit ? "Tap an exercise to change its sets, reps, weight and warm-ups." : "Tap an exercise to set its sets, rep range and starting weight."} The coach uses the rep range to decide when you go heavier.</div></div>`;
  h += `<div class="sec"><div class="group">${row({ t: "Share this routine", a: "shareRoutine", cls: "link" })}${row({ t: "Rename routine", a: "renameRoutine", cls: "link" })}${row({ t: "Delete routine", a: "deleteRoutine", cls: "danger" })}</div></div>`;
  return h;
};

/* ---- Template exercise editor ---- */
function wuLabel(id) {
  const p = P(id), m = p.wuMode;
  if (m === "off") return "";
  const n = warmupSets(id, p.weight).length;
  return n ? `${n} warm-up${n === 1 ? "" : "s"}` : "";
}
function tplExSheet(id) {
  openSheet(() => {
    const e = EX(id), p = P(id), m = p.wuMode || (warmupSets(id, p.weight).length ? "auto" : "off"), bw = kindOf(id) === "bw";
    let h = `<div class="grab"></div><div class="sheethead"><span></span><div class="ttl ell" style="max-width:62%">${esc(e.name)}</div><button class="navbtn bold" data-a="closeSheet">Done</button></div>`;
    h += `<div class="sechead"><span>Working sets</span></div><div class="sec"><div class="group">
      ${row({ t: "Sets", tail: stepper("sets", id, p.sets) })}
      ${row({ t: "Min reps", tail: stepper("min", id, p.min) })}
      ${row({ t: "Max reps", tail: stepper("max", id, p.max) })}
      ${row({ t: bw ? "Extra weight" : "Weight", v: p.weight == null ? "Not set" : LD(id, p.weight), a: "editWeight", d: { id }, chev: 1 })}
      ${row({ t: "Rest between sets", v: fmtDur(p.rest * 1000), a: "editRest", d: { id }, chev: 1 })}
      ${(() => { const gg = weightGrid(id); return row({ t: "Weight steps", v: p.step ? `${fmtKg(p.step)} kg (this exercise)` : gg ? (gg.list ? "your kettlebells" : `${fmtKg(gg.step)} kg (my gym)`) : "any", a: "exStep", d: { id }, chev: 1 }); })()}
    </div><div class="secfoot">${(() => { const tr = restTier(id); return tr && tr[1] !== p.rest ? `Recommended rest for this exercise: ${fmtDur(tr[1] * 1000)}. ` : ""; })()}${p.sets} × ${p.min}–${p.max} reps. Once you hit ${p.max} reps on every set, the coach moves you up ${fmtKg(p.inc)} kg.</div></div>`;
    h += `<div class="sechead"><span>Warm-up sets</span></div><div class="seg">${[["auto", "Auto"], ["custom", "Custom"], ["off", "Off"]].map(([v, l]) => `<button class="${m === v ? "on" : ""}" data-a="wuMode" data-id="${esc(id)}" data-v="${v}">${l}</button>`).join("")}</div>`;
    if (m === "off") h += `<div class="sec"><div class="secfoot" style="padding-top:0">No warm-ups for this exercise.${!p.wuMode ? " By default only barbell lifts and weights of 40 kg+ get them — tap Auto to add calculated warm-ups here." : ""}</div></div>`;
    else if (m === "auto") {
      const ws = warmupSets(id, p.weight);
      h += `<div class="sec"><div class="group">${ws.length ? ws.map((s, i) => `<div class="row wurow"><span class="wun">W${i + 1}</span><div class="grow"><div class="t">${fmtKg(s.w)} kg × ${s.ph} reps</div></div><span class="v">${p.weight > 0 ? Math.round(s.w / p.weight * 100) + "%" : ""}</span></div>`).join("") : `<div class="empty" style="padding:18px 16px">${p.weight > 0 ? "Too light for warm-ups." : "Set a weight above to calculate warm-ups."}</div>`}</div><div class="secfoot">Calculated from your working weight (about 50% × 10, 75% × 5${p.weight >= 60 ? ", 85% × 2" : ""}) and updated automatically when the coach moves you heavier. Pick Custom to change them.</div></div>`;
    } else {
      const list = p.wuList || [];
      h += `<div class="sec"><div class="group">${list.map((x, i) => {
        const kg = x.pct != null && p.weight > 0 ? roundStep(p.weight * x.pct, id) : x.w;
        return `<div class="row wurow swipe" data-sdel="wuDel" data-id="${esc(id)}" data-n="${i}"><span class="wun">W${i + 1}</span><div class="grow"></div>
          <button class="pill" style="margin-right:8px;min-width:76px;justify-content:center" data-a="wuKg" data-id="${esc(id)}" data-n="${i}">${fmtKg(kg)} kg</button>
          <div class="stepper"><button data-a="wuReps" data-id="${esc(id)}" data-n="${i}" data-d="-1">−</button><span>${x.r} reps</span><button data-a="wuReps" data-id="${esc(id)}" data-n="${i}" data-d="1">+</button></div></div>`;
      }).join("")}${row({ t: "Add warm-up set", a: "wuAdd", d: { id }, cls: "link", lead: `<span class="ico" style="background:var(--green)">${IC.plus}</span>` })}</div>
      <div class="secfoot">${p.weight > 0 ? `Tap a weight to change it. Warm-ups are kept as a % of your ${fmtKg(p.weight)} kg working weight (${list.map(x => x.pct != null ? Math.round(x.pct * 100) + "%" : fmtKg(x.w) + " kg").join(", ")}), so they go up when the coach moves you heavier.` : "Set a working weight above so warm-ups can scale with it."}</div></div>`;
    }
    h += `<div class="sec" style="margin-top:8px"><button class="btn" data-a="closeSheet">Save</button></div><div class="secfoot center" style="margin-top:-6px">Changes are saved as you make them.</div>`;
    return h;
  });
}

/* ---- Library ---- */
let libQ = "", libM = "All";
function libList(pick) {
  const q = norm(libQ);
  let arr = [...LIB.values()].filter(e => (libM === "All" || (libM === "Mine" ? e.custom : e.muscle === libM)) && (!q || norm(e.name).includes(q) || norm(e.equipment).includes(q)));
  arr.sort((a, b) => (b.custom ? 1 : 0) - (a.custom ? 1 : 0) || (a.id.startsWith("b:") ? 0 : 1) - (b.id.startsWith("b:") ? 0 : 1) || a.name.localeCompare(b.name));
  const total = arr.length; arr = arr.slice(0, 150);
  if (!total) return `<div class="group"><div class="empty">No exercise found.<br>Create it yourself with the + button.</div></div>`;
  return `<div class="group">${arr.map(e => {
    const sel = pick && pick.has(e.id);
    return `<button class="row ind" data-a="${pick ? "pickEx" : "openEx"}" data-id="${esc(e.id)}">${thumb(e)}<div class="grow"><div class="t ell">${esc(e.name)}</div><div class="s">${esc(e.muscle)} · ${esc(e.equipment)} ${e.custom ? '<span class="badge b">Mine</span>' : ""}</div></div>${pick ? `<span class="chk" style="${sel ? "background:var(--blue);color:#fff" : ""}">${sel ? IC.check : ""}</span>` : IC.chev}</button>`;
  }).join("")}</div>${total > 150 ? `<div class="secfoot">Showing 150 of ${total} — search to narrow down.</div>` : ""}`;
}
function libControls() {
  return `<div class="search" data-tour="libsearch">${IC.search}<input id="libq" data-i="libSearch" placeholder="Search ${LIB.size} exercises" value="${esc(libQ)}" autocomplete="off"></div>
  <div class="chips">${["All", "Mine", ...MUSCLES.slice(1)].map(m => `<button class="pill ${m === libM ? "on" : ""}" data-a="libFilter" data-m="${m}">${m}</button>`).join("")}</div>`;
}
SCR.lib = () => nav("Exercises", { back: "Workouts", right: `<button class="navbtn" data-a="newExercise">${IC.plus}</button>` }) + `<div class="large">Exercises</div>${libControls()}<div class="sec" id="liblist">${libList()}</div>${fullLoaded || libDone ? "" : `<div class="secfoot center">Loading the full library with photos…</div>`}`;

/* ---- Exercise detail ---- */
function ytId(u) { const m = String(u || "").match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : null; }
function demoHTML(e) {
  const imgs = e.images || [];
  if (!imgs.length) return `<div class="demo" style="aspect-ratio:auto;height:120px"><div class="noimg">${libDone || e.custom ? "No photo for this one — use the video button below." : '<div class="spinner"></div>'}</div></div>`;
  return `<div class="demo" data-demo>${imgs.slice(0, 2).map((s, i) => `<img src="${esc(s)}" style="opacity:${i ? 0 : 1}" alt="${esc(e.name)} position ${i + 1}">`).join("")}<span class="lbl">${imgs.length > 1 ? "Start ⇄ finish position" : "Position"}</span></div>`;
}
function videoButtons(e) {
  const custom = S.exVideo[e.id];
  const yt = ytId(custom);
  return `${yt ? `<div class="vidframe"><iframe src="https://www.youtube-nocookie.com/embed/${yt}?playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>` : ""}
  <div class="sec" style="display:flex;gap:10px"><a class="btn" style="text-decoration:none" target="_blank" rel="noopener" href="${esc(custom && /^https:\/\//i.test(custom) ? custom : `https://www.youtube.com/results?search_query=${encodeURIComponent(e.name + " proper form short")}`)}">${IC.video}${custom ? "Open my video" : "Watch form video"}</a><button class="btn gray" style="width:auto;padding:0 16px" data-a="setVideo" data-id="${esc(e.id)}">${custom ? "Change" : "My link"}</button></div>`;
}
SCR.ex = ({ id }) => {
  const e = EX(id), p = P(id), st = coachStatus(id), hist = history(id);
  let h = nav(e.name, { back: "Back" });
  h += `<div class="large" style="font-size:28px">${esc(e.name)}</div><div class="subhead">${esc(e.muscle)} · ${esc(e.equipment)}${e.level ? " · " + cap(e.level) : ""}</div>`;
  h += `<div data-tour="demo">${demoHTML(e)}${videoButtons(e)}</div>`;
  if (exKind(e) === "cardio" || exKind(e) === "time") {
    h += altHistory(e);
    const how2 = e.instructions && e.instructions.length ? e.instructions : e.cues;
    if (how2 && how2.length) h += `<div class="sechead"><span>How to do it</span></div><div class="sec"><ol class="steps">${how2.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>`;
    h += `<div class="sechead"><span>My notes</span></div><div class="sec"><textarea class="note" data-i="exNote" data-id="${esc(id)}" placeholder="Incline 2%, speed 9…">${esc(S.exNotes[id] || "")}</textarea></div>`;
    if (e.custom) h += `<div class="sec"><div class="group">${row({ t: "Edit exercise", a: "editCustom", d: { id }, cls: "link" })}${row({ t: "Delete exercise", a: "deleteCustom", d: { id }, cls: "danger" })}</div></div>`;
    return h;
  }
  if (strengthOf(id)) h += `<div class="sec"><button class="card" style="width:100%;text-align:left;display:block" data-a="openStrength">${strengthRow(id)}</button></div>`;
  const cc = { up: "", build: "blue", stall: "orange", new: "blue" }[st.kind];
  h += `<div class="sec"><div class="coach ${cc}"><span class="cicon">${IC.spark}</span><div class="cbody"><b>Coach</b><br>${esc(st.text)}</div></div></div>`;
  h += `<div class="sechead"><span>My target</span></div><div class="sec" data-tour="target"><div class="group">
   ${row({ t: "Sets", tail: stepper("sets", id, p.sets) })}
   ${row({ t: "Min reps", tail: stepper("min", id, p.min) })}
   ${row({ t: "Max reps", tail: stepper("max", id, p.max) })}
   ${row({ t: kindOf(id) === "bw" ? "Extra weight (− = assisted)" : "Working weight", v: p.weight == null ? "Not set" : LD(id, p.weight), a: "editWeight", d: { id }, chev: 1 })}
   ${row({ t: "Weight increase", v: fmtKg(p.inc) + " kg", a: "editInc", d: { id }, chev: 1 })}
   ${row({ t: "Rest between sets", v: fmtDur(p.rest * 1000), a: "editRest", d: { id }, chev: 1 })}
  </div><div class="secfoot">Double progression: stay on the same weight until you hit ${p.max} reps on all ${p.sets} sets, then go up by ${fmtKg(p.inc)} kg and build from ${p.min} reps again.</div></div>`;
  if (hist.length) {
    const pts = hist.slice(-12).map(x => ({ x: fmtDay(x.date).replace(/^\w+ /, ""), y: r1(x.e1rm) }));
    const best = hist.reduce((a, x) => x.e1rm > a.e1rm ? x : a, hist[0]);
    const heaviest = hist.reduce((a, x) => x.best > a.best ? x : a, hist[0]);
    h += `<div class="sechead"><span>Progress · estimated 1-rep max</span></div><div class="sec"><div class="card">${lineChart(pts, "var(--c3)")}</div></div>`;
    h += `<div class="sec grid2"><div class="tile"><div class="tl" style="color:var(--yellow)">${IC.trophy}Heaviest</div><div class="tv">${fmtKg(heaviest.best)}<small>kg</small></div></div><div class="tile"><div class="tl" style="color:var(--indigo)">${IC.bolt}Est. 1RM</div><div class="tv">${fmtKg(r1(best.e1rm))}<small>kg</small></div></div></div>`;
  }
  const how = e.instructions && e.instructions.length ? e.instructions : e.cues;
  if (how && how.length) h += `<div class="sechead"><span>How to do it</span></div><div class="sec"><ol class="steps">${how.map(s => `<li>${esc(s)}</li>`).join("")}</ol></div>`;
  h += `<div class="sechead"><span>My notes</span></div><div class="sec"><textarea class="note" data-i="exNote" data-id="${esc(id)}" placeholder="Seat height 4, grip just outside the rings…">${esc(S.exNotes[id] || "")}</textarea></div>`;
  if (hist.length) h += `<div class="sechead"><span>History</span></div><div class="sec"><div class="group">${hist.slice(-10).reverse().map(x => row({ t: fmtDay(x.date), s: x.sets.map(s => `${fmtKg(+s.w)}×${s.r}`).join(" · ") })).join("")}</div></div>`;
  if (e.custom) h += `<div class="sec"><div class="group">${row({ t: "Edit exercise", a: "editCustom", d: { id }, cls: "link" })}${row({ t: "Delete exercise", a: "deleteCustom", d: { id }, cls: "danger" })}</div></div>`;
  return h;
};
const stepper = (field, id, val) => `<div class="stepper"><button data-a="step" data-f="${field}" data-id="${esc(id)}" data-d="-1">−</button><span>${val}</span><button data-a="step" data-f="${field}" data-id="${esc(id)}" data-d="1">+</button></div>`;

/* ---- history ---- */
SCR.historyList = () => {
  let h = nav("History", { back: "Workouts" }) + `<div class="large">History</div>`;
  if (!S.workouts.length) return h + `<div class="empty">Finished workouts show up here.</div>`;
  h += `<div class="sec"><div class="group">${row({ ico: "trophy", bg: "var(--yellow)", t: `${new Date().getFullYear()} recap`, s: "Days trained, time, heaviest day, favourite exercises", chev: 1, a: "openRecap" })}</div></div>`;
  const byMonth = {};
  [...S.workouts].reverse().forEach(w => { const k = w.date.slice(0, 7); (byMonth[k] = byMonth[k] || []).push(w); });
  Object.entries(byMonth).forEach(([k, ws]) => { const [y, m] = k.split("-"); h += `<div class="sechead"><span>${MONTHS[+m - 1]} ${y}</span><span>${ws.length}</span></div><div class="sec"><div class="group">${ws.map(wRow).join("")}</div></div>`; });
  return h;
};
SCR.workout = ({ id }) => {
  const w = S.workouts.find(x => x.id === id); if (!w) return nav("", { back: "Back" });
  const vol = wVol(w);
  let h = nav(w.name, { back: "Back" }) + `<div class="large ell">${esc(w.name)}</div><div class="subhead">${fmtDay(w.date)} · ${new Date(w.start).toTimeString().slice(0, 5)}</div>`;
  const ups = w.exercises.filter(e => { const p = S.prog[e.exId]; return p && p.ready; }).length;
  h += `<div class="sec"><button class="btn green" data-a="redoWorkout" data-id="${w.id}">${IC.play}Redo this workout</button><button class="btn gray mt" data-a="shareWk" data-id="${w.id}">Share workout card</button><div class="secfoot">Starts a new live workout with the same exercises and your last weights filled in${ups ? ` — the coach has <b>${ups} weight increase${ups > 1 ? "s" : ""}</b> waiting for you` : ""}.</div></div>`;
  h += `<div class="sec grid2"><div class="tile"><div class="tl" style="color:var(--teal)">${IC.clock}Duration</div><div class="tv">${Math.round((w.end - w.start) / 60000)}<small>min</small></div></div><div class="tile"><div class="tl" style="color:var(--orange)">${IC.flame}Energy</div><div class="tv">${w.kcal || 0}<small>kcal</small></div></div><div class="tile"><div class="tl" style="color:var(--blue)">${IC.dumbbell}Volume</div><div class="tv">${fmtN(vol)}<small>kg</small></div></div><div class="tile"><div class="tl" style="color:var(--yellow)">${IC.trophy}Records</div><div class="tv">${w.prs || 0}<small>PR</small></div></div></div>`;
  h += recapHTML(w);
  w.exercises.forEach(e => { const done = e.sets.filter(s => s.done); if (!done.length) return; h += `<div class="sechead"><span>${esc(EX(e.exId).name)}</span></div><div class="sec"><div class="group">${(() => { let n = 0; return done.map(s => row({ t: s.wu ? `<span class="muted">Warm-up</span>` : `Set ${++n}`, v: s.min != null ? `${fmtN(s.min)} min${+s.km ? ` · ${s.km} km` : ""}` : s.sec != null ? `${s.sec} s` : kindOf(e.exId) === "bw" ? `${LD(e.exId, s.w).replace(" (assisted)", "")} × ${s.r}` : `${fmtKg(+s.w)} kg × ${s.r}` })).join(""); })()}${e.note ? row({ t: `<span class="muted">${esc(e.note)}</span>` }) : ""}</div></div>`; });
  if (w.note) h += `<div class="sechead"><span>Note</span></div><div class="sec"><div class="card">${esc(w.note)}</div></div>`;
  h += `<div class="secfoot">To delete this workout, swipe it left in your history. Deleting doesn't undo coach decisions already made.</div>`;
  return h;
};

/* ---- Food ---- */
let foodDay = dkey();
const MEALS = [["breakfast", "Breakfast"], ["morning", "Morning snack"], ["lunch", "Lunch"], ["pretrain", "Pre-training"], ["dinner", "Dinner"], ["snack", "Snacks"]];
// the same food logged more than once in a meal is one line with ×2, ×3… and the total; swiping or tapping it changes the last one
function foodGroups(list) {
  const by = new Map();
  list.forEach(i => { const cf = S.customFoods.find(x => x.piece && x.name === i.name), pc = i.piece || (cf && cf.serving) || 0; const k = JSON.stringify([i.name, pc ? 0 : +i.grams, i.kcal100, i.p100, i.c100, i.f100, i.unit, i.mealId, i.parts]), n = pc ? Math.max(1, Math.round(i.grams / pc)) : 1, g = by.get(k); if (g) { g.n += n; g.grams += +i.grams || 0; g.id = i.id; } else by.set(k, { ...i, grams: +i.grams || 0, n }); });
  return [...by.values()].map(g => ({ ...g, title: g.n > 1 ? `<span class="tx"><span class="ell">${esc(g.name)}</span><b>×${g.n}</b></span>` : esc(g.name) }));
}
const mealNow = () => { const d = new Date(), h = d.getHours() + d.getMinutes() / 60; return h < 9.5 ? "breakfast" : h < 11.5 ? "morning" : h < 14.5 ? "lunch" : h < 18 ? "pretrain" : h < 22 ? "dinner" : "snack"; };
SCR.foodHome = () => {
  const items = S.meals[foodDay] || [], t = dayFood(foodDay), g = S.settings;
  const G = goalsFor(foodDay), left = Math.round(G.kcal - t.kcal);
  let h = nav("Food", { right: tabShown("gym") ? "" : gearBtn() }) + `<div class="large">Food</div>`;
  h += "<!--b:nudge-->"; if (foodDay === dkey()) h += mealNudge();
  h += `<!--b:day--><div class="daynav"><button data-a="foodDay" data-d="-1">${IC.prev}</button><div class="dl">${fmtDay(foodDay)}</div><button data-a="foodDay" data-d="1" ${foodDay >= addDays(dkey(), 1) ? 'style="opacity:.3;pointer-events:none"' : ""}>${IC.next}</button></div>`;
  const kcalPct = G.cheat ? 1 : t.kcal / G.kcal;
  h += `<!--b:calories--><div class="sec" data-tour="foodring"><div class="card"><div style="display:flex;align-items:center;gap:16px"><svg width="104" height="104" viewBox="0 0 104 104">${ring(52, 44, 12, kcalPct, "var(--c1)")}<text x="52" y="50" text-anchor="middle" font-size="22" font-weight="700" fill="var(--text)">${fmtN(t.kcal)}</text><text x="52" y="67" text-anchor="middle" font-size="11" fill="var(--sub)">kcal eaten</text></svg>
   ${G.cheat ? `<div style="flex:1"><div class="muted" style="font-size:13px;font-weight:600">CHEAT DAY</div><div style="font-size:30px;font-weight:700">🍕 Enjoy</div><div class="muted" style="font-size:13px">No calorie goal today · back on plan tomorrow</div></div>` : `<div style="flex:1"><div class="muted" style="font-size:13px;font-weight:600">${left >= 0 ? "LEFT TODAY" : "OVER GOAL"}</div><div style="font-size:30px;font-weight:700;color:${left >= 0 ? "var(--text)" : "var(--orange)"}">${fmtN(Math.abs(left))}<small style="font-size:15px;color:var(--sub)"> kcal</small></div><div class="muted" style="font-size:13px">Goal ${fmtN(G.kcal)} kcal${G.rest && G.drop ? ` · rest day −${G.drop}` : ""}</div></div>`}</div>
   <div class="macro">${[["Protein", t.p, G.protein, "var(--c1)"], ["Carbs", t.c, G.carbs, "var(--c2)"], ["Fat", t.f, G.fat, "var(--c3)"]].map(([n, v, goal, c]) => `<div><div class="ml"><span>${n}</span><span>${Math.round(v)}/${goal} g</span></div><div class="mb"><i style="width:${Math.min(100, v / goal * 100)}%;background:${c}"></i></div></div>`).join("")}</div></div></div>`;
  h += "<!--b:water-->" + waterCard(foodDay);
  h += `<!--b:addfood--><div class="sec"><div class="group">${row({ ico: "plus", bg: "var(--red)", t: "Add food", s: "Search, scan or pick a recent food", chev: 1, a: "addFood", d: { meal: "" } })}</div></div><!--b:myfoods--><div class="sec"><div class="group">${row({ ico: "book", bg: "var(--indigo)", t: "My foods & meals", s: `${S.customFoods.length} food${S.customFoods.length === 1 ? "" : "s"} · ${(S.savedMeals || []).length} meal${(S.savedMeals || []).length === 1 ? "" : "s"}`, a: "openMyFoods", chev: 1 })}</div></div>`;
  h += `<!--b:shop--><div class="sec"><div class="group">${row({ ico: "list", bg: "var(--green)", t: "Shopping list", s: (() => { const n = shopItems().length; return n ? `${n} item${n > 1 ? "s" : ""} for this week` : "Build it from your saved meals"; })(), chev: 1, a: "openShop" })}</div></div>`;
  const tip = proteinTip(foodDay);
  h += "<!--b:tip-->"; if (tip) h += `<div class="sec"><div class="coach blue"><span class="cicon">${IC.bolt}</span><div class="cbody"><b>${tip.left} g protein left today</b><br>${tip.grams} g of ${esc(tip.food.name.toLowerCase())} would do it (${fmtN(tip.food.kcal100 * tip.grams / 100)} kcal).<div class="cact"><button data-a="addTip">Add it to ${MEALS.find(m => m[0] === mealNow())[1].toLowerCase()}</button></div></div></div></div>`;
  h += "<!--b:suggest-->" + suggestCard();
  h += `<!--b:scan--><div class="sec" data-tour="scan"><button class="scanbtn" data-a="scan"><span class="si">${IC.camera}</span><span><b>Scan your meal</b><span>Snap a photo — AI finds the foods, you add grams</span></span></button></div>`;
  h += "<!--b:saved-->" + routineCard();
  h += "<!--b:meals-->";
  MEALS.forEach(([k, label]) => {
    const list = items.filter(i => i.meal === k);
    const kc = list.reduce((a, i) => a + i.kcal100 * (+i.grams || 0) / 100, 0);
    h += `<div class="sechead"><span>${label}</span><span style="display:flex;align-items:center;gap:10px">${list.length ? fmtN(kc) + " kcal" : ""}<button class="mealmore" data-a="mealMenu" data-meal="${k}" aria-label="Copy options">•••</button></span></div><div class="sec"><div class="group">`;
    h += foodGroups(list).map(i => i.mealId || i.parts ? row({ t: i.title, lead: foodThumb((() => { const sm = (S.savedMeals || []).find(m => m.id === i.mealId); return sm ? { photo: sm.photo || i.photo, emoji: mealEmoji(sm), name: i.name } : { photo: i.photo, emoji: (i.parts || []).map(foodEmoji).find(Boolean), name: i.name }; })(), 36), s: `${esc((i.parts || []).map(p => p.name.split(",")[0]).join(", ")).slice(0, 80)} · P ${Math.round(i.p100 * i.grams / 100)} · C ${Math.round(i.c100 * i.grams / 100)} · F ${Math.round(i.f100 * i.grams / 100)}`, v: fmtN(i.kcal100 * i.grams / 100), a: "editFood", d: { id: i.id }, sdel: "delFood" }) : row({ t: i.title, lead: foodThumb((() => { const db = S.customFoods.find(x => x.name === i.name); return db ? db : i; })(), 36), s: `${fmtAmt(i.grams)} ${unitOf(i)} · P ${Math.round(i.p100 * i.grams / 100)} · C ${Math.round(i.c100 * i.grams / 100)} · F ${Math.round(i.f100 * i.grams / 100)}`, v: fmtN(i.kcal100 * i.grams / 100), a: "editFood", d: { id: i.id }, sdel: "delFood" })).join("");
    // suggestions vanish once anything is logged for that meal
    const hid = (S.sugHide || {})[foodDay] || [];
    const sug = list.some(i => !i.piece) || isCheatDay(foodDay) || hid.includes("slot:" + k) ? [] : routineMeals().filter(m => menuOf(m) === dayMenu(foodDay).id && m.slot === k && !mealLoggedOn(m, foodDay) && !hid.includes(m.id));
    h += sug.map(m => { const t = mealTotals(m), sv = Math.max(1, +m.servings || 1); return `<div class="row ind sugrow" data-a="routineTap" data-id="${m.id}" style="cursor:pointer">${foodThumb(m, 36)}<div class="grow"><div class="t ell">${esc(m.name)}</div><div class="s ell">Suggested · ${fmtN(t.k / sv)} kcal · P ${Math.round(t.p / sv)}${m.items.some(i => i.flex) ? " · 🥦 pick veg" : ""}</div></div><button class="addchip" data-a="routineAdd" data-id="${m.id}">Add</button><button class="sugx" data-a="sugHide" data-id="${m.id}" aria-label="Hide for today">✕</button></div>`; }).join("");
    h += `<div class="row addrow"><button class="link" data-a="addFood" data-meal="${k}">${IC.plus} Food</button>${(S.savedMeals || []).length ? `<button class="link" data-a="pickMyMeal" data-meal="${k}">${IC.list} My meals</button>` : ""}</div>` + (list.length > 1 ? row({ t: "Save this meal for next time", a: "saveMeal", d: { meal: k }, cls: "link" }) : "") + `</div></div>`;
  });
  h += `<div class="sec"><div class="group">${row({ t: "Copy a whole day…", a: "copyDayMenu", cls: "link" })}${foodDay !== dkey() && items.length ? row({ t: `Copy ${fmtDay(foodDay).toLowerCase()} to today`, a: "copyDay", d: { from: foodDay, to: dkey() }, cls: "link" }) : ""}</div></div>`;
  h += `<!--b:_end--><div class="sec"><div class="secfoot center"><button class="linkbtn" data-a="editPage" data-t="food">Edit this page</button></div></div>`;
  return applyLayout("food", h);
};

/* ---- Summary ---- */
let sumDay = dkey();
SCR.sumHome = () => {
  const g = S.settings, d = dayData(sumDay), now = new Date();
  let h = nav("Summary", { left: verChip(), right: watchBtn() + syncBtn() + `<button class="navbtn pfbtn" data-a="openBadges" aria-label="Profile">${helmet()}</button><button class="navbtn" data-a="openSettings" aria-label="Settings">${IC.gear}</button>` });
  h += `<div class="large">Summary</div><div class="subhead">${fmtDay(sumDay)}${d.watch ? " · ⌚ watch data" : ""}</div>`;
  const sel = parseKey(sumDay), monday = addDays(sumDay, -((sel.getDay() + 6) % 7));
  h += "<!--b:watchwarn-->" + watchCard() + "<!--b:backup-->" + syncCard();
  h += "<!--b:recovery-->" + recoveryCard(sumDay);
  // a carousel of days: scroll sideways like a list (fast swipe = many days), tap a day to open it
  const stripDays = Array.from({ length: 183 }, (_, i) => addDays(dkey(), i - 182));
  h += `<!--b:week--><div class="weekstrip daystrip" data-tour="week">${stripDays.map(k => { const dd = dayFood(k), dt = parseKey(k); return `<button class="${k === sumDay ? "on" : ""}${dt.getDay() === 1 ? " mon" : ""}" data-a="sumDay" data-k="${k}"><span class="wd">${"SMTWTFS"[dt.getDay()]}</span>${miniRing(dd.kcal / g.kcalGoal)}<span style="font-size:11px;color:var(--sub)">${dt.getDate() === 1 ? MONTHS[dt.getMonth()] : dt.getDate()}</span></button>`; }).join("")}</div>`;
  const GD = goalsFor(sumDay);
  h += `<!--b:rings--><div class="sec" data-tour="rings"><div class="card" style="padding:0"><div class="ringbox">${rings3(d.food.kcal / GD.kcal, d.active / g.activeGoal, (d.steps || 0) / g.stepGoal)}
   <div class="ringlegend"><div><div class="rl1" style="color:var(--c1)">Eaten</div><div class="rl2">${fmtN(d.food.kcal)}<small>/${fmtN(GD.kcal)} kcal</small></div></div>
   <div><div class="rl1" style="color:var(--l2)">Active burn</div><div class="rl2">${fmtN(d.active)}<small>/${fmtN(g.activeGoal)} kcal</small></div></div>
   <div><div class="rl1" style="color:var(--l3)">Steps</div><div class="rl2">${d.steps == null ? "–" : fmtN(d.steps)}<small>/${fmtN(g.stepGoal)}</small></div></div></div></div></div></div>`;
  h += "<!--b:report-->" + reportCard();
  const v = verdict(d);
  h += "<!--b:verdict-->"; if (v) h += `<div class="sec"><div class="coach ${v.cls}"><span class="cicon">${IC.spark}</span><div class="cbody"><b>${esc(v.t)}</b><br>${esc(v.m)}</div></div></div>`;
  const bal = Math.round(d.balance);
  h += `<!--b:tiles-->` + applyLayout("sumTiles", `<div class="sec grid2">
   <!--t:eaten--><div class="tile"><div class="tl" style="color:var(--pink)">${IC.fork.replace('viewBox="0 0 28 26"', 'viewBox="0 0 28 26" width="16" height="16"')}Eaten</div><div><div class="tv">${fmtN(d.food.kcal)}<small>kcal</small></div><div class="ts">P ${Math.round(d.food.p)} · C ${Math.round(d.food.c)} · F ${Math.round(d.food.f)} g</div></div></div>
   <!--t:burned--><div class="tile" data-a="burnedInfo" style="cursor:pointer"><div class="tl" style="color:var(--orange)">${IC.flame}Burned</div><div><div class="tv">${fmtN(d.burned)}<small>kcal</small></div><div class="ts">${fmtN(d.resting)} resting + ${fmtN(d.active)} active${d.watch ? "" : " (est.)"}</div></div></div>
   <!--t:balance--><div class="tile"><div class="tl" style="color:${v ? (v.cls === "green" ? "var(--green)" : "var(--orange)") : "var(--sub)"}">${IC.scale}Balance</div><div><div class="tv">${d.logged ? (bal > 0 ? "+" : "") + fmtN(bal) : "–"}<small>kcal</small></div><div class="ts">${d.logged ? (bal >= 0 ? "surplus" : "deficit") : "no food logged"}</div></div></div>
   <!--t:steps--><div class="tile"><div class="tl" style="color:var(--teal)">${IC.walk}Steps</div><div><div class="tv">${d.steps == null ? "–" : fmtN(d.steps)}</div><div class="ts">${d.steps == null ? "no watch data yet" : Math.round(d.steps / g.stepGoal * 100) + "% of goal"}</div></div></div>
   <!--t:sleep--><div class="tile" data-a="sleepInfo" style="cursor:pointer"><div class="tl" style="color:var(--indigo)">🌙 Sleep</div><div><div class="tv">${d.h && d.h.sleep != null ? `${Math.floor(d.h.sleep)}<small>h</small> ${Math.round((d.h.sleep % 1) * 60)}<small>min</small>` : "–"}</div><div class="ts">${d.h && d.h.sleep != null ? (d.h.deep != null || d.h.rem != null ? `deep ${fmtHm(d.h.deep)} · REM ${fmtHm(d.h.rem)}` : sleepWord(d.h.sleep)) : "no sleep data yet"}</div></div></div>
   <!--t:training--><div class="tile"><div class="tl" style="color:var(--blue)">${IC.dumbbell.replace('viewBox="0 0 28 26"', 'viewBox="0 0 28 26" width="16" height="16"')}Training</div><div><div class="tv">${Math.round(d.trainMin)}<small>min</small></div><div class="ts">${d.ws.length ? `${d.ws.length} workout · ~${d.trainKcal} kcal` : "rest day"}</div></div></div>
   <!--t:water--><div class="tile"><div class="tl" style="color:var(--water)">💧 Water</div><div><div class="tv">${r1(waterTotal(sumDay) / 1000)}<small>/${r1((g.waterGoal || 2500) / 1000)} L</small></div><div class="ts">${((S.water || {})[sumDay] || 0) >= (g.waterGoal || 2500) ? "goal reached ✓" : "log it on the Food tab"}</div></div></div>
   <!--t:weight--><div class="tile"><div class="tl" style="color:var(--green)">${IC.scale}Weight</div><div><div class="tv">${(() => { const b = Object.entries(S.body).sort().pop(); return b ? fmtKg(b[1]) : "–"; })()}<small>kg</small></div><div class="ts">${Object.keys(S.body).length ? "latest entry" : "tap Log weight below"}</div></div></div>
   <!--t:protein--><div class="tile"><div class="tl" style="color:var(--purple)">${IC.bolt}Protein</div><div><div class="tv">${Math.round(d.food.p)}<small>/${GD.protein} g</small></div><div class="ts">${d.food.p >= g.proteinGoal ? "goal reached ✓" : Math.round(g.proteinGoal - d.food.p) + " g to go"}</div></div></div><!--t:_end--></div>`, "t");
  // week chart
  const week = Array.from({ length: 7 }, (_, i) => dayData(addDays(monday, i)));
  h += `<!--b:chart--><div class="sechead"><span>This week · eaten vs burned</span></div><div class="sec"><div class="card">${weekChart(week)}</div></div>`;
  // 7-day averages
  const last7 = Array.from({ length: 7 }, (_, i) => dayData(addDays(dkey(), -i))).filter(x => x.logged || x.watch);
  const avg = f => last7.length ? last7.reduce((a, x) => a + f(x), 0) / last7.length : 0;
  const logged7 = last7.filter(x => x.logged), avgEat = logged7.length ? logged7.reduce((a, x) => a + x.food.kcal, 0) / logged7.length : 0;
  const stepsDays = last7.filter(x => x.steps != null), avgSteps = stepsDays.length ? stepsDays.reduce((a, x) => a + x.steps, 0) / stepsDays.length : null;
  const wk7 = S.workouts.filter(w => w.date > addDays(dkey(), -7));
  const best = logged7.filter(x => { const v = verdict(x); return v && v.cls === "green"; }).length;
  h += `<!--b:last7--><div class="sechead"><span>Last 7 days</span></div><div class="sec"><div class="group">
   ${row({ ico: "fork", bg: "var(--pink)", t: "Average eaten", v: logged7.length ? fmtN(avgEat) + " kcal" : "–" })}
   ${row({ ico: "flame", bg: "var(--orange)", t: "Average burned", v: last7.length ? fmtN(avg(x => x.burned)) + " kcal" : "–" })}
   ${row({ ico: "scale", bg: "var(--green)", t: "Average balance", v: logged7.length ? (() => { const b = Math.round(logged7.reduce((a, x) => a + x.balance, 0) / logged7.length); return (b > 0 ? "+" : "") + fmtN(b) + " kcal"; })() : "–" })}
   ${row({ ico: "walk", bg: "var(--teal)", t: "Average steps", v: avgSteps == null ? "–" : fmtN(avgSteps) })}
   ${row({ ico: "dumbbell", bg: "var(--blue)", t: "Workouts", v: String(wk7.length) })}
   ${row({ ico: "spark", bg: "var(--purple)", t: "On-target days", v: `${best} / ${logged7.length || 0}` })}
  </div></div>`;
  // body weight
  const bw = Object.entries(S.body).sort((a, b) => a[0] < b[0] ? -1 : 1);
  h += `<!--b:links--><div class="sec"><div class="group">${row({ ico: "spark", bg: "var(--purple)", t: "Weekly reports", s: "How each week went", chev: 1, a: "openReports" })}${row({ ico: "scale", bg: "var(--teal)", t: "Measurements & photos", s: "Optional", chev: 1, a: "openBody" })}</div></div><!--b:bodyweight--><div class="sechead"><span>Body weight</span><button data-a="logWeight">Log weight</button></div><div class="sec"><div class="card">${bw.length ? `<div style="display:flex;justify-content:space-between;align-items:baseline"><div style="font-size:28px;font-weight:700">${fmtKg(bw[bw.length - 1][1])}<small style="font-size:15px;color:var(--sub)"> kg</small></div><div class="muted" style="font-size:13px">${fmtDay(bw[bw.length - 1][0])}${bw.length > 1 ? ` · ${(() => { const dlt = r1(bw[bw.length - 1][1] - bw[0][1]); return (dlt > 0 ? "+" : "") + dlt; })()} kg since ${fmtDay(bw[0][0])}` : ""}</div></div>${lineChart(bw.slice(-30).map(([k, v]) => ({ x: fmtDay(k).replace(/^\w+ /, ""), y: v })), "#34c759")}` : `<div class="muted" style="font-size:15px">Log your weight once a week, same time of day, to see your trend.</div>`}</div></div>`;
  // watch
  const sync = g.gistId ? (g.lastSync ? `Last sync ${new Date(g.lastSync).toLocaleString("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit" })}` : "Not synced yet") : "Not set up";
  h += `<!--b:watch--><div class="sechead"><span>Amazfit watch</span></div><div class="sec" data-tour="watch"><div class="group">${row({ ico: "watch", bg: "#000", t: "Watch sync", s: sync, chev: 1, a: g.gistId ? "syncNow" : "openGuide" })}${row({ t: `${S.health[sumDay] ? "Change" : "Enter"} steps & calories for ${fmtDay(sumDay).toLowerCase()}`, a: "manualHealth", cls: "link" })}</div><div class="secfoot">Steps and calories come from Zepp → Apple Health → an automatic iPhone Shortcut each night.</div></div>`;
  h += `<!--b:_end--><div class="sec"><div class="secfoot center"><button class="linkbtn" data-a="editPage" data-t="sum">Edit this page</button></div></div>`;
  return applyLayout("sum", h);
};
function weekChart(days) {
  const W = 340, H = 170, pl = 8, pr = 8, pt = 10, pb = 26;
  const mx = Math.max(S.settings.kcalGoal, ...days.map(d => Math.max(d.food.kcal, d.logged || d.watch ? d.burned : 0))) * 1.1;
  const bw = (W - pl - pr) / 7, Y = v => pt + (1 - v / mx) * (H - pt - pb);
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}">`;
  s += `<line x1="${pl}" x2="${W - pr}" y1="${Y(S.settings.kcalGoal)}" y2="${Y(S.settings.kcalGoal)}" stroke="var(--c1)" stroke-opacity=".5" stroke-dasharray="4 4"/>`;
  days.forEach((d, i) => {
    const x = pl + i * bw, w = bw * .3, today = d.k === dkey();
    if (d.logged) s += `<rect x="${x + bw * .17}" y="${Y(d.food.kcal)}" width="${w}" height="${H - pb - Y(d.food.kcal)}" rx="3" fill="var(--c1)"/>`;
    if (d.logged || d.watch || d.ws.length) s += `<rect x="${x + bw * .53}" y="${Y(d.burned)}" width="${w}" height="${H - pb - Y(d.burned)}" rx="3" fill="var(--c2)"/>`;
    const v = verdict(d);
    if (v) s += `<circle cx="${x + bw / 2}" cy="${H - pb + 6}" r="2.5" fill="${v.cls === "green" ? "var(--green)" : "var(--c2)"}"/>`;
    s += `<text x="${x + bw / 2}" y="${H - 4}" text-anchor="middle" font-size="11" font-weight="${today ? 700 : 500}" fill="${today ? "var(--blue)" : "var(--sub)"}">${DAYS[parseKey(d.k).getDay()]}</text>`;
  });
  return s + `</svg><div class="legend"><span><i style="background:var(--c1)"></i>Eaten</span><span><i style="background:var(--c2)"></i>Burned</span><span><i style="background:var(--green);border-radius:50%"></i>On target</span><span style="color:var(--c1)">- - goal</span></div>`;
}

/* ---- Settings ---- */
SCR.settings = () => {
  const g = S.settings, sec = secrets();
  const inp = (k, v, mode = "decimal", unit = "") => `<input class="inl" data-c="setting" data-k="${k}" inputmode="${mode}" value="${esc(v)}">${unit ? `<span class="v" style="margin-left:-6px">${unit}</span>` : ""}`;
  let h = nav("Settings", { back: tab === "sum" ? tabName("sum") : "Back" }) + `<div class="large">Settings</div>`;
  const th = g.theme || "auto", np = canNotify() ? Notification.permission : "unsupported";
  h += `${skinDef() ? "" : `<div class="sechead"><span>Appearance</span></div><div class="seg">${[["auto", "Automatic"], ["light", "Light"], ["dark", "Dark"]].map(([k, l]) => `<button class="${th === k ? "on" : ""}" data-a="setTheme" data-k="${k}">${l}</button>`).join("")}</div>`}
   ${colourSection(g)}
   <div class="sec"><div class="group">${row({ t: "Animations", v: g.motion === false ? "Off" : "", a: "motionSheet", chev: 1 })}</div></div>
   <div class="sechead"><span>Skin</span></div><div class="sec"><div class="group">${row({ t: "App skin", s: (SKINS.find(x => x[0] === skinId()) || SKINS[0])[1], a: "skinSheet", chev: true })}</div><div class="secfoot">Switch the whole look \u2014 your workouts, food and settings stay the same.</div></div>`;
  { const ord = tabOrder(), vis = ord.filter(tabShown).length;
    h += `<div class="sechead"><span>Tab bar</span></div><div class="sec"><div class="group">${ord.map((k, i) => `<div class="row ${tabShown(k) ? "" : "dimrow"}" data-drag="tab" data-di="${i}"><span class="grip" data-grip>≡</span><div class="grow"><input class="inl" style="text-align:left;width:100%;color:var(--text)" data-c="tabName" data-k="${k}" value="${esc(tabName(k))}" placeholder="${esc(TABS.find(x => x[0] === k)[1])}" maxlength="14"></div>${sw(tabShown(k), "tabToggle", { k }, tabShown(k) && vis <= 1)}</div>`).join("")}</div><div class="secfoot">Tap a name to rename it, hold ≡ and drag to reorder. At least one tab stays on. If you hide Summary, Settings moves to a ⚙︎ button at the top of your first tab.</div></div>`; }
  h += `<div class="sechead"><span>Rest timer</span></div><div class="sec"><div class="group">${row({ t: "Adapt rest to effort", s: "+30 s after a failure set or 0 reps left, −15 s with 3+ left", tail: `<button class="switch ${g.smartRest !== false ? "on" : ""}" data-a="toggleSmartRest"><i></i></button>` })}${row({ t: "Apply recommended rest times", s: "3:00 heavy · 2:00 compound · 1:15 isolation · 1:00 core", a: "reapplyRest", cls: "link" })}</div><div class="secfoot">Drop sets start straight away with no rest. You can still change any exercise's rest in its template.</div></div>`;
  h += `<div class="sechead"><span>Notifications</span></div><div class="sec"><div class="group">${row({ t: "Rest timer alerts", s: np === "granted" ? "Allowed" : np === "denied" ? "Blocked — allow in iPhone Settings → Notifications → Coach" : np === "unsupported" ? "Add Coach to your Home Screen to use these" : "You'll be asked the first time a rest starts", tail: `<button class="switch ${g.restNotif !== false ? "on" : ""}" data-a="toggleRestNotif"><i></i></button>` })}</div><div class="secfoot">Pops up when a rest ends while you're in another app. iPhone pauses web apps soon after the screen locks, so with a locked phone the alert can come late — the beep and voice play as soon as you open Coach. For training-day alerts, use Weekly plan → Add reminders to Calendar.</div></div>`;
  h += `<div class="sechead"><span>Profile & goals</span></div><div class="sec"><div class="group">
   ${row({ t: "Name", tail: `<input class="inl" data-c="setting" data-k="name" value="${esc(g.name)}" placeholder="Optional">` })}
   ${row({ t: "Body weight", tail: inp("bodyWeight", g.bodyWeight, "decimal", "kg") })}
   </div></div><div class="seg">${[["build", "Build muscle"], ["maintain", "Maintain"], ["lose", "Lose fat"]].map(([k, l]) => `<button class="${g.goal === k ? "on" : ""}" data-a="setGoal" data-k="${k}">${l}</button>`).join("")}</div>
   <div class="sec"><div class="group">
   ${row({ t: "Daily calories", tail: inp("kcalGoal", g.kcalGoal, "numeric", "kcal") })}
   ${row({ t: "Recalculate my calorie goal", s: "From your body weight, burn and your planned meals", a: "recalcGoal", cls: "link" })}
   ${row({ t: "Protein", tail: inp("proteinGoal", g.proteinGoal, "numeric", "g") })}
   ${row({ t: "Rest days: eat less", s: `${fmtN(g.kcalGoal - (+(g.restDrop ?? 300)))} kcal on No gym days (fewer carbs, same protein)`, tail: inp("restDrop", g.restDrop ?? 300, "numeric", "kcal") })}
   ${row({ t: "Cheat day", s: "No calorie goal, no meal reminders, not planned in the shopping list", v: cheatDow() < 0 ? "None" : DAYNAMES[cheatDow()], a: "pickCheat" })}
   ${row({ t: "Steps", tail: inp("stepGoal", g.stepGoal, "numeric") })}
   ${row({ t: "Active burn", tail: inp("activeGoal", g.activeGoal, "numeric", "kcal") })}
   ${row({ t: "Water", tail: inp("waterGoal", g.waterGoal || 2500, "numeric", "ml") })}
   ${row({ t: "Resting burn (no watch)", tail: inp("restingEst", g.restingEst, "numeric", "kcal") })}
   </div><div class="secfoot">For muscle growth a good start is about 1.6–2.2 g protein per kg body weight (${Math.round(g.bodyWeight * 1.6)}–${Math.round(g.bodyWeight * 2.2)} g for you) and a small surplus of +150 to +500 kcal.</div></div>`;
  h += `<div class="sechead"><span>Coach</span></div><div class="sec"><div class="group">
   ${row({ t: "Top-range sessions before going up", tail: `<div class="seg" style="margin:0;width:110px">${[1, 2].map(n => `<button class="${g.topSessions === n ? "on" : ""}" data-a="setTop" data-n="${n}">${n}</button>`).join("")}</div>` })}
   ${row({ t: "Default rest", tail: inp("defaultRest", g.defaultRest, "numeric", "sec") })}
   ${row({ t: "Automatic warm-up sets", tail: `<div class="seg" style="margin:0;width:110px">${[[true, "On"], [false, "Off"]].map(([v, l]) => `<button class="${!!g.warmups === v ? "on" : ""}" data-a="setWarm" data-v="${v ? 1 : 0}">${l}</button>`).join("")}</div>` })}
   ${row({ t: "Weights", s: "Plates, dumbbells and every machine", a: "openWeights", chev: 1 })}
   ${row({ t: "Workout sounds", s: "Voice reads rest & next set · Beep only · Silent", tail: `<div class="seg" style="margin:0;width:170px">${[["voice", "Voice"], ["beep", "Beep"], ["off", "Off"]].map(([v, l]) => `<button class="${soundMode() === v ? "on" : ""}" data-a="setSound" data-v="${v}">${l}</button>`).join("")}</div>` })}${row({ t: "Keep screen on during workouts", s: "Stops the screen going dark so beeps and voice keep playing", tail: `<button class="switch ${S.settings.keepAwake !== false ? "on" : ""}" data-a="toggleKeepAwake"><i></i></button>` })}
   ${row({ t: "Strength standards", tail: `<div class="seg" style="margin:0;width:150px">${[["m", "Men"], ["f", "Women"]].map(([v, l]) => `<button class="${(g.sex || "m") === v ? "on" : ""}" data-a="setSex" data-v="${v}">${l}</button>`).join("")}</div>` })}
   ${row({ t: "Lighter week every", tail: `<div class="seg" style="margin:0;width:160px">${[[0, "Off"], [6, "6 wk"], [8, "8 wk"]].map(([v, l]) => `<button class="${(+g.deloadEvery || 0) === v ? "on" : ""}" data-a="setDeload" data-v="${v}">${l}</button>`).join("")}</div>` })}
  </div><div class="secfoot">With 2, you must hit the top of your rep range in two sessions in a row before the coach moves you up — safer, a bit slower.</div></div>`;
  const prov = sec.aiProvider || "anthropic";
  h += `<div class="sechead"><span>AI food scan</span></div><div class="seg">${[["anthropic", "Claude"], ["openai", "OpenAI"]].map(([k, l]) => `<button class="${prov === k ? "on" : ""}" data-a="setProv" data-k="${k}">${l}</button>`).join("")}</div><div class="sec" data-tour="ai"><div class="group">
   ${row({ t: "API key", tail: `<input class="inl" style="width:170px" type="password" data-c="secret" data-k="aiKey" value="${esc(sec.aiKey || "")}" placeholder="${prov === "openai" ? "sk-…" : "sk-ant-…"}" autocomplete="off">` })}
   ${row({ t: "Model", tail: `<input class="inl" style="width:170px" data-c="secret" data-k="aiModel" value="${esc(sec.aiModel || "")}" placeholder="${prov === "openai" ? "gpt-5-mini" : "claude-haiku-5-5"}">` })}
  </div><div class="secfoot">Your key stays on this phone only. Get one at ${prov === "openai" ? "platform.openai.com" : "platform.claude.com"} — a few dollars of credit lasts months. When the app runs inside the Claude app, scanning works without a key.</div></div>`;
  const lastW = Object.entries(S.health).filter(([, v]) => v.src === "watch").sort().pop();
  h += `<div class="sechead"><span>Watch sync (GitHub Gist)</span></div><div class="sec"><div class="group">
   ${row({ t: "GitHub token", tail: `<input class="inl" style="width:160px" type="password" data-c="secret" data-k="gistToken" value="${esc(sec.gistToken || "")}" placeholder="ghp_…" autocomplete="off">` })}
   ${g.gistId ? "" : row({ t: "Create my private Gist", a: "createGist", cls: "link" })}
   ${row({ t: "Gist ID", tail: `<input class="inl" style="width:170px" data-c="setting" data-k="gistId" value="${esc(g.gistId)}" placeholder="created for you" autocomplete="off">` })}
   ${row({ t: "Check for watch data", s: lastW ? `Last data: ${fmtDay(lastW[0])} · ${fmtN(lastW[1].steps)} steps` : "Nothing received yet", a: "syncNow", cls: "link" })}
   ${row({ t: "Set up the iPhone Shortcut", a: "openGuide", chev: 1, cls: "link" })}
  </div><div class="secfoot">Paste a GitHub token with the “gist” permission, tap Create, then follow the Shortcut guide — it fills in your details.</div></div>`;
  { const s = syncState(); h += `<div class="sec"><div class="syncline ${s.lvl}">${IC.cloud}<span>${esc(s.text)}</span></div></div>`; }
  h += `<div class="sechead"><span>Backup to GitHub</span></div><div class="sec"><div class="group">
   ${row({ t: "Automatic backup", tail: `<div class="seg" style="margin:0;width:110px">${[[true, "On"], [false, "Off"]].map(([v, l]) => `<button class="${!!g.autoBackup === v ? "on" : ""}" data-a="setAuto" data-v="${v ? 1 : 0}">${l}</button>`).join("")}</div>` })}
   ${row({ t: "Back up now", s: g.lastBackup ? "Last backup " + new Date(g.lastBackup).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "No backup yet", a: "backupNow", cls: "link" })}
   ${row({ t: "Restore a backup", s: "Go back to one of the last 7 days", a: "restoreNow", cls: "link" })}
  </div><div class="secfoot">Saves everything to your private Gist (same Gist ID and token as the watch sync). It runs after every workout and whenever you open the app, at most every 6 hours — iPhone web apps can't run while they're closed.</div></div>`;
  h += widgetSection();
  h += `<div class="sechead"><span>Data</span></div><div class="sec"><div class="group">
   ${row({ t: "Replay the tutorial", a: "startTour", cls: "link" })}
   ${row({ t: "Import from Strong", a: "strongOpen", cls: "link" })}
   ${row({ t: "Export / share", s: "Full backup, or a stripped copy for a friend", a: "openExport", cls: "link" })}
   ${row({ t: "Import backup", s: "Restores everything, exactly as it was", a: "importData", cls: "link" })}
   ${row({ t: "Delete all data", a: "resetAll", cls: "danger" })}
  </div><div class="secfoot">Everything is stored on this device${DB ? " and in your Claude account" : ""}. Export a backup now and then.</div></div>`;
  h += `<div class="secfoot center" style="padding-bottom:24px">Coach version ${typeof BUILD !== "undefined" ? new Date(+BUILD * 1000).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "dev"}</div>`;
  return h;
};
SCR.gymEq = () => {
  const g = S.settings, num_ = (k, unit, mode = "decimal") => `<input class="inl" data-c="gymSet" data-k="${k}" inputmode="${mode}" value="${esc(GV(k))}" style="width:70px">${unit ? `<span class="v" style="margin-left:4px">${unit}</span>` : ""}`;
  let h = nav("Bars & default steps", { back: "Weights" }) + `<div class="large">Bars & default steps</div><div class="subhead">Used for any machine or cable that doesn't have its own weights on the Weights page.</div>`;
  h += `<div class="sechead"><span>Bars</span></div><div class="sec"><div class="group">${row({ t: "Olympic bar", v: fmtKg(g.barWeight || 20) + " kg", a: "editBar", chev: 1 })}${row({ t: "EZ bar", tail: num_("ez", "kg") })}</div></div>`;
  h += `<div class="sechead"><span>Machines</span></div><div class="sec"><div class="group">${row({ t: "Lightest pin", tail: num_("machMin", "kg") })}${row({ t: "Steps of", tail: num_("machStep", "kg") })}</div></div>`;
  h += `<div class="sechead"><span>Cable stacks</span></div><div class="sec"><div class="group">${row({ t: "Lightest pin", tail: num_("cableMin", "kg") })}${row({ t: "Steps of", tail: num_("cableStep", "kg") })}</div></div>`;
  return h;
};
SCR.routinesList = () => {
  let h = nav("My routines", { back: "Workouts", right: `<button class="navbtn" data-a="newRoutine">${IC.plus}</button>` }) + `<div class="large">My routines</div>`;
  h += `<div class="sec">`;
  if (!S.routines.length) h += `<div class="group"><div class="empty">${IC.list}<br>No routines yet. Build your own, or start from a ready-made split.</div>${row({ t: "Create a routine", a: "newRoutine", cls: "link" })}${row({ t: "Add Push / Pull / Legs templates", a: "addTemplates", cls: "link" })}</div>`;
  else h += `<div class="group">${S.routines.map(r => `<div class="row tap holdable rcompact" data-a="openRoutine" data-hold="editRoutineHold" data-id="${r.id}" style="cursor:pointer"><div class="grow"><div class="t ell">${esc(r.name)}</div><div class="s ell">${r.items.length ? `~${estMin(r)} min · ` : ""}${r.items.length} exercise${r.items.length === 1 ? "" : "s"}</div></div><button class="playmini" data-a="startRoutine" data-id="${r.id}" aria-label="Start ${esc(r.name)}">${IC.play}</button></div>`).join("")}</div><div class="secfoot">Hold a routine to edit its template. Your weekly plan decides which one is “Up next” on the Gym page.</div>`;
  h += `</div><div class="sec"><button class="btn gray" data-a="startEmpty">${IC.plus}Start an empty workout</button></div>`;
  return h;
};
SCR.guide = () => {
  const g = S.settings, tok = (secrets().gistToken || "").trim(), id = g.gistId;
  const url = `https://api.github.com/gists/${id || "YOUR_GIST_ID"}`;
  const body = `{"files":{"health-DAY.txt":{"content":"steps=STEPS;active=ACTIVE;resting=RESTING;sleep=SLEEP;deep=DEEP;rem=REM;rhr=RHR"}}}`;
  const lastW = Object.entries(S.health).filter(([, v]) => v.src === "watch").sort().pop();
  const chk = (ok, t) => `<div class="row"><span class="ico" style="background:${ok ? "var(--green)" : "var(--fill)"}">${ok ? IC.check : ""}</span><div class="grow"><div class="t">${t}</div></div></div>`;
  let h = nav("Watch setup", { back: "Back" }) + `<div class="large">Watch setup</div><div class="subhead">About 10 minutes, once. After that it runs by itself every night.</div>`;
  h += `<div class="sec"><div class="group">${chk(!!tok, "GitHub token added")}${chk(!!id, "Private Gist created")}${chk(!!lastW, lastW ? `Watch data received (${fmtDay(lastW[0])})` : "Watch data received")}</div></div>`;
  h += `<div class="sec card guide"><ol>
<li><b>Zepp → Apple Health.</b> In the Zepp app: Profile → Add accounts (Third-party access) → Apple Health → allow everything: Steps, Active Energy, Resting Energy, Sleep and Heart Rate.</li>
<li><b>GitHub token.</b> On github.com: your picture → Settings → Developer settings → Personal access tokens → <b>Tokens (classic)</b> → Generate new token (classic). Name it “Coach”, expiration <b>No expiration</b>, tick only <b>gist</b>, Generate, copy it. Paste it in Coach → Settings → <b>GitHub token</b>.</li>
<li><b>Gist.</b> Coach → Settings → tap <b>Create my private Gist</b>. The ID fills in by itself.</li>
<li><b>The Shortcut.</b> Shortcuts app → + → name it “Coach watch sync”. Add these actions in this order (search each name in the action search):
 <ol type="a">
 <li><b>Find Health Samples</b> → Type <b>Steps</b> → Add Filter: <b>Start Date is today</b> → Add Filter: <b>Source is Zepp</b>.</li>
 <li><b>Calculate Statistics</b> → <b>Sum</b> (it uses the samples above automatically).</li>
 <li><b>Set Variable</b> → tap “Variable Name”, type <b>STEPS</b>.</li>
 <li><b>Find Health Samples</b> → Type <b>Active Energy</b> → filters <b>Start Date is today</b> and <b>Source is Zepp</b> (leave Source out if Zepp isn't in the list).</li>
 <li><b>Calculate Statistics</b> → <b>Sum</b> (not Average — calories add up over the day).</li>
 <li><b>Set Variable</b> → name <b>ACTIVE</b>.</li>
 <li>Same 3 actions for <b>Resting Energy</b> → Sum → variable <b>RESTING</b>.</li>
 <li><b>Sleep:</b> <b>Find Health Samples</b> → Type <b>Sleep</b> → filters <b>End Date is today</b>, <b>Source is Zepp</b> and <b>Value is Asleep</b> (if your iPhone lists Core / Deep / REM instead, add those three with “Any of the following”) → <b>Get Details of Health Sample</b> (shows as “Get Detail from”, tap Detail → <b>Duration</b>) → <b>Calculate Statistics</b> → <b>Sum</b> → <b>Set Variable</b> <b>SLEEP</b>.</li>
 <li><b>Deep sleep:</b> the same, with <b>Value is Deep</b> → variable <b>DEEP</b>. <b>REM:</b> the same with <b>Value is REM</b> → variable <b>REM</b>. Skip both if your iPhone has no Deep / REM values for Zepp.</li>
 <li><b>Resting heart rate:</b> <b>Find Health Samples</b> → Type <b>Resting Heart Rate</b> → <b>Start Date is today</b>, Sort by Start Date, Latest First, Limit 1 → <b>Set Variable</b> <b>RHR</b>.</li>
 <li><b>Format Date</b> → Date: Current Date, Date Format <b>Custom</b>, type <span class="kbd">yyyy-MM-dd</span>.</li>
 <li><b>Set Variable</b> → name <b>DAY</b>.</li>
 <li><b>Text</b> → paste this:<pre>${esc(body)}</pre><button class="btn small gray" data-a="copyTxt" data-t="${esc(body)}">Copy text</button><br>Then swap the 3 capital words for the variables: select the word <b>DAY</b>, delete it, and tap <b>DAY</b> in the bar above the keyboard (or Variables → DAY). Same for <b>STEPS</b> and <b>ACTIVE</b>. They turn into little blue bubbles.</li>
 <li><b>Get Contents of URL</b> → URL:<pre>${esc(url)}</pre><button class="btn small gray" data-a="copyTxt" data-t="${esc(url)}">Copy URL</button><br>Tap the arrow / Show More → Method <b>PATCH</b> → Headers → Add new header: key <span class="kbd">Authorization</span>, text <span class="kbd">Bearer</span> + space + your token${tok ? ` <button class="btn small gray" data-a="copyTxt" data-t="${esc("Bearer " + tok)}">Copy “Bearer token”</button>` : ""} → Request Body <b>File</b> → File: pick <b>Text</b>.</li>
 </ol>
 Anything Zepp doesn't send simply stays empty — Coach uses its estimate instead.
 <br><br><b>Second run in the morning:</b> add an automation <b>Sleep → Wake Up</b> (or Time of Day 07:00) → run “Coach watch sync”, so last night's sleep is there before you train.<br><br> You can also type sleep and resting heart rate by hand on the Summary tab → “Enter watch data by hand”.</li>
<li><b>Test it.</b> Tap ▶︎ on the Shortcut (allow Health access when asked), then come back and tap the button below.</li>
<li><b>Make it automatic.</b> Shortcuts → Automation → + → <b>Time of Day</b> → 23:30, Daily → <b>Run Immediately</b> → Next → pick “Coach watch sync”. No tapping needed after that.</li>
</ol></div><div class="sec"><button class="btn" data-a="syncNow">Check for watch data</button></div>`;
  return h;
};

/* ============ active workout ============ */
let wkSheet = null;
function startWorkout(name, items, routineId, tpls) {
  if (S.active) { toast("Finish your current workout first"); openActive(); return; }
  S.active = { id: uid(), name, routineId: routineId || null, start: Date.now(), note: "", exercises: items.map((id, i) => makeActiveExercise(id, tpls && tpls[i])) };
  save(); openActive(); rerender();
}
function openActive() {
  if (!S.active) return;
  wkSheet = openSheet(wkHTML, { cls: "full", onClose: () => { wkSheet = null; rerender(); } });
}
function setsTable(ae, ei) {
  const kd = kindOf(ae.exId);
  if (kd === "cardio" && isTread(ae.exId)) { const bw = S.settings.bodyWeight || 75, est = ae.sets.reduce((n, s) => n + setKcal(ae.exId, { min: s.min || s.phMin, kmh: s.kmh || s.phKmh, inc: s.inc || s.phInc }, bw), 0); return `<table class="sets"><tr><th>#</th><th>Min</th><th>km/h</th><th>Incline %</th><th></th></tr>${ae.sets.map((s, si) => `<tr class="${s.done ? "done" : ""}"><td class="snum">${si + 1}</td><td><input inputmode="decimal" data-i="setMin" data-e="${ei}" data-s="${si}" value="${esc(s.min)}" placeholder="${esc(s.phMin)}"></td><td><input inputmode="decimal" data-i="setKmh" data-e="${ei}" data-s="${si}" value="${esc(s.kmh || "")}" placeholder="${esc(s.phKmh || "–")}"></td><td><input inputmode="decimal" data-i="setInc" data-e="${ei}" data-s="${si}" value="${esc(s.inc || "")}" placeholder="${esc(s.phInc || "0")}"></td><td><button class="chk" data-a="toggleSet" data-e="${ei}" data-s="${si}">${IC.check}</button></td></tr>`).join("")}</table><div class="muted" data-tkcal="${ei}" style="font-size:13px;padding:4px 16px 0">≈ ${Math.round(est)} kcal${ae.sets.some(s => nz(s.kmh || s.phKmh)) ? "" : " · add your speed for a better estimate"}</div>`; }
  if (kd === "cardio") return `<table class="sets"><tr><th>#</th><th>Minutes</th><th>km</th><th></th></tr>${ae.sets.map((s, si) => `<tr class="${s.done ? "done" : ""}"><td class="snum">${si + 1}</td><td><input inputmode="decimal" data-i="setMin" data-e="${ei}" data-s="${si}" value="${esc(s.min)}" placeholder="${esc(s.phMin)}"></td><td><input inputmode="decimal" data-i="setKm" data-e="${ei}" data-s="${si}" value="${esc(s.km)}" placeholder="${esc(s.phKm || "–")}"></td><td><button class="chk" data-a="toggleSet" data-e="${ei}" data-s="${si}">${IC.check}</button></td></tr>`).join("")}</table>`;
  if (kd === "time") return `<table class="sets"><tr><th>Set</th><th>Seconds</th><th></th></tr>${ae.sets.map((s, si) => `<tr class="${s.done ? "done" : ""}"><td class="snum">${si + 1}</td><td><input inputmode="numeric" data-i="setSec" data-e="${ei}" data-s="${si}" value="${esc(s.sec)}" placeholder="${esc(s.ph)}"></td><td><button class="chk" data-a="toggleSet" data-e="${ei}" data-s="${si}">${IC.check}</button></td></tr>`).join("")}</table>`;
  const last = lastSession(ae.exId, S.active.start);
  const prev = last ? last.e.sets.filter(s => s.done && !s.wu && s.t !== "drop") : [];
  let wi = 0;
  return `<table class="sets"><tr><th>Set</th><th>Previous</th><th>${kd === "bw" ? "+kg" : "kg"}</th><th>Reps</th><th></th></tr>${ae.sets.map((s, si) => { const pi = s.wu || s.t === "drop" ? -1 : wi++; return `<tr class="swipe ${s.done ? "done" : ""} ${s.wu ? "wu" : ""} ${s.t ? "t-" + s.t : ""}" data-sdel="delSet" data-sdup="dupSet" data-e="${ei}" data-s="${si}"><td class="snum"><button data-a="setType" data-e="${ei}" data-s="${si}">${s.wu ? "W" : s.t === "drop" ? "D" : s.t === "fail" ? "F" : pi + 1}${s.rir != null ? `<small>${s.rir >= 4 ? "4+" : s.rir} RIR</small>` : ""}</button></td><td class="prev">${s.wu ? "warm-up" : s.t === "drop" ? "drop set" : prev[pi] ? `${fmtKg(+prev[pi].w)}×${prev[pi].r}` : "–"}</td>
   <td><input inputmode="${kd === "bw" ? "text" : "decimal"}" data-i="setW" data-e="${ei}" data-s="${si}" value="${esc(s.w)}" placeholder="0"></td>
   <td><input inputmode="numeric" data-i="setR" data-e="${ei}" data-s="${si}" value="${esc(s.r)}" placeholder="${esc(s.ph)}"></td>
   <td><button class="chk" data-a="toggleSet" data-e="${ei}" data-s="${si}">${IC.check}</button></td></tr>`; }).join("")}</table>`;
}
function coachBanner(ae, ei) {
  const c = ae.coach, p = P(ae.exId); if (!c || c.dismissed) return "";
  if (c.kind === "up") return c.accepted ? `<div class="coach"><span class="cicon">${IC.spark}</span><div class="cbody"><b>${LD(ae.exId, c.to)} today.</b> Aim for at least ${p.min} reps per set. You'll confirm after if it worked.</div></div>` :
    `<div class="coach"><span class="cicon">${IC.spark}</span><div class="cbody"><b>Time to level up 💪</b><br>You hit ${p.sets} × ${p.max} at ${LD(ae.exId, c.from)}. Try <b>${LD(ae.exId, c.to)}</b> today — aim for ${p.min}+ reps.<div class="cact"><button data-a="coachAccept" data-e="${ei}">Let's go</button><button class="ghost" data-a="coachDecline" data-e="${ei}">Stay at ${LD(ae.exId, c.from)}</button></div></div></div>`;
  if (c.kind === "cardio") return "";
  if (c.kind === "time") return c.best ? `<div class="coach blue"><span class="cicon">${IC.clock}</span><div class="cbody">Last time your best hold was <b>${c.best} s</b>. Go for ${c.best + 5} s.</div></div>` : "";
  if (c.kind === "new" && kindOf(ae.exId) === "bw") return `<div class="coach blue"><span class="cicon">${IC.spark}</span><div class="cbody">Start with your bodyweight. Type extra kg if you use a belt, or a minus number for an assisted machine or band (e.g. <b>-10</b>).</div></div>`;
  if (c.kind === "swap") return `<div class="coach blue"><span class="cicon">${IC.bolt}</span><div class="cbody"><b>New exercise — start at ${LD(ae.exId, c.w)}.</b> ${esc(c.why || "")} Do the first set, then adjust: too easy → go up, can't reach the reps → go down.</div></div>`;
  if (c.kind === "deloadweek") return `<div class="coach orange"><span class="cicon">${IC.bolt}</span><div class="cbody"><b>Lighter ${c.day ? "day" : "week"}:</b> ${LD(ae.exId, c.w)} instead of ${LD(ae.exId, p.weight)}. Smooth, controlled reps — no grinding.</div></div>`;
  if (c.kind === "declined") return `<div class="coach blue"><span class="cicon">${IC.spark}</span><div class="cbody">Staying at ${LD(ae.exId, p.weight)} today. The jump to ${LD(ae.exId, nextWeight(p))} waits for you next time.</div></div>`;
  if (c.kind === "stall") return `<div class="coach orange"><span class="cicon">${IC.spark}</span><div class="cbody"><b>Plateau spotted.</b> A lighter session at ${LD(ae.exId, r1(c.w * .9))} can help you bounce back.<div class="cact"><button data-a="coachDeload" data-e="${ei}">Go lighter today</button><button class="ghost" data-a="coachDismiss" data-e="${ei}">Push on</button></div></div></div>`;
  if (c.kind === "beat") return `<div class="coach blue"><span class="cicon">${IC.spark}</span><div class="cbody">Beat last time: <b>${c.total} total reps</b> at ${LD(ae.exId, p.weight)}. Goal ${p.sets} × ${p.max} unlocks ${LD(ae.exId, nextWeight(p))}.</div></div>`;
  if (c.kind === "new") return `<div class="coach blue"><span class="cicon">${IC.spark}</span><div class="cbody">First time: pick a weight you can do <b>${p.min}–${p.max} clean reps</b> with. The coach takes it from there.</div></div>`;
  return "";
}
function wkHTML() {
  const a = S.active; if (!a) return "";
  let h = `<div class="sheethead"><div style="display:flex"><button class="navbtn" data-a="minimizeWk">${IC.down2}</button><button class="navbtn" data-a="focusOpen" aria-label="Focus mode">${IC.focus}</button><button class="navbtn" data-a="cycleSound" aria-label="Sound">${soundIcon()}</button></div><div class="ttl" data-elapsed>${fmtDur(Date.now() - a.start)}</div><button class="btn small green" style="margin-right:8px" data-a="finishWk">Finish</button></div>`;
  h += `<div class="px mb16"><input data-i="wkName" value="${esc(a.name)}" style="border:0;background:none;font-size:28px;font-weight:700;width:100%;outline:none;letter-spacing:.3px"><input data-i="wkNote" value="${esc(a.note)}" placeholder="Workout note" style="border:0;background:none;font-size:15px;color:var(--sub);width:100%;outline:none;margin-top:2px"><div class="eta" data-eta>${etaText()}</div></div>`;
  const now = nowEx();
  a.exercises.forEach((ae, ei) => {
    const e = EX(ae.exId), p = P(ae.exId);
    const ssi = ssInfo(a.exercises, ei);
    h += `<div class="excard" data-drag="wk" data-di="${ei}" data-e="${ei}" ${ssi ? `style="box-shadow:inset 4px 0 0 ${ssi.color}"` : ""}>${ssi ? `<div class="sslabel" style="color:${ssi.color}">${ssi.label}${ssi.last ? " · rest after this one" : " · go straight to the next"}</div>` : ""}<div class="exhead">${thumb(e)}<button class="n" style="text-align:left" data-a="exInfo" data-id="${esc(e.id)}"><div class="ell">${esc(e.name)}</div><div class="tgt">${kindOf(e.id) === "cardio" ? "minutes & distance" : kindOf(e.id) === "time" ? `${p.sets} holds · rest ${fmtDur(Math.min(p.rest, 60) * 1000)}` : `${p.sets} × ${p.min}–${p.max} reps · rest ${fmtDur(p.rest * 1000)}`}${S.exNotes[e.id] ? " · 📝" : ""}</div></button><button class="more" data-a="exMenu" data-e="${ei}">${IC.more}</button></div>`;
    h += (now && now.ei === ei ? nowCard(now) : "") + wLogChip(ae) + coachBanner(ae, ei) + setsTable(ae, ei) + plateLine(ae, ei) + feelLine(ae, ei);
    h += `<button class="addset" data-a="addSet" data-e="${ei}">+ Add set</button><input class="exnote" data-i="aeNote" data-e="${ei}" value="${esc(ae.note)}" placeholder="${S.exNotes[e.id] ? "📝 " + esc(S.exNotes[e.id]).slice(0, 60) : "Add a note…"}"></div>`;
  });
  h += `<div class="sec"><button class="btn gray" data-a="wkAddEx">${IC.plus}Add exercises</button></div><div class="sec"><button class="btn red" data-a="cancelWk">Cancel workout</button></div>`;
  return h;
}
/* ---- Tab bar: rename, reorder, hide ---- */
const TABS = [["gym", "Gym"], ["food", "Food"], ["sum", "Summary"]];
function tabCfg() { const c = S.settings.tabs = S.settings.tabs || {}; c.order = c.order || []; c.hide = c.hide || []; c.names = c.names || {}; return c; }
function tabOrder() { const c = tabCfg(), ks = TABS.map(x => x[0]), o = c.order.filter(k => ks.includes(k)); return [...o, ...ks.filter(k => !o.includes(k))]; }
const tabShown = k => !tabCfg().hide.includes(k);
const tabName = k => (tabCfg().names[k] || "").trim() || TABS.find(x => x[0] === k)[1];
function applyTabs() {
  const bar = $(".tabbar"); if (!bar) return;
  tabOrder().forEach(k => { const b = $(`button[data-t="${k}"]`, bar); if (!b) return; b.style.display = tabShown(k) ? "" : "none"; const tn = [...b.childNodes].filter(n => n.nodeType === 3).pop(); if (tn) tn.textContent = tabName(k); bar.appendChild(b); });
  const vis = tabOrder().filter(tabShown); bar.style.display = vis.length < 2 ? "none" : "";
  if (!tabShown(tab)) { tab = vis[0]; $$(".view").forEach(v => v.classList.toggle("hidden", v.id !== "v-" + tab)); $$(".tabbar button").forEach(b => b.classList.toggle("on", b.dataset.t === tab)); }
}
const gearBtn = () => tabShown("sum") ? "" : syncBtn() + `<button class="navbtn" data-a="openSettings" aria-label="Settings">${IC.gear}</button>`;

/* ---- Appearance: light / dark / auto + accent colour ---- */
const SKINS = [["classic", "Classic", "The original iOS look"], ["easysport", "EasySport", "Navy, bordered cards"], ["carbon", "Carbon", "Black carbon, racing style"], ["glass", "Glass", "See-through cards"], ["stealth", "Stealth", "Pure black and white"], ["retro", "Retro LCD", "Old calculator screen"], ["track", "Track", "Light and sporty"], ["neon", "Neon", "Dark with a glow"], ["phantom", "Phantom", "Black and chrome"], ["blueprint", "Blueprint", "Technical drawing"], ["galaxy", "Galaxy", "Stars and purple clouds", 8]]; // the number: the level that unlocks it
const skinLocked = id => { const l = (SKINS.find(x => x[0] === id) || [])[3]; return !!l && levelInfo().lv < l; };
// a skin is only this line plus its block in skins.css: its own accent, whether it is dark, and the page colour
const SKIN_DEF = { easysport: { accent: "#C4F042", dark: 1, bg: "#0B0D10" }, carbon: { accent: "#ff6a1a", dark: 1, bg: "#0b0c0e" }, glass: { accent: "#7cc7ff", dark: 1, bg: "#1d5a6c" }, stealth: { accent: "#ffffff", dark: 1, bg: "#000000" }, retro: { accent: "#1c2a12", dark: 0, bg: "#a9b68a" }, track: { accent: "#e2391b", ink: "#fff", dark: 0, bg: "#f1f3f5" }, neon: { accent: "#ff3df0", dark: 1, bg: "#0a0618" }, phantom: { accent: "#dfe5ea", dark: 1, bg: "#08090a" }, blueprint: { accent: "#ffffff", ink: "#123f7a", dark: 1, bg: "#123f7a" }, galaxy: { accent: "#b08bff", dark: 1, bg: "#07051a" } };
const skinId = () => SKIN_DEF[S.settings.skin] ? S.settings.skin : "classic", skinDef = () => SKIN_DEF[S.settings.skin];
const ACCENTS = [["blue", "#007aff", "#0a84ff"], ["indigo", "#5856d6", "#5e5ce6"], ["purple", "#af52de", "#bf5af2"], ["pink", "#ff2d55", "#ff375f"], ["red", "#ff3b30", "#ff453a"], ["orange", "#ff9500", "#ff9f0a"], ["green", "#28a745", "#30d158"], ["teal", "#30b0c7", "#40c8e0"], ["graphite", "#636366", "#8e8e93"], ["sky", "#32ade6", "#64d2ff"], ["navy", "#1c4fd8", "#4d7cff"], ["mint", "#00c7be", "#63e6e2"], ["lime", "#65b20a", "#8fd629"], ["forest", "#1f7a4d", "#34a86b"], ["yellow", "#d4a300", "#ffd60a"], ["gold", "#b8860b", "#e0b040"], ["coral", "#ff6f61", "#ff8a7a"], ["rose", "#e0457b", "#ff6b9a"], ["magenta", "#d02cc6", "#e95de0"], ["lavender", "#8e7cc3", "#b4a4ef"], ["brown", "#a2845e", "#ac8e68"]];
// every skin keeps its own colours (its default until you pick another), so switching never mixes them up
(() => { const g = S.settings; if (g.esColor) { const fix = k => k === "easysport" ? "default" : k, c = g.esColor; c.accent = fix(c.accent); Object.keys(c.tabAccent || {}).forEach(k => c.tabAccent[k] = fix(c.tabAccent[k])); (g.skinColor = g.skinColor || {}).easysport = c; delete g.esColor; } })();
const colCfg = () => { const g = S.settings; if (!skinDef()) return g; const all = g.skinColor = g.skinColor || {}; return all[skinId()] = all[skinId()] || {}; };
const accents = () => { const d = skinDef(); return d ? [["default", d.accent, d.accent], ...ACCENTS] : ACCENTS; };
const accentOf = k => accents().find(x => x[0] === k) || accents()[0];
const accentName = k => { k = accentOf(k)[0]; return cap(k); };
const tabAccent = t => { const c = colCfg(); return accentOf((c.colorMode === "page" && (c.tabAccent || {})[t]) || c.accent); };
// dark or white text on a colour, whichever reads better
const inkOn = hex => { const [R, G, B] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), L = .2126 * R + .7152 * G + .0722 * B; return (L + .05) / .0537 >= 1.05 / (L + .05) ? "#0B0D10" : "#fff"; };
const accentPal = (cur, act, t) => { const dk = isDark(), k = accentOf(cur)[0]; return `<div class="accents sm">${accents().map(([a, l, d]) => `<button class="${k === a ? "on" : ""}" style="background:${dk ? d : l}" data-a="${act}" ${t ? `data-t="${t}"` : ""} data-k="${a}" aria-label="${accentName(a)}"></button>`).join("")}</div>`; };
function skinSheet() {
  const was = skinId(), sh = openSheet(() => {
    const cur = skinId(), hidden = S.settings.skinsHidden || [];
    const list = SKINS.filter(x => !hidden.includes(x[0]));
    return `<div class="grab"></div><div class="sheethead"><button class="navbtn bold" data-a="closeSheet">Done</button><div class="ttl">Skins</div><span style="width:60px"></span></div>
    <div class="muted" style="font-size:15px;margin:0 16px 12px">Switch the whole look. Your workouts, food and settings stay exactly the same.</div>
    <div class="sec"><div class="group">${list.map(([id, name, desc]) => `<div class="row ${skinLocked(id) ? "skinlock" : ""}"><button class="grow" data-a="pickSkin" data-k="${id}" style="display:flex;align-items:center;gap:11px;text-align:left;min-width:0"><span class="chk" style="flex:none;${cur === id ? "background:var(--blue);color:var(--ink,#fff)" : "opacity:0"}">${IC.check}</span><div class="grow"><div class="t">${esc(name)}</div><div class="s">${skinLocked(id) ? `🔒 Reach ${PLEVELS[SKINS.find(x => x[0] === id)[3] - 1]}` : esc(desc)}${id === "classic" ? " \u00b7 your original" : ""}</div></div><span class="skdot" style="background:linear-gradient(135deg,${SKIN_DEF[id] ? `${SKIN_DEF[id].bg} 50%,${SKIN_DEF[id].accent} 50%` : "#f2f2f7 50%,#007aff 50%"})"></span></button>${id !== "classic" && id !== cur ? `<button data-a="delSkin" data-k="${id}" aria-label="Delete ${esc(name)}" style="background:none;border:0;color:var(--sub);padding:8px;flex:none">${IC.trash}</button>` : ""}</div>${id === cur ? accentPal(tabAccent(tab)[0], "skinColor") : ""}`).join("")}</div><div class="secfoot">Tap to switch. Classic and the skin in use can't be deleted.</div></div>`;
  }, { onClose: () => { if (navigator.standalone && skinId() !== was) { save(); setTimeout(() => location.reload(), 280); } } }); // reopen the page so iOS repaints the strip behind the clock
  return sh;
}
function isDark() { const sk = skinDef(); if (sk) return !!sk.dark; const m = S.settings.theme || "auto"; return m === "dark" || (m === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches); }
function applyTheme() {
  const root = document.documentElement, m = S.settings.theme || "auto";
  if (m === "auto") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", m);
  const ac = tabAccent(tab), dark = isDark(), sk = skinDef(), col = dark ? ac[2] : ac[1], put = (k, v) => v ? root.style.setProperty(k, v) : root.style.removeProperty(k);
  put("--blue", ac[0] === "blue" && !sk ? "" : col); put("--ink", sk ? (ac[0] === "default" && sk.ink) || inkOn(col) : ""); put("--green", skinId() === "easysport" && ac[0] === "default" ? col : "");
  motionClasses();
  if (sk) root.setAttribute("data-skin", skinId()); else root.removeAttribute("data-skin");
  $$('meta[name="theme-color"]').forEach(x => x.remove());
  const mt = document.createElement("meta"); mt.name = "theme-color"; mt.content = sk ? sk.bg : (dark ? "#17171a" : "#f2f2f7"); document.head.appendChild(mt);
  // iOS paints the strip behind the clock itself, once, when the page opens: the head script reads this so the colour is right from the start
  try { localStorage.setItem("coach.bar", JSON.stringify({ c: mt.content, s: sk ? skinId() : "" })); } catch (e) { }
}

let colOpen = "";
function colourSection(g) {
  const c = colCfg(), mode = c.colorMode === "page" ? "page" : "one", dk = isDark();
  const line = (key, label, cur, act, t) => `<div class="pagecol"><button class="row colrow" data-a="colOpen" data-k="${key}"><div class="grow"><div class="t">${esc(label)}</div></div><span class="v">${accentName(cur)}</span><span class="dot1" style="background:${accentOf(cur)[dk ? 2 : 1]}"></span><span class="cv ${colOpen === key ? "open" : ""}">${IC.chev}</span></button>${colOpen === key ? accentPal(cur, act, t) : ""}</div>`;
  let h = `<div class="sechead"><span>Colour</span></div><div class="seg seg2"><button class="${mode === "one" ? "on" : ""}" data-a="colMode" data-k="one">One for all</button><button class="${mode === "page" ? "on" : ""}" data-a="colMode" data-k="page">Per page</button></div><div class="sec"><div class="group">`;
  if (mode === "one") h += line("all", "All pages", c.accent, "setAccent");
  else h += tabOrder().map(k => line("t-" + k, tabName(k), (c.tabAccent || {})[k] || c.accent, "setTabAccent", k)).join("");
  return h + `</div><div class="secfoot">Tap to change.${skinDef() ? "" : " Automatic follows your iPhone's light/dark setting."}</div></div>`;
}
/* ---- Calendar reminders (.ics) — the only way to get lock-screen alerts without a server ---- */
function planICS() {
  const plan = S.plan || {}, [hh, mm] = (S.settings.remTime || "18:00").split(":").map(Number), before = +(S.settings.remBefore ?? 30);
  const BY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"], pad = n => String(n).padStart(2, "0");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const ev = [];
  [1, 2, 3, 4, 5, 6, 0].forEach(wd => {
    const r = S.routines.find(x => x.id === plan[wd]); if (!r) return;
    const d = new Date(); d.setHours(0, 0, 0, 0); while (d.getDay() !== wd) d.setDate(d.getDate() + 1);
    const ds = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const est = estMin(r), end = new Date(d); end.setHours(hh, mm + est);
    ev.push(["BEGIN:VEVENT", `UID:coach-plan-${wd}@lisda078.github.io`, `DTSTAMP:${stamp}`, `DTSTART:${ds}T${pad(hh)}${pad(mm)}00`, `DTEND:${end.getFullYear()}${pad(end.getMonth() + 1)}${pad(end.getDate())}T${pad(end.getHours())}${pad(end.getMinutes())}00`, `RRULE:FREQ=WEEKLY;BYDAY=${BY[wd]}`,
      `SUMMARY:🏋️ Gym · ${r.name.replace(/[,;\\]/g, " ")}`, `DESCRIPTION:Planned: ${r.name.replace(/[,;\\]/g, " ")} (~${est} min). If you missed a session this week\\, Coach shows what's up next.`,
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Gym time", `TRIGGER:-PT${before}M`, "END:VALARM", "END:VEVENT"].join("\r\n"));
  });
  return ev.length ? ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Coach//Gym plan//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", ...ev, "END:VCALENDAR"].join("\r\n") : "";
}

/* ---- Readiness: last night's sleep + resting heart rate vs your normal ---- */
function readiness() {
  const k = dkey(), h = S.health[k] || {}; if (h.sleep == null && h.rhr == null) return null;
  const base = median(Array.from({ length: 21 }, (_, i) => (S.health[addDays(k, -(i + 1))] || {}).rhr).filter(x => x > 0));
  const sleepBase = median(Array.from({ length: 21 }, (_, i) => (S.health[addDays(k, -(i + 1))] || {}).sleep).filter(x => x > 0));
  const why = [];
  if (h.sleep != null && h.sleep < 6) why.push(`short night (${h.sleep} h${sleepBase ? `, you usually get ${r1(sleepBase)} h` : ""})`);
  if (h.rhr != null && base && h.rhr >= base + 5) why.push(`resting heart rate up ${Math.round(h.rhr - base)} bpm (${h.rhr} vs your usual ${Math.round(base)})`);
  return { ...h, base, low: why.length > 0, why };
}
function readinessCard() {
  if (S.active || heroOn()) return ""; const k = dkey(); // the next-workout card carries this note itself
  if (S.lightDay === k) return `<div class="sec"><div class="coach orange"><span class="cicon">${IC.bolt}</span><div class="cbody"><b>Lighter day on</b><br>Working weights are about 10% lower today, and the coach won't count it against your progress.<div class="cact"><button data-a="lightOff">Train normally</button></div></div></div></div>`;
  const r = readiness(); if (!r || !r.low || S.readyOk === k || S.workouts.some(w => w.date === k)) return "";
  return `<div class="sec"><div class="coach orange"><span class="cicon">${IC.bolt}</span><div class="cbody"><b>Recovery looks low today</b><br>${esc(r.why.join(" and ").replace(/^./, c => c.toUpperCase()))}. A lighter session (about −10%) keeps the habit without digging a hole.<div class="cact"><button data-a="lightOn">Lighter today</button><button class="ghost" data-a="readyOk">I feel fine</button></div></div></div></div>`;
}

/* ---- backup / sync status ---- */
const ago = ms => { const m = Math.round((Date.now() - ms) / 60000); return m < 2 ? "just now" : m < 60 ? `${m} min ago` : m < 48 * 60 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
function syncState() {
  const g = S.settings, gist = !!((g.gistId || "").trim() && (secrets().gistToken || "").trim());
  const last = Math.max(g.lastBackup || 0, g.lastExport || 0);
  if (stBad()) return { lvl: "bad", short: "Not saved", text: "Your phone refused to save the last changes. Free up some space and back up now." };
  if (navigator.onLine === false) return { lvl: "off", short: "Offline", text: "Offline — everything is saved on this phone and backs up when you're back online." };
  if (g.backupErr && g.backupErr.at > (g.lastBackup || 0)) return { lvl: "bad", short: "Backup failed", text: `Last backup failed ${ago(g.backupErr.at)} (${g.backupErr.msg}).` };
  if (!last) return { lvl: "bad", short: "Not backed up", text: gist ? "Your Gist is set up, but nothing has been backed up yet." : "If this phone is lost or Safari data is cleared, your workout and food history is gone. Set up the GitHub backup or export a file." };
  const age = Date.now() - last, src = g.lastBackup >= (g.lastExport || 0) ? "to GitHub" : "as a file";
  if (age < 2 * 864e5) return { lvl: "ok", short: "Backed up", text: `Backed up ${src} ${ago(last)}.` };
  if (age < 7 * 864e5) return { lvl: "warn", short: `Backed up ${ago(last)}`, text: `Last backup ${src} ${ago(last)}.` };
  return { lvl: "bad", short: `Backed up ${ago(last)}`, text: `Last backup ${src} was ${ago(last)} — back up now.` };
}
const verChip = () => `<button class="verchip" data-a="verInfo" aria-label="App version">v${APP_VERSION}</button>`;
const syncBtn = () => { const s = syncState(); return `<button class="navbtn syncdot ${s.lvl}" data-a="syncInfo" aria-label="${esc(s.short)}">${IC.cloud}</button>`; };
const watchBtn = () => { const w = watchState(), l = w ? w.lvl : "off"; return `<button class="navbtn wdot ${l}" data-a="watchInfo" aria-label="Watch sync: ${l}">${IC.watch}</button>`; };
function refreshSync() { $$(".syncdot").forEach(b => { const s = syncState(); b.className = `navbtn syncdot ${s.lvl}`; }); }
// did last night's steps/calories sync arrive?
function watchState() {
  if (!(S.settings.gistId || "").trim()) return null;
  const ever = Object.values(S.health || {}).some(v => v && v.src === "watch"); if (!ever) return null;
  const y = addDays(dkey(), -1); let miss = 0;
  // a day you filled in by hand counts as covered — only days with nothing at all are missing
  const has = v => v && (v.src === "watch" || (v.src === "manual" && (v.steps != null || v.active != null)));
  for (let i = 1; i <= 7; i++) { if (has(S.health[addDays(dkey(), -i)])) break; miss++; }
  const err = S.settings.syncErr ? ` Last check failed: ${S.settings.syncErr}.` : "";
  if (miss) return { lvl: "bad", day: y, title: miss === 1 ? `No watch data for ${fmtDay(y)}` : `No watch data for the last ${miss === 8 ? "7+" : miss} days`, text: `The night sync didn't arrive, so steps and burned calories are missing.${err}` };
  const h = S.health[y];
  if (h.src === "manual") return { lvl: "ok", day: y };
  if (h.active == null || !h.steps) return { lvl: "warn", day: y, title: `Watch sync for ${fmtDay(y)} is incomplete`, text: `${h.steps ? "" : "Steps are missing. "}${h.active == null ? "Active calories are missing, so burned calories from steps are estimated." : ""}` };
  return { lvl: "ok", day: y };
}
function watchCard() {
  const w = watchState(); if (!w || w.lvl === "ok" || S.settings.watchWarnOk === w.day) return "";
  return `<div class="sec"><div class="coach ${w.lvl === "bad" ? "red" : "orange"}"><span class="cicon">${IC.watch || IC.cloud}</span><div class="cbody"><b>${esc(w.title)}</b><br>${esc(w.text)}<div class="cact"><button data-a="syncNow">Check again</button><button data-a="watchFix">Fix it</button><button class="ghost" data-a="watchOk">Dismiss</button></div></div></div></div>`;
}
function watchNudge() { try { const w = watchState(); if (!w || w.lvl === "ok" || S.settings.watchWarnOk === w.day || S.settings.watchToast === dkey()) return; S.settings.watchToast = dkey(); save(); toast(`⚠️ ${w.title} — see Summary`); try { navigator.vibrate && navigator.vibrate([120, 80, 120]); } catch (e) { } } catch (e) { } }
function syncCard() {
  const s = syncState(); if (s.lvl !== "bad" || (S.settings.syncSnooze || 0) > Date.now()) return "";
  return `<div class="sec"><div class="coach orange"><span class="cicon">${IC.cloud}</span><div class="cbody"><b>${esc(s.short)}</b><br>${esc(s.text)}<div class="cact"><button data-a="syncFix">${(S.settings.gistId || "").trim() ? "Back up now" : "Set up backup"}</button><button class="ghost" data-a="syncSnooze">Later</button></div></div></div></div>`;
}

/* ---- drinks are logged in ml (nutrition per 100 ml) ---- */
const unitOf = f => f && f.unit === "ml" ? "ml" : "g";
const withUnit = (f, o) => f && f.unit === "ml" ? { ...o, unit: "ml" } : o;
function parseQty(q) { const m = String(q || "").replace(",", ".").match(/([\d.]+)\s*(ml|cl|dl|l|g|kg)\b/i); if (!m) return null; const v = +m[1], u = m[2].toLowerCase(); return u === "ml" ? { v, ml: 1 } : u === "cl" ? { v: v * 10, ml: 1 } : u === "dl" ? { v: v * 100, ml: 1 } : u === "l" ? { v: v * 1000, ml: 1 } : u === "kg" ? { v: v * 1000 } : { v }; }

const roundG = g => g < 10 ? r1(g) : Math.round(g), fmtAmt = g => g < 10 ? String(r1(g)) : fmtN(g);
/* ---- quick portions: "1 scoop", "1 slice"… saved per food ---- */
// one button per amount: a name you chose beats an automatic one ("1 serving", "1 pack")
function cleanPortions(list) { const by = new Map(); (list || []).forEach(p => { const g = roundG(+p.g); if (!(g > 0)) return; const cur = by.get(g); if (!cur || (cur.auto && !p.auto) || (/^1 (serving|pack|bottle)/.test(cur.label) && !/^1 (serving|pack|bottle)/.test(p.label) && !p.auto)) by.set(g, { ...p, g }); }); return [...by.values()].sort((x, y) => x.g - y.g); }
const portionsOf = name => { const P_ = S.portions = S.portions || {}; if (P_[name]) P_[name] = cleanPortions(P_[name]); return P_[name] || []; };
// returns grams (number) or null; offers the food's saved portions as one-tap buttons
async function gramsPrompt(f, def) {
  for (;;) {
    const ps = portionsOf(f.name), u = unitOf(f);
    const btns = [...ps.map(p => ({ t: `${p.label} · ${fmtAmt(p.g)} ${u}` })), { t: "Portions…" }, { t: "Cancel" }, { t: "Add", b: true }];
    const r = await alertBox({ title: f.name, msg: `${Math.round(f.kcal100)} kcal · P ${r1(f.p100)} · C ${r1(f.c100)} · F ${r1(f.f100)} per 100 ${u}<br>Amount in <b>${u === "ml" ? "ml" : "grams"}</b>:`, input: { value: def ?? f.grams ?? 100, mode: "decimal", ph: u === "ml" ? "ml" : "grams" }, buttons: btns, vertical: true });
    const n = roundG(num(r.v || ""));
    if (r.i < ps.length) return ps[r.i].g;
    const k = r.i - ps.length;
    if (k === 0) {
      const opts = [...(n > 0 ? [{ t: `Save ${fmtAmt(n)} ${u} as a portion` }] : []), ...ps.map(p => ({ t: `Delete “${p.label}” (${fmtAmt(p.g)} ${u})`, d: true }))];
      if (!opts.length) { toast(`Type an amount first, then save it as a portion`); continue; }
      const j = await actionSheet("Portions", opts);
      if (j >= 0) {
        if (n > 0 && j === 0) { const l = await ask(`Name for ${fmtAmt(n)} ${u}`, "", { mode: "text", ph: "e.g. 1 can, 1 scoop, 1 plate" }); if (l && l.trim()) { S.portions[f.name] = cleanPortions([...portionsOf(f.name), { label: l.trim().slice(0, 24), g: n }]); save(); toast(`Saved “${l.trim()}”`); } }
        else { const p = ps[j - (n > 0 ? 1 : 0)]; S.portions[f.name] = ps.filter(x => x !== p); if (!S.portions[f.name].length) delete S.portions[f.name]; save(); }
      }
      def = n > 0 ? n : def; continue;
    }
    if (k === 1) return null;
    return n > 0 ? n : null;
  }
}

/* ---- copy meals & days ---- */
function copyItems(items, toDay, meal) {
  const L = S.meals[toDay] = S.meals[toDay] || [], ids = [];
  items.forEach(i => { const c = { ...i, id: uid(), ...(meal ? { meal } : {}) }; ids.push(c.id); L.push(c); });
  save(); rerender();
  toastUndo(`${items.length} item${items.length > 1 ? "s" : ""} copied`, () => { S.meals[toDay] = (S.meals[toDay] || []).filter(x => !ids.includes(x.id)); save(); rerender(); });
}
const dayLabel = k => { const its = S.meals[k] || []; return `${fmtDay(k)} · ${fmtN(its.reduce((a, i) => a + i.kcal100 * i.grams / 100, 0))} kcal`; };

/* ---- Smart meal suggestions: what you usually eat at this time of day ---- */
function mealSuggest() {
  if (foodDay !== dkey()) return null;
  const meal = mealNow(), today = S.meals[foodDay] || [];
  if (today.some(i => i.meal === meal)) return null;
  const combos = {}, singles = {};
  for (let k = 1; k <= 28; k++) {
    const d = addDays(dkey(), -k), its = (S.meals[d] || []).filter(i => i.meal === meal); if (!its.length) continue;
    const key = its.map(i => i.name).sort().join(" + ");
    const c = combos[key] = combos[key] || { n: 0, items: its }; c.n++;
    its.forEach(i => { const s = singles[i.name] = singles[i.name] || { n: 0, item: i }; s.n++; });
  }
  const best = Object.values(combos).sort((x, y) => y.n - x.n)[0];
  const tops = Object.values(singles).filter(s => s.n >= 2).sort((x, y) => y.n - x.n).slice(0, 4).map(s => s.item);
  if ((!best || best.n < 2) && !tops.length) return null;
  return { meal, combo: best && best.n >= 2 ? best : null, tops };
}
function suggestCard() {
  const s = mealSuggest(); if (!s) return "";
  const label = MEALS.find(m => m[0] === s.meal)[1].toLowerCase(), kc = its => fmtN(its.reduce((a, i) => a + i.kcal100 * i.grams / 100, 0));
  let h = `<div class="sec"><div class="coach green"><span class="cicon">${IC.spark}</span><div class="cbody">`;
  if (s.combo) h += `<b>Your usual ${label}?</b><br>${esc(s.combo.items.map(i => `${i.name} ${fmtN(i.grams)} ${unitOf(i)}`).join(", "))} · ${kc(s.combo.items)} kcal<div class="cact"><button data-a="sugAddCombo">Add it</button></div>`;
  else h += `<b>Quick add for ${label}</b>`;
  const singles = s.tops.filter(i => !s.combo || !s.combo.items.some(c => c.name === i.name));
  if (singles.length) h += `<div class="cact" style="flex-wrap:wrap">${singles.map(i => `<button class="ghost" data-a="sugAddOne" data-n="${esc(i.name)}">+ ${esc(i.name)} ${fmtN(i.grams)} ${unitOf(i)}</button>`).join("")}</div>`;
  return h + `</div></div></div>`;
}

/* ---- Barcode scanning → Open Food Facts ---- */
let zxingP = null;
function loadZXing() { return zxingP = zxingP || new Promise((res, rej) => { if (window.ZXing) return res(window.ZXing); const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js"; s.onload = () => window.ZXing ? res(window.ZXing) : rej(new Error("scanner didn't load")); s.onerror = () => { zxingP = null; rej(new Error("no connection to load the scanner")); }; document.head.appendChild(s); }); }
async function offLookup(code) {
  const mine = S.customFoods.find(f => f.barcode === code);
  if (mine && ((mine.v2 || mine.unit) && mine.kcal100 > 0 || navigator.onLine === false)) return mine;
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_en,product_name_fr,product_name_de,brands,nutriments,serving_quantity,serving_size,quantity,product_quantity,product_quantity_unit,serving_quantity_unit,categories_tags,image_front_small_url,image_front_url`);
  if (!r.ok && r.status !== 404) { if (mine) return mine; throw new Error("Open Food Facts didn't answer"); }
  const j = await r.json(); if (!j || j.status !== 1 || !j.product) return mine || null;
  const p = j.product, n = p.nutriments || {}, nm = (p.product_name || p.product_name_en || p.product_name_fr || p.product_name_de || "").trim();
  const sq = +p.serving_quantity || (parseQty(p.serving_size) || {}).v || null;
  const per100 = key => { for (const s of ["_100g", "_prepared_100g", ""]) if (n[key + s] != null && n[key + s] !== "") return +n[key + s]; if (sq && n[key + "_serving"] != null) return +n[key + "_serving"] / sq * 100; return null; };
  let k = per100("energy-kcal"); if (k == null) { const kj = per100("energy-kj") ?? per100("energy"); if (kj != null) k = kj / 4.184; }
  if (k == null) { const q0 = parseQty(p.quantity), drink = !!(q0 && q0.ml) || /\b(drink|energy|cola|soda|juice|jus|lemonade|limonade|ice ?tea|eau|water|beer|bière|monster|red ?bull|smoothie|boisson)\b/i.test(nm + " " + (p.brands || "")); return { name: nm || "", brand: (p.brands || "").split(",")[0].trim(), img: p.image_front_small_url || p.image_front_url || "", barcode: code, incomplete: true, ...(q0 ? { pack: Math.round(q0.v) } : {}), ...(drink ? { unit: "ml" } : {}) }; }
  const brand = (p.brands || "").split(",")[0].trim();
  const q = parseQty(p.quantity) || parseQty(p.serving_size), liquid = !!(q && q.ml) || /\b(drink|energy|cola|soda|juice|jus|lemonade|limonade|ice ?tea|eau|water|beer|bière|monster|red ?bull|smoothie|boisson)\b/i.test(nm + " " + (p.brands || "")) || /^(ml|cl|l)$/i.test(p.product_quantity_unit || "") || /^(ml|cl|l)$/i.test(p.serving_quantity_unit || "") || (p.categories_tags || []).some(c => /beverages|drinks|boissons/.test(c));
  const pack = q ? Math.round(q.v) : (+p.product_quantity || null), serving = sq;
  const o1 = k2 => { const v = per100(k2); return v == null ? undefined : r1(v); };
  return { name: nm || "Product", brand, kcal100: r1(+k), p100: r1(per100("proteins") || 0), c100: r1(per100("carbohydrates") || 0), f100: r1(per100("fat") || 0), sugar100: o1("sugars"), sat100: o1("saturated-fat"), fibre100: o1("fiber"), salt100: o1("salt"), img: p.image_front_small_url || p.image_front_url || "", barcode: code, serving, pack, v2: 1, src: "off", ...(liquid ? { unit: "ml" } : {}) };
}
function barcodeOpen() {
  const picker = topSheet(); const st = { msg: "Starting camera…", reader: null };
  const stop = () => { try { st.reader && st.reader.reset(); } catch (e) { } st.reader = null; };
  const sh = openSheet(() => `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="closeSheet">Cancel</button><div class="ttl">Scan barcode</div><button class="navbtn" data-a="barcodeType">Type it</button></div>
    <div class="bcwrap"><video id="bcv" playsinline muted autoplay></video><div class="bcline"></div></div><div class="secfoot center" id="bcmsg">${esc(st.msg)}</div>`, { onClose: stop });
  sh.picker = picker; sh.stopScan = stop;
  const msg = m => { const el = $("#bcmsg", sh.el); if (el) el.textContent = m; };
  sh.found = async code => {
    stop(); msg(`Found ${code} — looking it up…`);
    const mine = S.customFoods.find(f => f.barcode === code);
    if (mine && mine.kcal100 > 0 && mine.db) { closeSheet(sh); addFromDB(mine, picker); return; }
    let off = null; try { off = await offLookup(code); } catch (e) { }
    closeSheet(sh);
    const pre = { ...(off && !off.incomplete ? off : off ? { name: off.name, brand: off.brand, img: off.img, unit: off.unit, pack: off.pack } : {}), ...(mine ? { ...mine, ...(off && !off.incomplete && !(mine.kcal100 > 0) ? off : {}), id: mine.id || uid() } : {}), barcode: code };
    productEditor(pre, { isNew: !mine || !mine.db, found: !!(off && !off.incomplete), onSave: f => addFromDB(f, picker) });
  };
  (async () => {
    try {
      const Z = await loadZXing(); if (!sh.wrap.isConnected) return;
      const hints = new Map(); hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]);
      st.reader = new Z.BrowserMultiFormatReader(hints, 300);
      msg("Point the camera at the barcode");
      await st.reader.decodeFromConstraints({ video: { facingMode: "environment" } }, $("#bcv", sh.el), (res) => { if (res && st.reader && !st.hit) { st.hit = 1; sh.found(res.getText()); } });
    } catch (e) { msg(e && e.name === "NotAllowedError" ? "Camera access was blocked. Allow it in Settings → Safari (or for this app), or tap “Type it”." : `Camera couldn't start (${e.message || e}). Tap “Type it” to enter the number.`); }
  })();
}

/* ---- smart rest: heavy compounds rest longest, isolation shortest ---- */
const ISO_RE = /curl|extension|raise|fly|flye|crossover|cross-over|pushdown|push-down|kickback|shrug|calf|crunch|pec deck|face pull|lateral|adduct|abduct|wrist|pullover|leg curl|leg extension|reverse fly|sit-up|plank|twist/i;
const HEAVY_RE = /squat|deadlift|bench press|overhead press|military press|barbell row|bent[- ]over row|pendlay|clean|rack pull|good morning|front squat|hip thrust|leg press|hack squat/i;
function restTier(id) {
  const e = EX(id), n = e.name || "", k = exKind(e);
  if (k === "cardio" || k === "time") return null;
  if (/abs|core/i.test(e.muscle || "") || /\babs\b/i.test(n) || /crunch|sit-up|leg raise|plank|ab wheel|russian twist/i.test(n)) return ["core", 60];
  if ((e.mechanic === "isolation" && !HEAVY_RE.test(n)) || (ISO_RE.test(n) && !/press|row|squat|deadlift/i.test(n.replace(/leg press|leg curl|leg extension/i, "")))) return ["iso", 75];
  if (HEAVY_RE.test(n) && (e.equipment === "Barbell" || /leg press|hack squat|hip thrust/i.test(n))) return /leg press|hack squat|hip thrust/i.test(n) ? ["heavy", 150] : ["heavy", 180];
  return ["comp", 120];
}
function restSecs(ae, s) {
  const p = P(ae.exId);
  if (s.wu) { const t = restTier(ae.exId); return t && t[0] === "heavy" ? 60 : 45; }
  return p.rest;
}
// one-off: give every exercise the recommended rest (runs once the full library is known)
function applySmartRest(silent) {
  const ids = new Set([...S.routines.flatMap(r => r.items), ...Object.keys(S.prog)]); const changed = { heavy: 0, comp: 0, iso: 0, core: 0 };
  ids.forEach(id => { if (!LIB.has(id)) return; const t = restTier(id); if (!t) return; const p = P(id); if (p.rest !== t[1]) { p.rest = t[1]; changed[t[0]]++; } });
  S.settings.restV = 1; save();
  const n = Object.values(changed).reduce((a, b) => a + b, 0);
  if (!silent) alertBox({ title: "Rest times updated ⏱", msg: n ? `${n} exercise${n > 1 ? "s" : ""} adjusted in your routines:<br><b>3:00</b> heavy barbell lifts · <b>2:30</b> leg press, hack squat, hip thrust · <b>2:00</b> other compound lifts · <b>1:15</b> isolation · <b>1:00</b> core<br><br>After each set it adapts: +30 s when you go to failure or have 0 reps left, −15 s when you had 3+ left.` : "Your rest times already match the recommendations." });
  return n;
}

/* ---- set types & effort ---- */
// RIR or a failure set logged on the set that just started the rest → stretch or trim that rest
function restAdjFor(ae, s) {
  if (!rest || rest.set !== s || S.settings.smartRest === false) return;
  const want = s.t === "fail" || s.rir === 0 ? 30 : s.rir >= 3 ? -15 : 0, delta = want - (rest.adj || 0);
  if (!delta) return; rest.adj = want; rest.end += delta * 1000; rest.total = Math.max(15, rest.total + delta);
  toast(delta > 0 ? "Hard set — rest +30 s" : "Easy set — rest −15 s");
}

/* ============ My foods: a clean product database ============ */
// photos live in their own IndexedDB (not mixed with body progress photos)
let fpdb = null; const fpURL = new Map();
function fpDB() { return fpdb = fpdb || new Promise((res, rej) => { try { const r = indexedDB.open("coach-foodpics", 1); r.onupgradeneeded = () => r.result.createObjectStore("p", { keyPath: "id" }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }); }
async function fpOp(mode, fn) { const db = await fpDB(); return new Promise((res, rej) => { const tx = db.transaction("p", mode), st = tx.objectStore("p"); const r = fn(st); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); }); }
async function fpPut(blob) { const id = "fp" + uid(); await fpOp("readwrite", st => st.put({ id, blob })); fpURL.set(id, URL.createObjectURL(blob)); return id; }
function fpDel(id) { if (id) fpOp("readwrite", st => st.delete(id)).catch(() => { }); }
const _blobToDataURL = b => new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res(null); fr.readAsDataURL(b); });
async function idbDump(opFn) { try { const all = await opFn("readonly", st => st.getAll()); const out = []; for (const r of (all || [])) { const o = { ...r }; if (r.blob instanceof Blob) { const d = await _blobToDataURL(r.blob); if (!d) continue; o.blob = d; } out.push(o); } return out; } catch (e) { return []; } }
async function idbLoad(opFn, arr) { if (!Array.isArray(arr)) return; for (const r of arr) { const o = { ...r }; if (typeof o.blob === "string") { try { o.blob = await (await fetch(o.blob)).blob(); } catch (e) { continue; } } try { await opFn("readwrite", st => st.put(o)); } catch (e) { } } }
async function fpHydrate(root = document) {
  for (const im of root.querySelectorAll("img[data-fp]:not([src])")) {
    const id = im.dataset.fp; if (!fpURL.has(id)) { try { const r = await fpOp("readonly", st => st.get(id)); if (r) fpURL.set(id, URL.createObjectURL(r.blob)); } catch (e) { } }
    if (fpURL.has(id)) im.src = fpURL.get(id);
  }
}
new MutationObserver(() => { if (document.querySelector("img[data-fp]:not([src])")) fpHydrate(); }).observe(document.documentElement, { childList: true, subtree: true });
async function pickEmoji(cur) { const v = await ask("Emoji", cur || "", { mode: "text", msg: "Switch to the emoji keyboard (🌐 key) and pick one." }); if (v == null) return null; const seg = (window.Intl && Intl.Segmenter) ? [...new Intl.Segmenter().segment(v.trim())].map(s => s.segment) : [...v.trim()]; return seg[0] || null; }
/* food emojis: picked automatically from the name, changeable per food or meal */
const EMOJI_MAP = [
  [/peanut butter/, "🥜"], [/sweet potato/, "🍠"], [/rice cake/, "🍘"], [/ice ?cream/, "🍨"], [/olive oil|\boil\b/, "🫒"], [/protein|whey|shake/, "🥤"],
  [/banana/, "🍌"], [/apple/, "🍎"], [/orange|mandarin|clementine/, "🍊"], [/strawberr/, "🍓"], [/berr|blueberr|raspberr/, "🫐"], [/grape/, "🍇"], [/pear\b/, "🍐"], [/peach|apricot/, "🍑"], [/kiwi/, "🥝"], [/mango/, "🥭"], [/pineapple/, "🍍"], [/lemon|lime/, "🍋"], [/melon/, "🍈"], [/watermelon/, "🍉"], [/cherr/, "🍒"], [/avocado/, "🥑"], [/coconut/, "🥥"],
  [/oat|porridge|muesli|müsli|granola|cereal|cornflakes/, "🥣"], [/yog|skyr|quark|cottage/, "🥛"], [/milk|latte/, "🥛"], [/cheese|gouda|mozzarella|feta|parmesan|emmental/, "🧀"], [/butter/, "🧈"], [/egg/, "🥚"],
  [/chicken/, "🍗"], [/turkey/, "🦃"], [/beef|steak|mince|burger/, "🥩"], [/bacon|ham\b|pork|sausage/, "🥓"], [/salmon|cod|tuna|fish|trout|sardine|mackerel/, "🐟"], [/shrimp|prawn/, "🍤"],
  [/rice|risotto|quinoa|couscous/, "🍚"], [/pasta|spaghetti|penne|noodle/, "🍝"], [/bread|toast|bagel|baguette/, "🍞"], [/wrap|tortilla|burrito/, "🌯"], [/pizza/, "🍕"], [/fries|chips/, "🍟"], [/potato/, "🥔"],
  [/broccoli|cauliflower/, "🥦"], [/carrot/, "🥕"], [/tomato/, "🍅"], [/cucumber|courgette|zucchini/, "🥒"], [/salad|lettuce|spinach|kale|rocket/, "🥬"], [/pepper|paprika/, "🫑"], [/corn/, "🌽"], [/mushroom/, "🍄"], [/onion/, "🧅"], [/garlic/, "🧄"], [/bean|lentil|chickpea|hummus|pea\b|peas/, "🫘"], [/asparagus/, "🌱"], [/vegetable|veg\b|veggie/, "🥗"],
  [/nut|almond|walnut|cashew|pistachio|hazelnut|seed/, "🥜"], [/chocolate|cocoa|nutella/, "🍫"], [/honey/, "🍯"], [/jam|marmalade/, "🍓"], [/cookie|biscuit/, "🍪"], [/cake|muffin|brownie/, "🍰"], [/croissant|pastry/, "🥐"], [/ketchup|sauce|mayo/, "🥫"], [/soy/, "🥢"], [/tofu/, "🧊"],
  [/coffee|espresso|cappuccino/, "☕"], [/\btea\b/, "🍵"], [/water/, "💧"], [/beer/, "🍺"], [/wine/, "🍷"], [/juice/, "🧃"], [/cola|soda|energy|monster|red ?bull|drink|lemonade/, "🥤"],
];
const emojiFor = name => { const n = String(name || "").toLowerCase(); for (const [re, e] of EMOJI_MAP) if (re.test(n)) return e; return ""; };
const foodEmoji = f => f && (f.emoji || (S.customFoods.find(x => x.name === f.name) || {}).emoji || emojiFor(f.name)) || "";
const mealEmoji = m => m && (m.emoji || emojiFor(m.name.replace(/(no )?gym day/i, "")) || (m.items || []).map(i => foodEmoji(i)).find(Boolean)) || "";
const foodThumb = (f, sz = 44) => f && f.photo ? `<img class="fthumb" data-fp="${esc(f.photo)}" style="width:${sz}px;height:${sz}px" alt="">` : f && f.img && !f.emoji ? `<img class="fthumb" src="${esc(f.img)}" style="width:${sz}px;height:${sz}px" alt="">` : (() => { const e = f && (f.emoji || (f.items ? mealEmoji(f) : foodEmoji(f))); return e ? `<span class="fthumb emo" style="width:${sz}px;height:${sz}px;font-size:${Math.round(sz * .58)}px">${e}</span>` : `<span class="fthumb ph" style="width:${sz}px;height:${sz}px">${esc((f && f.name || "?").trim().slice(0, 1).toUpperCase())}</span>`; })();
const foodTitle = f => esc(f.name) + (f.brand ? ` <span class="muted">· ${esc(f.brand)}</span>` : "");
const NUTRI = [["kcal100", "Calories", "kcal"], ["p100", "Protein", "g"], ["c100", "Carbohydrates", "g"], ["sugar100", "  of which sugars", "g"], ["f100", "Fat", "g"], ["sat100", "  of which saturates", "g"], ["fibre100", "Fibre", "g"], ["salt100", "Salt", "g"]];
const LABEL_PROMPT2 = `This photo shows a food or drink package — usually its nutrition table. Read the values PER 100 g (or PER 100 ml for drinks). If only per-portion values are printed, convert to per 100 using the portion size. Reply with JSON only, no other text:
{"name":"product name if printed, else null","brand":"brand if printed, else null","unit":"g or ml","per100":{"kcal":0,"protein":0,"carbs":0,"sugars":0,"fat":0,"saturates":0,"fibre":0,"salt":0},"serving":"portion size as printed, e.g. 30 g or 250 ml, or null","pack":"net quantity as printed, e.g. 500 ml, or null"}
Use null for anything not printed. kcal must be kilocalories (convert from kJ ÷ 4.184 if only kJ is printed).`;
const ESTIMATE_PROMPT = hint => `You are a nutrition expert. ${hint}
Give your best ESTIMATE of the typical nutrition PER 100 g (or PER 100 ml if it is a drink). Reply with JSON only, no other text:
{"name":"short food name","brand":"brand if known, else null","unit":"g or ml","per100":{"kcal":0,"protein":0,"carbs":0,"sugars":0,"fat":0,"saturates":0,"fibre":0,"salt":0},"serving":"typical portion like 30 g or 250 ml, or null","confidence":"high|medium|low"}
kcal in kilocalories. Estimate from typical values for this kind of food; approximating is fine.`;
function pickPhoto(cb) { const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) cb(f); }; inp.click(); }
function productEditor(pre = {}, opt = {}) {
  const st = { f: { unit: "g", ...pre }, opt, busy: "", per: "piece" };
  if (!st.f.id) st.f.id = uid();
  const sh = openSheet(me => {
    const f = st.f, u = f.unit === "ml" ? "ml" : "g", inp = (k, ph, mode = "decimal", w = "") => `<input class="inl" data-pf="${k}" inputmode="${mode}" placeholder="${ph}" value="${f[k] != null && f[k] !== "" ? esc(f[k]) : ""}"${w ? ` style="width:${w}"` : ""}>`;
    let h = `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="closeSheet">Cancel</button><div class="ttl">${opt.isNew ? "New product" : "Edit food"}</div><button class="navbtn bold" data-a="pfSave">Save</button></div>`;
    h += `<div class="pfhead"><button class="pfphoto" data-a="pfPhoto">${f.photo || f.img || foodEmoji(f) ? foodThumb(f, 96) : `<span>${IC.camera}<br>Product<br>photo</span>`}</button><div style="flex:1;min-width:0">
      <input class="pfname" data-pf="name" placeholder="Product name" value="${esc(f.name || "")}"><input class="pfbrand" data-pf="brand" placeholder="Brand (optional)" value="${esc(f.brand || "")}">
      ${f.barcode ? `<div class="muted" style="font-size:13px;margin-top:4px">▮▯▮ ${esc(f.barcode)}${opt.found ? " · found in Open Food Facts" : ""}</div>` : ""}</div></div>`;
    const labelDone = !!f.label;
    h += `<div class="sec"><button class="labelbtn ${labelDone ? "done" : ""}" data-a="pfLabel" ${st.busy ? "disabled" : ""}>${st.busy ? `<div class="spinner" style="width:22px;height:22px;margin:0"></div> ${esc(st.busy)}` : labelDone ? `${foodThumb({ photo: f.label }, 40)}<span><b>Nutrition table read ✓</b><br><small>Tap to photograph it again</small></span>` : `${IC.camera}<span><b>Photograph the nutrition table</b><br><small>Coach reads every value — you just check them</small></span>`}</button></div>`;
    h += `<div class="sec" style="display:flex;gap:8px"><button class="btn small gray" style="flex:1;white-space:nowrap" data-a="pfDescribe"${st.busy ? " disabled" : ""}>✨ Describe to AI</button><button class="btn small gray" style="flex:1;white-space:nowrap" data-a="pfEstimate"${st.busy ? " disabled" : ""}>📷 Estimate from photo</button></div><div class="secfoot">No nutrition label? Let the AI estimate the calories and macros from a description or a photo of the food.</div>`;
    // counted by the piece (gum): the table shows what 1 piece holds, "Per 100 g" is the label itself, to check or change
    const sv = f.piece ? num(String(f.serving ?? "")) : 0, one = sv > 0 && st.per === "piece", v1 = x => { const n = num(String(x ?? "")); return isNaN(n) ? "–" : String(+(n * sv / 100).toFixed(2)); };
    if (sv > 0) h += `<div class="seg">${[["piece", "1 " + f.piece], ["100", "Per 100 " + u]].map(([k, l]) => `<button class="${(one ? "piece" : "100") === k ? "on" : ""}" data-a="pfPer" data-k="${k}">${esc(l)}</button>`).join("")}</div>`;
    if (one) h += `<div class="sechead"><span>Nutrition per ${esc(f.piece)} (${r1(sv)} ${u})</span></div><div class="sec"><div class="group">${NUTRI.map(([k, l, un]) => row({ t: l.startsWith("  ") ? `<span class="muted" style="padding-left:14px">${esc(l.trim())}</span>` : esc(l), tail: `<span class="v">${v1(f[k])}</span><span class="v" style="margin-left:6px;width:30px">${un}</span>` })).join("")}</div></div>`;
    else {
    if (!(sv > 0)) h += `<div class="seg">${[["g", "Food (per 100 g)"], ["ml", "Drink (per 100 ml)"]].map(([k, l]) => `<button class="${u === k ? "on" : ""}" data-a="pfUnit" data-k="${k}">${l}</button>`).join("")}</div>`;
    h += `<div class="sechead"><span>Nutrition per 100 ${u}</span></div><div class="sec"><div class="group">${NUTRI.map(([k, l, un]) => row({ t: l.startsWith("  ") ? `<span class="muted" style="padding-left:14px">${esc(l.trim())}</span>` : esc(l), tail: inp(k, "–") + `<span class="v" style="margin-left:6px;width:30px">${un}</span>` })).join("")}</div>
      ${f.piece !== "gum" && f.kcal100 > 0 && (+f.p100 || 0) * 4 + (+f.c100 || 0) * 4 + (+f.f100 || 0) * 9 > f.kcal100 * 1.35 ? `<div class="secfoot" style="color:var(--orange)">⚠︎ The macros add up to more calories than listed — double-check the numbers.</div>` : ""}</div>`;
    }
    h += `<div class="sechead"><span>Sizes</span></div><div class="sec"><div class="group">${row({ t: `Whole pack`, tail: inp("pack", "e.g. 500", "decimal", "80px") + `<span class="v" style="margin-left:6px;width:30px">${u}</span>` })}${row({ t: f.piece ? "1 " + esc(f.piece) : `One serving`, tail: inp("serving", "e.g. 250", "decimal", "80px") + `<span class="v" style="margin-left:6px;width:30px">${u}</span>` })}</div><div class="secfoot">These become one-tap buttons when you add it (“1 pack”, “1 ${esc(f.piece || "serving")}”).</div></div>`;
    return h;
  });
  sh.st = st; return sh;
}
async function pfEstimateRun(sh, img, text) {
  sh.st.busy = img ? "Estimating from the photo\u2026" : "Estimating\u2026"; sh.refresh();
  try {
    const hint = img ? "Look at this photo of a food or drink and identify what it is." : `The food is: "${String(text).replace(/"/g, "'")}".`;
    const o = img ? await analyzeFood(img, ESTIMATE_PROMPT(hint)) : await analyzeText(ESTIMATE_PROMPT(hint));
    const p = o.per100 || o, f = sh.st.f;
    const map = { kcal100: p.kcal ?? p.kcal100, p100: p.protein ?? p.protein100, c100: p.carbs ?? p.carbs100, sugar100: p.sugars, f100: p.fat ?? p.fat100, sat100: p.saturates, fibre100: p.fibre ?? p.fiber, salt100: p.salt };
    let n = 0; Object.entries(map).forEach(([k, v]) => { const x = num(String(v ?? "")); if (v != null && !isNaN(x)) { f[k] = r1(x); n++; } });
    if (o.name && !String(f.name || "").trim()) f.name = String(o.name).slice(0, 50);
    if (o.brand && !String(f.brand || "").trim()) f.brand = String(o.brand).slice(0, 30);
    if (/ml/i.test(o.unit || "")) f.unit = "ml"; else if (/^g/i.test(o.unit || "")) f.unit = "g";
    const sv = parseQty(o.serving); if (sv && !f.serving) f.serving = Math.round(sv.v);
    f.src = "estimate"; sh.st.busy = ""; sh.refresh();
    toast(n ? `Estimated ${n} values${o.confidence === "low" ? " (rough \u2014 double-check)" : ""} \u2014 check them, then Save` : "Couldn't estimate \u2014 try a clearer photo or description");
  } catch (e) { sh.st.busy = ""; sh.refresh(); alertBox({ title: "Couldn't estimate", msg: e.message === "NOKEY" ? "This needs your AI key (Settings \u2014 the same key the meal scan uses). You can still type the values in." : esc(e.message) }); }
}
// keep typed values when the editor re-renders
document.addEventListener("input", e => { const el = e.target.closest && e.target.closest("[data-pf]"); if (!el) return; const sh = topSheet(); if (sh && sh.st && sh.st.f) sh.st.f[el.dataset.pf] = el.value; });
function addFromDB(f, picker) {
  const base = { name: f.name, kcal100: f.kcal100, p100: f.p100, c100: f.c100, f100: f.f100, fid: f.id };
  (async () => {
    const last = (S.recentFoods.find(x => x.name === f.name) || {}).grams;
    const grams = await gramsPrompt(f, last || (f.unit === "ml" ? (f.pack && f.pack <= 1000 ? f.pack : f.serving || 330) : f.serving || 100)); if (!(grams > 0)) return;
    if (picker && picker.onPick && picker.wrap.isConnected) { closeSheet(picker); picker.onPick(withUnit(f, { ...base, grams })); }
    else { const meal = mealNow(); (S.meals[dkey()] = S.meals[dkey()] || []).push(withUnit(f, { id: uid(), meal, ...base, grams })); rememberFood({ ...base, grams, unit: f.unit }); save(); rerender(); toast(`Added to ${MEALS.find(m => m[0] === meal)[1].toLowerCase()}`); }
  })();
}
function dbSaveFood(f) {
  const old = S.customFoods.find(x => x.id === f.id) || S.customFoods.find(x => f.barcode && x.barcode === f.barcode);
  const clean = { ...f, db: 1, updated: Date.now() };
  ["kcal100", "p100", "c100", "f100", "sugar100", "sat100", "fibre100", "salt100", "pack", "serving"].forEach(k => { if (clean[k] === "" || clean[k] == null) { delete clean[k]; return; } const n = num(String(clean[k])); if (isNaN(n)) delete clean[k]; else clean[k] = r1(n); });
  ["kcal100", "p100", "c100", "f100"].forEach(k => { if (clean[k] == null) clean[k] = 0; });
  if (clean.unit !== "ml") delete clean.unit;
  delete clean.incomplete; delete clean.mine;
  S.customFoods = [clean, ...S.customFoods.filter(x => x !== old && x.id !== clean.id && !(clean.barcode && x.barcode === clean.barcode))];
  // keep recent foods + portions in step (also when renamed)
  const oldName = old ? old.name : null;
  S.recentFoods.forEach(r => { if (r.name === clean.name || r.name === oldName || (r.fid && r.fid === clean.id)) Object.assign(r, { name: clean.name, kcal100: clean.kcal100, p100: clean.p100, c100: clean.c100, f100: clean.f100, fid: clean.id }, clean.unit ? { unit: "ml" } : {}); if (!clean.unit && r.fid === clean.id) delete r.unit; });
  S.portions = S.portions || {};
  if (oldName && oldName !== clean.name && S.portions[oldName]) { S.portions[clean.name] = S.portions[oldName]; delete S.portions[oldName]; }
  const ps = (S.portions[clean.name] || []).filter(p => !p.auto && !/^1 (serving|pack|bottle)/.test(p.label));
  if (clean.pack && clean.pack <= 3000) ps.push({ label: clean.unit === "ml" ? "1 bottle/can" : "1 pack", g: clean.pack, auto: 1 });
  if (clean.serving && clean.serving !== clean.pack && clean.serving !== 100) ps.push({ label: "1 " + (clean.piece || "serving"), g: clean.serving, auto: 1 });
  S.portions[clean.name] = cleanPortions(ps); if (!S.portions[clean.name].length) delete S.portions[clean.name];
  save(); return clean;
}

/* ---- Food routine: prepared meals logged as ONE entry (name + photo) ---- */
const VEG_GENERIC = { name: "Mixed vegetables", kcal100: 30, p100: 2, c100: 5, f100: .3 };
const VEG_NAMES = ["Broccoli", "Green beans", "Carrots", "Courgette / zucchini", "Spinach", "Bell pepper", "Tomato", "Cucumber", "Mixed salad", "Mushrooms", "Onion", "Peas", "Sweetcorn", "Cauliflower", "Asparagus"];
const SLOT_ORDER = { breakfast: 0, morning: 1, lunch: 2, pretrain: 3, dinner: 4, snack: 5 };
// always in the order of the day (breakfast → … → snacks); arrows only reorder meals within the same meal time
const routineMeals = () => [...(S.savedMeals || [])].sort((a, b) => (SLOT_ORDER[a.slot] ?? 6) - (SLOT_ORDER[b.slot] ?? 6) || (a.order ?? 99) - (b.order ?? 99));
const mealLoggedOn = (m, day) => (S.meals[day] || []).some(i => i.mealId === m.id);
/* menus (folders): "Gym day", "No gym day"… — the card picks today's automatically */
function menus() { if (!S.menus || !S.menus.length) S.menus = [{ id: "gym", name: "Gym day" }, { id: "rest", name: "No gym day" }]; return S.menus; }
const menuOf = m => m.menu && menus().some(x => x.id === m.menu) ? m.menu : menus()[0].id;
const menuName = id => (menus().find(x => x.id === id) || menus()[0]).name;
function isGymDay(day) { const r = (S.plan || {})[parseKey(day).getDay()]; return S.workouts.some(w => w.date === day) || !!(r && S.routines.some(x => x.id === r)); }
// what really happened wins over the plan: you picked a menu > the latest of (your last routine meal / a workout) > planned gym day you skipped > the plan
function planMenu(day) { const ids = menus().map(x => x.id), r = (S.plan || {})[parseKey(day).getDay()], planned = !!(r && S.routines.some(x => x.id === r)); return planned ? (ids.includes("gym") ? "gym" : ids[0]) : (ids.includes("rest") ? "rest" : ids[0]); }
function usualTrainHour() { const hs = S.workouts.slice(-12).map(w => { const d = new Date(w.start); return d.getHours() + d.getMinutes() / 60; }); return hs.length ? median(hs) : null; }
function trainedOn(day) { const ws = S.workouts.filter(w => w.date === day).map(w => w.start); if (S.active && dkey(new Date(S.active.start)) === day) ws.push(S.active.start); return ws.length ? Math.max(...ws) : 0; }
function dayMenu(day) {
  const ids = menus().map(x => x.id), gymId = ids.includes("gym") ? "gym" : ids[0], restId = ids.includes("rest") ? "rest" : ids[0];
  const ov = (S.menuDay || {})[day]; if (ov && ids.includes(ov)) return { id: ov, why: "you picked it" };
  const L = (S.meals[day] || []).filter(i => i.mealId), last = L[L.length - 1], lm = last && (S.savedMeals || []).find(m => m.id === last.mealId);
  const wAt = trainedOn(day), mAt = lm ? (last.at || 1) : 0;
  if (wAt && wAt >= mAt) return { id: gymId, why: (S.workouts.some(w => w.date === day) ? "you trained today" : "you're training now") };
  if (lm) return { id: menuOf(lm), why: `you had ${lm.name}` };
  const planned = (() => { const r = (S.plan || {})[parseKey(day).getDay()]; return !!(r && S.routines.some(x => x.id === r)); })();
  if (planned && day === dkey()) { const u = usualTrainHour(), n = new Date(), h = n.getHours() + n.getMinutes() / 60; if (u != null && h > Math.min(23, u + 2.5)) return { id: restId, why: `no workout today (you usually train around ${String(Math.floor(u)).padStart(2, "0")}:${String(Math.round((u % 1) * 60)).padStart(2, "0")})` }; }
  if (planned && day < dkey()) return { id: restId, why: "no workout that day" };
  return planned ? { id: gymId, why: "training day in your plan" } : { id: restId, why: "rest day in your plan" };
}
function routineCard() {
  const all = routineMeals(); if (!all.length) return `<div class="sec"><div class="group">${row({ ico: "list", bg: "var(--orange)", t: "Set up your usual meals", s: "Then each meal suggests what you normally eat", a: "openFoodRoutine", chev: 1 })}</div></div>`;
  if (menus().length < 2) return "";
  const dm = dayMenu(foodDay);
  return `<div class="sec"><button class="menuline" data-a="menuSwitch">${IC.spark}<span><b>${esc(menuName(dm.id))}</b> meals · ${esc(dm.why)}</span><span class="sw">Change</span></button></div>`;
}
// fill flexible slots (vegetables…) for today, then log the meal as one entry
async function resolveFlex(m) {
  const items = [];
  for (const it of m.items) {
    if (!it.flex) { items.push({ ...it }); continue; }
    const hist = (S.flexHist = S.flexHist || {})[it.name] || [];
    const pool = [...hist, ...VEG_NAMES.filter(n => !hist.includes(n)).slice(0, Math.max(0, 6 - hist.length))];
    const k = await actionSheet(`${it.name} today? (at least ${fmtN(it.grams)} g)`, [...pool.map(n => ({ t: n })), { t: "Mixed / I don't know" }, { t: "Search…" }]);
    if (k < 0) return null;
    let f = null;
    if (k < pool.length) f = allFoods().find(x => x.name === pool[k]) || S.recentFoods.find(x => x.name === pool[k]);
    else if (k === pool.length) f = VEG_GENERIC;
    else f = await new Promise(res => { let picked = false; const sh = foodPicker(x => { picked = true; res(x); }); sh.onClose = () => { if (!picked) setTimeout(() => res(null), 0); }; });
    if (!f) return null;
    const g = f.grams && k > pool.length ? f.grams : await gramsPrompt({ ...f, name: f.name }, it.grams); if (!(g > 0)) return null;
    if (f !== VEG_GENERIC) S.flexHist[it.name] = [f.name, ...hist.filter(n => n !== f.name)].slice(0, 6);
    items.push({ name: f.name, kcal100: f.kcal100, p100: f.p100, c100: f.c100, f100: f.f100, grams: g, flexOf: it.name });
  }
  return items;
}
function mealEntry(m, items, slot) {
  const sv = Math.max(1, +m.servings || 1), parts = items.map(i => ({ ...i, grams: r1((+i.grams || 0) / sv) })), t = mealTotals({ items: parts }), g = Math.max(1, t.g);
  return { id: uid(), at: Date.now(), meal: slot || m.slot || mealNow(), name: m.name, mealId: m.id, ...(m.photo ? { photo: m.photo } : {}), grams: Math.round(g), kcal100: r1(t.k / g * 100), p100: r1(t.p / g * 100), c100: r1(t.c / g * 100), f100: r1(t.f / g * 100), parts };
}
async function logRoutineMeal(m, slot, adjust) {
  let items = await resolveFlex(m); if (!items) return;
  if (adjust) { const ok = await new Promise(res => { const sh = mealBuilder({ ...m, items }, { mode: "once", onSave: mm => { items = mm.items; res(true); } }); sh.onClose = () => setTimeout(() => res(false), 0); }); if (!ok) return; }
  const before = dayMenu(foodDay).id;
  const e = mealEntry(m, items, slot); (S.meals[foodDay] = S.meals[foodDay] || []).push(e); if (S.menuDay && S.menuDay[foodDay] && S.menuDay[foodDay] !== menuOf(m)) delete S.menuDay[foodDay]; save(); rerender();
  toastUndo(menuOf(m) !== before ? `${m.name} added — showing ${menuName(menuOf(m))} meals now` : `${m.name} added`, () => { S.meals[foodDay] = (S.meals[foodDay] || []).filter(x => x.id !== e.id); save(); rerender(); }); celebrate(checkBadges());
}
// starter: build the usual day from what's in your database (names you already use win)
function starterRoutine() {
  const find = (...names) => { for (const n of names) { const f = S.customFoods.find(x => norm(x.name).includes(norm(n))) || S.recentFoods.find(x => norm(x.name).includes(norm(n))) || allFoods().find(x => norm(x.name) === norm(n)) || allFoods().find(x => norm(x.name).includes(norm(n))); if (f) return f; } return null; };
  const I = (f, g) => f ? { name: f.name, kcal100: f.kcal100, p100: f.p100, c100: f.c100, f100: f.f100, grams: g, ...(f.unit ? { unit: f.unit } : {}), ...(f.id ? { fid: f.id } : {}) } : null;
  const veg = g => ({ flex: 1, name: "Vegetables", grams: g, ...VEG_GENERIC, name: "Vegetables" });
  const oats = find("oats", "oat"), milk = find("semi-skimmed milk", "milk"), yog = find("greek yog", "skyr"), mus = find("muesli", "müsli", "granola"), nuts = find("nut mix", "mixed nuts", "walnut", "almonds"), whey = find("protein powder", "whey"), meat = find("chicken breast, cooked"), rice = find("basmati rice, cooked", "white rice, cooked"), salmon = find("salmon");
  return [
    { name: "Oats & milk", slot: "breakfast", items: [I(oats, 40), I(milk, 200)] },
    { name: "Greek yogurt bowl", slot: "morning", items: [I(yog, 170), I(mus, 25), I(nuts, 10)] },
    { name: "Meat, rice & veg", slot: "lunch", items: [I(meat, 140), I(rice, 130), veg(100)] },
    { name: "Pre-training oats", slot: "pretrain", items: [I(oats, 25), I(milk, 200), I(whey, 25)] },
    { name: "Salmon, rice & veg", slot: "dinner", items: [I(salmon, 130), I(rice, 110), veg(100)] },
  ].map((m, i) => ({ id: uid(), servings: 1, order: i, menu: "gym", ...m, items: m.items.filter(Boolean) }));
}

/* ---- rest-day check: which muscles are recovering, what's next ---- */
function recoveryCard(day) {
  if (!isRestDay(day) || day !== dkey()) return "";
  const last = {}; S.workouts.forEach(w => w.exercises.forEach(e => { if (!e.sets.some(s => s.done && !s.wu)) return; const mg = EX(e.exId).muscle || "Other"; if (!last[mg] || w.start > last[mg]) last[mg] = w.start; }));
  const groups = Object.entries(last).filter(([m]) => !/cardio/i.test(m)).sort((a, b) => b[1] - a[1]);
  if (!groups.length) return "";
  const pw = planWeek(), next = pw.next, nextMus = next ? [...new Set(next.items.map(i => EX(i).muscle))] : [];
  const st = muscleStats(7), bandOf = m => st.last[m] ? mapBand("recovery", st.sets[m], st.daysSince(m), st.lastSets[m]) : 4, col = m => ["green", "orange", "orange", "yellow", "green"][bandOf(m)];
  // count by the calendar, not by elapsed hours, and name the weekday so it's easy to check
  const ago = ts => { const d = Math.round((parseKey(dkey()) - parseKey(dkey(new Date(ts)))) / 864e5); return d <= 0 ? "today" : d === 1 ? "yesterday" : d < 7 ? DAYS[new Date(ts).getDay()] : d < 14 ? "1 wk" : Math.floor(d / 7) + " wk"; };
  // one compact card: what's next on top, every muscle as a small coloured chip (orange = recovering, yellow = almost, green = ready)
  const notReady = nextMus.filter(m => !/cardio/i.test(m) && last[m] && bandOf(m) && bandOf(m) < 3);
  const top = next ? `<div class="rnext"><b>Next: ${esc(next.name)}</b><span>${notReady.length ? `${esc(notReady.join(", "))} still recovering → tomorrow` : "all its muscles are ready"}</span></div>` : "";
  const chips = groups.map(([m, ts]) => `<span class="rchip"><i style="background:var(--${col(m)})"></i>${esc(m)}<em>${ago(ts)}</em></span>`).join("");
  return `<div class="sechead"><span>Rest day · recovery</span></div><div class="sec"><div class="group rcard">${top}${tiredFig()}<div class="rchips">${chips}</div></div></div>`;
}

/* ---- recap: each exercise compared with the previous time you did it ---- */
function recapRows(w) {
  return w.exercises.map(e => {
    const now = e.sets.filter(s => s.done && !s.wu && s.t !== "drop" && +s.r > 0); if (!now.length) return null;
    const prev = lastSession(e.exId, w.start), was = prev ? prev.e.sets.filter(s => s.done && !s.wu && s.t !== "drop" && +s.r > 0) : [];
    const best = L => L.reduce((a, s) => (+s.w || 0) * (1 + s.r / 30) > (+a.w || 0) * (1 + a.r / 30) ? s : a, L[0]);
    const b1 = best(now), reps1 = now.reduce((a, s) => a + +s.r, 0), vol1 = now.reduce((a, s) => a + (+s.w || 0) * +s.r, 0);
    if (!was.length) return { name: EX(e.exId).name, now: `${fmtKg(+b1.w || 0)}×${b1.r}`, was: "", txt: "first time", dir: 0 };
    const b0 = best(was), reps0 = was.reduce((a, s) => a + +s.r, 0), vol0 = was.reduce((a, s) => a + (+s.w || 0) * +s.r, 0);
    let txt, dir;
    if ((+b1.w || 0) > (+b0.w || 0)) { txt = `+${fmtKg((+b1.w || 0) - (+b0.w || 0))} kg`; dir = 1; }
    else if ((+b1.w || 0) < (+b0.w || 0)) { txt = `${fmtKg((+b1.w || 0) - (+b0.w || 0))} kg`; dir = vol1 >= vol0 ? 0 : -1; }
    else if (reps1 !== reps0) { txt = `${reps1 > reps0 ? "+" : ""}${reps1 - reps0} reps`; dir = reps1 > reps0 ? 1 : -1; }
    else { txt = "same"; dir = 0; }
    return { name: EX(e.exId).name, was: `${fmtKg(+b0.w || 0)}×${b0.r}`, now: `${fmtKg(+b1.w || 0)}×${b1.r}`, txt, dir };
  }).filter(Boolean);
}
function recapHTML(w) {
  const rows = recapRows(w); if (!rows.length) return "";
  const up = rows.filter(r => r.dir > 0).length, down = rows.filter(r => r.dir < 0).length;
  return `<div class="sechead"><span>Vs last time</span><span>${up ? `▲ ${up}` : ""}${up && down ? " · " : ""}${down ? `▼ ${down}` : ""}</span></div><div class="sec"><div class="group">${rows.map(r => `<div class="row"><div class="grow"><div class="t ell">${esc(r.name)}</div><div class="s">${r.was ? `${esc(r.was)} → ` : ""}<b style="color:var(--text)">${esc(r.now)}</b></div></div><span class="recap ${r.dir > 0 ? "up" : r.dir < 0 ? "down" : ""}">${r.dir > 0 ? "▲ " : r.dir < 0 ? "▼ " : ""}${esc(r.txt)}</span></div>`).join("")}</div><div class="secfoot">Best set per exercise (warm-ups and drop sets left out), compared with the previous time you did it.</div></div>`;
}

/* ---- meal-time nudge: it's lunch time and lunch isn't logged → offer your usual lunch ---- */
function mealNudge() {
  const day = dkey(), k = mealNow(), off = (S.nudgeOff || {})[day] || [];
  // hide once this meal (or a later one) has anything logged, or the day's calories are already reached
  const ord = MEALS.map(x => x[0]), ki = ord.indexOf(k), items = S.meals[day] || [];
  if (isCheatDay(day) || off.includes(k) || items.some(i => ord.indexOf(i.meal) >= ki) || dayFood(day).kcal >= (S.settings.kcalGoal || 1e9)) return "";
  const m = (S.savedMeals || []).filter(x => x.slot === k && menuOf(x) === dayMenu(day).id && !mealLoggedOn(x, day))[0]; if (!m) return "";
  const t = mealTotals(m), sv = Math.max(1, +m.servings || 1), label = MEALS.find(x => x[0] === k)[1];
  return `<div class="sec"><div class="nudge">${foodThumb(m, 40)}<div class="grow"><div class="t">${esc(label)} time — log ${esc(m.name)}?</div><div class="s">${fmtN(t.k / sv)} kcal · P ${Math.round(t.p / sv)}${m.items.some(i => i.flex) ? " · 🥦 pick veg" : ""}</div></div><button class="addchip" data-a="nudgeAdd" data-id="${m.id}" data-k="${k}">Add</button><button class="nudgex" data-a="nudgeOff" data-k="${k}" aria-label="Not now">${IC.xmark}</button></div></div>`;
}

/* ---- My foods & meals screen ---- */
let myTab = "foods", myQ = "";
const per100Line = f => `${Math.round(f.kcal100 || 0)} kcal · P ${r1(f.p100 || 0)} · C ${r1(f.c100 || 0)} · F ${r1(f.f100 || 0)} / 100 ${unitOf(f)}`;
function mealTotals(m) { const tot = { k: 0, p: 0, c: 0, f: 0, g: 0 }; (m.items || []).forEach(i => { const x = (+i.grams || 0) / 100; tot.k += i.kcal100 * x; tot.p += i.p100 * x; tot.c += i.c100 * x; tot.f += i.f100 * x; tot.g += +i.grams || 0; }); return tot; }
SCR.myFoods = () => {
  let h = nav("My foods", { back: "Food", right: `<button class="navbtn" data-a="myAdd">${IC.plus}</button>` }) + `<div class="large">My foods</div><div class="subhead">Your own product database — exact labels, photos, and meals built from them.</div>`;
  h += `<div class="seg">${[["foods", `Foods · ${S.customFoods.length}`], ["meals", `Routine · ${(S.savedMeals || []).length}`]].map(([k, l]) => `<button class="${myTab === k ? "on" : ""}" data-a="myTab" data-k="${k}">${l}</button>`).join("")}</div>`;
  if (myTab === "foods") {
    h += `<div class="search">${IC.search}<input data-i="mySearch" placeholder="Search my foods" value="${esc(myQ)}" autocomplete="off"></div><div id="mylist">${myFoodsList()}</div>`;
  } else {
    const msAll = routineMeals();
    menus().forEach(mn => { const ms = msAll.filter(m => menuOf(m) === mn.id);
    h += `<div class="sechead"><span>${esc(mn.name)}</span><button class="mealmore" data-a="menuMenu" data-k="${mn.id}">•••</button></div><div class="sec"><div class="group">${ms.map((m, i) => { const t = mealTotals(m), sv = Math.max(1, +m.servings || 1); return `<button class="row ind swipe" data-a="mealEdit" data-id="${m.id}" data-sdel="mealDel">${foodThumb(m, 44)}<div class="grow"><div class="t ell">${esc(m.name)}</div><div class="s ell">${MEALS.find(x => x[0] === m.slot)?.[1] || "Any time"} · ${fmtN(t.k / sv)} kcal · P ${Math.round(t.p / sv)} · C ${Math.round(t.c / sv)} · F ${Math.round(t.f / sv)}${sv > 1 ? ` · per portion` : ""}</div></div><span style="display:flex"><span class="navbtn tight" data-a="mealMove" data-id="${m.id}" data-dir="-1" ${i ? "" : 'style="opacity:.25"'}>${IC.up}</span><span class="navbtn tight" data-a="mealMove" data-id="${m.id}" data-dir="1" ${i < ms.length - 1 ? "" : 'style="opacity:.25"'}>${IC.down}</span></span></button>`; }).join("") || `<div class="empty" style="padding:22px 16px">No meals yet.</div>`}
      ${row({ t: `New ${mn.name.toLowerCase()} meal`, a: "mealEdit", d: { menu: mn.id }, cls: "link", lead: `<span class="ico" style="background:var(--green)">${IC.plus}</span>` })}${!msAll.length && mn === menus()[0] ? row({ t: "Start from my usual day", s: "Oats & milk · yogurt bowl · meat, rice & veg · pre-training oats · salmon, rice & veg", a: "routineStarter", cls: "link", lead: `<span class="ico" style="background:var(--orange)">${IC.spark}</span>` }) : ""}</div>
      </div>`; });
    h += `<div class="sec"><div class="group">${row({ t: "New menu (folder)", a: "menuNew", cls: "link", lead: `<span class="ico" style="background:var(--indigo)">${IC.plus}</span>` })}</div><div class="secfoot">The Food page shows the right menu by itself: “Gym day” on training days from your weekly plan (or when you've trained), “No gym day” otherwise — and if you log a meal from another menu, it follows you for the rest of the day. Vegetables are a flexible slot you pick each time.</div></div>`;
  }
  return h;
};
function myFoodsList() {
  const n = norm(myQ), list = S.customFoods.filter(f => !n || norm(f.name + " " + (f.brand || "")).includes(n));
  let h = `<div class="sec"><div class="group">${list.map(f => `<button class="row ind swipe" data-a="myEdit" data-id="${esc(f.id || f.name)}" data-sdel="myDel">${foodThumb(f, 44)}<div class="grow"><div class="t ell">${foodTitle(f)}</div><div class="s">${f.kcal100 > 0 ? per100Line(f) : `<span style="color:var(--orange)">⚠︎ No nutrition yet — tap to fix</span>`}${f.barcode ? " · ▮▯▮" : ""}${f.label ? " · label ✓" : ""}</div></div>${IC.chev}</button>`).join("") || `<div class="empty" style="padding:22px 16px">${n ? "Nothing found." : "No foods yet. Scan a barcode or a nutrition label to start your database."}</div>`}</div></div>`;
  h += `<div class="sec"><div class="group">${row({ t: "▮▯▮ Scan a barcode", a: "barcodeOpen", cls: "link" })}${row({ t: "📷 From a nutrition label", a: "scanLabel", cls: "link" })}${row({ t: "Create by hand", a: "newFood", cls: "link" })}</div></div>`;
  return h;
}
function mealBuilder(m, opt = {}) {
  const st = { m: m ? JSON.parse(JSON.stringify(m)) : { id: uid(), name: "", items: [], servings: 1, slot: mealNow() }, isNew: !m || !(S.savedMeals || []).some(x => x.id === m.id), opt };
  const sh = openSheet(() => {
    const M = st.m, t = mealTotals(M), sv = Math.max(1, +M.servings || 1);
    const once = st.opt.mode === "once";
    let h = `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="closeSheet">Cancel</button><div class="ttl">${once ? "Just this time" : st.isNew ? "New meal" : "Edit meal"}</div><button class="navbtn bold" data-a="mealSave">${once ? "Add" : "Save"}</button></div>`;
    if (!once) {
      h += `<div class="pfhead"><button class="pfphoto" data-a="mealPhoto">${M.photo || mealEmoji(M) ? foodThumb(M, 96) : `<span>${IC.camera}<br>Meal<br>photo</span>`}</button><div style="flex:1;min-width:0"><input class="pfname" data-pm="name" value="${esc(M.name)}" placeholder="Meal name"><div class="muted" style="font-size:14px;margin-top:4px">Shown as one line with this photo when you log it.</div></div></div>`;
      if (menus().length > 1) h += `<div class="sechead"><span>Menu</span></div><div class="seg">${menus().map(x => `<button class="${menuOf(M) === x.id ? "on" : ""}" data-a="mbMenu" data-k="${x.id}">${esc(x.name)}</button>`).join("")}</div>`;
      h += `<div class="sechead"><span>Usually eaten at</span></div><div class="seg seg3">${MEALS.map(([k, l]) => `<button class="${M.slot === k ? "on" : ""}" data-a="mealSlot" data-k="${k}">${l}</button>`).join("")}</div>`;
      h += `<div class="sec"><div class="group">${row({ t: "Portions this makes", s: "More than 1 for batch cooking", tail: stepper("mealSv", "x", sv) })}</div></div>`;
    } else h += `<div class="sec"><div class="secfoot" style="padding-top:0">Change amounts for today only — your saved meal stays the same.</div></div>`;
    h += `<div class="sec"><div class="mealtot"><div><b>${fmtN(t.k / sv)}</b><span>kcal</span></div><div><b>${Math.round(t.p / sv)}</b><span>protein</span></div><div><b>${Math.round(t.c / sv)}</b><span>carbs</span></div><div><b>${Math.round(t.f / sv)}</b><span>fat</span></div></div><div class="secfoot center">${sv > 1 ? `Per portion · whole recipe ${fmtN(t.k)} kcal, ${fmtN(t.g)} g` : `Whole meal · ${fmtN(t.g)} g`}</div></div>`;
    h += `<div class="sechead"><span>Ingredients</span></div><div class="sec"><div class="group">${M.items.map((i, k) => { const db = S.customFoods.find(x => x.name === i.name); return `<button class="row swipe ind" data-a="mealItem" data-k="${k}" data-sdel="mealItemDel">${i.flex ? `<span class="fthumb emo" style="width:36px;height:36px;font-size:21px">🥗</span>` : foodThumb(db || i, 36)}<div class="grow"><div class="t ell">${esc(i.name)}${i.flex ? ` <span class="muted">· pick each time</span>` : ""}</div><div class="s">${i.flex ? "at least " : ""}${fmtN(i.grams)} ${unitOf(i)} · P ${Math.round(i.p100 * i.grams / 100)} · C ${Math.round(i.c100 * i.grams / 100)} · F ${Math.round(i.f100 * i.grams / 100)}</div></div><span class="v">${fmtN(i.kcal100 * i.grams / 100)}</span></button>`; }).join("")}
      ${row({ t: "Add ingredient", a: "mealAddItem", cls: "link", lead: `<span class="ico" style="background:var(--green)">${IC.plus}</span>` })}${once ? "" : row({ t: "Add a flexible slot (e.g. vegetables)", a: "mealAddFlex", cls: "link", lead: `<span class="ico" style="background:var(--teal)">🥦</span>` })}</div><div class="secfoot">Tap an ingredient to change the amount, swipe left to remove it.${once ? "" : " A flexible slot asks what you had each time you log the meal."}</div></div>`;
    return h;
  });
  sh.st = st; return sh;
}
document.addEventListener("input", e => { const el = e.target.closest && e.target.closest("[data-pm]"); if (!el) return; const sh = topSheet(); if (sh && sh.st && sh.st.m) sh.st.m[el.dataset.pm] = el.value; });

/* ---- Duration estimate ---- */
const median = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const doneSetCount = w => w.exercises.reduce((n, e) => n + e.sets.filter(s => s.done).length, 0);
function pastRuns(rid, name) { return S.workouts.filter(w => (rid ? w.routineId === rid : w.name === name) && w.end > w.start && w.end - w.start < 4 * 3600e3 && doneSetCount(w) > 0).slice(-6); }
// typical minutes for a routine: from your own history, else from sets × (work + rest)
function estMin(r) {
  const past = pastRuns(r.id, r.name);
  if (past.length) return Math.round(median(past.map(w => (w.end - w.start) / 60000)));
  const sec = r.items.reduce((n, id) => { const p = P(id); return n + p.sets * (40 + p.rest) + warmupSets(id, p.weight).length * 75; }, 0);
  return Math.max(10, Math.round(sec / 60 / 5) * 5);
}
const hhmm = ms => new Date(ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
// cardio sets count by their minutes, not as a ~2.5 min set
const isCardio = e => kindOf(e.exId) === "cardio";
const cardioMins = (w, done) => w.exercises.filter(isCardio).reduce((n, e) => n + e.sets.filter(s => !!s.done === done || done == null).reduce((m, s) => m + (parseFloat(String(s.min || s.phMin || "").replace(",", ".")) || 0), 0), 0);
const liftSets = (w, done) => w.exercises.filter(e => !isCardio(e)).reduce((n, e) => n + e.sets.filter(s => done == null || !!s.done === done).length, 0);
// Finish time = the sum of what's left, set by set: warm-ups and working sets (time under the bar),
// the rest after each one (your real rest settings, warm-ups shorter, none inside a superset or after the very last set),
// moving to the next exercise / loading plates, and the cardio minutes. Then scaled by how fast you're actually going today.
const SET_SECS = (ae, s) => { const k = kindOf(ae.exId); if (k === "time") return (+s.sec || +s.ph || 30) + 10; const r = +s.r || +s.ph || P(ae.exId).max || 10; return Math.round(r * (s.wu ? 2.5 : 3.5) + 15); };
function planSecs(a, onlyDone) {
  const L = a.exercises; let t = 0, lastEi = -1; const left = [];
  L.forEach((ae, ei) => { if (isCardio(ae)) return; ae.sets.forEach((s, si) => { if (!!s.done === !!onlyDone) left.push({ ae, ei, s, si }); }); });
  left.forEach((x, n) => {
    t += SET_SECS(x.ae, x.s);
    const nx = left[n + 1]; if (!nx) return;
    const ss = x.ae.ss && nx.ae.ss === x.ae.ss && nx.ei !== x.ei;
    if (!ss) t += restSecs(x.ae, x.s);
    if (nx.ei !== x.ei && !ss) t += 75; // walk over, set up, load the plates
  });
  return t;
}
function etaText(big) {
  if (S.active && !S.active.cardio35) { S.active.exercises.filter(isCardio).forEach(e => e.sets.forEach(s => { if (!s.done && !s.min && (+s.phMin || 30) === 30) s.phMin = 35; })); S.active.cardio35 = 1; }
  const a = S.active; if (!a) return "";
  const cardioLeft = cardioMins(a, false), leftSecs = planSecs(a, false), doneN = liftSets(a, true);
  if (!a.exercises.length) return "";
  if (!leftSecs && !cardioLeft) return "all sets done";
  // today's pace: actual time spent on the lifting done so far vs what the plan says it should have taken
  const el = Math.max(0, Date.now() - a.start - cardioMins(a, true) * 60000) / 1000, planned = planSecs(a, true);
  const pace = doneN >= 3 && planned > 0 ? Math.min(1.6, Math.max(.75, el / planned)) : 1;
  let restLeft = rest && rest.end > Date.now() ? (rest.end - Date.now()) / 1000 : 0;
  // on the cardio now? (no set ticked for a while = you're on the treadmill): count only the minutes still to go, and the sets you skipped aren't coming
  const gap = a.lastDoneT ? (Date.now() - a.lastDoneT) / 60000 : 0, lastRest = a.lastEx ? P(a.lastEx).rest / 60 : 2;
  const onlyCardio = cardioLeft && !leftSecs; // all lifting done: you're on the treadmill, count down from when you got on
  if (cardioLeft && !restLeft && a.lastDoneT && (onlyCardio || gap > lastRest + 4)) {
    const going = Math.max(0, gap - (onlyCardio ? Math.min(lastRest, gap) : lastRest + 1)), cl = Math.max(0, cardioLeft - going);
    return big ? `Expected finish ${hhmm(Date.now() + cl * 60000)}` : `finish ~${hhmm(Date.now() + cl * 60000)}`;
  }
  const end = Date.now() + (leftSecs * pace + restLeft) * 1000 + cardioLeft * 60000;
  // a small side chip: how today compares with the plan (only once there's enough to judge)
  const diff = doneN >= 3 ? Math.round((el - planned) / 60) : null;
  if (!big) return `finish ~${hhmm(end)}${diff > 3 ? " · slower than usual" : ""}`;
  return `Expected finish ${hhmm(end)}${diff == null ? "" : Math.abs(diff) <= 3 ? " · on time" : diff > 0 ? " · slower than usual" : " · faster than usual"}`;
}

/* ---- Focus mode: one big set at a time ---- */
let focusOn = false, focusTickAll = false;
// What comes next: stay on the exercise you're doing (you may have skipped one because a machine was busy),
// rotate inside a superset, and only then go back to the first exercise that still has sets left
function nextUp() {
  const a = S.active; if (!a) return null; const L = a.exercises, open = ei => L[ei] && L[ei].sets.findIndex(s => !s.done);
  const li = L.findIndex(x => x.exId === a.lastEx);
  if (li >= 0) {
    const g = L[li].ss; if (g) { const mem = L.map((x, i) => x.ss === g ? i : -1).filter(i => i >= 0); for (let k = 1; k <= mem.length; k++) { const ei = mem[(mem.indexOf(li) + k) % mem.length]; if (open(ei) >= 0) return { ei, si: open(ei) }; } }
    if (open(li) >= 0) return { ei: li, si: open(li) };
  }
  for (let ei = 0; ei < L.length; ei++) if (open(ei) >= 0) return { ei, si: open(ei) };
  return null;
}
function focusCur() { const n = nextUp(); if (!n) return null; const ae = S.active.exercises[n.ei]; return { ei: n.ei, si: n.si, ae, s: ae.sets[n.si] }; }
function focusStep(ae) { const e = EX(ae.exId); return e.equipment === "Dumbbell" ? 2 : e.equipment === "Barbell" || e.equipment === "Machine" || e.equipment === "Cable" ? 2.5 : 1; }
function focusFill(c) { // prefill weight/reps so the big numbers are real values
  const { ae, s, si } = c, p = P(ae.exId);
  if (s.w === "" || s.w == null) { const prev = ae.sets.slice(0, si).reverse().find(x => x.w !== "" && !x.wu === !s.wu); s.w = prev ? prev.w : (s.wu ? "" : (p.weight ?? "")); }
  if (s.r === "" || s.r == null) s.r = s.ph || p.min;
}
function focusHTML() {
  const a = S.active; if (!a) return "";
  let h = `<div class="fhead"><div style="display:flex"><button class="navbtn" data-a="focusClose">${IC.xmark}</button><button class="navbtn" data-a="cycleSound" aria-label="Sound">${soundIcon()}</button></div><div class="ttl" data-elapsed>${fmtDur(Date.now() - a.start)}</div><span data-eta class="feta"></span></div>`;
  if (rest) {
    const left = Math.max(0, rest.end - Date.now()), c = focusCur();
    return h + `<div class="fbody"><div class="flabel">REST</div>${restRing(left)}
      <div class="frow"><button class="fpill" data-a="restAdj" data-d="-15">−15 s</button><button class="fpill" data-a="restAdj" data-d="15">+15 s</button></div>
      ${rest.set && !rest.set.wu ? `<div class="fprev" style="margin-top:6px">Reps left in the tank?</div><div class="frow">${[0, 1, 2, 3, 4].map(v => `<button class="fpill rir ${rest.set.rir === v ? "on" : ""}" data-a="focusRir" data-v="${v}">${v === 4 ? "4+" : v}</button>`).join("")}</div>` : ""}
      ${c ? `<div class="fnext">Next: <b>${esc(EX(c.ae.exId).name)}</b><br>${c.s.wu ? "Warm-up · " : ""}${c.s.w !== "" ? esc(LD(c.ae.exId, c.s.w)) + " × " : ""}${esc(c.s.r || c.s.ph || "")}${miniPlates(c.ae.exId, +(c.s.w || c.s.phW))}</div>` : ""}
      <button class="fdone" data-a="restSkip">Skip rest</button></div>`;
  }
  const c = focusCur();
  if (!c) return h + `<div class="fbody"><div class="frest" style="font-size:64px">🎉</div><div class="fname">All sets done</div><button class="fdone" data-a="focusFinish">Finish workout</button></div>`;
  const { ae, s, ei, si } = c, e = EX(ae.exId), kd = kindOf(ae.exId);
  const work = ae.sets.filter(isW), wi = s.wu ? ae.sets.filter(x => x.wu).indexOf(s) : work.indexOf(s);
  const label = s.wu ? `Warm-up ${wi + 1} of ${ae.sets.filter(x => x.wu).length}` : `Set ${wi + 1} of ${work.length}`;
  const last = lastSession(ae.exId, a.start), pv = last ? last.e.sets.filter(x => x.done && !x.wu)[wi] : null;
  let mid = "";
  if (kd === "cardio" || kd === "time") mid = `<div class="fname" style="margin-top:30px">${kd === "time" ? `Hold ${esc(s.sec || s.ph || 30)} s` : "Cardio"}</div>`;
  else { focusFill(c); mid = `
    <div class="fnum"><button data-a="focusAdj" data-f="w" data-d="-1">−</button><div><b>${esc(fmtKg(+s.w || 0))}</b><span>${kd === "bw" ? "extra kg" : "kg"}</span></div><button data-a="focusAdj" data-f="w" data-d="1">+</button></div>
    ${miniPlates(ae.exId, +s.w)}<div class="fnum"><button data-a="focusAdj" data-f="r" data-d="-1">−</button><div><b>${esc(s.r)}</b><span>reps</span></div><button data-a="focusAdj" data-f="r" data-d="1">+</button></div>`; }
  const after = (() => { const n = ae.sets.slice(si + 1).find(x => !x.done); if (n) return `then ${n.wu ? "warm-up" : "set"} at ${esc(LD(ae.exId, n.w !== "" ? n.w : s.w))}`; const nx = a.exercises.slice(ei + 1).find(x => x.sets.some(y => !y.done)); return nx ? `then ${esc(EX(nx.exId).name)}` : "last set of the workout 💪"; })();
  const now = nowEx();
  return h + `<div class="fbody">${now && now.ei === ei ? `<div class="ffig hfig">${nowFig(now)}</div>` : ""}<div class="flabel">${label.toUpperCase()}</div><div class="fname">${esc(e.name)}</div>
    ${pv ? `<div class="fprev">Last time: ${esc(fmtKg(+pv.w || 0))} kg × ${esc(pv.r)}</div>` : `<div class="fprev">&nbsp;</div>`}
    ${mid}<button class="fdone" data-a="focusDone">${IC.check} Done</button><div class="fprev">${after}</div></div>`;
}
function focusRender() { const el = $("#focus"); if (el) el.innerHTML = focusHTML(); }
function focusOpen() { if (!S.active) return; focusOn = true; let el = $("#focus"); if (!el) { el = document.createElement("div"); el.id = "focus"; el.className = "focus"; document.body.appendChild(el); } focusRender(); }
function focusClose() { focusOn = false; const el = $("#focus"); if (el) el.remove(); wkSheet && wkSheet.refresh(); }

/* sound: voice → beep only → silent (one tap in the workout header) */
const soundMode = () => S.settings.silent ? "off" : S.settings.voice ? "voice" : "beep";
const soundIcon = () => ({ voice: IC.spkOn, beep: IC.spkBeep, off: IC.spkOff })[soundMode()];
function cycleSound() {
  const m = soundMode(), next = m === "voice" ? "beep" : m === "beep" ? "off" : "voice";
  S.settings.voice = next === "voice"; S.settings.silent = next === "off"; save();
  try { if (next !== "voice") speechSynthesis.cancel(); } catch (e) { }
  if (next === "voice") { unlockAudio(); speak("Voice on."); } else if (next === "beep") beep();
  toast({ voice: "Voice coach on", beep: "Voice muted — beep only", off: "All sounds off" }[next]);
  $$("[data-a=cycleSound]").forEach(b => b.innerHTML = soundIcon());
}
/* notifications: shown when the rest ends while Coach is in the background but still running */
function canNotify() { return "Notification" in window && "serviceWorker" in navigator; }
function askNotify() { try { if (canNotify() && Notification.permission === "default" && S.settings.restNotif !== false && !S.settings.notifAsked) { S.settings.notifAsked = 1; save(); Notification.requestPermission().catch(() => { }); } } catch (e) { } }
async function notify(title, body) { try { if (!canNotify() || Notification.permission !== "granted" || S.settings.restNotif === false) return; const r = await navigator.serviceWorker.ready; r.showNotification(title, { body, tag: "coach-rest", renotify: true, icon: "icon.png", badge: "icon.png" }); } catch (e) { } }
/* rest timer */
let rest = null;
function startRest(sec) {
  rest = { end: Date.now() + sec * 1000, total: sec, cue: {} };
  askNotify(); if (focusOn) setTimeout(focusRender, 0);
  speak(`Rest, ${Math.round(sec)} seconds.`);
  let el = $("#rest"); if (!el) { el = document.createElement("div"); el.id = "rest"; el.className = "rest"; document.body.appendChild(el); }
  el.innerHTML = `<div style="flex:1;cursor:pointer" data-a="focusOpen" role="button" aria-label="Open full screen"><div class="rl">Rest</div><div class="rt" id="restT">${fmtDur(sec * 1000)}</div></div><button class="btn small gray" data-a="restAdj" data-d="-15">−15</button><button class="btn small gray" data-a="restAdj" data-d="15">+15</button><button class="btn small" data-a="restSkip">Skip</button><div class="bar" id="restBar" style="width:100%"></div>`;
}
function stopRest() { rest = null; const el = $("#rest"); if (el) el.remove(); if (focusOn) setTimeout(focusRender, 0); else if (wkSheet && S.active && !/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || "")) setTimeout(() => { if (wkSheet && S.active && !rest) wkSheet.refresh(); }, 0); }
// one tap on a kg / reps / time field selects its whole value, ready to type over
const SET_FIELDS = new Set(["setW", "setR", "setMin", "setKm", "setSec", "setKmh", "setInc"]);
let _selEl = null;
document.addEventListener("focusin", e => {
  const el = e.target; if (!el || el.tagName !== "INPUT" || !SET_FIELDS.has(el.dataset.i)) return;
  _selEl = el; const sel = () => { try { if (document.activeElement === el) el.setSelectionRange(0, el.value.length); } catch (x) { } };
  sel(); setTimeout(sel, 0); setTimeout(sel, 60);
});
// iOS moves the caret on mouseup right after focusing — keep the selection
document.addEventListener("mouseup", e => { if (e.target === _selEl) { e.preventDefault(); _selEl = null; } }, true);
document.addEventListener("focusout", () => { _selEl = null; });
let wakeLock = null, wakeBusy = false, wakeVid = null;
const WAKE_MP4 = "data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAXIbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAB9AAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAmF0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAB9AAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAABAAAAAQAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAfQAAAAAAABAAAAAAHZbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAABAAAAAgABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABhG1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAURzdGJsAAAAwHN0c2QAAAAAAAAAAQAAALBhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAABAAEABIAAAASAAAAAAAAAABFUxhdmM2MC4zMS4xMDIgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAANmF2Y0MBZAAK/+EAGWdkAAqscgRewEQAAAMABAAAAwAIPEiWEYABAAZo6EOxMhP9+PgAAAAAEHBhc3AAAAABAAAAAQAAABRidHJ0AAAAAAAAC5QAAAuUAAAAGHN0dHMAAAAAAAAAAQAAAAIAAEAAAAAAFHN0c3MAAAAAAAAAAQAAAAEAAAAcc3RzYwAAAAAAAAABAAAAAQAAAAEAAAABAAAAHHN0c3oAAAAAAAAAAAAAAAIAAALXAAAADgAAABhzdGNvAAAAAAAAAAIAAAYNAAAJBAAAApF0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAACAAAAAAAAB9AAAAAAAAAAAAAAAAEBAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAfQAAAEAAABAAAAAAIJbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAAfQAAAQoBVxAAAAAAALWhkbHIAAAAAAAAAAHNvdW4AAAAAAAAAAAAAAABTb3VuZEhhbmRsZXIAAAABtG1pbmYAAAAQc21oZAAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABeHN0YmwAAAB+c3RzZAAAAAAAAAABAAAAbm1wNGEAAAAAAAAAAQAAAAAAAAAAAAEAEAAAAAAfQAAAAAAANmVzZHMAAAAAA4CAgCUAAgAEgICAF0AVAAAAAAAfQAAAAT8FgICABRWIVuUABoCAgAECAAAAFGJ0cnQAAAAAAAAfQAAAAT8AAAAgc3R0cwAAAAAAAAACAAAAEAAABAAAAAABAAACgAAAAChzdHNjAAAAAAAAAAIAAAABAAAAAQAAAAEAAAACAAAACAAAAAEAAABYc3RzegAAAAAAAAAAAAAAEQAAABUAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAABAAAAAQAAAAEAAAAHHN0Y28AAAAAAAAAAwAABfgAAAjkAAAJEgAAABpzZ3BkAQAAAHJvbGwAAAACAAAAAf//AAAAHHNiZ3AAAAAAcm9sbAAAAAEAAAARAAAAAQAAAGJ1ZHRhAAAAWm1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAALWlsc3QAAAAlqXRvbwAAAB1kYXRhAAAAAQAAAABMYXZmNjAuMTYuMTAwAAAACGZyZWUAAANCbWRhdN4CAExhdmM2MC4zMS4xMDIAAjBADgAAAr4GBf//utxF6b3m2Ui3lizYINkj7u94MjY0IC0gY29yZSAxNjQgcjMxMDggMzFlMTlmOSAtIEguMjY0L01QRUctNCBBVkMgY29kZWMgLSBDb3B5bGVmdCAyMDAzLTIwMjMgLSBodHRwOi8vd3d3LnZpZGVvbGFuLm9yZy94MjY0Lmh0bWwgLSBvcHRpb25zOiBjYWJhYz0xIHJlZj0xNiBkZWJsb2NrPTE6LTM6LTMgYW5hbHlzZT0weDM6MHgxMzMgbWU9dW1oIHN1Ym1lPTEwIHBzeT0xIHBzeV9yZD0yLjAwOjAuNzAgbWl4ZWRfcmVmPTEgbWVfcmFuZ2U9MjQgY2hyb21hX21lPTEgdHJlbGxpcz0yIDh4OGRjdD0xIGNxbT0wIGRlYWR6b25lPTIxLDExIGZhc3RfcHNraXA9MSBjaHJvbWFfcXBfb2Zmc2V0PS00IHRocmVhZHM9MSBsb29rYWhlYWRfdGhyZWFkcz0xIHNsaWNlZF90aHJlYWRzPTAgbnI9MCBkZWNpbWF0ZT0xIGludGVybGFjZWQ9MCBibHVyYXlfY29tcGF0PTAgc3RpdGNoYWJsZT0xIGNvbnN0cmFpbmVkX2ludHJhPTAgYmZyYW1lcz04IGJfcHlyYW1pZD0yIGJfYWRhcHQ9MiBiX2JpYXM9MCBkaXJlY3Q9MyB3ZWlnaHRiPTEgb3Blbl9nb3A9MCB3ZWlnaHRwPTIga2V5aW50PTI1MCBrZXlpbnRfbWluPTEgc2NlbmVjdXQ9NDAgaW50cmFfcmVmcmVzaD0wIHJjX2xvb2thaGVhZD02MCByYz1jcmYgbWJ0cmVlPTEgY3JmPTIzLjAgcWNvbXA9MC42MCBxcG1pbj0wIHFwbWF4PTY5IHFwc3RlcD00IGlwX3JhdGlvPTEuNDAgYXE9MToxLjIwAIAAAAARZYiBAANZz/731LfMsu4HI4EBGCAHARggBwEYIAcBGCAHARggBwEYIAcBGCAHARggBwAAAApBmggtiDWc//7wARggBwEYIAcBGCAHARggBwEYIAcBGCAHARggBwEYIAc=";
// Backup for when the Wake Lock API is missing or ignored: a tiny muted looping video keeps iOS from dimming the screen. Muted, so it never touches music.
function wakeVideo(on) {
  try {
    if (on) { if (!wakeVid) { wakeVid = document.createElement("video"); wakeVid.src = WAKE_MP4; wakeVid.muted = true; wakeVid.loop = true; wakeVid.playsInline = true; ["muted", "playsinline", "webkit-playsinline"].forEach(a => wakeVid.setAttribute(a, "")); wakeVid.style.cssText = "position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:.01;pointer-events:none;z-index:-1"; document.body.appendChild(wakeVid); } if (wakeVid.paused) { const p = wakeVid.play(); if (p && p.catch) p.catch(() => { }); } }
    else if (wakeVid) { wakeVid.pause(); wakeVid.remove(); wakeVid = null; }
  } catch (e) { }
}
function keepAwake() {
  const want = !!S.active && S.settings.keepAwake !== false && !document.hidden;
  if (want && !wakeLock && !wakeBusy && navigator.wakeLock) { wakeBusy = true; navigator.wakeLock.request("screen").then(l => { wakeLock = l; l.addEventListener("release", () => { if (wakeLock === l) wakeLock = null; }); }).catch(() => { }).finally(() => { wakeBusy = false; }); }
  else if (!want && wakeLock) { const l = wakeLock; wakeLock = null; l.release().catch(() => { }); }
  wakeVideo(want);
}
document.addEventListener("visibilitychange", () => setTimeout(keepAwake, 150));
// iOS only lets a video start after a tap, so retry on every touch while a workout runs
document.addEventListener("touchend", () => { if (S.active) keepAwake(); }, { passive: true });
document.addEventListener("click", () => { if (S.active) keepAwake(); }, true);
function tick() {
  if (typeof syncBarPos === "function") syncBarPos();
  keepAwake();
  $$("[data-elapsed]").forEach(el => { if (S.active) el.textContent = el.closest(".coach") ? `${fmtDur(Date.now() - S.active.start)}` : fmtDur(Date.now() - S.active.start); });
  if (S.active) { const et = etaText(); $$("[data-eta]").forEach(x => { const t = x.classList.contains("feta") ? etaText(true) : et; if (x.textContent !== t) x.textContent = t; }); }
  if (focusOn) { if (!S.active) focusClose(); else if (rest || $("#fRestT") || focusTickAll) { const t = $("#fRestT"); if (rest && t) { const left = rest.end - Date.now(); t.textContent = fmtDur(Math.max(0, left) + 999); restRingTick(left); } else focusRender(); } }
  if (rest) {
    const left = rest.end - Date.now();
    const sl = Math.ceil(left / 1000);
    if (!S.settings.silent && left > 0) { if (S.settings.voice && sl === 10 && !rest.cue[10] && rest.total > 20) { rest.cue[10] = 1; speak("10 seconds."); } if (sl <= 3 && !rest.cue[sl]) { rest.cue[sl] = 1; tone(660, .15); } }
    if (left <= 0) { const late = -left > 4000; stopRest(); if (document.hidden) notify("Rest over 💪", nextSetText() || "Time for your next set."); toast(late ? `Rest ended ${fmtDur(-left)} ago — next set! 💪` : "Rest over — next set! 💪"); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { } if (S.settings.voice) { tone(990, .25); setTimeout(() => speak(nextSetText()), 300); } else beep(); }
    else { const t = $("#restT"); if (t) t.textContent = fmtDur(left + 999); const b = $("#restBar"); if (b) b.style.width = (left / 1000 / rest.total * 100) + "%"; restRingTick(left); }
  }
}
let actx;
function beep() { tone(880, .3); setTimeout(() => tone(880, .3), 380); }

function finishWorkout() {
  const a = S.active;
  const evals = a.exercises.map(evaluate).filter(Boolean);
  if (!a.exercises.some(ae => ae.sets.some(s => s.done))) { alertBox({ title: "Nothing logged yet", msg: "Tick at least one set with ✓, or cancel the workout." }); return; }
  // PRs vs all history
  const prs = [];
  a.exercises.forEach(ae => { const h = history(ae.exId); const prev = h.length ? Math.max(...h.map(x => x.e1rm)) : 0; const done = ae.sets.filter(s => s.done && +s.r > 0 && !s.wu); if (!done.length || !h.length) return; const now = Math.max(...done.map(s => (+s.w || 0) * (1 + (+s.r) / 30))); if (now > prev + .01) prs.push(ae.exId); });
  const rv = { evals, prs };
  stopRest();
  openSheet(sh => reviewHTML(rv), { cls: "" }).rv = rv;
}
function reviewHTML(rv) {
  let h = `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="closeSheet">Back</button><div class="ttl">Coach review</div><button class="navbtn bold" data-a="saveWk">Save</button></div>`;
  h += `<div class="px mb16"><div style="font-size:28px;font-weight:700">Nice work! 🔥</div><div class="muted" style="font-size:15px;margin-top:4px">${fmtDur(Date.now() - S.active.start)} · ${rv.evals.length} exercise${rv.evals.length === 1 ? "" : "s"}${rv.prs.length ? ` · ${rv.prs.length} new record${rv.prs.length > 1 ? "s" : ""} 🏆` : ""}</div></div>`;
  rv.evals.forEach((ev, i) => {
    const e = EX(ev.exId), p = P(ev.exId);
    const color = { heavier: ev.choice ? "green" : "orange", top: "", better: "blue", same: "orange", first: "blue", lighter: "blue", deload: "orange", info: "blue" }[ev.kind];
    h += `<div class="sec"><div class="sechead" style="padding:0 0 7px">${esc(e.name)}${rv.prs.includes(ev.exId) ? " 🏆" : ""}</div><div class="coach ${color}"><span class="cicon">${IC.spark}</span><div class="cbody">${ev.msg}`;
    if (ev.kind === "heavier") h += `<div style="margin-top:8px;font-weight:600">Did ${LD(ev.exId, ev.W)} work?</div><div class="cact"><button class="${ev.choice ? "" : "ghost"}" data-a="evChoice" data-i="${i}" data-v="1">✓ Yes, keep ${LD(ev.exId, ev.W)}</button><button class="${ev.choice ? "ghost" : ""}" data-a="evChoice" data-i="${i}" data-v="0">Stay at ${LD(ev.exId, ev.base)}</button></div>${ev.choice ? "" : `<div style="font-size:13px;margin-top:8px;opacity:.9">No stress — keep building at ${LD(ev.exId, ev.base)}. The coach will suggest ${LD(ev.exId, ev.W)} again once you hit ${p.sets} × ${p.max}.</div>`}`;
    if (ev.kind === "lighter") h += `<div class="cact"><button class="${ev.choice ? "" : "ghost"}" data-a="evChoice" data-i="${i}" data-v="${ev.choice ? 0 : 1}">${ev.choice ? "✓ " : ""}Make ${LD(ev.exId, ev.W)} my working weight</button></div>`;
    h += `</div></div></div>`;
  });
  h += `<div class="sec"><button class="btn green" data-a="saveWk">Save workout</button></div>`;
  return h;
}
function saveWorkout(rv) {
  const a = S.active; a.end = Date.now();
  rv.evals.forEach(applyEval);
  const w = { id: a.id, name: a.name.trim() || "Workout", note: a.note, start: a.start, end: a.end, date: dkey(new Date(a.start)), routineId: a.routineId, prs: rv.prs.length, exercises: a.exercises.map(e => ({ exId: e.exId, note: e.note, ...(e.ss ? { ss: e.ss } : {}), sets: e.sets.filter(s => s.done).map(s => ({ w: +s.w || 0, r: +s.r || 0, done: true, ...(s.wu ? { wu: true } : {}), ...(s.t ? { t: s.t } : {}), ...(s.rir != null ? { rir: s.rir } : {}), ...(s.min != null ? { min: +s.min || 0, km: +s.km || 0 } : {}), ...(s.sec != null ? { sec: +s.sec || 0 } : {}) })) })).filter(e => e.sets.length) };
  w.kcal = trainingKcal(w);
  S.workouts.push(w); S.active = null; stopRest(); save();
  while (sheets.length) closeSheet();
  stacks.gym = [{ r: "gymHome" }]; if (tab === "gym") render();
  if (recapRows(w).length) { if (tab !== "gym") switchTab("gym"); push("workout", { id: w.id }); }
  finishShow(w, share => { if (share) shareSheet(w); const fresh = checkBadges(); if (fresh.length) celebrate(fresh, false); else setTimeout(rankCheck, 400); });
  if (S.settings.autoBackup) backupGist(false);
}

/* ============ food: scan + add ============ */
async function fileToJpeg(file, max = 1280) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, "image/jpeg", .85));
    const b64 = c.toDataURL("image/jpeg", .85).split(",")[1];
    return { blob, b64, preview: c.toDataURL("image/jpeg", .6) };
  } finally { URL.revokeObjectURL(url); }
}
const SCAN_PROMPT = `You are a nutrition assistant. Identify every distinct food on the plate or in this meal photo. For each food estimate the portion in grams as served, and give typical nutrition per 100 g for that food as served (cooked if it is cooked). Reply with JSON only, no other text, in this exact shape:
{"items":[{"name":"Grilled chicken breast","grams":150,"kcal100":165,"protein100":31,"carbs100":0,"fat100":3.6}]}
Use short, plain English names. Include sauces or oil only if clearly visible. If there is no food in the photo, reply {"items":[]}.`;
// AI replies are not always clean JSON (code fences, trailing commas, a reply cut off mid-list) — repair what we can
function parseJSONLoose(t) {
  if (typeof t === "object") return t;
  let s = String(t).replace(/```(?:json)?/gi, "").trim(); const a = s.indexOf("{"); if (a < 0) throw new Error("no JSON in the reply"); s = s.slice(a);
  const tryP = x => { try { return JSON.parse(x.replace(/,\s*([\]}])/g, "$1")); } catch (e) { return null; } };
  let o = tryP(s.slice(0, s.lastIndexOf("}") + 1)); if (o) return o;
  // cut off: keep every complete {...} item and close the list
  const items = s.match(/\{[^{}]*"name"[^{}]*\}/g) || []; const ok = items.map(tryP).filter(Boolean);
  if (ok.length) return { items: ok };
  throw new Error("the AI reply wasn't readable — try again");
}
let samplePromise = null;
function getSample() { if (!samplePromise) samplePromise = (window.claude && window.claude.use) ? Promise.race([window.claude.use("sample"), new Promise(r => setTimeout(() => r(null), 8000))]).catch(() => null) : Promise.resolve(null); return samplePromise; }
async function analyzeFood(img, prompt = SCAN_PROMPT) {
  const sec = secrets(), key = (sec.aiKey || "").trim();
  if (key) {
    const prov = sec.aiProvider || (key.startsWith("sk-ant") ? "anthropic" : "openai");
    if (prov === "openai") {
      const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + key }, body: JSON.stringify({ model: sec.aiModel || "gpt-5-mini", response_format: { type: "json_object" }, messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: "data:image/jpeg;base64," + img.b64 } }] }] }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error && j.error.message || "OpenAI error " + r.status);
      return parseJSONLoose(j.choices[0].message.content);
    }
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" }, body: JSON.stringify({ model: sec.aiModel || "claude-haiku-5-5", max_tokens: 2500, messages: [{ role: "user", content: [{ type: "image", source: { type: "base64", media_type: "image/jpeg", data: img.b64 } }, { type: "text", text: prompt }] }] }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error && j.error.message || "Claude error " + r.status);
    return parseJSONLoose(j.content.map(c => c.text || "").join(""));
  }
  const sample = await getSample();
  if (sample) {
    const lim = sample.limits ? await sample.limits() : { images: true };
    if (lim && lim.images) { const res = await sample(prompt, { images: [img.blob] }); return parseJSONLoose(res.text); }
  }
  throw new Error("NOKEY");
}
// same AI, no photo: "2 eggs, toast with butter, a coffee with milk" → list of foods with grams and nutrition
async function analyzeText(prompt) {
  const sec = secrets(), key = (sec.aiKey || "").trim();
  if (key) {
    const prov = sec.aiProvider || (key.startsWith("sk-ant") ? "anthropic" : "openai");
    if (prov === "openai") {
      const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + key }, body: JSON.stringify({ model: sec.aiModel || "gpt-5-mini", response_format: { type: "json_object" }, messages: [{ role: "user", content: prompt }] }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error && j.error.message || "OpenAI error " + r.status);
      return parseJSONLoose(j.choices[0].message.content);
    }
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" }, body: JSON.stringify({ model: sec.aiModel || "claude-haiku-5-5", max_tokens: 2500, messages: [{ role: "user", content: prompt }] }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error && j.error.message || "Claude error " + r.status);
    return parseJSONLoose(j.content.map(c => c.text || "").join(""));
  }
  const sample = await getSample(); if (sample) { const res = await sample(prompt); return parseJSONLoose(res.text); }
  throw new Error("NOKEY");
}
const DESCRIBE_PROMPT = `You are a nutrition assistant. The person describes what they ate, without a photo. List every food they mention. Use the amounts they give (grams, pieces, slices, cups, spoons, a can…) and turn them into grams; if they give no amount, use a normal single portion. Give typical nutrition per 100 g as eaten. Reply with JSON only, no other text, in this exact shape:
{"items":[{"name":"Scrambled eggs","grams":120,"kcal100":150,"protein100":10,"carbs100":1.5,"fat100":11}]}
Use short, plain English names (keep brand names they give).`;
function openDescribe(meal) {
  const st = { status: "done", items: [], meal: meal || mealNow(), preview: null, err: "", img: null, describe: true, note: "" };
  const sh = openSheet(() => scanHTML(st)); sh.st = st;
  setTimeout(() => { const t = document.querySelector('textarea[data-i="scanNote"]'); t && t.focus(); }, 350);
}
function startScan() {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*";
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    const st = { status: "loading", items: [], meal: mealNow(), preview: null, err: "" };
    const sh = openSheet(() => scanHTML(st)); sh.st = st;
    try {
      const img = await fileToJpeg(f); st.preview = img.preview; st.img = img; sh.refresh();
      let out; try { out = await analyzeFood(img); } catch (e) { if (e.message === "NOKEY") throw e; out = await analyzeFood(img); }
      st.items = scanItems(out);
      st.status = "done"; if (!st.items.length) st.err = "No food found in that photo. Add items by hand below.";
    } catch (e) { st.status = "done"; st.err = e.message === "NOKEY" ? "To scan photos, add your AI key in Summary → Settings (or open the app inside Claude). You can still add the foods by hand below." : "Scan failed: " + e.message; }
    sh.refresh();
  };
  inp.click();
}
const scanItems = out => (out.items || []).map(i => ({ id: uid(), name: String(i.name || "Food").slice(0, 60), grams: Math.round(num(i.grams) || 100), kcal100: num(i.kcal100) || 0, p100: num(i.protein100) || 0, c100: num(i.carbs100) || 0, f100: num(i.fat100) || 0 }));
// "It's not chocolate, it's red fruit jam" → the AI looks at the photo again with your words and redoes names, grams and nutrition
async function scanFix(sh) {
  const st = sh.st, note = (st.note || "").trim(); if (!note || st.fixing) return;
  const prev = JSON.stringify({ items: st.items.map(i => ({ name: i.name, grams: i.grams, kcal100: i.kcal100, protein100: i.p100, carbs100: i.c100, fat100: i.f100 })) });
  const prompt = !st.img && !st.items.length ? `${DESCRIBE_PROMPT}\n\nWhat they ate: "${note.replace(/"/g, "'")}"` : `${st.img ? SCAN_PROMPT : DESCRIBE_PROMPT}\n\nYou already answered: ${prev}\nThe person eating it corrects you: "${note.replace(/"/g, "'")}"\nTrust the correction. Change every food it affects (name, grams and the nutrition per 100 g, e.g. a pastry filled with fruit jam instead of chocolate has other kcal, carbs and fat), add or remove foods if they say so, and keep the rest as it was. Reply with the full corrected list in the same JSON shape.`;
  st.fixing = true; sh.refresh();
  try {
    const out = st.img ? await analyzeFood(st.img, prompt) : await analyzeText(prompt);
    const items = scanItems(out); if (items.length) { st.items = items; st.err = ""; st.note = ""; st.fixed = true; } else st.err = "The AI couldn't use that — try saying it differently.";
  } catch (e) { st.err = e.message === "NOKEY" ? "Add your AI key in Settings to use corrections." : "Correction failed: " + e.message; }
  st.fixing = false; sh.refresh();
}
function scanHTML(st) {
  let h = `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="closeSheet">Cancel</button><div class="ttl">${st.describe ? "Describe your meal" : "Meal scan"}</div><button class="navbtn bold" data-a="scanSave" ${st.items.length ? "" : 'style="opacity:.4"'}>Add</button></div>`;
  if (st.preview) h += `<div class="photo"><img src="${st.preview}" alt="Your meal"></div>`;
  if (st.status === "loading") return h + `<div class="empty"><div class="spinner"></div><br>Looking at your plate…</div>`;
  if (st.err) h += `<div class="sec"><div class="card muted" style="font-size:15px">${esc(st.err)}</div></div>`;
  if (st.describe && !st.items.length) return h + `<div class="seg">${MEALS.map(([k, l]) => `<button class="${st.meal === k ? "on" : ""}" data-a="scanMeal" data-k="${k}">${l}</button>`).join("")}</div><div class="sechead"><span>What did you eat?</span></div><div class="sec"><div class="card scanfix"><textarea data-i="scanNote" rows="4" placeholder="e.g. 2 scrambled eggs, 2 slices of wholegrain toast with butter, a coffee with milk" ${st.fixing ? "disabled" : ""}>${esc(st.note || "")}</textarea><button class="btn" data-a="scanFix" ${st.fixing ? "disabled" : ""}>${st.fixing ? "Working it out…" : "Make the list"}</button></div><div class="secfoot">Give amounts if you know them (grams, pieces, slices). You can check and change everything before adding.</div></div>`;
  h += `<div class="seg">${MEALS.map(([k, l]) => `<button class="${st.meal === k ? "on" : ""}" data-a="scanMeal" data-k="${k}">${l}</button>`).join("")}</div>`;
  const tot = st.items.reduce((a, i) => a + i.kcal100 * (+i.grams || 0) / 100, 0);
  h += `<div class="sechead"><span>Detected — check the grams</span><span>${fmtN(tot)} kcal</span></div><div class="sec"><div class="group">`;
  h += st.items.map((i, k) => `<div class="fooditem swipe" data-sdel="scanDel" data-k="${k}"><div style="flex:1;min-width:0"><input class="nm" data-i="scanName" data-k="${k}" value="${esc(i.name)}"><div class="muted" style="font-size:12px;margin-top:2px">per 100 g: ${Math.round(i.kcal100)} kcal · P ${r1(i.p100)} · C ${r1(i.c100)} · F ${r1(i.f100)}</div></div><div class="gr"><input inputmode="numeric" data-i="scanGrams" data-k="${k}" value="${esc(i.grams)}">g</div><div class="kc" data-kc="${k}">${fmtN(i.kcal100 * i.grams / 100)} kcal</div></div>`).join("");
  h += row({ t: "Add a food", a: "scanAdd", cls: "link" }) + `</div><div class="secfoot">Tip: weigh the main items once — AI portion guesses are rough. Tap a name to rename it.</div></div>`;
  h += `<div class="sechead"><span>${st.fixed ? "Corrected ✓ — still wrong?" : "Something wrong? Tell the AI"}</span></div><div class="sec"><div class="card scanfix"><textarea data-i="scanNote" rows="2" placeholder="e.g. no chocolate, it's filled with red fruit jam" ${st.fixing ? "disabled" : ""}>${esc(st.note || "")}</textarea><button class="btn" data-a="scanFix" ${st.fixing ? "disabled" : ""}>${st.fixing ? "Fixing…" : "Fix it"}</button></div></div>`;
  return h;
}
function foodPicker(onPick) {
  const st = { q: "" };
  const sh = openSheet(() => pickerHTML(st)); sh.st = st; sh.onPick = onPick; return sh;
}
function allFoods() {
  return [...S.customFoods.map(f => ({ ...f, mine: true })), ...FOODS.map(([name, k, p, c, f]) => ({ name, kcal100: k, p100: p, c100: c, f100: f }))];
}
function pickerList(q) {
  const n = norm(q);
  const recent = !n ? S.recentFoods.slice(0, 8) : [];
  const list = allFoods().filter(f => !n || norm(f.name).includes(n)).slice(0, 80);
  const r = (f, src) => { const del = src === "recent" ? "delRecentFood" : f.mine ? "delMyFood" : ""; const db = f.mine ? f : S.customFoods.find(x => x.name === f.name); return `<button class="row ind ${del ? "swipe" : ""}" data-a="pickFood" data-src="${src}" data-n="${esc(f.name)}"${del ? ` data-sdel="${del}"` : ""}>${foodThumb(db || f, 36)}<div class="grow"><div class="t ell">${foodTitle(db || f)}</div><div class="s">${Math.round(f.kcal100)} kcal · P ${r1(f.p100)} · C ${r1(f.c100)} · F ${r1(f.f100)} per 100 ${unitOf(f)}${f.grams ? ` · last ${f.grams} ${unitOf(f)}` : ""}</div></div>${f.mine ? '<span class="badge b">Mine</span>' : ""}</button>` };
  const tools = `<div class="sec"><div class="group">${row({ t: "✍️ Describe what you ate", s: "No photo? Write it — the AI makes the list", a: "describeFood", cls: "link" })}${row({ t: "▮▯▮ Scan a barcode", a: "barcodeOpen", cls: "link" })}${row({ t: "📷 New food from its nutrition label", a: "scanLabel", cls: "link" })}${row({ t: "Create food by hand", a: "newFood", cls: "link" })}</div></div>`;
  let h = n ? "" : tools;
  if (recent.length) h += `<div class="sechead"><span>Recent</span></div><div class="sec"><div class="group">${recent.map(f => r(f, "recent")).join("")}</div></div>`;
  h += `<div class="sechead"><span>${n ? "Results" : "All foods"}</span></div><div class="sec"><div class="group">${list.map(f => r(f, "all")).join("") || `<div class="empty">Not in the list — create it below.</div>`}</div></div>` + (n ? tools : "");
  return h;
}
function pickerHTML(st) {
  return `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="closeSheet">Cancel</button><div class="ttl">Add food</div><span style="width:60px"></span></div><div class="search">${IC.search}<input data-i="foodSearch" placeholder="Search foods" value="${esc(st.q)}" autocomplete="off"></div><div id="pickl">${pickerList(st.q)}</div>`;
}
function rememberFood(f) { S.recentFoods = [withUnit(f, { name: f.name, kcal100: f.kcal100, p100: f.p100, c100: f.c100, f100: f.f100, grams: f.grams }), ...S.recentFoods.filter(x => x.name !== f.name)].slice(0, 20); }

/* ============ health sync ============ */
const HKEYS = ["steps", "active", "resting", "sleep", "deep", "rem", "core", "awake", "rhr", "hr", "km"];
function parseHealth(txt) {
  let o = null; try { o = JSON.parse(txt); } catch (e) { }
  const out = {};
  if (o && typeof o === "object") { HKEYS.forEach(k => { if (o[k] != null && !isNaN(num(o[k]))) out[k] = num(o[k]); }); }
  else { const re = /(steps|active|resting|sleep|deep|rem|core|awake|rhr|hr|km)\s*[=:]\s*"?([^;"]+)/gi; let m; while ((m = re.exec(txt))) { const parts = m[2].split(/\n+/).map(x => num(x)).filter(x => !isNaN(x)); if (parts.length) out[m[1].toLowerCase()] = parts.reduce((p, q) => p + q, 0); } }
  if (out.steps != null) out.steps = Math.round(out.steps);
  if (out.active != null) out.active = Math.round(out.active);
  if (out.resting != null) out.resting = out.resting >= 300 ? Math.round(out.resting) : undefined;
  const night = nightFromSamples(txt);
  // durations may come as hours, minutes or seconds
  const hrs = v => { let x = v; if (x > 1440) x /= 3600; else if (x > 24) x /= 60; return x > 0 && x <= 16 ? r1(x) : undefined; };
  ["sleep", "deep", "rem", "core", "awake"].forEach(k => { if (out[k] != null) out[k] = hrs(out[k]); });
  // no total but stages → total = deep + REM + light
  if (out.sleep == null && (out.deep || out.rem || out.core)) out.sleep = r1((out.deep || 0) + (out.rem || 0) + (out.core || 0));
  if (night) Object.assign(out, night);
  if (out.hr != null) out.hr = out.hr >= 30 && out.hr <= 200 ? Math.round(out.hr) : undefined;
  if (out.km != null) out.km = out.km > 0 && out.km < 100 ? r1(out.km) : out.km >= 100 ? r1(out.km / 1000) : undefined;
  if (out.rhr != null) out.rhr = out.rhr >= 30 && out.rhr <= 130 ? Math.round(out.rhr) : undefined;
  Object.keys(out).forEach(k => out[k] === undefined && delete out[k]);
  return Object.keys(out).length ? out : null;
}
// The Shortcut sends every sleep piece from the last day: sv = stages, ss = start times, sd = durations (lists joined with "|").
// "Last 1 day" also catches the end of the night before, so split the pieces into nights (a gap over 3 h starts a new one) and keep the biggest.
function stampFrom(t) {
  t = String(t || "").trim(); if (!t) return null;
  let day = dayFromText(t), m;
  const mon = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  if (!day && (m = t.toLowerCase().match(/([a-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/)) && mon[m[1]]) day = `${m[3]}-${pad(mon[m[1]])}-${pad(+m[2])}`;
  if (!day && /today|aujourd/i.test(t)) day = dkey(); if (!day && /yesterday|hier/i.test(t)) day = addDays(dkey(), -1);
  const tm = [...t.matchAll(/(\d{1,2})[:h.](\d{2})(?::\d{2})?\s*([ap]\.?\s?m\.?)?/gi)].pop(); if (!day || !tm) return null;
  let h = +tm[1]; const ap = (tm[3] || "").toLowerCase(); if (ap.startsWith("p") && h < 12) h += 12; if (ap.startsWith("a") && h === 12) h = 0;
  const [y, mo, d] = day.split("-").map(Number); return new Date(y, mo - 1, d, h, +tm[2]).getTime();
}
function nightFromSamples(txt) {
  const grab = k => { const m = String(txt).match(new RegExp("(?:^|;)\\s*" + k + "\\s*=\\s*([^;]*)", "i")); return m ? m[1].split(/\||\n/).map(x => x.trim()).filter(Boolean) : null; };
  const sv = grab("sv"), ss = grab("ss"), sd = grab("sd"); if (!sv || !ss || !sd || !sv.length || sv.length !== ss.length || sv.length !== sd.length) return null;
  // durations come as "h:mm:ss", "mm:ss", "ss" (Shortcuts' duration text) or plain seconds
  const secs = x => { x = String(x).trim(); if (/^\d+(:\d+){1,2}$/.test(x)) return x.split(":").reduce((a, b) => a * 60 + +b, 0); return num(x); };
  const durs = sd.map(secs); const unit = 1;
  const pcs = sv.map((v, i) => ({ v: v.toLowerCase(), t: stampFrom(ss[i]), s: (durs[i] || 0) * unit })).filter(p => p.t && p.s > 0).sort((a, b) => a.t - b.t);
  if (!pcs.length) return null;
  const nights = []; let cur = null;
  pcs.forEach(p => { if (!cur || p.t - cur.end > 3 * 3600e3) { cur = { pcs: [], end: 0 }; nights.push(cur); } cur.pcs.push(p); cur.end = Math.max(cur.end, p.t + p.s * 1000); });
  // Health can hold the same piece twice (re-synced, or two sources): count each minute only once
  const sum = (n, re) => { const iv = n.pcs.filter(p => re.test(p.v)).map(p => [p.t, p.t + p.s * 1000]).sort((a, b) => a[0] - b[0]); let tot = 0, a = null, b = null; iv.forEach(([x, y]) => { if (a == null || x > b) { if (a != null) tot += b - a; a = x; b = y; } else b = Math.max(b, y); }); if (a != null) tot += b - a; return tot / 3600e3; };
  const asleep = n => sum(n, /core|deep|rem|asleep|light|unspec/);
  const best = nights.sort((a, b) => asleep(b) - asleep(a))[0]; const tot = asleep(best); if (!(tot > 0)) return null;
  const m = x => Math.round(x * 60) / 60; // keep it to the minute, like Apple Health
  return { pieces: best.pcs.length, sleep: m(tot), deep: m(sum(best, /deep/)), rem: m(sum(best, /rem/)), core: m(sum(best, /core|light/)), awake: m(sum(best, /awake/)) };
}
let syncing = false, lastSeen = [];
function dayFromText(t) {
  t = String(t || ""); let m;
  if ((m = t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
  if ((m = t.match(/(\d{1,2})[./-](\d{1,2})[./-](\d{4})/))) return `${m[3]}-${pad(+m[2])}-${pad(+m[1])}`;
  const mon = { jan: 1, feb: 2, fev: 2, "fév": 2, mar: 3, apr: 4, avr: 4, may: 5, mai: 5, jun: 6, juin: 6, jul: 7, juil: 7, aug: 8, "aoû": 8, aou: 8, sep: 9, oct: 10, nov: 11, dec: 12, "déc": 12 };
  if ((m = t.toLowerCase().match(/(\d{1,2})\.?\s+([a-zéû]{3,4})[a-zéû]*\.?\s+(\d{4})/)) && mon[m[2]] ) return `${m[3]}-${pad(mon[m[2]])}-${pad(+m[1])}`;
  return null;
}
/* ---- one-tap gum button: an iPhone Shortcut on the Home Screen drops gum-YYYY-MM-DD-HHmmss.txt in the Gist, Coach files it under Snacks ---- */
const GUM = { name: "Airwaves Strong gum", kcal100: 142, p100: 0, c100: 59, f100: 0 }, GUM_G = 1.4, GUM_FILE = /^gum-(\d{4}-\d{2}-\d{2})-\d{6}\.txt$/i;
// your own "Airwaves Strong" from My foods (by barcode, else by name): photo and label values come from there
function gumFood() {
  const f = S.customFoods.find(x => x.barcode === "4009900580564") || S.customFoods.find(x => /airwaves.*strong/i.test(x.name)); if (!f) return null;
  if (!f.piece) {
    if (!f.id) f.id = uid(); f.piece = "gum"; f.serving = GUM_G; dbSaveFood(f);
    Object.values(S.meals).forEach(L => L.forEach(i => { if (i.name === GUM.name) Object.assign(i, { name: f.name, kcal100: f.kcal100, p100: f.p100, c100: f.c100, f100: f.f100, fid: f.id }); })); save();
  }
  return S.customFoods.find(x => x.id === f.id);
}
let gumBusy = false, gumAt = 0;
async function gumSync() {
  const id = (S.settings.gistId || "").trim(), tok = (secrets().gistToken || "").trim();
  if (!id || !tok || gumBusy || Date.now() - gumAt < 15000) return;
  gumBusy = true; gumAt = Date.now();
  try {
    const r = await fetch("https://api.github.com/gists/" + encodeURIComponent(id), { headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + tok }, cache: "no-store" });
    if (!r.ok) throw new Error("GitHub said " + r.status);
    const found = Object.keys((await r.json()).files || {}).filter(f => GUM_FILE.test(f));
    // remember what was counted, so a file that couldn't be removed is never counted twice
    const seen = S.gumSeen = S.gumSeen || [], fresh = found.filter(f => !seen.includes(f));
    const mine = gumFood(), gum = mine ? { name: mine.name, kcal100: mine.kcal100, p100: mine.p100, c100: mine.c100, f100: mine.f100, fid: mine.id } : GUM, g1 = mine && mine.serving > 0 ? mine.serving : GUM_G;
    fresh.forEach(f => {
      const day = f.match(GUM_FILE)[1]; (S.meals[day] = S.meals[day] || []).push({ id: uid(), meal: "snack", ...gum, grams: g1, piece: g1 });
      seen.push(f);
    });
    if (fresh.length) { S.gumSeen = seen.slice(-200); save(); rerender(); toast(fresh.length === 1 ? "Gum added to snacks" : `${fresh.length} gums added to snacks`); }
    if (found.length) { const files = {}; found.forEach(f => files[f] = null); gistWrite(id, tok, { files }).catch(() => { }); }
  } catch (e) { console.warn("gum", e); }
  gumBusy = false;
}
async function syncGist(manual, force) {
  const id = (S.settings.gistId || "").trim(); if (!id || syncing) { if (manual && !id) toast("Add your Gist ID in Settings first"); return; }
  if (!manual && !force && Date.now() - (S.settings.lastSync || 0) < 10 * 60000) return;
  syncing = true;
  try {
    if (!S.settings.sleepFix2) { const h = S.health && S.health["2026-12-19"]; if (h) ["sleep", "deep", "rem", "core"].forEach(k => delete h[k]); S.settings.sleepFix2 = 1; }
    const tok = (secrets().gistToken || "").trim();
    const hdr = { Accept: "application/vnd.github+json" }; if (tok) hdr.Authorization = "Bearer " + tok;
    const r = await fetch("https://api.github.com/gists/" + encodeURIComponent(id), { headers: hdr, cache: "no-store" });
    if (!r.ok) throw new Error("GitHub said " + r.status);
    const j = await r.json(); let n = 0; const old = [], seen = [];
    const gistDay = j.updated_at ? dkey(new Date(j.updated_at)) : dkey();
    for (const [fn, f] of Object.entries(j.files || {})) {
      if (fn === "readme.txt" || fn === "coach-backup.json" || /^gum-/i.test(fn)) continue;
      let txt = f.content; if (f.truncated && f.raw_url) txt = await (await fetch(f.raw_url)).text();
      seen.push(`${fn}: ${String(txt || "").slice(0, 140)}`);
      if (/^health/i.test(fn)) S.settings.lastRaw = String(txt || "").slice(0, 8000);
      const day = dayFromText(fn) || dayFromText(txt) || (/health/i.test(fn) ? gistDay : null); if (!day) continue;
      const d = parseHealth(txt || ""); if (!d) continue;
      // steps and calories only grow during a day: if two files land on the same day (an old one, an undated one), keep the bigger count
      const prev = S.health[day] || {}; if (prev.src === "watch") ["steps", "active"].forEach(k => { if (prev[k] > (d[k] ?? -1)) d[k] = prev[k]; });
      S.health[day] = { ...prev, ...d, src: "watch", at: Date.now() }; n++;
      // steps2 / active2 = "last 1 day" in Shortcuts, i.e. yesterday + today. Zepp often sends yesterday's steps to Health late,
      // so every run also tops up yesterday with what was missing (yesterday = total − today)
      const two = k => { const m = String(txt).match(new RegExp("(?:^|[;\\s\"])" + k + "\\s*[=:]\\s*\"?([\\d.,]+)", "i")); return m ? num(m[1]) : null; };
      const s2 = two("steps2"), a2 = two("active2"), ys = two("ysteps"), ya = two("yactive"), yd = addDays(day, -1), yh = S.health[yd] || {};
      // yesterday's totals: prefer an EXPLICIT calendar-yesterday value (ysteps/yactive) if the Shortcut sends it;
      // otherwise fall back to the old "last-24h minus today" estimate. Both only ever raise yesterday (max-guarded).
      const ySteps = ys != null ? ys : (s2 != null && d.steps != null ? s2 - d.steps : null);
      const yActive = ya != null ? ya : (a2 != null && d.active != null ? a2 - d.active : null);
      if (ySteps != null && ySteps > (yh.steps || 0)) S.health[yd] = { ...yh, steps: Math.round(ySteps), src: "watch", at: Date.now() };
      if (yActive != null && yActive > ((S.health[yd] || {}).active || 0)) S.health[yd] = { ...(S.health[yd] || {}), active: Math.round(yActive), src: "watch", at: Date.now() };
      if (day < addDays(dkey(), -21)) old.push(fn);
      // tidy up: files from older Shortcut versions (no date, or another date format) are read once, then removed
      else if (/^health/i.test(fn) && !/^health-\d{4}-\d{2}-\d{2}\.txt$/.test(fn)) old.push(fn);
    }
    lastSeen = seen;
    S.settings.lastSync = Date.now(); S.settings.syncErr = ""; save();
    if (tok && old.length) { const files = {}; old.forEach(fn => files[fn] = null); gistWrite(id, tok, { files }).catch(() => { }); }
    if (manual) { const lw = Object.entries(S.health).filter(([, v]) => v.src === "watch").sort().pop(); if (n && lw) alertBox({ title: "It works ⌚", msg: `Latest: ${fmtDay(lw[0])} — ${fmtN(lw[1].steps)} steps, ${fmtN(lw[1].active)} active kcal, ${fmtN(lw[1].resting)} resting kcal.` }); else alertBox({ title: seen.length ? "Found something, but couldn't read it" : "Connected — Gist is empty", msg: seen.length ? `This is what's in your Gist — send a screenshot to Claude:<br><br><span class="kbd" style="display:block;text-align:left;white-space:pre-wrap">${esc(seen.slice(0, 4).join("\n\n"))}</span>` : "The Shortcut hasn't written anything yet. Run it once, wait a minute, then check again." }); }
    if (tab === "sum") rerender();
    setTimeout(watchNudge, 800);
  } catch (e) { S.settings.syncErr = String(e.message || e).slice(0, 80); save(); setTimeout(watchNudge, 800); if (tab === "sum") rerender(); if (manual) alertBox({ title: "Sync failed", msg: esc(e.message) + ". Check the Gist ID (and token, if the gist is secret and you pasted one)." }); }
  syncing = false;
}
function importFromURL() {
  try {
    const q = new URLSearchParams(location.search);
    // add a food from a link: ?food=Name&g=500&kcal=245&p=7.5&c=25&f=12.5[&meal=dinner][&date=YYYY-MM-DD] (values per 100 g)
    if (q.has("food")) {
      const k = q.get("date") && /^\d{4}-\d{2}-\d{2}$/.test(q.get("date")) ? q.get("date") : dkey();
      const nn = x => parseFloat(String(q.get(x) || "").replace(",", ".")) || 0, grams = nn("g"), meal = MEALS.some(m => m[0] === q.get("meal")) ? q.get("meal") : mealNow();
      const name = String(q.get("food")).slice(0, 80).trim();
      if (name && grams > 0) {
        const base = { name, kcal100: nn("kcal"), p100: nn("p"), c100: nn("c"), f100: nn("f") }, e = { id: uid(), meal, ...base, grams };
        (S.meals[k] = S.meals[k] || []).push(e); try { rememberFood({ ...base, grams }); } catch (x) { } save();
        setTimeout(() => toastUndo(`${name} added — ${Math.round(base.kcal100 * grams / 100)} kcal`, () => { S.meals[k] = (S.meals[k] || []).filter(x => x.id !== e.id); save(); rerender(); }), 600);
      }
      window.history.replaceState(null, "", location.pathname); return;
    }
    if (!q.has("steps") && !q.has("active")) return;
    const k = q.get("date") && /^\d{4}-\d{2}-\d{2}$/.test(q.get("date")) ? q.get("date") : dkey();
    const d = parseHealth(HKEYS.map(k => `${k}=${q.get(k) || ""}`).join(";"));
    if (d) { S.health[k] = { ...(S.health[k] || {}), ...d, src: "watch", at: Date.now() }; save(); toast("Watch data imported ⌚"); }
    window.history.replaceState(null, "", location.pathname);
  } catch (e) { }
}

/* ============ templates ============ */
function addTemplates() {
  const T = [["Push", ["Bench Press", "Incline Dumbbell Press", "Dumbbell Shoulder Press", "Lateral Raise", "Triceps Pushdown", "Overhead Triceps Extension"]],
  ["Pull", ["Lat Pulldown", "Seated Cable Row", "One-Arm Dumbbell Row", "Face Pull", "Dumbbell Curl", "Hammer Curl"]],
  ["Legs", ["Back Squat", "Romanian Deadlift", "Leg Press", "Lying Leg Curl", "Leg Extension", "Standing Calf Raise"]]];
  T.forEach(([name, list]) => S.routines.push({ id: uid(), name, items: list.map(n => "b:" + slug(n)).filter(id => LIB.has(id)) }));
  save(); rerender(); toast("3 routines added");
}

/* ============ ACTIONS ============ */
const A = {
  pop, closeSheet: () => closeSheet(),
  openLib: () => { libQ = ""; libM = "All"; push("lib"); },
  openHistory: () => push("historyList"),
  startTour: () => tourStart(),
  strongOpen: () => strongSheet(),
  strongFile: () => { const inp = document.createElement("input"); inp.type = "file"; inp.multiple = true; inp.accept = ".csv,.txt,text/csv,text/plain"; inp.onchange = async () => { const fs = [...(inp.files || [])]; if (!fs.length) return; const texts = await Promise.all(fs.map(f => f.text())); strongRead(texts); }; inp.click(); },
  strongPaste: () => { openSheet(() => `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="closeSheet">Cancel</button><div class="ttl">Paste workout text</div><button class="navbtn bold" data-a="strongPasteGo">Read</button></div><div class="sec"><textarea id="strongTxt" class="note" style="min-height:300px;font-size:14px" placeholder="Paste the text from Strong's Share button. Several workouts one after another are fine."></textarea></div>`); },
  strongPasteGo: () => { const t = ($("#strongTxt", topSheet().el) || {}).value || ""; closeSheet(); if (t.trim()) setTimeout(() => strongRead([t]), 260); },
  strongRoutines: d => { const sh = topSheet(); sh.st.pr.makeRoutines = d.v === "1"; sh.refresh(); },
  strongGo: () => { const sh = topSheet(), pr = sh.st.pr; if (!pr || !pr.workouts.length) return; strongApply(pr); closeSheet(sh); stacks.gym = [{ r: "gymHome" }]; rerender(); toast(`${pr.workouts.length} workouts imported 💪`); celebrate(checkBadges(), false); if (S.settings.autoBackup) backupGist(false); },
  openStrength: () => { if (tab !== "gym") switchTab("gym"); push("strength"); },
  setSex: d => { S.settings.sex = d.v; save(); rerender(); },
  setSound: d => { S.settings.voice = d.v === "voice"; S.settings.silent = d.v === "off"; save(); rerender(); if (d.v === "voice") { unlockAudio(); speak("Voice on."); } },
  openShop: () => push("shop"),
  shopAdj: d => { const sh = S.shop; sh.adj = sh.adj || {}; sh.adj[d.id] = (sh.adj[d.id] || 0) + (+d.d); if (!sh.adj[d.id]) delete sh.adj[d.id]; save(); rerender(); },
  shopTick: (d, el, ev) => { if (ev.target.closest('[data-a="shopDelX"]')) return; S.shop.ticks[d.n] = !S.shop.ticks[d.n]; save(); rerender(); },
  shopDelX: d => { S.shop.extra.splice(+d.i, 1); save(); rerender(); },
  async shopAddX() { const v = await ask("Add to the list", "", { mode: "text", ph: "e.g. Eggs, olive oil" }); if (v && v.trim()) { S.shop.extra.push(v.trim().slice(0, 60)); save(); rerender(); } },
  shopUntick: () => { S.shop.ticks = {}; save(); rerender(); },
  async shopReset() { if (await confirmBox("Start a new week?", "Clears ticks, extra items and your − / + changes.", "Clear")) { S.shop = { ticks: {}, extra: [] }; save(); rerender(); } },
  async shopCopy() { const txt = ["Shopping list", ...shopItems().map(o => `☐ ${o.name} — ${shopQty(o)}`), ...(S.shop.extra || []).map(x => `☐ ${x}`)].join("\n"); try { await navigator.clipboard.writeText(txt); toast("List copied — paste it in Notes or Reminders"); } catch (e) { await ask("Copy this list", txt, { mode: "text" }); } },
  storyPlay: d => playStory(+d.y),
  storyNav: d => { const sh = topSheet(); if (!sh || !sh.slides) return; clearInterval(storyT); const n = sh.st.i + (+d.d); if (n < 0) return; if (n >= sh.slides.length) { closeSheet(sh); return; } sh.st.i = n; sh.refresh(); },
  storyClose: () => { clearInterval(storyT); closeSheet(); },
  storyShare: () => { clearInterval(storyT); const sh = topSheet(); const y = yearData(sh.year); const c = yearCard(y), url = c.toDataURL("image/png"); const canShare = !!(navigator.canShare && navigator.share); const s2 = openSheet(() => `<div class="grab"></div><div class="sheethead"><span style="width:60px"></span><div class="ttl">Your ${y.year}</div><button class="navbtn bold" data-a="closeSheet">Done</button></div><div class="sec"><img src="${url}" alt="Year summary picture" style="width:100%;border-radius:16px;display:block"></div>${canShare ? `<div class="sec"><button class="btn" data-a="shareCard">Share or save</button></div>` : ""}<div class="secfoot center">${canShare ? "Or p" : "P"}ress and hold the picture to save it to Photos.</div>`); s2.canvas = c; s2.w = { name: `My ${y.year} in the gym` }; },
  openPlan: () => push("plan"),
  async planDay(d) { const opts = [...S.routines.map(r => ({ t: r.name })), { t: "Rest day" }]; const k = await actionSheet(DAYNAMES[+d.day], opts); if (k < 0) return; S.plan = S.plan || {}; if (k === S.routines.length) delete S.plan[d.day]; else S.plan[d.day] = S.routines[k].id; save(); rerender(); },
  swapPick: d => doSwap(topSheet(), d.id),
  swapAiName: () => swapAi(topSheet()),
  swapIdeas: () => swapIdeas(topSheet()),
  swapIdea: d => { const sh = topSheet(), x = sh.st.ideas[+d.k], ex = [...LIB.values()].find(e => norm(e.name) === norm(x.name)); if (ex) return doSwap(sh, ex.id); swapAi(sh, null, x); },
  swapAiPhoto: () => { const sh = topSheet(); pickPhoto(async f => { try { swapAi(sh, await fileToJpeg(f)); } catch (e) { toast("Couldn't read that photo"); } }); },
  pickAiName: async () => { const sh = topSheet(); const v = await ask("Describe the exercise", "", { mode: "text", msg: "Type its name, or describe the machine / movement. The AI identifies it and adds it to your exercises." }); if (v == null || !v.trim()) return; pickAi(sh, null, v.trim()); },
  pickAiPhoto: () => { const sh = topSheet(); pickPhoto(async f => { try { pickAi(sh, await fileToJpeg(f)); } catch (e) { toast("Couldn't read that photo"); } }); },
  setFeel: d => { const ae = S.active.exercises[+d.e]; ae.feel = ae.feel === d.k ? null : d.k; save(); wkSheet.refresh(); },
  deloadStart: () => { S.deload = { ...(S.deload || {}), until: addDays(dkey(), 6), last: dkey(), snooze: null }; save(); rerender(); toast("Lighter week started"); },
  deloadEnd: () => { S.deload = { ...(S.deload || {}), until: addDays(dkey(), -1) }; save(); rerender(); },
  deloadSnooze: () => { S.deload = { ...(S.deload || {}), snooze: addDays(dkey(), 7) }; save(); rerender(); },
  setDeload: d => { S.settings.deloadEvery = +d.v; save(); rerender(); },
  water: d => { S.water = S.water || {}; const before = S.water[foodDay] || 0; S.water[foodDay] = Math.max(0, before + (+d.ml)); const ch = S.water[foodDay] - before; if (ch) { S.waterLog = S.waterLog || {}; (S.waterLog[foodDay] = S.waterLog[foodDay] || []).push({ t: Date.now(), ml: ch, src: d.src || "" }); } save(); rerender(); },
  waterHist: d => waterHistory(d.k || foodDay),
  async waterGym() { const k = await actionSheet("Gym bottle fill", [{ t: "+200 ml" }, { t: "+500 ml" }, { t: "+700 ml" }]); const ml = [200, 500, 700][k]; if (ml) A.water({ ml, src: "gym" }); },
  async waterBottle() { const k = await actionSheet("Water bottle", [{ t: "+1 L" }, { t: "+1.5 L" }, { t: "+2 L" }]); const ml = [1000, 1500, 2000][k]; if (ml) A.water({ ml, src: "bottle" }); },
  waterDel: d => { const L = (S.waterLog || {})[d.k]; if (!L || !L[+d.i]) return; const [x] = L.splice(+d.i, 1); S.water[d.k] = Math.max(0, (S.water[d.k] || 0) - x.ml); save(); rerender(); sheets.forEach(s => s.refresh && s.refresh()); },
  scanLabel: () => scanLabel(),
  barcodeOpen: () => barcodeOpen(),
  gymOpen: () => gymOpen(),
  openMyFoods: () => { myTab = "foods"; push("myFoods"); },
  myTab: d => { myTab = d.k; rerender(); },
  async myAdd() { const k = await actionSheet("Add to My foods", [{ t: "Scan a barcode" }, { t: "From a nutrition label" }, { t: "Create a food by hand" }, { t: "Build a meal" }]); if (k === 0) barcodeOpen(); if (k === 1) scanLabel(); if (k === 2) productEditor({}, { isNew: true }); if (k === 3) mealBuilder(); },
  myEdit: d => { const f = S.customFoods.find(x => (x.id || x.name) === d.id); if (f) { if (!f.id) f.id = uid(); productEditor(f, { isNew: false }); } },
  myDel: d => { const i = S.customFoods.findIndex(x => (x.id || x.name) === d.id); if (i < 0) return; const [f] = S.customFoods.splice(i, 1); save(); rerender(); toastUndo(`${f.name} deleted`, () => { S.customFoods.splice(i, 0, f); save(); rerender(); }); },
  mealEdit: d => { if (d.id) { mealBuilder((S.savedMeals || []).find(x => x.id === d.id)); return; } const sh = mealBuilder(null); sh.st.m.menu = d.menu || dayMenu(dkey()).id; sh.refresh(); },
  mbMenu: d => { const sh = topSheet(); sh.st.m.menu = d.k; sh.refresh(); },
  menuAuto: () => { if (S.menuDay) delete S.menuDay[foodDay]; save(); rerender(); },
  async menuNew() { const n = await ask("Menu name", "", { mode: "text", ph: "e.g. Weekend, Cheat day" }); if (!n || !n.trim()) return; menus().push({ id: "m" + uid(), name: n.trim().slice(0, 20) }); save(); rerender(); },
  async menuMenu(d) { const mn = menus().find(x => x.id === d.k); if (!mn) return; const k = await actionSheet(mn.name, [{ t: "Rename" }, ...(menus().length > 1 ? [{ t: "Delete menu (meals move to another)", d: true }] : [])]); if (k === 0) { const n = await ask("Rename menu", mn.name, { mode: "text" }); if (n && n.trim()) { mn.name = n.trim().slice(0, 20); save(); rerender(); } } if (k === 1) { if (!(await confirmBox(`Delete “${mn.name}”?`, "Its meals move to the first other menu.", "Delete"))) return; S.menus = menus().filter(x => x !== mn); (S.savedMeals || []).forEach(m => { if (m.menu === mn.id) m.menu = S.menus[0].id; }); save(); rerender(); } },
  mealDel: d => { const L = S.savedMeals || [], i = L.findIndex(x => x.id === d.id); if (i < 0) return; const [m] = L.splice(i, 1); save(); rerender(); toastUndo(`${m.name} deleted`, () => { L.splice(i, 0, m); save(); rerender(); }); },
  mealAddItem: () => { const sh = topSheet(); foodPicker(f => { sh.st.m.items.push({ name: f.name, kcal100: f.kcal100, p100: f.p100, c100: f.c100, f100: f.f100, grams: f.grams, ...(f.unit ? { unit: f.unit } : {}), ...(f.fid ? { fid: f.fid } : {}) }); rememberFood(f); sh.refresh(); }); },
  async mealItem(d) { const sh = topSheet(), it = sh.st.m.items[+d.k]; if (!it) return;
    if (it.flex) { const n = await ask("Flexible slot name", it.name, { mode: "text", ph: "e.g. Vegetables, Fruit, Sauce" }); if (n == null) return; const g = await ask(`At least how many grams of ${n || it.name}?`, it.grams, { mode: "numeric" }); if (g == null) return; it.name = (n || it.name).trim().slice(0, 24); it.grams = Math.max(1, Math.round(num(g)) || it.grams); sh.refresh(); return; }
    const g = await gramsPrompt(it, it.grams); if (g > 0) { it.grams = g; sh.refresh(); } },
  mealAddFlex: () => { const sh = topSheet(); sh.st.m.items.push({ flex: 1, ...VEG_GENERIC, name: "Vegetables", grams: 100 }); sh.refresh(); },
  mealSlot: d => { const sh = topSheet(); sh.st.m.slot = d.k; sh.refresh(); },
  async mealPhoto() { const sh = topSheet(), M = sh.st.m; const k = await actionSheet("Meal picture", [{ t: "Take a photo" }, { t: "Choose an emoji" }, ...(M.photo || M.emoji ? [{ t: "Use the automatic emoji", d: true }] : [])]); if (k === 1) { const e = await pickEmoji(mealEmoji(M)); if (e) { M.emoji = e; delete M.photo; sh.refresh(); } return; } if (k === 2) { delete M.photo; delete M.emoji; sh.refresh(); return; } if (k !== 0) return; pickPhoto(async file => { try { const img = await fileToJpeg(file, 900); sh.st.m.photo = await fpPut(img.blob); sh.refresh(); } catch (e) { toast("Couldn't use that photo"); } }); },
  mealMove: d => { const ms = routineMeals(), i = ms.findIndex(x => x.id === d.id), j = i + (+d.dir); if (j < 0 || j >= ms.length) return; if (ms[i].slot !== ms[j].slot) { toast("Meals follow the order of the day — change its meal time to move it further"); return; } [ms[i], ms[j]] = [ms[j], ms[i]]; ms.forEach((m, k) => m.order = k); save(); rerender(); },
  openFoodRoutine: () => { myTab = "meals"; push("myFoods"); },
  routineStarter: () => { S.savedMeals = [...(S.savedMeals || []), ...starterRoutine()]; save(); rerender(); toast("Your usual day is set up — tap a meal to check it"); },
  routineAdd: d => { const m = (S.savedMeals || []).find(x => x.id === d.id); if (m) logRoutineMeal(m); },
  async routineTap(d) { const m = (S.savedMeals || []).find(x => x.id === d.id); if (!m) return; const slot = MEALS.find(x => x[0] === m.slot);
    const k = await actionSheet(m.name, [{ t: `Add${slot ? " to " + slot[1].toLowerCase() : ""}` }, { t: "Change amounts, just this time" }, { t: "Add to another meal time…" }, { t: "Edit this meal" }, ...(menus().length > 1 ? [{ t: "Copy to another menu…" }] : [])]);
    if (k === 4) { const others = menus().filter(x => x.id !== menuOf(m)); const j = others.length === 1 ? 0 : await actionSheet("Copy to", others.map(x => ({ t: x.name }))); if (j >= 0) { const c = JSON.parse(JSON.stringify(m)); c.id = uid(); c.menu = others[j].id; c.name = m.name.replace(new RegExp(menuName(menuOf(m)), "i"), others[j].name); (S.savedMeals = S.savedMeals || []).push(c); save(); rerender(); toast(`Copied to ${others[j].name} — open it there to adjust`); } return; }
    if (k === 0) logRoutineMeal(m); if (k === 1) logRoutineMeal(m, null, true);
    if (k === 2) { const s = await actionSheet("Add to", MEALS.map(([, l]) => ({ t: l }))); if (s >= 0) logRoutineMeal(m, MEALS[s][0]); }
    if (k === 3) mealBuilder(m); },
  mealItemDel: d => { const sh = topSheet(), L = sh.st.m.items, i = +d.k, [it] = L.splice(i, 1); sh.refresh(); toastUndo(`${it.name} removed`, () => { L.splice(i, 0, it); sh.refresh(); }); },
  mealSave: () => { const sh = topSheet(), m = sh.st.m; $$("[data-pm]", sh.el).forEach(el => { m[el.dataset.pm] = el.value; });
    if (sh.st.opt.mode === "once") { const cb = sh.st.opt.onSave; sh.onClose = null; closeSheet(sh); cb && cb(m); return; }
    m.name = String(m.name || "").trim().slice(0, 40); if (!m.name) { toast("Give the meal a name"); return; } if (!m.items.length) { toast("Add at least one ingredient"); return; } m.servings = Math.max(1, +m.servings || 1); const L = S.savedMeals = S.savedMeals || [], i = L.findIndex(x => x.id === m.id); if (i >= 0) L[i] = m; else { m.order = L.length; L.push(m); } save(); closeSheet(sh); myTab = "meals"; rerender(); toast(`${m.name} saved`); },
  pfPer: d => { const sh = topSheet(); sh.st.per = d.k; sh.refresh(); },
  pfUnit: d => { const sh = topSheet(); sh.st.f.unit = d.k; sh.refresh(); },
  async pfPhoto() { const sh = topSheet(), F = sh.st.f; const k = await actionSheet("Product picture", [{ t: "Take a photo" }, { t: "Choose an emoji" }, ...(F.photo || F.emoji ? [{ t: "Use the automatic emoji", d: true }] : [])]); if (k === 1) { const e = await pickEmoji(foodEmoji(F)); if (e) { F.emoji = e; if (F.photo) { fpDel(F.photo); delete F.photo; } sh.refresh(); } return; } if (k === 2) { if (F.photo) fpDel(F.photo); delete F.photo; delete F.emoji; F.img = ""; sh.refresh(); return; } if (k !== 0) return; pickPhoto(async file => { try { const img = await fileToJpeg(file, 900); const old = sh.st.f.photo; sh.st.f.photo = await fpPut(img.blob); if (old) fpDel(old); sh.refresh(); } catch (e) { toast("Couldn't use that photo"); } }); },
  async pfDescribe() { const sh = topSheet(); const v = await ask("Describe the food", String(sh.st.f.name || "").trim(), { mode: "text", msg: "Type what it is (e.g. \u201chomemade chicken curry\u201d or \u201cmedium banana\u201d). The AI estimates the calories and macros." }); if (v == null || !v.trim()) return; pfEstimateRun(sh, null, v.trim()); },
  pfEstimate: () => { const sh = topSheet(); pickPhoto(async file => { try { pfEstimateRun(sh, await fileToJpeg(file, 1600)); } catch (e) { toast("Couldn't use that photo"); } }); },
  pfLabel: () => { const sh = topSheet(); pickPhoto(async file => {
    sh.st.busy = "Reading the label…"; sh.refresh();
    try {
      const img = await fileToJpeg(file, 1600); const old = sh.st.f.label; sh.st.f.label = await fpPut(img.blob); if (old) fpDel(old);
      const o = await analyzeFood(img, LABEL_PROMPT2), p = o.per100 || o, f = sh.st.f;
      const map = { kcal100: p.kcal ?? p.kcal100, p100: p.protein ?? p.protein100, c100: p.carbs ?? p.carbs100, sugar100: p.sugars, f100: p.fat ?? p.fat100, sat100: p.saturates, fibre100: p.fibre ?? p.fiber, salt100: p.salt };
      let n = 0; Object.entries(map).forEach(([k, v]) => { const x = num(String(v ?? "")); if (v != null && !isNaN(x)) { f[k] = r1(x); n++; } });
      if (o.name && !String(f.name || "").trim()) f.name = String(o.name).slice(0, 50);
      if (o.brand && !String(f.brand || "").trim()) f.brand = String(o.brand).slice(0, 30);
      if (/ml/i.test(o.unit || "")) f.unit = "ml"; else if (/^g/i.test(o.unit || "")) f.unit = "g";
      const sv = parseQty(o.serving), pk = parseQty(o.pack); if (sv && !f.serving) f.serving = Math.round(sv.v); if (pk && !f.pack) f.pack = Math.round(pk.v);
      f.src = "label"; sh.st.busy = ""; sh.refresh(); toast(n ? `Read ${n} values — check them, then Save` : "Couldn't read numbers — try a sharper, straighter photo");
    } catch (e) { sh.st.busy = ""; sh.refresh(); alertBox({ title: "Couldn't read the label", msg: e.message === "NOKEY" ? "Reading labels needs your AI key (Settings → the same key the meal scan uses). You can still type the values in." : esc(e.message) }); }
  }); },
  async pfSave() {
    const sh = topSheet(), f = sh.st.f;
    $$("[data-pf]", sh.el).forEach(el => { f[el.dataset.pf] = el.value; });
    if (!String(f.name || "").trim()) { toast("Give it a name"); return; }
    f.name = String(f.name).trim().slice(0, 60); f.brand = String(f.brand || "").trim().slice(0, 30); if (!f.brand) delete f.brand;
    const empty = ["kcal100", "p100", "c100", "f100"].every(k => !(num(String(f[k] ?? "")) > 0));
    if (empty && !(await confirmBox("No nutrition values", "Calories and macros are all empty, so it won't count towards your day. Photograph the nutrition table, or type them in.", "Save anyway"))) return;
    const saved = dbSaveFood(f); closeSheet(sh); toast(`${saved.name} saved to My foods`);
    if (sh.st.opt.onSave) sh.st.opt.onSave(saved); else rerender();
    const ps = topSheet(); if (ps && ps.st && "q" in ps.st) ps.refresh();
  },
  async pfDelete() { const sh = topSheet(), f = sh.st.f; if (!(await confirmBox(`Delete ${f.name}?`, "It's removed from My foods. Days you already logged keep their numbers.", "Delete"))) return; S.customFoods = S.customFoods.filter(x => x.id !== f.id); fpDel(f.photo); fpDel(f.label); save(); closeSheet(sh); rerender(); toast("Deleted"); },
  delRecentFood: d => { const i = S.recentFoods.findIndex(x => x.name === d.n); if (i < 0) return; const [f] = S.recentFoods.splice(i, 1); save(); const sh = topSheet(); sh && sh.refresh(); toastUndo(`${f.name} removed from recent`, () => { S.recentFoods.splice(i, 0, f); save(); const s2 = topSheet(); s2 && s2.refresh(); }); },
  delMyFood: d => { const i = S.customFoods.findIndex(x => x.name === d.n); if (i < 0) return; const [f] = S.customFoods.splice(i, 1); const ri = S.recentFoods.findIndex(x => x.name === d.n), rf = ri >= 0 ? S.recentFoods.splice(ri, 1)[0] : null; save(); const sh = topSheet(); sh && sh.refresh(); toastUndo(`${f.name} deleted`, () => { S.customFoods.splice(i, 0, f); if (rf) S.recentFoods.splice(ri, 0, rf); save(); const s2 = topSheet(); s2 && s2.refresh(); }); },
  cfMlToggle: (d, el) => el.classList.toggle("on"),
  copyMeal: d => { const its = (S.meals[d.from] || []).filter(i => i.meal === d.meal); if (its.length) copyItems(its, d.to || foodDay, d.meal); },
  copyDay: d => { const its = S.meals[d.from] || []; if (its.length) copyItems(its, d.to || foodDay); },
  async mealMenu(d) {
    const k = d.meal, label = MEALS.find(m => m[0] === k)[1], mine = (S.meals[foodDay] || []).filter(i => i.meal === k);
    const days = Array.from({ length: 14 }, (_, i) => addDays(foodDay, -(i + 1))).filter(x => (S.meals[x] || []).some(i => i.meal === k));
    const opts = [], acts = [];
    if (foodDay !== dkey() && mine.length) { opts.push({ t: `Copy to today's ${label.toLowerCase()}` }); acts.push(() => copyItems(mine, dkey(), k)); }
    if (mine.length) { opts.push({ t: `Copy to another meal…` }); acts.push(async () => { const m = await actionSheet("Copy to", MEALS.filter(x => x[0] !== k).map(([, l]) => ({ t: l }))); if (m >= 0) copyItems(mine, foodDay, MEALS.filter(x => x[0] !== k)[m][0]); }); }
    days.slice(0, 7).forEach(x => { const its = S.meals[x].filter(i => i.meal === k); opts.push({ t: `From ${fmtDay(x).toLowerCase()} · ${fmtN(its.reduce((a, i) => a + i.kcal100 * i.grams / 100, 0))} kcal` }); acts.push(() => copyItems(its, foodDay, k)); });
    if ((S.meals[foodDay] || []).length) { opts.push({ t: "Update the day with my latest food values" }); acts.push(() => A.refreshFood()); }
    if (!opts.length) { toast(`No ${label.toLowerCase()} in the last two weeks to copy`); return; }
    const i = await actionSheet(`${label} · copy`, opts); if (i >= 0) acts[i]();
  },
  async recalcGoal() {
    const r = goalCalc(), g = S.settings, [lo, hi] = goalBand(), goalTxt = { build: "muscle growth", maintain: "maintenance", lose: "fat loss" }[g.goal] || "your goal";
    const diff = r.plan ? Math.round(r.plan.k - r.gym) : null;
    const msg = `<b>Gym day: ${fmtN(r.gym)} kcal</b><br>${fmtN(r.rest)} resting + ${fmtN(r.gymActive)} active + ${r.mid > 0 ? "+" : ""}${r.mid} for ${goalTxt}<br><br><b>No gym day: ${fmtN(r.off)} kcal</b><br>${fmtN(r.rest)} resting + ${fmtN(r.offActive)} active + ${r.mid > 0 ? "+" : ""}${r.mid}<br><br>Protein: ${Math.round(r.bw * 2)} g (2 g/kg at ${r1(r.bw)} kg)` +
      (r.plan ? `<br><br><b>Your perfect gym day (${esc(r.planName)} meals)</b><br>${fmtN(r.plan.k)} kcal · P ${Math.round(r.plan.p)} · C ${Math.round(r.plan.c)} · F ${Math.round(r.plan.f)}<br>${Math.abs(diff) <= 100 ? "Matches the goal ✓" : diff > 0 ? `${fmtN(diff)} kcal above the goal` : `${fmtN(-diff)} kcal short — room for a snack`}` : "") +
      `<br><br><span style="opacity:.7">Now: ${fmtN(g.kcalGoal)} kcal · ${g.proteinGoal} g protein. ${r.src}</span>`;
    const a = await alertBox({ title: "Your calorie goal", msg, html: true, buttons: [{ t: "Keep current" }, { t: "Use new goal", b: true }] });
    if (a.i === 1) { g.kcalGoal = r.gym; g.restDrop = Math.max(0, r.gym - r.off); g.proteinGoal = Math.round(r.bw * 2); save(); rerender(); toast(`Goal set: ${fmtN(r.gym)} kcal gym days · ${fmtN(r.off)} rest days`); }
  },
  pickCheat: async () => { const k = await actionSheet("Cheat day", [...DAYNAMES.map(t => ({ t })), { t: "No cheat day" }]); if (k == null || k < 0) return; S.settings.cheatDay = k === 7 ? -1 : k; save(); rerender(); },
  sugHide: d => { const day = foodDay; S.sugHide = S.sugHide || {}; Object.keys(S.sugHide).forEach(k => { if (k < addDays(dkey(), -7)) delete S.sugHide[k]; }); (S.sugHide[day] = S.sugHide[day] || []).push(d.id); save(); rerender(); toastUndo("Hidden for today", () => { S.sugHide[day] = (S.sugHide[day] || []).filter(x => x !== d.id); save(); rerender(); }); },
  wLog: d => wLogStart(d.id),
  wedCancel: () => closeSheet(topSheet()),
  wedMode: d => { const sh = topSheet(); sh.st.mode = d.m; sh.refresh(); },
  wedDel: d => { const sh = topSheet(); sh.st.list.splice(+d.i, 1); sh.refresh(); },
  wedAdd: () => { const sh = topSheet(); sh.st.list.push(""); sh.refresh(); const ins = sh.el.querySelectorAll(".wedin"); const last = ins[ins.length - 1]; if (last) { last.focus(); last.scrollIntoView({ block: "center" }); } },
  wedSave: () => { const sh = topSheet(); if (sh.st.machine && sh.st.mode === "db") { sh.st.onDb(); closeSheet(sh); rerender(); return; } if (sh.st.machine && sh.st.mode === "plates") { sh.st.onPlates(Math.max(0, +String(sh.st.sled).replace(",", ".") || 0)); closeSheet(sh); rerender(); return; } const l = uniqSort(sh.st.list.map(x => parseFloat(String(x).replace(",", ".")))); if (!l.length) { toast("Add at least one weight"); return; } sh.st.onSave(l); closeSheet(sh); rerender(); },
  wedClear: async () => { const sh = topSheet(); if (!(await confirmBox("Remove these weights?", "Coach goes back to the general settings for this.", "Remove"))) return; sh.st.onClear(); closeSheet(sh); rerender(); },
  wedPlates: () => { const sh = topSheet(); sh.st.list = plateTotals(gymPlates()).map(fmtKg); sh.st.note = `Every total you can load with your plates (${gymPlates().map(fmtKg).join(", ")} kg). Delete any you never use.`; sh.refresh(); },
  wedPhotos: () => { const sh = topSheet(); pickPhotos(async files => { try { const o = await readWeightPhotos(files, sh.st.prompt, "weights"); const add = sh.st.plates ? machineListFrom(o) : uniqSort([...o.stack, ...o.plates]); const cur = sh.st.list.map(x => parseFloat(String(x).replace(",", "."))); sh.st.list = uniqSort([...cur, ...add]).map(fmtKg); sh.st.note = add.length ? `Added ${add.length} weights from ${files.length > 1 ? files.length + " photos" : "the photo"}. ${o.notes.join(" ")}` : `Nothing readable found. ${o.notes.join(" ")}`; } catch (e) { sh.st.note = e.message === "NOKEY" ? "Add your AI key in Settings to read photos." : "Couldn't read the photos."; } sh.refresh(); }); },
  openWeights: () => push("weightsPage"),
  wpEdit: d => weightsEdit(d.k, d.id),
  async wpAdd() { const q = await ask("Which exercise?", "", { mode: "text", ph: "e.g. hack squat, incline dumbbell press" }); if (!q || !q.trim()) return; const words = q.toLowerCase().split(/\s+/).filter(Boolean); const hits = [...LIB.values()].filter(e => kindOf(e.id) === "w" && words.every(w => e.name.toLowerCase().includes(w))).slice(0, 8); if (!hits.length) { toast("No machine found with that name"); return; } const k = hits.length === 1 ? 0 : await actionSheet("Pick the machine", hits.map(e => ({ t: e.name }))); if (k >= 0) wLogReview(hits[k].id, [], "", false); },
  wPlates: d => wLogReview(d.id, [], "", false, "plates"),
  wLogLater: d => { S.wLogSkip = S.wLogSkip || {}; S.wLogSkip[d.id] = dkey(); save(); rerender(); },
  refreshFood: () => { const r = refreshDayFood(foodDay); toast(r.changed ? `${r.changed} item${r.changed > 1 ? "s" : ""} updated · ${fmtN(r.before)} → ${fmtN(r.after)} kcal` : "Everything already matches your foods"); rerender(); },
  async copyDayMenu() {
    const days = Array.from({ length: 14 }, (_, i) => addDays(foodDay, -(i + 1))).filter(x => (S.meals[x] || []).length).slice(0, 8);
    if (!days.length) { toast("Nothing logged in the last two weeks"); return; }
    const i = await actionSheet(`Copy everything into ${fmtDay(foodDay).toLowerCase()}`, days.map(x => ({ t: dayLabel(x) }))); if (i >= 0) copyItems(S.meals[days[i]], foodDay);
  },
  toggleKeepAwake: () => { S.settings.keepAwake = S.settings.keepAwake === false; save(); keepAwake(); rerender(); toast(S.settings.keepAwake !== false ? "Screen stays on during workouts" : "Screen can sleep normally"); },
  toggleSmartRest: () => { S.settings.smartRest = S.settings.smartRest === false; save(); rerender(); },
  async reapplyRest() { if (await confirmBox("Apply recommended rest times?", "Every exercise in your routines gets the recommended rest. Custom rest times you set will be replaced.", "Apply")) { applySmartRest(false); rerender(); } },
  tabMove: d => { const o = tabOrder(), i = o.indexOf(d.k), j = i + (+d.dir); if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; tabCfg().order = o; save(); applyTabs(); rerender(); },
  tabToggle: d => { const c = tabCfg(), i = c.hide.indexOf(d.k); if (i >= 0) c.hide.splice(i, 1); else { if (tabOrder().filter(tabShown).length <= 1) return; c.hide.push(d.k); } save(); const was = tab; applyTabs(); if (was !== tab) { const st = stacks[was]; stacks[tab] = [stacks[tab][0], ...st.slice(1)]; stacks[was] = [stacks[was][0]]; } render(); },
  openGymEq: () => push("gymEq"),
  openRoutinesList: () => push("routinesList"),
  nudgeAdd: d => { const m = (S.savedMeals || []).find(x => x.id === d.id); if (m) { const prev = foodDay; foodDay = dkey(); logRoutineMeal(m, d.k).finally(() => { foodDay = prev; rerender(); }); } },
  nudgeOff: d => { const day = dkey(), o = S.nudgeOff = S.nudgeOff || {}; Object.keys(o).forEach(k => { if (k < addDays(day, -2)) delete o[k]; }); (o[day] = o[day] || []).push(d.k); save(); rerender(); },
  async menuSwitch() { const dm = dayMenu(foodDay), auto = !!(S.menuDay || {})[foodDay]; const opts = [...menus().map(x => ({ t: (x.id === dm.id ? "✓ " : "") + x.name })), ...(auto ? [{ t: "Automatic (from your plan)" }] : []), { t: "Edit my meals" }]; const k = await actionSheet("Which meals today?", opts); if (k < 0) return; if (k < menus().length) { (S.menuDay = S.menuDay || {})[foodDay] = menus()[k].id; save(); rerender(); } else if (auto && k === menus().length) A.menuAuto(); else A.openFoodRoutine(); },
  async pickMyMeal(d) { const k = d.meal, ms = routineMeals(), dmId = dayMenu(foodDay).id; const ord = [...ms.filter(m => m.slot === k && menuOf(m) === dmId), ...ms.filter(m => m.slot === k && menuOf(m) !== dmId), ...ms.filter(m => m.slot !== k)];
    const i = await actionSheet(`Add to ${MEALS.find(x => x[0] === k)[1].toLowerCase()}`, ord.map(m => { const t = mealTotals(m), sv = Math.max(1, +m.servings || 1); return { t: `${m.name} · ${fmtN(t.k / sv)} kcal` }; })); if (i >= 0) logRoutineMeal(ord[i], k); },
  async exStep(d) { const p = P(d.id), g = weightGrid(d.id); const v = await ask("Weight steps for this exercise (kg)", p.step || "", { msg: `Leave empty to use your gym's ${eqFamily(d.id) ? "settings" : "default"}${g && g.step ? ` (${fmtKg(g.step)} kg)` : ""}. E.g. 2.5 for a cable stack that goes 2.5, 5, 7.5…`, ph: "gym default" }); if (v == null) return; const n = num(v); if (n > 0) { p.step = n; p.stepMin = n; } else { delete p.step; delete p.stepMin; } save(); rerender(); },
  async syncInfo() { const s = syncState(), gist = (S.settings.gistId || "").trim(); const r = await alertBox({ title: { ok: "Backed up ☁️", warn: "Backup getting old", bad: "Not safe yet", off: "Offline" }[s.lvl], msg: esc(s.text), buttons: [{ t: "OK" }, { t: gist ? "Back up now" : "Backup settings", b: true }] }); if (r.i === 1) A.syncFix(); },
  syncFix: () => { if ((S.settings.gistId || "").trim() && (secrets().gistToken || "").trim()) backupGist(true).then(() => rerender()); else { push("settings"); setTimeout(() => { const el = [...document.querySelectorAll(".sechead")].find(x => /backup/i.test(x.textContent)); el && el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 350); } },
  syncSnooze: () => { S.settings.syncSnooze = Date.now() + 3 * 864e5; save(); rerender(); },
  setTheme: d => { S.settings.theme = d.k; save(); applyTheme(); rerender(); },
  skinSheet: () => skinSheet(),
  motionSheet: () => motionSheet(),
  toggleMotion: d => { if (d.k) (S.settings.motions = S.settings.motions || {})[d.k] = motionOn(d.k) ? 0 : 1; else S.settings.motion = S.settings.motion === false; save(); applyTheme(); rerender(); },
  pickSkin: d => { if (skinLocked(d.k)) { const l = SKINS.find(x => x[0] === d.k)[3], need = RANK_AT[l - 1] - levelInfo().n; toast(`${need} more badge${need === 1 ? "" : "s"} to unlock it`); return; } S.settings.skin = d.k; save(); applyTheme(); rerender(); const sh = topSheet(); if (sh && sh.refresh) sh.refresh(); },
  delSkin: async d => { if (!d.k || d.k === "classic") return; if (d.k === (S.settings.skin || "classic")) { toast("Switch to another skin first"); return; } const s = SKINS.find(x => x[0] === d.k); if (!(await confirmBox("Delete skin", `Remove \u201c${s ? s[1] : d.k}\u201d from your skins? You can ask Claude to add it back later.`, "Delete"))) return; S.settings.skinsHidden = [...(S.settings.skinsHidden || []), d.k]; save(); const sh = topSheet(); if (sh && sh.refresh) sh.refresh(); rerender(); },

  setTabAccent: d => { const c = colCfg(), m = c.tabAccent = c.tabAccent || {}; m[d.t] = d.k; colOpen = ""; save(); applyTheme(); rerender(); },
  colOpen: d => { colOpen = colOpen === d.k ? "" : d.k; rerender(); },
  colMode: d => { const c = colCfg(); c.colorMode = d.k; if (d.k === "page") { const m = c.tabAccent = c.tabAccent || {}; tabOrder().forEach(k => { if (!m[k]) m[k] = accentOf(c.accent)[0]; }); } colOpen = ""; save(); applyTheme(); rerender(); },
  setAccent: d => { colOpen = ""; colCfg().accent = d.k; save(); applyTheme(); rerender(); },
  skinColor: d => { const c = colCfg(); c.accent = d.k; c.colorMode = "one"; colOpen = ""; save(); applyTheme(); rerender(); },
  toggleRestNotif: () => { const on = S.settings.restNotif === false; S.settings.restNotif = on; save(); if (on && canNotify() && Notification.permission === "default") Notification.requestPermission().then(() => rerender()).catch(() => { }); rerender(); },
  remCal: () => { const ics = planICS(); if (!ics) { toast("Plan at least one training day first"); return; } const url = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics); const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); toast("Opening Calendar — tap “Add All”"); },
  heroFlip: d => turnFig(".hero .hfig svg", () => { heroFlip = heroFlip === d.id ? "" : d.id; rerender(); }),
  lightOn: () => { S.lightDay = dkey(); save(); rerender(); toast("Lighter day: weights −10% today"); },
  lightOff: () => { S.lightDay = ""; S.readyOk = dkey(); save(); rerender(); },
  readyOk: () => { S.readyOk = dkey(); save(); rerender(); },
  sugAddCombo: () => { const s = mealSuggest(); if (!s || !s.combo) return; const L = S.meals[foodDay] = S.meals[foodDay] || []; s.combo.items.forEach(i => L.push(withUnit(i, { id: uid(), meal: s.meal, name: i.name, kcal100: i.kcal100, p100: i.p100, c100: i.c100, f100: i.f100, grams: i.grams }))); save(); rerender(); toast(`Added your usual ${MEALS.find(m => m[0] === s.meal)[1].toLowerCase()}`); celebrate(checkBadges()); },
  sugAddOne: d => { const s = mealSuggest(); const i = s && s.tops.find(x => x.name === d.n); if (!i) return; (S.meals[foodDay] = S.meals[foodDay] || []).push(withUnit(i, { id: uid(), meal: s.meal, name: i.name, kcal100: i.kcal100, p100: i.p100, c100: i.c100, f100: i.f100, grams: i.grams })); rememberFood(i); save(); rerender(); toast(`Added ${i.name}`); },
  async barcodeType() { const sh = topSheet(); const v = await ask("Barcode number", "", { mode: "numeric", ph: "e.g. 5449000000996", msg: "The digits under the barcode." }); if (v == null) return; const code = v.replace(/\D/g, ""); if (code.length < 8) { toast("That's too short for a barcode"); return; } sh.found && sh.found(code); },
  openReport: d => { if (d.mon === mondayOf(addDays(dkey(), -7))) { S.reportSeen = d.mon; save(); } push("report", { mon: d.mon }); },
  openReports: () => push("reports"),
  openBody: () => { selPhotos = []; push("body"); },
  addMeasure: () => measureSheet(),
  measureSave: () => { const sh = topSheet(), v = {}; $$("[data-mk]", sh.el).forEach(i => { const n = num(i.value); if (n > 0 && n < 300) v[i.dataset.mk] = r1(n); }); S.measure = S.measure || {}; if (Object.keys(v).length) S.measure[dkey()] = v; else delete S.measure[dkey()]; save(); closeSheet(sh); rerender(); },
  async manageMeasure() { const ks = Object.keys(S.measure || {}).sort().reverse(); const k = await actionSheet("Delete an entry", ks.slice(0, 6).map(x => ({ t: fmtDay(x) + " " + x.slice(0, 4), d: true }))); if (k >= 0) { delete S.measure[ks[k]]; save(); rerender(); } },
  addPhoto: () => { const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; try { const img = await fileToJpeg(f, 1400); const id = uid(); await photoOp("readwrite", st => st.put({ id, date: dkey(), blob: img.blob })); await loadPhotos(); rerender(); toast("Photo saved on this phone"); } catch (e) { alertBox({ title: "Couldn't save the photo", msg: esc(e.message || "") }); } }; inp.click(); },
  async photoTap(d) {
    if (selPhotos.includes(d.id)) { selPhotos = selPhotos.filter(x => x !== d.id); rerender(); return; }
    if (!selPhotos.length) { const k = await actionSheet("Photo", [{ t: "Select to compare" }, { t: "Delete photo", d: true }]); if (k === 1) { await photoOp("readwrite", st => st.delete(d.id)); const u = photoURLs.get(d.id); if (u) URL.revokeObjectURL(u); photoURLs.delete(d.id); await loadPhotos(); rerender(); return; } if (k !== 0) return; }
    selPhotos.push(d.id); if (selPhotos.length === 2) { const [a, b] = selPhotos; selPhotos = []; rerender(); compareSheet(a, b); } else { rerender(); toast("Now tap a second photo"); }
  },
  async shareRoutine() { const r = S.routines.find(x => x.id === cur().id); if (!r || !r.items.length) { toast("Add exercises first"); return; } const url = routineLink(r); try { if (navigator.share) { await navigator.share({ title: `${r.name} — Coach routine`, text: `My “${r.name}” routine for the Coach app:`, url }); return; } } catch (e) { if (e && e.name === "AbortError") return; } try { await navigator.clipboard.writeText(url); toast("Link copied — send it to your training partner"); } catch (e) { await ask("Copy this link", url, { mode: "url" }); } },
  openMuscles: () => push("muscles"),
  openBadges: () => { rankSel = null; rankSide = "front"; push("profile"); },
  rankPick: d => { rankSel = +d.n; rankRedraw(); },
  rankTurn: () => turnFig(".rkfig svg", () => { rankSide = rankSide === "front" ? "back" : "front"; rankRedraw(); }),
  rankWear: d => { const n = +d.n; if (n > rankTop()) return; if (n === rankTop()) delete S.settings.armor; else S.settings.armor = n; save(); rerender(); },
  async setName() { const v = await ask("Your name", S.settings.name || "", { mode: "text", ph: "Name" }); if (v == null) return; S.settings.name = v.trim(); save(); rerender(); },
  badgeInfo: d => { const b = BADGES.find(x => x[0] === d.id); if (!b) return; const [v, goal] = b[4](statsAll()), on = (S.badges || []).includes(b[0]), when = S.badgeAt?.[b[0]] ? new Date(S.badgeAt[b[0]]).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "", prog = goal % 1 ? `${r1(v)} / ${goal}` : `${Math.floor(Math.min(v, goal)).toLocaleString("en-GB")} / ${goal.toLocaleString("en-GB")}`; alertBox({ title: `${b[1]} ${b[2]}`, msg: `${esc(b[3])}<br><br>${on ? `Unlocked${when ? " on " + when : ""} ✓` : `Progress: <b>${prog}</b>`}` }); },
  plateOpen: d => d.e != null && S.active ? loadSheet(+d.e) : plateSheet(+d.w),
  plateAdj: d => { const sh = topSheet(); sh.st.w = Math.max(0, r1(sh.st.w + (+d.d))); sh.refresh(); },
  async editBar() { const v = await ask("Barbell weight (kg)", S.settings.barWeight || 20, { msg: "Olympic bars are usually 20 kg, women's bars 15 kg, EZ bars about 10 kg." }); if (v == null) return; const n = num(v); if (n >= 0 && n < 60) { S.settings.barWeight = n; save(); rerender(); } },
  setWarm: d => { S.settings.warmups = d.v === "1"; save(); rerender(); },
  setAuto: d => { S.settings.autoBackup = d.v === "1"; save(); rerender(); if (S.settings.autoBackup) backupGist(true); },
  backupNow: () => backupGist(true),
  async copyTxt(d) { try { await navigator.clipboard.writeText(d.t); toast("Copied"); } catch (e) { await ask("Copy this", d.t, { mode: "text" }); } },
  async createGist() {
    const tok = (secrets().gistToken || "").trim(); if (!tok) { toast("Paste your GitHub token first"); return; }
    try {
      const r = await fetch("https://api.github.com/gists", { method: "POST", headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ description: "Coach app – watch data and backups (private)", public: false, files: { "readme.txt": { content: "Written by the Coach gym app: daily watch data from an iPhone Shortcut, plus app backups." } } }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.message || "GitHub said " + r.status);
      S.settings.gistId = j.id; S.settings.lastSync = 0; save(); rerender(); toast("Private Gist created ✓");
    } catch (e) { alertBox({ title: "Couldn't create the Gist", msg: esc(e.message) + ". Check that the token has the “gist” permission." }); }
  },
  restoreNow: () => restoreSheet(),
  restorePick,
  async widgetOn() {
    const tok = (secrets().gistToken || "").trim(); if (!tok) { toast("Paste your GitHub token first"); return; }
    if (!(await confirmBox("Turn on widget data?", "Coach will put today's workout progress, calories, protein and steps in an unlisted Gist. Anyone with its link can read them.", "Turn on"))) return;
    try {
      const now = widgetData();
      const r = await fetch("https://api.github.com/gists", { method: "POST", headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ description: "Coach widget", public: false, files: { "coach-widget.json": { content: JSON.stringify({ ...now, at: Date.now() }) } } }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.message || "GitHub said " + r.status);
      wgLast = JSON.stringify(now); S.settings.widgetGist = j.id; S.settings.widgetURL = `https://gist.githubusercontent.com/${j.owner.login}/${j.id}/raw/coach-widget.json`; save(); rerender(); toast("Widget data is on ✓");
    } catch (e) { alertBox({ title: "Couldn't turn it on", msg: esc(e.message) + ". Check that the token has the “gist” permission." }); }
  },
  widgetCopy: () => A.copyTxt({ t: S.settings.widgetURL }),
  async widgetOff() {
    if (!(await confirmBox("Turn off widget data?", "Deletes the shared Gist. The widget stops updating.", "Turn off"))) return;
    try {
      const r = await fetch("https://api.github.com/gists/" + encodeURIComponent(S.settings.widgetGist), { method: "DELETE", headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + (secrets().gistToken || "").trim() } });
      if (!r.ok && r.status !== 404) throw new Error("GitHub said " + r.status);
      delete S.settings.widgetGist; delete S.settings.widgetURL; save(); rerender(); toast("Widget data is off");
    } catch (e) { alertBox({ title: "Couldn't delete it", msg: esc(e.message) }); }
  },
  addTip: () => { const t = proteinTip(foodDay); if (!t) return; const f = { name: t.food.name, kcal100: t.food.kcal100, p100: t.food.p100, c100: t.food.c100, f100: t.food.f100, grams: t.grams }; (S.meals[foodDay] = S.meals[foodDay] || []).push({ id: uid(), meal: mealNow(), ...f }); rememberFood(f); save(); rerender(); toast("Protein added 🍗"); celebrate(checkBadges()); },
  async saveMeal(d) { const list = (S.meals[foodDay] || []).filter(i => i.meal === d.meal); if (!list.length) return; const n = await ask("Name this meal", "", { mode: "text", ph: "e.g. My usual chicken & rice" }); if (!n || !n.trim()) return; S.savedMeals = [...(S.savedMeals || []), { id: uid(), name: n.trim().slice(0, 40), items: list.map(({ name, kcal100, p100, c100, f100, grams }) => ({ name, kcal100, p100, c100, f100, grams })) }]; save(); rerender(); toast("Saved — tap it next time to add in one go"); },
  shareWk: d => { const w = S.workouts.find(x => x.id === d.id); if (w) shareSheet(w); },
  cardFmt: d => { const sh = topSheet(); sh.st.fmt = d.k; S.settings.cardFmt = d.k; save(); sh.refresh(); },
  async shareCard() { bump("share"); const sh = topSheet(); try { const blob = await new Promise(r => sh.canvas.toBlob(r, "image/png")); const file = new File([blob], "workout.png", { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: sh.w.name }); else toast("Press and hold the picture to save it"); } catch (e) { } },
  openRecap: () => push("recap", { year: new Date().getFullYear() }),
  recapYear: d => { cur().year = +d.y; rerender(); },
  redoWorkout: d => { const w = S.workouts.find(x => x.id === d.id); if (!w) return; startWorkout(w.name, w.exercises.map(e => e.exId), w.routineId, w.exercises); },
  openWorkout: d => push("workout", { id: d.id }),
  openEx: d => { if (topSheet() && topSheet().pick) return; if (sheets.length) { exInfoSheet(d.id); return; } push("ex", { id: d.id, after: startDemo }); },
  exInfo: d => exInfoSheet(d.id),
  openRoutine: (d, el, ev) => { if (ev.target.closest('[data-a="startRoutine"]')) return; push("routine", { id: d.id }); },
  editRoutineHold: d => { push("routine", { id: d.id, edit: true }); toast("Editing template"); },
  tplEx: d => tplExSheet(d.id),
  wuMode: d => { const p = P(d.id); if (d.v === "custom" && !(p.wuList || []).length) { const seed = warmupSets(d.id, p.weight || 0, true); p.wuList = seed.length ? seed.map(s => ({ w: s.w, pct: p.weight > 0 ? s.w / p.weight : null, r: s.ph })) : [{ w: p.weight > 0 ? roundStep(p.weight * .5, d.id) : 10, pct: p.weight > 0 ? .5 : null, r: 10 }]; } p.wuMode = d.v; save(); rerender(); },
  wuAdd: d => { const p = P(d.id), L = p.wuList = p.wuList || [], last = L[L.length - 1]; const pct = last && last.pct != null ? Math.min(.9, last.pct + .2) : (p.weight > 0 ? .5 : null); L.push({ w: pct != null ? roundStep(p.weight * pct, d.id) : (last ? last.w : 10), pct, r: last ? Math.max(1, Math.round(last.r / 2)) : 10 }); save(); rerender(); },
  wuDel: d => { const p = P(d.id); p.wuList.splice(+d.n, 1); if (!p.wuList.length) p.wuMode = "off"; save(); rerender(); },
  wuReps: d => { const x = P(d.id).wuList[+d.n]; x.r = Math.min(30, Math.max(1, x.r + (+d.d))); save(); rerender(); },
  async wuKg(d) { const p = P(d.id), x = p.wuList[+d.n]; const cur = x.pct != null && p.weight > 0 ? roundStep(p.weight * x.pct, d.id) : x.w; const v = await ask(`Warm-up ${+d.n + 1} (kg)`, cur); if (v == null) return; const n = num(v); if (isNaN(n) || n < 0) return; x.w = n; x.pct = p.weight > 0 ? n / p.weight : null; save(); rerender(); },
  editPage: d => pageEditor(d.t),
  layToggle: d => { const c = layCfg(d.g), i = c.hide.indexOf(d.k); if (i >= 0) c.hide.splice(i, 1); else c.hide.push(d.k); save(); rerender(); },
  layMove: d => { const o = layOrder(d.g), i = o.indexOf(d.k), j = i + (+d.dir); if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; layCfg(d.g).order = o; save(); rerender(); },
  async resetPage(d) { if (!(await confirmBox(`Reset the ${LAYOUTS[d.t].title}?`, "Shows everything again in the original order.", "Reset"))) return; PAGE_GROUPS[d.t].forEach(g => { S.settings.lay[g] = { order: [], hide: [] }; }); save(); rerender(); },
  toggleEdit: () => { cur().edit = !cur().edit; rerender(); },
  async newRoutine() { const n = await ask("New routine", "", { mode: "text", ph: "e.g. Push day" }); if (n == null) return; const r = { id: uid(), name: n.trim() || "My routine", items: [] }; S.routines.push(r); save(); if (tab !== "gym") switchTab("gym"); push("routine", { id: r.id }); A.addToRoutine(); },
  addTemplates,
  async renameRoutine() { const r = S.routines.find(x => x.id === cur().id); const n = await ask("Rename routine", r.name, { mode: "text" }); if (n) { r.name = n.trim(); save(); rerender(); } },
  async deleteRoutine() { const r = S.routines.find(x => x.id === cur().id); if (await confirmBox(`Delete “${r.name}”?`, "Your workout history and progress stay.")) { S.routines = S.routines.filter(x => x !== r); save(); pop(); } },
  moveItem: d => { const r = S.routines.find(x => x.id === cur().id); const i = +d.i, j = i + (+d.dir); if (j < 0 || j >= r.items.length) return; [r.items[i], r.items[j]] = [r.items[j], r.items[i]]; save(); rerender(); },
  removeItem: d => { const r = S.routines.find(x => x.id === cur().id); r.items.splice(+d.i, 1); save(); rerender(); },
  addToRoutine() { const r = S.routines.find(x => x.id === cur().id); openPicker(ids => { r.items.push(...ids.filter(id => !r.items.includes(id))); save(); rerender(); }); },
  startRoutine: d => { const r = S.routines.find(x => x.id === d.id); if (!r.items.length) { toast("Add exercises to this routine first"); return; } startWorkout(r.name, r.items, r.id); },
  startEmpty: () => { startWorkout(["Morning", "Afternoon", "Evening"][new Date().getHours() < 12 ? 0 : new Date().getHours() < 18 ? 1 : 2] + " workout", [], null); setTimeout(() => A.wkAddEx(), 350); },
  openActive,
  libFilter: d => { libM = d.m; const sh = topSheet(); if (sh && sh.pick) { sh.refresh(); return; } rerender(); },
  pickEx: d => { const sh = topSheet(); if (!sh || !sh.pick) return; sh.pick.has(d.id) ? sh.pick.delete(d.id) : sh.pick.add(d.id); const l = $("#pickl", sh.el); if (l) l.innerHTML = libList(sh.pick); const b = $("#pickBtn", sh.el); if (b) b.textContent = sh.pick.size ? `Add (${sh.pick.size})` : "Add"; },
  pickDone: () => { const sh = topSheet(); const ids = [...sh.pick]; closeSheet(sh); if (ids.length) sh.cb(ids); },
  async newExercise() {
    const k = await actionSheet("New exercise", [{ t: "✨ Describe it with AI" }, { t: "📷 Take a photo" }, { t: "Create manually" }]);
    if (k === 0) { const v = await ask("Describe the exercise", "", { mode: "text", msg: "Type its name, or describe the machine / movement. The AI identifies it and adds it to your exercises." }); if (v != null && v.trim()) pickAi(null, null, v.trim()); }
    else if (k === 1) { pickPhoto(async f => { try { pickAi(null, await fileToJpeg(f)); } catch (e) { toast("Couldn't read that photo"); } }); }
    else if (k === 2) customExSheet();
  },
  editCustom: d => customExSheet(d.id),
  async deleteCustom(d) { if (!(await confirmBox("Delete this exercise?", "It's removed from your routines too. Logged history stays."))) return; S.custom = S.custom.filter(c => c.id !== d.id); LIB.delete(d.id); S.routines.forEach(r => r.items = r.items.filter(i => i !== d.id)); save(); pop(); },
  step: d => {
    if (d.f === "mealSv") { const sh = topSheet(); if (sh && sh.st && sh.st.m) { sh.st.m.servings = Math.max(1, Math.min(20, (+sh.st.m.servings || 1) + (+d.d))); sh.refresh(); } return; } const p = P(d.id); const lim = { sets: [1, 10], min: [1, 50], max: [1, 60] }[d.f]; p[d.f] = Math.min(lim[1], Math.max(lim[0], p[d.f] + (+d.d))); if (p.min > p.max) { if (d.f === "min") p.max = p.min; else p.min = p.max; } save(); rerender(); },
  async editWeight(d) { const p = P(d.id); const v = await ask("Working weight (kg)", p.weight ?? "", { msg: "The weight you currently train with for this exercise." }); if (v == null) return; const n = num(v); p.weight = isNaN(n) ? null : n; p.ready = false; p.topHits = 0; save(); rerender(); },
  async editInc(d) { const p = P(d.id); const v = await ask("Weight increase (kg)", p.inc, { msg: "How much heavier the next step is. Dumbbells often go up 2–2.5 kg, barbells 2.5 kg, machines 5 kg." }); if (v == null) return; const n = num(v); if (n > 0) { p.inc = n; save(); rerender(); } },
  async editRest(d) { const p = P(d.id); const opts = [60, 90, 120, 150, 180, 240]; const i = await actionSheet("Rest between sets", opts.map(s => ({ t: fmtDur(s * 1000) + (s === p.rest ? " ✓" : "") }))); if (i >= 0) { p.rest = opts[i]; save(); rerender(); } },
  async setVideo(d) { const v = await ask("Your video link", S.exVideo[d.id] || "", { mode: "url", ph: "https://youtube.com/…", msg: "Paste a YouTube (or any) link. YouTube videos play right here." }); if (v == null) return; const t = v.trim(); if (t && !/^https:\/\//i.test(t)) { toast("Link must start with https://"); return; } if (t) S.exVideo[d.id] = t; else delete S.exVideo[d.id]; save(); rerender(); },
  // workout
  minimizeWk: () => closeSheet(wkSheet),
  delSet: d => { const ae = S.active && S.active.exercises[+d.e]; if (!ae) return; const i = +d.s, s = ae.sets[i]; if (!s) return; ae.sets.splice(i, 1); save(); wkSheet && wkSheet.refresh(); toastUndo(`Set deleted`, () => { ae.sets.splice(i, 0, s); save(); wkSheet && wkSheet.refresh(); }); },
  dupSet: d => { const ae = S.active && S.active.exercises[+d.e]; if (!ae) return; const s = ae.sets[+d.s]; if (!s) return; const c = { ...s, done: false }; delete c.rir; ae.sets.splice(+d.s + 1, 0, c); save(); wkSheet && wkSheet.refresh(); toast("Set duplicated"); },
  delFood: d => { const L = S.meals[foodDay] || [], i = L.findIndex(x => x.id === d.id); if (i < 0) return; const [it] = L.splice(i, 1); const day = foodDay; S.sugHide = S.sugHide || {}; (S.sugHide[day] = S.sugHide[day] || []).push("slot:" + it.meal); save(); rerender(); toastUndo(`${it.name} deleted`, () => { (S.meals[day] = S.meals[day] || []).splice(i, 0, it); save(); rerender(); }); },
  delWorkout: d => { const i = S.workouts.findIndex(x => x.id === d.id); if (i < 0) return; const [w] = S.workouts.splice(i, 1); save(); rerender(); toastUndo(`${w.name} deleted`, () => { S.workouts.splice(i, 0, w); save(); rerender(); }); },
  async setType(d) {
    const ae = S.active.exercises[+d.e], s = ae.sets[+d.s]; if (!s) return;
    const name = EX(ae.exId).name;
    const opts = s.wu ? [{ t: "Reps left in the tank…" }] : [{ t: (s.t ? "" : "✓ ") + "Normal set" }, { t: (s.t === "drop" ? "✓ " : "") + "Drop set" }, { t: (s.t === "fail" ? "✓ " : "") + "To failure" }, { t: "Reps left in the tank…" }, { t: "Add a drop set after this" }];
    const k = await actionSheet(`${name} · ${s.wu ? "warm-up" : "set " + (+d.s + 1)}`, opts); if (k < 0) return;
    const pick = s.wu ? 3 : k;
    if (pick <= 2) { s.t = [null, "drop", "fail"][pick] || undefined; if (!s.t) delete s.t; if (s.t === "fail") { s.rir = 0; restAdjFor(ae, s); } }
    if (pick === 3) { const r = await actionSheet("Reps left in the tank (RIR)", [{ t: "0 — couldn't do another" }, { t: "1" }, { t: "2" }, { t: "3" }, { t: "4 or more" }, { t: "Clear", d: true }]); if (r < 0) return; if (r === 5) delete s.rir; else s.rir = r; restAdjFor(ae, s); }
    if (pick === 4) { const w = s.w !== "" ? +s.w : +(P(ae.exId).weight || 0); ae.sets.splice(+d.s + 1, 0, { w: w ? Math.max(0, roundStep(w * .75, ae.exId)) : "", r: "", done: false, ph: Math.max(6, P(ae.exId).min), t: "drop" }); toast("Drop set added — about 25% lighter, no rest"); }
    save(); wkSheet && wkSheet.refresh(); if (focusOn) focusRender();
  },
  focusOpen: () => { bump("focus"); focusOpen(); },
  cycleSound: () => cycleSound(),
  focusRir: d => { if (!rest || !rest.set || !S.active) return; const s = rest.set, ae = S.active.exercises.find(x => x.sets.includes(s)); s.rir = s.rir === +d.v ? undefined : +d.v; if (s.rir === undefined) delete s.rir; if (ae) restAdjFor(ae, s); save(); focusRender(); wkSheet && wkSheet.refresh(); },
  focusClose: () => focusClose(),
  focusAdj: d => { const c = focusCur(); if (!c) return; const s = c.s; if (d.f === "w") { const id = c.ae.exId, cw = +s.w || 0; s.w = weightGrid(id) && kindOf(id) !== "bw" ? (+d.d > 0 ? snapW(id, cw + .001, 1) : Math.max(0, snapW(id, cw - .001, -1))) : Math.max(kindOf(id) === "bw" ? -200 : 0, r1(cw + (+d.d) * focusStep(c.ae))); } else s.r = Math.max(1, (+s.r || 0) + (+d.d)); save(); focusRender(); },
  focusDone: () => { const c = focusCur(); if (!c) return; A.toggleSet({ e: c.ei, s: c.si }); focusRender(); },
  focusFinish: () => { focusClose(); A.finishWk(); },
  toggleSet: d => {
    const ae = S.active.exercises[+d.e], s = ae.sets[+d.s], kd = kindOf(ae.exId);
    if (!s.done) { S.active.lastEx = ae.exId; S.active.lastDoneT = Date.now(); }
    unlockAudio();
    if (kd === "cardio" || kd === "time") { if (!s.done) { if (kd === "cardio") { if (s.min === "") s.min = s.phMin; if (isTread(ae.exId)) { if (!s.kmh && s.phKmh) s.kmh = s.phKmh; if (!s.inc && s.phInc) s.inc = s.phInc; if (!s.km && nz(s.kmh)) s.km = String(Math.round(nz(s.kmh) * nz(s.min) / 60 * 100) / 100); } else if (s.km === "" && s.phKm) s.km = s.phKm; } else if (s.sec === "") s.sec = s.ph; s.done = true; if (kd === "time" && ae.sets.some(x => !x.done)) startRest(P(ae.exId).rest > 90 ? 60 : P(ae.exId).rest); } else s.done = false; save(); wkSheet && wkSheet.refresh(); return; }
    if (!s.done) { if (s.r === "" || s.r == null) s.r = s.ph || P(ae.exId).min; if (s.w === "" || s.w == null) { const prev = ae.sets.slice(0, +d.s).reverse().find(x => x.w !== ""); s.w = prev ? prev.w : 0; } s.done = true; capLater(ae, +d.s); const si = ssInfo(S.active.exercises, +d.e); if (si && !s.wu && !si.last) { const nx = S.active.exercises[si.members[si.members.indexOf(+d.e) + 1]]; stopRest(); toast(`Superset → ${EX(nx.exId).name}`); } else { const nxt = ae.sets[+d.s + 1]; if (nxt && nxt.t === "drop" && !nxt.done) { stopRest(); toast("Drop set — straight in, no rest! ⬇️"); } else { startRest(restSecs(ae, s)); rest.set = s; restAdjFor(ae, s); } } }
    else s.done = false;
    save(); wkSheet && wkSheet.refresh(); if (s.done) setTimeout(() => setFx(+d.e, +d.s), focusOn ? 30 : 0);
  },
  addSet: d => { const ae = S.active.exercises[+d.e]; const l = ae.sets.filter(isW).pop(); ae.sets.push({ w: l ? l.w : "", r: "", done: false, ph: l ? (l.r || l.ph) : P(ae.exId).min }); save(); wkSheet.refresh(); },
  coachAccept: d => { S.active.exercises[+d.e].coach.accepted = true; save(); wkSheet.refresh(); },
  coachDecline: d => { const ae = S.active.exercises[+d.e]; ae.sets.forEach(s => { if (!s.done && !s.wu) s.w = ae.coach.from; }); resetWarmups(ae, ae.coach.from); ae.coach = { kind: "declined" }; save(); wkSheet.refresh(); },
  coachDeload: d => { const ae = S.active.exercises[+d.e]; const w = r1(ae.coach.w * .9); ae.sets.forEach(s => { if (!s.done && !s.wu) s.w = w; }); resetWarmups(ae, w); ae.coach.dismissed = true; save(); wkSheet.refresh(); toast(`Lighter day: ${fmtKg(w)} kg`); },
  coachDismiss: d => { S.active.exercises[+d.e].coach.dismissed = true; save(); wkSheet.refresh(); },
  async exMenu(d) {
    const i = +d.e, ae = S.active.exercises[i];
    const hasW = ae.sets.some(s => s.wu), wk = (ae.sets.find(s => isW(s) && !s.done) || ae.sets.filter(isW).pop() || {}).w;
    // old numbers kept for the handlers below (demo opens by tapping the name): 4 warm-ups, 5 plates, 6 replace, 7 superset (only to leave one), 8 weights, 9 remove
    const opts = [[4, hasW ? "Remove warm-up sets" : "Add warm-up sets"], [5, "Plate calculator"], [6, "Replace with another exercise / machine"], ...(ae.ss ? [[7, "Remove from superset"]] : []), [8, "Machine weights"], [9, "Remove exercise", true]];
    const k0 = await actionSheet(EX(ae.exId).name, opts.map(([, t, d]) => ({ t, ...(d ? { d } : {}) }))); const k = k0 == null || k0 < 0 || !opts[k0] ? -1 : opts[k0][0];
    const L = S.active.exercises;
    if (k === 8 && S.prog[ae.exId] && (S.prog[ae.exId].wMode || S.prog[ae.exId].wList)) { wLogReview(ae.exId, [], ""); return; }
    if (k === 8) { const c = await actionSheet(`${EX(ae.exId).name} · weights`, [{ t: "Plate-loaded — use my plates" }, { t: "Uses dumbbells" }, { t: "Weight stack — photo" }, { t: "Type them in" }]); if (c === 0) wLogReview(ae.exId, [], "", false, "plates"); if (c === 1) wLogReview(ae.exId, [], "", false, "db"); if (c === 2) wLogStart(ae.exId); if (c === 3) wLogReview(ae.exId, [], "", false, "list"); return; }
    if (k === 4) { if (hasW) ae.sets = ae.sets.filter(s => isW(s) || s.done); else { const ws = warmupSets(ae.exId, wk, true); if (!ws.length) toast(+wk > 0 ? "Too light for warm-up sets" : "Enter a working weight first"); else toast(`Added ${ws.length} warm-up sets`); ae.sets = [...ws, ...ae.sets]; } }
    if (k === 5) plateSheet(+wk || 60);
    if (k === 0) exInfoSheet(ae.exId);
    if (k === 1 && ae.sets.filter(isW).length > 1) { const j = ae.sets.map(isW).lastIndexOf(true); ae.sets.splice(j, 1); }
    if (k === 2 && i > 0) [L[i - 1], L[i]] = [L[i], L[i - 1]];
    if (k === 3 && i < L.length - 1) [L[i + 1], L[i]] = [L[i], L[i + 1]];
    if (k === 6) { swapSheet(i); return; }
    if (k === 7) { if (ae.ss) { const g = ae.ss; ae.ss = null; const left = L.filter(x => x.ss === g); if (left.length < 2) left.forEach(x => x.ss = null); } else if (i < L.length - 1) { const g = L[i + 1].ss || ae.ss || uid(); ae.ss = g; L[i + 1].ss = g; toast("Superset made — rest only after the second exercise"); } }
    if (k === 9) { const g = ae.ss; L.splice(i, 1); if (g) { const left = L.filter(x => x.ss === g); if (left.length < 2) left.forEach(x => x.ss = null); } }
    save(); wkSheet.refresh();
  },
  wkAddEx: () => openPicker(ids => { ids.forEach(id => S.active.exercises.push(makeActiveExercise(id))); save(); wkSheet && wkSheet.refresh(); }),
  async cancelWk() { if (await confirmBox("Cancel workout?", "Nothing from this session will be saved.", "Cancel workout")) { S.active = null; stopRest(); save(); while (sheets.length) closeSheet(); rerender(); } },
  finishWk: () => finishWorkout(),
  evChoice: d => { const sh = topSheet(); sh.rv.evals[+d.i].choice = d.v === "1"; sh.refresh(); },
  saveWk: () => { const sh = sheets.find(s => s.rv); saveWorkout(sh.rv); },
  restAdj: d => { if (rest) { rest.end += (+d.d) * 1000; rest.total = Math.max(rest.total, (rest.end - Date.now()) / 1000); } },
  restSkip: stopRest,
  async deleteWorkout(d) { if (await confirmBox("Delete this workout?", "")) { S.workouts = S.workouts.filter(w => w.id !== d.id); save(); pop(); } },
  // food
  foodDay: d => { foodDay = addDays(foodDay, +d.d); if (foodDay > addDays(dkey(), 1)) foodDay = addDays(dkey(), 1); rerender(); },
  scan: startScan,
  scanMeal: d => { const sh = topSheet(); sh.st.meal = d.k; sh.refresh(); },
  scanDel: d => { const sh = topSheet(); sh.st.items.splice(+d.k, 1); sh.refresh(); },
  scanFix: () => scanFix(topSheet()),
  scanAdd: () => { const sh = topSheet(); foodPicker(f => { sh.st.items.push({ id: uid(), ...f }); sh.refresh(); }); },
  scanSave: () => { bump("scan"); const sh = topSheet(), st = sh.st; if (!st.items.length) return; const list = S.meals[foodDay] = S.meals[foodDay] || []; st.items.forEach(i => { if (+i.grams > 0) { list.push({ ...i, id: uid(), meal: st.meal, grams: +i.grams }); rememberFood(i); } }); save(); closeSheet(sh); rerender(); toast("Meal added 🍽️"); celebrate(checkBadges()); },
  describeFood: () => { const p = topSheet(), meal = p && p.meal; if (p) closeSheet(p); setTimeout(() => openDescribe(meal), 300); },
  addFood: d => { const meal = d.meal || mealNow(); const ps = foodPicker(f => { (S.meals[foodDay] = S.meals[foodDay] || []).push({ id: uid(), meal, ...f }); rememberFood(f); save(); rerender(); toast(`Added to ${MEALS.find(m => m[0] === meal)[1].toLowerCase()}`); celebrate(checkBadges()); }); ps.meal = meal; },
  async pickFood(d) {
    const sh = topSheet(); const pool = d.src === "recent" ? S.recentFoods : allFoods(); const f = pool.find(x => x.name === d.n); if (!f) return;
    const dbf = S.customFoods.find(x => x.name === f.name);
    if (dbf && !(dbf.kcal100 > 0)) { productEditor(dbf, { onSave: nf => addFromDB(nf, sh) }); toast("Add its nutrition first"); return; }
    if (dbf && dbf.db) { addFromDB(dbf, sh); return; }
    const grams = await gramsPrompt(f, f.grams || 100); if (!(grams > 0)) return;
    closeSheet(sh); sh.onPick(withUnit(f, { name: f.name, kcal100: f.kcal100, p100: f.p100, c100: f.c100, f100: f.f100, grams }));
  },
  newFood: () => customFoodSheet(),
  async editFood(d) {
    const list = S.meals[foodDay] || [], it = list.find(x => x.id === d.id); if (!it) return;
    if (it.parts) {
      const k2 = await actionSheet(`${it.name} · ${fmtN(it.kcal100 * it.grams / 100)} kcal`, [{ t: "Change ingredients for this day" }, { t: "Move to another meal" }]);
      if (k2 === 0) { const sh = mealBuilder({ id: it.mealId || uid(), name: it.name, items: it.parts.map(p => ({ ...p })), servings: 1 }, { mode: "once", onSave: mm => { const e = mealEntry({ id: it.mealId, name: it.name, photo: it.photo, servings: 1 }, mm.items, it.meal); Object.assign(it, { grams: e.grams, kcal100: e.kcal100, p100: e.p100, c100: e.c100, f100: e.f100, parts: e.parts }); save(); rerender(); } }); }
      if (k2 === 1) { const m2 = await actionSheet("Move to", MEALS.map(([, l]) => ({ t: l }))); if (m2 >= 0) { it.meal = MEALS[m2][0]; save(); rerender(); } }
      return;
    }
    const ml = unitOf(it) === "ml";
    const k1 = await actionSheet(`${it.name} · ${fmtAmt(it.grams)} ${unitOf(it)}`, [{ t: ml ? "Change ml" : "Change grams" }, { t: "Move to another meal" }, { t: ml ? "It's a food — use grams" : "It's a drink — use ml" }, { t: `Fix nutrition (per 100 ${unitOf(it)})` }]); const k = k1 >= 2 ? k1 + 1 : k1; // "Delete" left this menu — swipe the food left instead
    if (k === 4) {
      const fields = [["kcal100", "Calories (kcal)"], ["p100", "Protein (g)"], ["c100", "Carbs (g)"], ["f100", "Fat (g)"]], nv = {};
      for (const [key, l] of fields) { const v = await ask(`${l} per 100 ${unitOf(it)}`, it[key] || "", { mode: "decimal", msg: `${esc(it.name)} — from the label` }); if (v == null) return; nv[key] = r1(num(v) || 0); }
      const upd = o => Object.assign(o, nv);
      upd(it); [...S.customFoods, ...S.recentFoods].filter(x => x.name === it.name).forEach(upd); Object.values(S.meals).forEach(L => L.forEach(x => { if (x.name === it.name) upd(x); }));
      if (!S.customFoods.some(x => x.name === it.name)) S.customFoods.unshift(withUnit(it, { name: it.name, ...nv })); save(); rerender(); toast("Nutrition updated everywhere"); return;
    }
    if (k === 3) { const setU = o => { if (!o) return; if (ml) delete o.unit; else o.unit = "ml"; }; setU(it); [...S.customFoods, ...S.recentFoods].filter(f => f.name === it.name).forEach(setU); Object.values(S.meals).forEach(L => L.forEach(x => { if (x.name === it.name && x !== it) setU(x); })); save(); rerender(); toast(ml ? `${it.name} now in grams` : `${it.name} now in ml`); const g = await gramsPrompt(it, it.grams); if (g > 0) { it.grams = g; save(); rerender(); } return; }
    if (k === 0) { const g = await gramsPrompt(it, it.grams); if (g > 0) it.grams = g; }
    if (k === 1) { const m = await actionSheet("Move to", MEALS.map(([, l]) => ({ t: l }))); if (m >= 0) it.meal = MEALS[m][0]; }
    if (k === 2) S.meals[foodDay] = list.filter(x => x !== it);
    save(); rerender();
  },
  // summary
  sumDay: d => { sumDay = d.k; rerender(); },
  muscleLog: d => muscleSheet(d.k),
  muscleEx: async d => { const e = EX(d.id); if (!e.custom) { exInfoSheet(d.id); return; } const L = MUSCLES.slice(1), k = await actionSheet(`${e.name}: main muscle`, L.map(t => ({ t }))); if (k < 0) return; const c = S.custom.find(x => x.id === d.id); if (c) c.muscle = L[k]; e.muscle = L[k]; save(); rerender(); const sh = topSheet(); if (sh && sh.refresh) sh.refresh(); },
  mapMode: d => { mapMode = d.k; rerender(); },
  mapZone: d => { mapSel = d.k; rerender(); },
  mapPick: async () => { const k = await actionSheet("Muscle group", MAP_GROUPS.map(g => ({ t: g }))); if (k >= 0) { mapSel = MAP_GROUPS[k]; rerender(); } },

  openSettings: () => push("settings"),
  openGuide: () => { if (tab !== "sum") switchTab("sum"); push("guide"); },
  syncNow: () => syncGist(true),
  // watch icon: same alert as the backup cloud — status, then "Update now" runs the Shortcut (the scheduled automations keep running)
  async verInfo() {
    // measure the real safe-area insets via probe elements (CSS vars can't be read resolved)
    const probe = o => { const d = document.createElement("div"); d.style.cssText = "position:fixed;left:0;width:0;" + o; document.body.appendChild(d); const v = d.offsetHeight; d.remove(); return v; };
    const sb = probe("bottom:0;height:env(safe-area-inset-bottom,0px)"), st = probe("top:0;height:env(safe-area-inset-top,0px)");
    const app = document.querySelector("#app").getBoundingClientRect(), tb = document.querySelector(".tabbar").getBoundingClientRect();
    const cs = getComputedStyle(document.documentElement);
    const diag = [
      "innerH " + innerHeight + " · screenH " + screen.height,
      "--app-h " + (cs.getPropertyValue("--app-h").trim() || "—"),
      "safe top " + st + " · bottom " + sb,
      "#app h " + Math.round(app.height) + " (top " + Math.round(app.top) + ")",
      "tab h " + Math.round(tb.height) + " · tab ends " + Math.round(tb.bottom),
      "GAP below tab " + Math.round(screen.height - tb.bottom),
      "storage " + (stBad() ? "FAILED" : (stSmall ? "both" : "database only")) + " · " + r1(JSON.stringify(S).length / 1048576) + " MB" + (stBig === false ? " · database off" : ""),
      "mode " + (navigator.standalone ? "home-screen" : "browser"),
      "bg " + getComputedStyle(document.body).backgroundColor,
      "theme " + (document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "auto-dark" : "auto-light")) + " · statusbar " + (document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]') || {}).content
    ].join("\n");
    const r = await alertBox({ title: "Coach v" + APP_VERSION, msg: diag, buttons: [{ t: "Close" }, { t: "Copy" }, { t: "Check update", b: true }] });
    if (r.i === 1) { const txt = "Coach v" + APP_VERSION + "\n" + diag;
      try { await navigator.clipboard.writeText(txt); } catch (e) { const ta = document.createElement("textarea"); ta.value = txt; ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (_) { } ta.remove(); }
      toast("Copied"); return; }
    if (r.i !== 2) return;
    toast("Checking for updates…"); const before = (typeof BUILD !== "undefined") ? BUILD : "";
    try { const html = await (await fetch(location.pathname.replace(/[^/]*$/, "index.html") + "?v=" + Date.now(), { cache: "no-store" })).text();
      const m = html.match(/const BUILD = "(\d+)"/);
      if (m && before && m[1] !== before) { toast("New version found — updating…"); setTimeout(() => location.reload(true), 700); return; }
    } catch (e) { }
    toast("You're on the latest version");
  },
  async watchInfo() {
    const w = watchState(), gist = (S.settings.gistId || "").trim();
    const lw = Object.entries(S.health).filter(([, v]) => v && v.src === "watch").sort().pop();
    const at = S.settings.lastSync ? new Date(S.settings.lastSync).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
    const last = lw ? `Latest: ${fmtDay(lw[0])} — ${fmtN(lw[1].steps)} steps, ${lw[1].active != null ? fmtN(lw[1].active) + " active kcal" : "no active kcal"}${lw[1].sleep ? ", sleep " + fmtHm(lw[1].sleep) : ""}.` : "";
    const title = !gist || !w ? "Watch sync not set up" : w.lvl === "ok" ? "Watch synced ⌚" : w.title;
    const msg = !gist || !w ? "Follow the Shortcut guide to send your watch data to Coach." : [w.lvl !== "ok" && esc(w.text), esc(last), at && `Checked at ${at}.`].filter(Boolean).join(" ");
    if (w && w.lvl !== "ok") { S.settings.watchWarnOk = ""; save(); }
    const r = await alertBox({ title, msg, buttons: [{ t: "OK" }, { t: gist ? "Update now" : "Setup guide", b: true }] });
    if (r.i !== 1) return;
    if (!gist) return A.openGuide();
    S.settings.awaitShortcut = Date.now(); save(); location.href = "shortcuts://run-shortcut?name=" + encodeURIComponent("Coach watch sync");
  },
  watchOk: () => { const w = watchState(); if (w) S.settings.watchWarnOk = w.day; save(); rerender(); },
  watchFix: async () => { const k = await actionSheet("Watch sync didn't arrive", [{ t: "Run the Shortcut now on this iPhone" }, { t: "Open the setup guide" }, { t: "Enter yesterday's numbers by hand" }]); if (k === 0) location.href = "shortcuts://"; else if (k === 1) A.openGuide(); else if (k === 2) healthSheet(addDays(dkey(), -1)); },
  async logWeight() { const last = Object.entries(S.body).sort().pop(); const v = await ask("Body weight today (kg)", last ? last[1] : S.settings.bodyWeight); if (v == null) return; const n = num(v); if (n > 20 && n < 400) { S.body[dkey()] = r1(n); S.settings.bodyWeight = r1(n); save(); rerender(); } },
  manualHealth: () => healthSheet(sumDay),
  burnedInfo: () => {
    const d = dayData(sumDay);
    const g = n => `${fmtN(Math.round(n))} kcal`;
    const rows = [`Resting (just being alive): <b>${g(d.resting)}</b>${d.h && d.h.resting != null ? "" : " · estimate"}`];
    if (d.trainKcal > 0) rows.push(`Gym session: <b>~${g(d.trainKcal)}</b>`);
    if (d.steps != null) rows.push(`Walking (${fmtN(d.steps)} steps): <b>~${g(d.stepKcal)}</b>`);
    else rows.push(`<span style="opacity:.6">No step data yet today — tap the ⌚ on the Gym tab to sync.</span>`);
    rows.push(`<span style="opacity:.6">Gym and walking are estimates from your workout and your steps.</span>`);
    alertBox({ title: `🔥 Burned · ${g(d.burned)}`, msg: rows.join("<br>") });
  },
  sleepInfo: () => { const h = (dayData(sumDay).h) || {}; if (h.sleep == null) { alertBox({ title: "🌙 Sleep", msg: "No sleep data for this day yet. Add sleep to your watch Shortcut (Settings → Watch setup) or enter it by hand under Amazfit watch." }); return; } const base = median(Array.from({ length: 14 }, (_, i) => (S.health[addDays(sumDay, -(i + 1))] || {}).sleep).filter(x => x > 0)); alertBox({ title: `🌙 Sleep · ${fmtHm(h.sleep)}`, msg: [h.deep != null && `Deep: <b>${fmtHm(h.deep)}</b> (${Math.round(h.deep / h.sleep * 100)}%)`, h.rem != null && `REM: <b>${fmtHm(h.rem)}</b> (${Math.round(h.rem / h.sleep * 100)}%)`, h.core != null && `Light: <b>${fmtHm(h.core)}</b>`, h.awake != null && `Awake: ${fmtHm(h.awake)}`, h.rhr != null && `Resting heart rate: ${h.rhr} bpm`, base && `Your usual: ${fmtHm(base)}`, sleepWord(h.sleep), `<span style="opacity:.55;font-size:13px">${h.pieces ? h.pieces + " pieces from Health · " : ""}synced ${S.settings.lastSync ? new Date(S.settings.lastSync).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "never"}</span>`].filter(Boolean).join("<br>"), buttons: [{ t: "Sync now", b: true }, { t: "Copy raw watch data" }, { t: "OK" }], vertical: true }).then(async r => { if (r.i === 0) { await syncGist(false, true); rerender(); A.sleepInfo(); } else if (r.i === 1) { try { await navigator.clipboard.writeText(S.settings.lastRaw || "nothing synced yet"); toast("Copied — paste it to Claude"); } catch (e) { toast("Couldn't copy"); } } }); },
  healthSave: () => { const sh = topSheet(); const vals = {}; $$("[data-hk]", sh.el).forEach(i => { const n = num(i.value); if (!isNaN(n)) vals[i.dataset.hk] = i.dataset.hk === "sleep" ? r1(n) : Math.round(n); }); if (Object.keys(vals).length) S.health[sh.k] = { ...(S.health[sh.k] || {}), ...vals, src: "manual", at: Date.now() }; else delete S.health[sh.k]; save(); closeSheet(sh); rerender(); },
  setGoal: d => { S.settings.goal = d.k; save(); rerender(); },
  setTop: d => { S.settings.topSessions = +d.n; save(); rerender(); },
  setProv: d => { setSecret("aiProvider", d.k); rerender(); },
  openExport: () => exportSheet(),
  exMode: d => { const sh = topSheet(); sh.mode = d.k; sh.refresh(); },
  exToggle: d => { const sh = topSheet(), c = sh.custom; c.has(d.k) ? c.delete(d.k) : c.add(d.k); sh.refresh(); },
  async doExport() {
    const sh = topSheet(), sel = sh.mode === "custom" ? sh.custom : sh.presets[sh.mode];
    if (!sel.size) { toast("Pick at least one thing to export"); return; }
    const out = await buildExport(sel), txt = JSON.stringify(out, null, 1), friend = sh.mode === "friend" || eqSet(sel, sh.presets.friend);
    const fn = `coach-${friend ? "share" : "backup"}-${dkey()}.json`;
    S.settings.lastExport = Date.now(); save(); refreshSync(); closeSheet(sh);
    try { const dl = window.claude && window.claude.use ? await Promise.race([window.claude.use("downloads"), new Promise(r => setTimeout(() => r(null), 3000))]) : null; if (dl) { await dl.save({ filename: fn, data: txt }); } else exportFile(txt, fn); } catch (e) { exportFile(txt, fn); }
    if (friend) alertBox({ title: "Share a copy", msg: "Send your friend that file and the app link:<br><br><b>lisda078.github.io/coach</b><br><br>They open the link, then Settings → Import backup → pick the file." }); else toast("Backup exported");
  },
  importData: () => { const inp = document.createElement("input"); inp.type = "file"; inp.accept = "application/json,.json"; inp.onchange = async () => { try { const o = JSON.parse(await inp.files[0].text()); if (!o.v) throw 0; if (!(await confirmBox("Replace all data with this backup?", "", "Replace"))) return; const d0 = defaults(); const sec = o._secrets, fpPics = o._fpPics, bodyPics = o._bodyPics; delete o._secrets; delete o._fpPics; delete o._bodyPics; S = { ...d0, ...o, settings: { ...d0.settings, ...o.settings } }; if (sec && typeof sec === "object") { try { localStorage.setItem(LS_SECRET, JSON.stringify(sec)); } catch (e) {} } await idbLoad(fpOp, fpPics); await idbLoad(photoOp, bodyPics); fpURL.clear(); addCustomToLib(); fixMuscles(); save(); applyTheme(); applyTabs(); rerender(); toast(sec ? "Backup restored — photos & tokens included" : "Backup restored"); } catch (e) { alertBox({ title: "That file isn't a Coach backup" }); } }; inp.click(); },
  async resetAll() { if (await confirmBox("Delete all data?", "Workouts, food, settings — everything. This can't be undone.", "Delete everything")) { S = defaults(); stBlock = false; await stOp("readwrite", s => s.clear()).catch(() => { }); stLastDay = dkey(); save(); await stFlush(); location.reload(); } },
  customSave: () => {
    const sh = topSheet(), f = sh.el; const name = $("#cxName", f).value.trim(); if (!name) { toast("Give it a name"); return; }
    const muscle = $("#cxMuscle", f).value, equipment = $("#cxEquip", f).value, kind = $("#cxKind", f).value, cues = $("#cxCues", f).value.split("\n").map(s => s.trim()).filter(Boolean);
    if (sh.editId) { const c = S.custom.find(x => x.id === sh.editId); Object.assign(c, { name, muscle, equipment, cues, kind }); LIB.set(c.id, { ...LIB.get(c.id), ...c }); }
    else { const c = { id: "c:" + uid(), name, muscle, equipment, cues, kind, inc: equipment === "Machine" ? 5 : 2.5 }; S.custom.push(c); LIB.set(c.id, { ...c, custom: true, images: [], instructions: [] }); if (sh.pickAfter) sh.pickAfter.add(c.id); }
    save(); closeSheet(sh); rerender(); sheets.forEach(s => s.refresh && s.refresh()); toast("Exercise saved");
  },
  async foodSave() {
    const sh = topSheet(), f = sh.el; const v = id => num($(id, f).value) || 0; const name = $("#cfName", f).value.trim(); if (!name) { toast("Give it a name"); return; }
    if (!v("#cfK") && !v("#cfP") && !v("#cfC") && !v("#cfF") && !(await confirmBox("No nutrition values", "Calories, protein, carbs and fat are all 0, so it won't count towards your day. Copy them from the label (per 100 g / 100 ml), or tap Scan label.", "Save anyway"))) return;
    const food = { name, kcal100: v("#cfK"), p100: v("#cfP"), c100: v("#cfC"), f100: v("#cfF"), ...(sh.barcode ? { barcode: sh.barcode } : {}), ...($("#cfMl", sh.el) && $("#cfMl", sh.el).classList.contains("on") ? { unit: "ml" } : {}) };
    S.customFoods = [food, ...S.customFoods.filter(x => x.name !== name)]; save(); closeSheet(sh);
    const ps = topSheet(); if (ps && ps.st && "q" in ps.st) { ps.st.q = name; ps.refresh(); }
  },
  newExFromPicker: () => { const sh = topSheet(); customExSheet(null, sh.pick); },
};

function openPicker(cb) {
  libQ = ""; libM = "All";
  const sh = openSheet(s => `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="closeSheet">Cancel</button><div class="ttl">Add exercises</div><button class="navbtn bold" id="pickBtn" data-a="pickDone">${s.pick && s.pick.size ? `Add (${s.pick.size})` : "Add"}</button></div>${libControls()}<div class="sec"><div class="group">${row({ t: "✨ Describe it with AI", s: "Type the name or describe it — the AI adds it", a: "pickAiName", cls: "link" })}${row({ t: "📷 Take a photo", s: "The AI recognises the machine and adds it", a: "pickAiPhoto", cls: "link" })}${row({ t: "Create new exercise", a: "newExFromPicker", cls: "link" })}</div></div><div class="sec" id="pickl">${libList(s.pick || new Set())}</div>`);
  sh.pick = new Set(); sh.cb = cb; sh.refresh();
}
function exInfoSheet(id) {
  const sh = openSheet(() => { const e = EX(id), how = e.instructions.length ? e.instructions : e.cues; return `<div class="grab"></div><div class="sheethead"><span style="width:60px"></span><div class="ttl ell" style="max-width:60%">${esc(e.name)}</div><button class="navbtn bold" data-a="closeSheet">Done</button></div>${demoHTML(e)}${videoButtons(e)}${S.exNotes[id] ? `<div class="sechead"><span>My notes</span></div><div class="sec"><div class="card" style="font-size:15px">${esc(S.exNotes[id])}</div></div>` : ""}${how.length ? `<div class="sechead"><span>How to do it</span></div><div class="sec"><ol class="steps">${how.map(s => `<li>${esc(s)}</li>`).join("")}</ol></div>` : ""}`; });
  const orig = sh.refresh; sh.refresh = () => { orig(); startDemo(); }; startDemo();
}
function customExSheet(editId, pickSet) {
  const c = editId ? S.custom.find(x => x.id === editId) : { name: "", muscle: "Chest", equipment: "Dumbbell", cues: [] };
  const sh = openSheet(() => `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="closeSheet">Cancel</button><div class="ttl">${editId ? "Edit" : "New"} exercise</div><button class="navbtn bold" data-a="customSave">Save</button></div>
   <div class="sec"><div class="group">${row({ t: `<input id="cxName" value="${esc(c.name)}" placeholder="Exercise name" style="border:0;background:none;outline:none;width:100%;font-size:17px">` })}
   ${row({ t: "Muscle group", tail: `<select id="cxMuscle" class="inl">${MUSCLES.slice(1).map(m => `<option ${m === c.muscle ? "selected" : ""}>${m}</option>`).join("")}</select>` })}
   ${row({ t: "Tracked as", tail: `<select id="cxKind" class="inl">${[["w", "Weight × reps"], ["bw", "Bodyweight reps"], ["time", "Time (seconds)"], ["cardio", "Minutes & km"]].map(([v, l]) => `<option value="${v}" ${v === exKind(c) ? "selected" : ""}>${l}</option>`).join("")}</select>` })}
   ${row({ t: "Equipment", tail: `<select id="cxEquip" class="inl">${["Barbell", "Dumbbell", "Machine", "Cable", "Bodyweight", "EZ Bar", "Kettlebell", "Bands", "Other"].map(m => `<option ${m === c.equipment ? "selected" : ""}>${m}</option>`).join("")}</select>` })}</div></div>
   <div class="sechead"><span>How to (one step per line)</span></div><div class="sec"><textarea id="cxCues" class="note" placeholder="Seat at 4&#10;Push through the heels">${esc((c.cues || []).join("\n"))}</textarea><div class="secfoot">Add a video link on the exercise page after saving.</div></div>`);
  sh.editId = editId; sh.pickAfter = pickSet;
}
function customFoodSheet(pre = {}) { return productEditor(pre, { isNew: true }); }
function healthSheet(k) {
  const h = S.health[k] || {};
  const f = (key, l, ph) => row({ t: l, tail: `<input class="inl" data-hk="${key}" inputmode="numeric" placeholder="${ph}" value="${esc(h[key] ?? "")}">` });
  const sh = openSheet(() => `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="closeSheet">Cancel</button><div class="ttl">Watch data</div><button class="navbtn bold" data-a="healthSave">Save</button></div>
  <div class="px muted mb16" style="font-size:15px">${fmtDay(k)} — copy the numbers from the Zepp app.</div><div class="sec"><div class="group">${f("steps", "Steps", "e.g. 9 400")}${f("active", "Active calories", "kcal")}${f("resting", "Resting calories", "kcal")}${f("sleep", "Sleep last night", "hours, e.g. 7.5")}${f("deep", "· of which deep", "hours")}${f("rem", "· of which REM", "hours")}${f("rhr", "Resting heart rate", "bpm")}</div><div class="secfoot">Sleep and resting heart rate are optional — they power the readiness check on the Gym tab. Leave resting empty to use your estimate (${S.settings.restingEst} kcal).</div></div>`, { cls: "half" });
  sh.k = k;
}
let demoTimer;
function startDemo() {
  clearInterval(demoTimer);
  demoTimer = setInterval(() => { $$("[data-demo]").forEach(d => { const im = d.querySelectorAll("img"); if (im.length < 2) return; const show = im[0].style.opacity === "1" ? 1 : 0; im[0].style.opacity = show ? 0 : 1; im[1].style.opacity = show ? 1 : 0; }); }, 1100);
}

function eqSet(a, b) { return a.size === b.size && [...a].every(x => b.has(x)); }
async function buildExport(sel) {
  const d = defaults(), out = EXPORT_CATS.every(([k]) => sel.has(k)) ? { ...S } : { v: 1 }; // everything ticked = really everything, also what no line below names
  let st = { ...d.settings, ...(S.settings || {}) };
  if (!sel.has("tok")) st = { ...st, gistId: "", lastSync: 0, lastBackup: 0, lastExport: 0, name: "" };
  out.settings = (sel.has("set") || sel.has("tok")) ? st : { ...d.settings };
  if (sel.has("lib")) {
    out.custom = S.custom || []; out.exNotes = S.exNotes || {}; out.exVideo = S.exVideo || {}; out.routines = S.routines || []; out.plan = S.plan || {};
    const prog = {};
    for (const [id, p] of Object.entries(S.prog || {})) prog[id] = sel.has("hist") ? { ...p } : { sets: p.sets, min: p.min, max: p.max, inc: p.inc, rest: p.rest, kind: p.kind, wMode: p.wMode, plates: p.plates, weight: null, topHits: 0 };
    out.prog = prog;
  }
  if (sel.has("food")) { out.customFoods = S.customFoods || []; out.savedMeals = S.savedMeals || []; out.recentFoods = S.recentFoods || []; if (S.menus) out.menus = S.menus; if (S.portions) out.portions = S.portions; }
  if (sel.has("hist")) { out.workouts = S.workouts || []; out.active = S.active || null; out.deload = S.deload || {}; out.badges = S.badges || []; out.levelUps = S.levelUps || 0; out.reportSeen = S.reportSeen || ""; }
  if (sel.has("logs")) { out.meals = S.meals || {}; out.health = S.health || {}; out.body = S.body || {}; out.water = S.water || {}; out.measure = S.measure || {}; out.shop = S.shop || d.shop; }
  if (sel.has("tok")) out._secrets = secrets();
  if (sel.has("pics")) { out._fpPics = await idbDump(fpOp); out._bodyPics = await idbDump(photoOp); }
  return out;
}
const EXPORT_CATS = [
  ["lib", "Exercises & routines", "Custom exercises, routines and your plan"],
  ["food", "Foods & meals", "Your food list and saved meals"],
  ["hist", "Workout history & weights", "Logged workouts and your current weights"],
  ["logs", "Daily logs", "Meals eaten, body weight, measurements, water"],
  ["pics", "Photos", "Food, meal & body photos"],
  ["set", "Settings & goals", "Your goals and preferences"],
  ["tok", "Watch token & AI key", "Private — only for your own backup"],
];
const EXPORT_PRESETS = { private: ["lib", "food", "hist", "logs", "pics", "set", "tok"], friend: ["lib", "food", "set"] };
function exportSheet() {
  const PR = { private: new Set(EXPORT_PRESETS.private), friend: new Set(EXPORT_PRESETS.friend) };
  const BLURB = { private: "Everything, tokens included — for moving to a new install. Keep the file private.", friend: "Just your setup — no history, logs, photos, tokens or name. Safe to send.", custom: "Choose exactly what to include." };
  const sh = openSheet(s => {
    const mode = s.mode || (s.mode = "private");
    if (!s.custom) s.custom = new Set(EXPORT_PRESETS.private);
    const sel = mode === "custom" ? s.custom : PR[mode], editable = mode === "custom";
    const chip = (k, label) => `<button class="pill ${mode === k ? "on" : ""}" data-a="exMode" data-k="${k}">${label}</button>`;
    return `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="closeSheet">Cancel</button><div class="ttl">Export</div><button class="navbtn bold" data-a="doExport">Export</button></div>
    <div class="chips" style="padding:16px 16px 12px">${chip("private", "🔒 Private backup")}${chip("friend", "🤝 Share")}${chip("custom", "⚙️ Custom")}</div>
    <div class="muted" style="font-size:15px;margin:0 16px 16px;line-height:1.35">${BLURB[mode]}</div>
    <div class="sec"><div class="group"${editable ? "" : " style=\"opacity:.65\""}>${EXPORT_CATS.map(([k, t, sub]) => row({ t, s: sub, a: editable ? "exToggle" : undefined, d: { k }, tail: `<span class="chk" style="${sel.has(k) ? "background:var(--blue);color:#fff" : ""}">${sel.has(k) ? IC.check : ""}</span>` })).join("")}</div></div>
    ${mode === "custom" ? `<div class="secfoot">${sel.has("tok") ? "⚠️ Includes your watch token and AI key — keep this file private." : "No tokens — safe to share."}</div>` : ""}`;
  });
  sh.presets = PR;
}
function exportFile(txt, fn) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "application/json" })); a.download = fn; document.body.appendChild(a); a.click(); a.remove(); toast("Backup downloaded"); }

/* ============ plate calculator ============ */
const PLATES = [[25, "#e53935"], [20, "#1e63d6"], [15, "#f5c400"], [10, "#2e9d47"], [5, "#f2f2f2"], [2.5, "#222"], [1.25, "#b0b0b0"]];
// plates for ONE side to reach `total` with `base` (bar or machine) — greedy with the plates you own
function platesFor(total, base = 0, avail) {
  const ps = [...(avail || gymPlates())].sort((x, y) => y - x); let side = r2((total - base) / 2); const out = [];
  if (side < 0) return { out, rest: side, ok: false };
  ps.forEach(kg => { while (side >= kg - 1e-6) { out.push(kg); side = r2(side - kg); } });
  return { out, rest: side, ok: side < 0.01 };
}
const plateColor = kg => (PLATES.find(p => p[0] === kg) || [0, "#8e8e93"])[1];
function plateChips(list) { return list.map(kg => `<span class="plchip" style="background:${plateColor(kg)};color:${kg === 5 || kg === 15 ? "#000" : "#fff"}">${fmtKg(kg)}</span>`).join(""); }
// loading base for an exercise: bar weight for barbells, the machine's own weight for plate-mode machines; null = not plate-loaded
function plateBase(id) { const p = S.prog[id]; if (p && p.wMode === "plates") return +p.sled || 0; if (EX(id).equipment === "Barbell") return S.settings.barWeight || 20; return null; }
function plateLine(ae, ei) {
  const base = plateBase(ae.exId); if (base == null) return "";
  const s = ae.sets.find(x => isW(x) && !x.done) || ae.sets.filter(isW).pop(); const w = +(s && (s.w || s.phW));
  if (!(w > 0)) return "";
  const r = platesFor(w, base);
  return `<button class="platebar" data-a="plateOpen" data-e="${ei}"><span class="muted">${fmtKg(w)} kg · each side</span> ${r.out.length ? plateChips(r.out) : `<span class="muted">no plates</span>`}${r.ok ? "" : `<span class="muted"> +${fmtKg(r.rest)}?</span>`}<span class="platemore">Load ›</span></button>`;
}
function plateSVG(list, bar) {
  const W = 340, H = 130, cy = 65; let x = 150; let s = `<svg class="chart" viewBox="0 0 ${W} ${H}"><rect x="10" y="${cy - 5}" width="${W - 20}" height="10" rx="4" fill="#9a9a9f"/><rect x="140" y="${cy - 14}" width="10" height="28" rx="3" fill="#7b7b80"/>`;
  list.forEach(kg => { const h = { 25: 112, 20: 112, 15: 100, 10: 86, 5: 64, 2.5: 50, 1.25: 40 }[kg] || 40, w = kg >= 10 ? 16 : 11; s += `<rect x="${x}" y="${cy - h / 2}" width="${w}" height="${h}" rx="3" fill="${plateColor(kg)}" stroke="rgba(0,0,0,.25)"/>`; x += w + 2; });
  return s + `<text x="${W / 2}" y="${H - 2}" text-anchor="middle" font-size="11" fill="var(--sub)">${bar ? fmtKg(bar) + " kg base · " : ""}one side shown</text></svg>`;
}
function plateSheet(w) {
  const st = { w: w || 60 };
  const sh = openSheet(() => { const bar = S.settings.barWeight || 20, r = platesFor(st.w, bar);
    return `<div class="grab"></div><div class="sheethead"><span style="width:60px"></span><div class="ttl">Plate calculator</div><button class="navbtn bold" data-a="closeSheet">Done</button></div>
    <div class="sec center"><div style="display:flex;align-items:center;justify-content:center;gap:14px"><button class="btn small gray" data-a="plateAdj" data-d="-2.5">−2.5</button><div style="font-size:40px;font-weight:700;min-width:130px">${fmtKg(st.w)}<small style="font-size:18px;color:var(--sub)"> kg</small></div><button class="btn small gray" data-a="plateAdj" data-d="2.5">+2.5</button></div></div>
    <div class="sec"><div class="card">${plateSVG(r.out, bar)}</div></div>
    <div class="sec"><div class="group">${row({ t: "Each side", tail: r.out.length ? plateChips(r.out) : `<span class="v">nothing — just the bar</span>` })}${r.ok ? "" : row({ t: `<span style="color:var(--orange)">Can't make exactly — ${fmtKg(r.rest)} kg short per side</span>` })}${row({ t: "Bar weight", v: fmtKg(bar) + " kg", a: "editBar", chev: 1 })}</div></div>`; }, { cls: "half" });
  sh.st = st;
}

/* ============ muscle balance ============ */
const MAP_GROUPS = ["Chest", "Back", "Shoulders", "Biceps", "Triceps", "Forearms", "Core", "Legs", "Glutes"];
// Sets count for the main muscle of an exercise; the muscles that help (bench press: shoulders and triceps) are kept apart and weigh half.
// Everything on the page comes from here. days / zones: per muscle and per part of the figure, each day with n main sets and h helping sets.
// sets: per muscle in the last days; zones: the same per part of the figure; log: what was counted, newest first
function muscleStats(days = 7) {
  const today = dkey(), from = addDays(today, -(days - 1)), sets = {}, last = {}, zones = {}, days_ = {}, log = {}, help = {}, lastSets = {};
  MAP_GROUPS.forEach(m => { sets[m] = 0; log[m] = []; help[m] = []; days_[m] = {}; });
  const add = (o, date, k, n) => { const q = o[date] = o[date] || { n: 0, h: 0 }; q[k] += n; };
  S.workouts.forEach(w => { if (w.date > today) return; w.exercises.forEach(e => {
    const ex = EX(e.exId), m = ex.muscle, n = e.sets.filter(s => s.done && !s.wu).length; if (!n) return;
    // a real whole-body move works everything a bit; an exercise with no known muscle counts for nothing
    if (m === "Full body" && /clean|snatch|swing|thruster|burpee|get.?up/i.test(ex.name)) { const zs = exZones(ex).flat(); zs.forEach(z => add(zones[z] = zones[z] || {}, w.date, "h", n)); new Set(zs.map(z => ZONE_GROUP[z])).forEach(g => { help[g].push({ id: e.exId, name: ex.name, date: w.date, n }); add(days_[g], w.date, "h", n); }); }
    if (!(m in sets)) return;
    log[m].push({ id: e.exId, name: ex.name, date: w.date, n });
    if (w.date >= from) sets[m] += n;
    if (!last[m] || w.date > last[m]) { last[m] = w.date; lastSets[m] = 0; } if (w.date === last[m]) lastSets[m] += n;
    add(days_[m], w.date, "n", n);
    const [mz, hz] = exZones(ex); mz.forEach(z => add(zones[z] = zones[z] || {}, w.date, "n", n)); hz.forEach(z => add(zones[z] = zones[z] || {}, w.date, "h", n));
    new Set([...mz, ...hz].map(z => ZONE_GROUP[z])).forEach(g => { if (!g || g === m) return; help[g].push({ id: e.exId, name: ex.name, date: w.date, n }); add(days_[g], w.date, "h", n); });
  }); });
  MAP_GROUPS.forEach(m => [log[m], help[m]].forEach(l => l.sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0)));
  const since = k => k ? Math.round((parseKey(today) - parseKey(k)) / 864e5) : null, daysSince = m => since(last[m]);
  const main = ["Chest", "Back", "Shoulders", "Legs", "Biceps", "Triceps"];
  const neglected = S.workouts.length ? main.filter(m => sets[m] === 0) : [];
  return { sets, last, lastSets, zones, days: days_, log, help, from, since, daysSince, neglected };
}
const dayAgo = k => { const d = Math.round((parseKey(dkey()) - parseKey(k)) / 864e5), t = parseKey(k); return d === 0 ? "today" : d === 1 ? "yesterday" : d < 7 ? DAYNAMES[t.getDay()] : `${t.getDate()} ${MONTHS[t.getMonth()].slice(0, 3)}`; };
// what was counted for one muscle, so it can be checked against the history
function muscleSheet(m) {
  const rows = l => `<div class="sec"><div class="group">${l.map(x => row({ t: esc(x.name), s: cap(dayAgo(x.date)), v: `${x.n} set${x.n === 1 ? "" : "s"}`, chev: 1, a: "muscleEx", d: { id: x.id } })).join("")}</div></div>`;
  return openSheet(() => { const st = muscleStats(7), all = st.log[m] || [], week = all.filter(x => x.date >= st.from), helped = (st.help[m] || []).filter(x => x.date >= st.from), list = week.length || helped.length ? week : all.filter(x => x.date === st.last[m]);
    return `<div class="grab"></div><div class="sheethead"><span style="width:60px"></span><div class="ttl">${esc(m)}</div><button class="navbtn bold" data-a="closeSheet">Done</button></div>
    ${!week.length && helped.length ? `<div class="secfoot">You didn't train ${esc(m.toLowerCase())} directly in the last 7 days, but the exercises below used ${/s$/.test(m) ? "them" : "it"} too. Feeling that a little is normal.</div>` : ""}
    ${list.length ? `<div class="sechead"><span>${week.length ? "Trained · last 7 days" : "Last time"}</span></div>${rows(list)}` : ""}
    ${helped.length ? `<div class="sechead"><span>Also used by</span></div>${rows(helped)}` : ""}
    ${!list.length && !helped.length ? `<div class="empty">Not trained yet.</div>` : [...list, ...helped].some(x => EX(x.id).custom) ? `<div class="secfoot">Wrong muscle on one of your own exercises? Tap it to change it.</div>` : ""}`; }, { cls: "half" });
}
function heat(n) { if (!n) return "var(--fill)"; const a = Math.min(1, .3 + n / 16 * .7); return `rgba(255,69,58,${a.toFixed(2)})`; }
function bodySVG(sets) {
  const c = m => heat(sets[m] || 0), sk = 'stroke="var(--card)" stroke-width="1.5"';
  const fig = (ox, back) => {
    const X = v => ox + v;
    let g = `<circle cx="${X(60)}" cy="20" r="13" fill="var(--fill)"/><rect x="${X(54)}" y="31" width="12" height="9" fill="var(--fill)"/>`;
    g += `<ellipse cx="${X(35)}" cy="48" rx="12" ry="10" fill="${c("Shoulders")}" ${sk}/><ellipse cx="${X(85)}" cy="48" rx="12" ry="10" fill="${c("Shoulders")}" ${sk}/>`;
    if (!back) {
      g += `<path d="M${X(44)} 42 h15 v28 q-9 4 -17 -2 z" fill="${c("Chest")}" ${sk}/><path d="M${X(76)} 42 h-15 v28 q9 4 17 -2 z" fill="${c("Chest")}" ${sk}/>`;
      g += `<rect x="${X(47)}" y="73" width="26" height="40" rx="7" fill="${c("Core")}" ${sk}/>`;
      g += `<ellipse cx="${X(27)}" cy="74" rx="7.5" ry="15" fill="${c("Biceps")}" ${sk}/><ellipse cx="${X(93)}" cy="74" rx="7.5" ry="15" fill="${c("Biceps")}" ${sk}/>`;
      g += `<ellipse cx="${X(50)}" cy="150" rx="10" ry="28" fill="${c("Legs")}" ${sk}/><ellipse cx="${X(70)}" cy="150" rx="10" ry="28" fill="${c("Legs")}" ${sk}/>`;
      g += `<rect x="${X(45)}" y="116" width="30" height="12" rx="5" fill="var(--fill)"/>`;
    } else {
      g += `<path d="M${X(45)} 38 L${X(75)} 38 L${X(66)} 58 L${X(54)} 58 Z" fill="${c("Back")}" ${sk}/><path d="M${X(44)} 58 h32 l-5 36 h-22 z" fill="${c("Back")}" ${sk}/>`;
      g += `<rect x="${X(50)}" y="96" width="20" height="16" rx="5" fill="${c("Back")}" ${sk}/>`;
      g += `<ellipse cx="${X(27)}" cy="74" rx="7.5" ry="15" fill="${c("Triceps")}" ${sk}/><ellipse cx="${X(93)}" cy="74" rx="7.5" ry="15" fill="${c("Triceps")}" ${sk}/>`;
      g += `<ellipse cx="${X(51)}" cy="124" rx="11" ry="11" fill="${c("Glutes")}" ${sk}/><ellipse cx="${X(69)}" cy="124" rx="11" ry="11" fill="${c("Glutes")}" ${sk}/>`;
      g += `<ellipse cx="${X(50)}" cy="160" rx="9.5" ry="22" fill="${c("Legs")}" ${sk}/><ellipse cx="${X(70)}" cy="160" rx="9.5" ry="22" fill="${c("Legs")}" ${sk}/>`;
    }
    g += `<ellipse cx="${X(22)}" cy="103" rx="6" ry="13" fill="${c("Forearms")}" ${sk}/><ellipse cx="${X(98)}" cy="103" rx="6" ry="13" fill="${c("Forearms")}" ${sk}/>`;
    g += `<ellipse cx="${X(50)}" cy="205" rx="7" ry="20" fill="${back ? c("Legs") : "var(--fill)"}" ${sk}/><ellipse cx="${X(70)}" cy="205" rx="7" ry="20" fill="${back ? c("Legs") : "var(--fill)"}" ${sk}/>`;
    return g + `<text x="${X(60)}" y="242" text-anchor="middle" font-size="11" fill="var(--sub)" font-weight="600">${back ? "BACK" : "FRONT"}</text>`;
  };
  return `<svg class="chart" viewBox="0 0 250 248" style="max-width:320px;margin:0 auto">${fig(0, false)}${fig(128, true)}</svg>`;
}
const GROUP_ZONES = { Chest: ["chest", "serratus"], Back: ["lats", "upper-back", "traps", "erectors"], Shoulders: ["delts-front", "delts-side", "delts-rear"], Biceps: ["biceps"], Triceps: ["triceps"], Forearms: ["forearms"], Core: ["abs", "obliques"], Legs: ["quads", "hamstrings", "calves", "shins", "adductors", "abductors"], Glutes: ["glutes"] };
const ZONE_GROUP = {}; Object.entries(GROUP_ZONES).forEach(([g, zs]) => zs.forEach(z => ZONE_GROUP[z] = g));
const MAP_PALETTE = ["", "#ff394b", "#ff912e", "#ffdb43", "#b7ed43"];
const MAP_LABELS = { recovery: ["No sets", "High load", "Recovering", "Easing", "Recovered"], volume: ["No sets", "Very high", "High", "Moderate", "Light"] };
// recovery: how long ago, and how many sets that day (2 sets yesterday are no high load)
function mapBand(mode, sets, daysSince, n = 9) {
  if (!sets) return 0;
  if (mode === "volume") return sets >= 15 ? 1 : sets >= 10 ? 2 : sets >= 5 ? 3 : 4;
  const ds = daysSince == null ? 7 : daysSince;
  return Math.min(4, (ds <= 1 ? 1 : ds <= 2 ? 2 : ds <= 4 ? 3 : 4) + (n <= 3 ? 1 : 0));
}
// colour from all days of the week: the day that still weighs most wins. Helping sets weigh half and never give red by themselves.
function loadBand(mode, days, from) {
  const L = Object.entries(days || {}).filter(([k]) => k >= from); if (!L.length) return 0;
  if (mode === "volume") return mapBand(mode, L.reduce((a, [, d]) => a + d.n + d.h / 2, 0));
  return Math.min(...L.map(([k, d]) => { const ds = Math.round((parseKey(dkey()) - parseKey(k)) / 864e5), w = d.n + d.h / 2, light = w >= 4 ? 0 : w >= 2 ? 1 : 2; return Math.min(4, (ds <= 1 ? 1 : ds <= 2 ? 2 : ds <= 4 ? 3 : 4) + (d.n ? Math.min(1, light) : Math.max(1, light))); }));
}
let mapMode = "recovery", mapSel = "Chest";
function isaacMap(m) {
  const band = g => loadBand(mapMode, m.days[g], m.from), zband = z => loadBand(mapMode, m.zones[z], m.from);
  const fig = side => `<figure class="mmfig"><svg viewBox="0 0 380 744" preserveAspectRatio="xMidYMid meet">${armorImage(0, side)}${Object.entries(ANATOMY[side].parts).map(([z, d]) => { const g = ZONE_GROUP[z]; if (!g) return ""; const b = zband(z); return `<path class="mz${g === mapSel ? " chosen" : ""}" data-a="mapZone" data-k="${g}" d="${d}" style="fill:${b ? MAP_PALETTE[b] : "transparent"}"/>`; }).join("")}</svg><figcaption>${side}</figcaption></figure>`;
  const legend = MAP_LABELS[mapMode].map((l, i) => `<span><i style="background:${i ? MAP_PALETTE[i] : "#6b7280"}"></i>${l}</span>`).join("");
  const sel = mapSel, sets = m.sets[sel] || 0, b = band(sel), state = MAP_LABELS[mapMode][b];
  const names = l => { const d = l[0].date, n = [...new Set(l.filter(x => x.date === d).map(x => x.name))]; return `${cap(dayAgo(d))}: ${esc(n.slice(0, 2).join(", "))}${n.length > 2 ? ` +${n.length - 2}` : ""}`; }, helped = m.help[sel].filter(x => x.date >= m.from);
  const detail = !b ? "No sets in the last 7 days." : sets ? `${state} \u00b7 ${sets} set${sets === 1 ? "" : "s"} in 7 days<br>${names(m.log[sel])}${helped.length && helped[0].date > m.last[sel] ? `<br>Also used ${names(helped).replace(/^./, c => c.toLowerCase())}` : ""}` : `${state} \u00b7 not trained directly<br>Used ${names(helped).replace(/^./, c => c.toLowerCase())}`;
  return `<div class="sec"><div class="card mmcard">
    <div class="seg mmtoggle">${[["recovery", "Recovery estimate"], ["volume", "Volume"]].map(([k, l]) => `<button class="${mapMode === k ? "on" : ""}" data-a="mapMode" data-k="${k}">${l}</button>`).join("")}</div>
    <div class="mmbodies">${fig("front")}${fig("back")}</div>
    <div class="legend mmlegend">${legend}</div>
    <button class="row mmsel" data-a="muscleLog" data-k="${sel}"><div class="grow"><div class="t">${esc(sel)}</div><div class="s">${detail}</div></div>${IC.chev || "›"}</button>
  </div></div>`;
}
SCR.muscles = () => {
  const m = muscleStats(7);
  let h = nav("Muscle map", { back: "Workouts" }) + `<div class="large">Muscle map</div><div class="subhead">Last 7 days · tap a muscle. Recovery estimate or weekly volume.</div>`;
  h += isaacMap(m);
  if (m.neglected.length) h += `<div class="sec"><div class="coach orange"><span class="cicon">${IC.spark}</span><div class="cbody"><b>Needs some love</b><br>${m.neglected.map(x => { const d = m.daysSince(x); return `${x}: ${d == null ? "not trained yet" : `nothing for ${d} days`}`; }).join("<br>")}</div></div></div>`;
  else if (S.workouts.length) h += `<div class="sec"><div class="coach green"><span class="cicon">${IC.spark}</span><div class="cbody"><b>Nicely balanced</b><br>Every main muscle group got work in the last week.</div></div></div>`;
  h += `<div class="sechead"><span>Sets in the last 7 days</span><span>aim 10–20</span></div><div class="sec"><div class="group">${MAP_GROUPS.map(x => { const n = m.sets[x], d = m.daysSince(x); return row({ lead: `<span class="ico" style="background:${MUSCLE_COLOR[x]}">${IC.dumbbell.replace('viewBox="0 0 28 26"', 'viewBox="0 0 28 26" width="18" height="18"')}</span>`, t: x, s: (d == null ? "never trained" : `last trained ${dayAgo(m.last[x])}`) + (m.help[x].length && m.help[x][0].date >= m.from && !(m.last[x] >= m.help[x][0].date) ? ` · used ${dayAgo(m.help[x][0].date)}` : ""), v: `${n} set${n === 1 ? "" : "s"}`, chev: 1, a: "muscleLog", d: { k: x } }); }).join("")}</div><div class="secfoot">Sets count for the main muscle, without warm-ups. Muscles that help get a lighter colour. About 10–20 hard sets per muscle per week is a good range for growth.</div></div>`;
  return h;
};

/* ============ protein tip ============ */
function proteinTip(k) {
  if (k !== dkey() || new Date().getHours() < 16) return null;
  const left = Math.round(S.settings.proteinGoal - dayFood(k).p); if (left < 10) return null;
  const pool = [...S.recentFoods, ...S.customFoods].filter(f => f.p100 >= 18).sort((a, b) => b.p100 / Math.max(b.kcal100, 1) - a.p100 / Math.max(a.kcal100, 1));
  const [name, kcal100, p100, c100, f100] = FOODS[0];
  const food = pool[0] || { name, kcal100, p100, c100, f100 };
  const grams = Math.min(500, Math.ceil(left / food.p100 * 100 / 10) * 10);
  return { left, food, grams };
}

/* ============ badges & celebrations ============ */
// badges only count what you do from the reset on (imported history doesn't count)
function statsAll() {
  const since = S.settings.badgeSince || 0, sinceDay = since ? dkey(new Date(since)) : "", WS = S.workouts.filter(w => w.start >= since);
  const totalKg = WS.reduce((a, w) => a + wVol(w), 0), prs = WS.reduce((a, w) => a + (w.prs || 0), 0);
  const weekOf = k => { const d = parseKey(k); return dkey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7)); };
  const weeks = [...new Set(WS.map(w => weekOf(w.date)))].sort();
  let streak = 0, run = 0, prev = null; weeks.forEach(k => { run = prev && addDays(prev, 7) === k ? run + 1 : 1; streak = Math.max(streak, run); prev = k; });
  const runDays = keys => { let r = 0, b = 0, pv = null; [...new Set(keys)].sort().forEach(k => { r = pv && addDays(pv, 1) === k ? r + 1 : 1; b = Math.max(b, r); pv = k; }); return b; };
  const foodDays = Object.keys(S.meals).filter(k => (S.meals[k] || []).length && k >= sinceDay && k <= dkey()).sort();
  const fBest = runDays(foodDays);
  const protDays = foodDays.filter(k => dayFood(k).p >= S.settings.proteinGoal).length;
  const onTarget = foodDays.filter(k => { if (k >= dkey() || isCheatDay(k)) return false; const g = goalsFor(k).kcal, x = dayFood(k).kcal; return Math.abs(x - g) <= g * .1; });
  const allItems = foodDays.flatMap(k => (S.meals[k] || []).map(i => ({ ...i, day: k })));
  const vegDays = new Set(allItems.filter(i => /🥦|🥕|🥗|🥬|🍅|🥒|🫑|🌽|🍄|🧅|🫘|🌱/.test(foodEmoji(i) + (i.parts || []).map(foodEmoji).join(""))).map(i => i.day)).size;
  const fruitDays = new Set(allItems.filter(i => /🍌|🍎|🍊|🍓|🫐|🍇|🍐|🍑|🥝|🥭|🍍|🍉|🍒/.test(foodEmoji(i) + (i.parts || []).map(foodEmoji).join(""))).map(i => i.day)).size;
  const routineLogs = allItems.filter(i => i.mealId).length, perfectDays = foodDays.filter(k => { const ms = (S.savedMeals || []).filter(m => menuOf(m) === dayMenu(k).id); return ms.length >= 3 && ms.every(m => mealLoggedOn(m, k)); }).length;
  const dbFoods = (S.customFoods || []).filter(f => f.db && (f.updated || 0) >= since), labels = dbFoods.filter(f => f.label).length, barcodes = dbFoods.filter(f => f.barcode).length;
  const waterKeys = [...new Set([...Object.keys(S.water || {}), ...Object.keys(S.meals || {})])].filter(k => k >= sinceDay && k <= dkey() && waterTotal(k) >= (S.settings.waterGoal || 2500));
  const hKeys = Object.keys(S.health || {}).filter(k => k >= sinceDay), stepKeys = hKeys.filter(k => (S.health[k].steps || 0) >= S.settings.stepGoal), stepMax = Math.max(0, ...hKeys.map(k => S.health[k].steps || 0)), activeDays = hKeys.filter(k => (S.health[k].active || 0) >= S.settings.activeGoal).length, sleep8 = hKeys.filter(k => (S.health[k].sleep || 0) >= 7.5).length;
  const weighIns = Object.keys(S.body || {}).filter(k => k >= sinceDay).length, measures = Object.keys(S.measure || {}).filter(k => k >= sinceDay).length;
  const sets = WS.flatMap(w => w.exercises.flatMap(e => e.sets.filter(s => s.done && !s.wu)));
  const reps = sets.reduce((a, s) => a + (+s.r || 0), 0), mins = WS.reduce((a, w) => a + (w.end - w.start) / 6e4, 0);
  const exVar = new Set(WS.flatMap(w => w.exercises.filter(e => e.sets.some(s => s.done)).map(e => e.exId))).size;
  const e1 = re => Math.max(0, ...WS.flatMap(w => w.exercises.filter(e => re.test(EX(e.exId).name)).flatMap(e => e.sets.filter(s => s.done && !s.wu && +s.r > 0 && +s.r <= 12).map(s => (+s.w || 0) * (1 + s.r / 30)))));
  const bw = S.settings.bodyWeight || 75, bench = e1(/^(barbell )?bench press$/i), squat = e1(/^(barbell |back )?squat$/i), dead = e1(/^(barbell |conventional )?deadlift$/i);
  const trainDays = runDays(WS.map(w => w.date));
  const planWeeksDone = weeks.filter(wk => { const planned = Object.values(S.plan || {}).filter(id => S.routines.some(r => r.id === id)).length; return planned && WS.filter(w => weekOf(w.date) === wk).length >= planned; }).length;
  const bigWorkout = Math.max(0, ...WS.map(wVol)), longWorkout = Math.max(0, ...WS.map(w => (w.end - w.start) / 6e4));
  const C = S.counters || {}, cnt = k => (C[k] || 0);
  return { n: WS.length, totalKg, prs, streak, fBest, protDays, ups: Math.max(0, (S.levelUps || 0) - (S.settings.levelUpsBase || 0)),
    early: WS.some(w => new Date(w.start).getHours() < 8), late: WS.some(w => new Date(w.start).getHours() >= 21), weekend: WS.filter(w => [0, 6].includes(parseKey(w.date).getDay())).length,
    sets: sets.length, reps, mins, exVar, drops: sets.filter(s => s.t === "drop").length, fails: sets.filter(s => s.t === "fail").length, rirs: sets.filter(s => s.rir != null).length,
    bench: bench / bw, squat: squat / bw, dead: dead / bw, benchKg: bench, trainDays, planWeeksDone, bigWorkout, longWorkout,
    foodDays: foodDays.length, onTarget: onTarget.length, onRun: runDays(onTarget), vegDays, fruitDays, routineLogs, perfectDays, dbFoods: dbFoods.length, labels, barcodes,
    waterDays: waterKeys.length, waterRun: runDays(waterKeys), stepDays: stepKeys.length, stepRun: runDays(stepKeys), stepMax, activeDays, sleep8, weighIns, measures,
    shares: cnt("share"), focus: cnt("focus"), scans: cnt("scan"), recaps: cnt("recap"), reports: cnt("report"), badges: (S.badges || []).length };
}
const BADGE_CATS = [["gym", "Training"], ["strength", "Strength"], ["streak", "Consistency"], ["food", "Food"], ["health", "Health & body"], ["fun", "Specials"]];
const BADGES = [
  // training
  ["first", "🏁", "First rep", "Finish your first workout", s => [s.n, 1], "gym"],
  ["w5", "✋", "High five", "5 workouts", s => [s.n, 5], "gym"],
  ["w10", "💪", "Regular", "10 workouts", s => [s.n, 10], "gym"],
  ["w25", "🎯", "Dialed in", "25 workouts", s => [s.n, 25], "gym"],
  ["w50", "🔥", "Committed", "50 workouts", s => [s.n, 50], "gym"],
  ["w100", "🏆", "Centurion", "100 workouts", s => [s.n, 100], "gym"],
  ["w250", "👑", "Gym legend", "250 workouts", s => [s.n, 250], "gym"],
  ["s500", "🧮", "Set counter", "500 working sets", s => [s.sets, 500], "gym"],
  ["r10k", "🔁", "Rep machine", "10,000 reps", s => [s.reps, 10000], "gym"],
  ["h24", "⏳", "A full day", "24 hours of training", s => [s.mins, 1440], "gym"],
  ["var20", "🧭", "Explorer", "Train 20 different exercises", s => [s.exVar, 20], "gym"],
  ["long", "🐢", "Marathon session", "A workout of 2 hours or more", s => [s.longWorkout, 120], "gym"],
  ["drop10", "⬇️", "Drop it", "Do 10 drop sets", s => [s.drops, 10], "gym"],
  ["fail10", "😤", "To the limit", "10 sets to failure", s => [s.fails, 10], "gym"],
  ["rir50", "🧠", "Self-aware", "Log reps-in-reserve on 50 sets", s => [s.rirs, 50], "gym"],
  // strength
  ["t1", "🧱", "One tonne", "Lift 1,000 kg in total", s => [s.totalKg, 1000], "strength"],
  ["t10", "🚗", "Car lifter", "Lift 10 tonnes in total", s => [s.totalKg, 10000], "strength"],
  ["t100", "🚚", "Truck lifter", "Lift 100 tonnes in total", s => [s.totalKg, 100000], "strength"],
  ["t500", "🚢", "Ship lifter", "Lift 500 tonnes in total", s => [s.totalKg, 500000], "strength"],
  ["big10", "🏋️", "Heavy day", "10 tonnes in a single workout", s => [s.bigWorkout, 10000], "strength"],
  ["up1", "📈", "Level up", "First successful weight increase", s => [s.ups, 1], "strength"],
  ["up10", "🚀", "Growing", "10 weight increases", s => [s.ups, 10], "strength"],
  ["up50", "🛰️", "Orbit", "50 weight increases", s => [s.ups, 50], "strength"],
  ["pr1", "⭐", "Record breaker", "Set a personal record", s => [s.prs, 1], "strength"],
  ["pr25", "🌟", "Record machine", "25 personal records", s => [s.prs, 25], "strength"],
  ["pr100", "💫", "Record collector", "100 personal records", s => [s.prs, 100], "strength"],
  ["bench1", "🛋️", "Bodyweight bench", "Bench press your body weight (estimated 1RM)", s => [s.bench, 1], "strength"],
  ["bench100", "💯", "Three digits", "Estimated 100 kg bench press", s => [s.benchKg, 100], "strength"],
  ["squat15", "🦵", "Leg day hero", "Squat 1.5× your body weight", s => [s.squat, 1.5], "strength"],
  ["dead2", "⚓", "Double up", "Deadlift 2× your body weight", s => [s.dead, 2], "strength"],
  // consistency
  ["st4", "📅", "Month strong", "Train 4 weeks in a row", s => [s.streak, 4], "streak"],
  ["st12", "🗓️", "Unstoppable", "Train 12 weeks in a row", s => [s.streak, 12], "streak"],
  ["st26", "🌗", "Half a year", "Train 26 weeks in a row", s => [s.streak, 26], "streak"],
  ["st52", "🌍", "Full orbit", "Train 52 weeks in a row", s => [s.streak, 52], "streak"],
  ["plan1", "✅", "By the book", "Do every planned session in a week", s => [s.planWeeksDone, 1], "streak"],
  ["plan4", "📗", "Plan master", "Complete your weekly plan 4 times", s => [s.planWeeksDone, 4], "streak"],
  ["days3", "🔗", "Three-peat", "Train 3 days in a row", s => [s.trainDays, 3], "streak"],
  ["wknd10", "🛹", "Weekend warrior", "10 weekend workouts", s => [s.weekend, 10], "streak"],
  // food
  ["fd1", "🍽️", "First bite", "Log your first day of food", s => [s.foodDays, 1], "food"],
  ["f7", "🥗", "Food tracker", "Log food 7 days in a row", s => [s.fBest, 7], "food"],
  ["f30", "📓", "Food diary", "Log food 30 days in a row", s => [s.fBest, 30], "food"],
  ["f100", "📚", "Food archive", "Log food on 100 days", s => [s.foodDays, 100], "food"],
  ["p7", "🍗", "Protein pro", "Hit your protein goal on 7 days", s => [s.protDays, 7], "food"],
  ["p30", "🥩", "Protein king", "Hit your protein goal on 30 days", s => [s.protDays, 30], "food"],
  ["kc1", "🎯", "Bullseye", "Finish a day within 10% of your calorie goal", s => [s.onTarget, 1], "food"],
  ["kc7", "🏹", "Sharpshooter", "7 days in a row on calorie target", s => [s.onRun, 7], "food"],
  ["veg10", "🥦", "Green machine", "Eat vegetables on 10 days", s => [s.vegDays, 10], "food"],
  ["fruit10", "🍓", "Fruit fan", "Eat fruit on 10 days", s => [s.fruitDays, 10], "food"],
  ["rm10", "🍱", "Meal prepper", "Log 10 meals from your routine", s => [s.routineLogs, 10], "food"],
  ["rm100", "🧑‍🍳", "Routine chef", "Log 100 meals from your routine", s => [s.routineLogs, 100], "food"],
  ["perfect", "🌈", "Perfect day", "Log every meal of your menu in one day", s => [s.perfectDays, 1], "food"],
  ["db5", "🗃️", "Collector", "Add 5 foods to My foods", s => [s.dbFoods, 5], "food"],
  ["db25", "🏛️", "Food library", "25 foods in My foods", s => [s.dbFoods, 25], "food"],
  ["bar10", "▮▯", "Scanner", "Scan 10 barcodes", s => [s.barcodes, 10], "food"],
  ["lab5", "🔍", "Label reader", "Read 5 nutrition labels", s => [s.labels, 5], "food"],
  // health
  ["wa1", "💧", "Hydrated", "Hit your water goal", s => [s.waterDays, 1], "health"],
  ["wa7", "🌊", "Water week", "Water goal 7 days in a row", s => [s.waterRun, 7], "health"],
  ["stp1", "👟", "Step up", "Hit your step goal", s => [s.stepDays, 1], "health"],
  ["stp7", "🚶", "Walker", "Step goal 7 days in a row", s => [s.stepRun, 7], "health"],
  ["stp20", "🏃", "Big walk", "20,000 steps in a day", s => [s.stepMax, 20000], "health"],
  ["act10", "⚡", "Mover", "Hit your active-calories goal on 10 days", s => [s.activeDays, 10], "health"],
  ["slp7", "😴", "Well rested", "7 nights of 7½ h+ sleep", s => [s.sleep8, 7], "health"],
  ["wt10", "⚖️", "On the scale", "Log your weight 10 times", s => [s.weighIns, 10], "health"],
  ["ms1", "📏", "Measured", "Log body measurements", s => [s.measures, 1], "health"],
  // specials
  ["early", "🌅", "Early bird", "Start a workout before 8 am", s => [s.early ? 1 : 0, 1], "fun"],
  ["late", "🦉", "Night owl", "Start a workout after 9 pm", s => [s.late ? 1 : 0, 1], "fun"],
  ["share1", "📸", "Show-off", "Share a workout card", s => [s.shares, 1], "fun"],
  ["focus5", "🧘", "In the zone", "Use focus mode in 5 workouts", s => [s.focus, 5], "fun"],
  ["scan1", "🤖", "AI chef", "Scan a meal with a photo", s => [s.scans, 1], "fun"],
  ["b10", "🎖️", "Badge hunter", "Unlock 10 badges", s => [s.badges, 10], "fun"],
  ["b30", "🏅", "Badge master", "Unlock 30 badges", s => [s.badges, 30], "fun"],
];
const bump = k => { const C = S.counters = S.counters || {}; C[k] = (C[k] || 0) + 1; save(); };
function checkBadges() {
  const have = new Set(S.badges || []), fresh = [], at = S.badgeAt = S.badgeAt || {};
  for (let pass = 0; pass < 2; pass++) { const st = statsAll(); st.badges = have.size; BADGES.forEach(([id, , , , f]) => { if (have.has(id)) return; const [v, goal] = f(st); if (v >= goal) { have.add(id); fresh.push(id); at[id] = Date.now(); } }); }
  if (fresh.length) { S.badges = [...have]; save(); }
  return fresh;
}
const PLEVELS = ["Rookie", "Regular", "Athlete", "Grinder", "Beast", "Machine", "Titan", "Legend", "Champion", "Warlord", "Dragonlord", "Immortal", "God mode"];
const RANK_AT = [0, 8, 16, 24, 32, 40, 48, 56, 58, 61, 64, 67, 70]; // badges needed for each level
function levelInfo() { const n = (S.badges || []).length, lv = RANK_AT.filter(x => n >= x).length - 1; return { lv: lv + 1, name: PLEVELS[lv], into: n - RANK_AT[lv], per: (RANK_AT[lv + 1] || BADGES.length) - RANK_AT[lv], n }; }
// the armour worn: your highest rank, unless you picked an earlier one
const rankTop = () => levelInfo().lv - 1;
const wornArmor = () => { const w = S.settings.armor; return w == null ? rankTop() : Math.min(w, rankTop()); };
const rankRedraw = () => { const x = $(".rkrow"), left = x ? x.scrollLeft : 0; rerender(); const y = $(".rkrow"); if (y) y.scrollLeft = left; };
const helmet = () => `<svg class="helmet" viewBox="${ARMORS[wornArmor()].gear ? "116 -40 148 148" : "138 6 104 104"}" aria-hidden="true">${armorImage(wornArmor(), "front")}</svg>`;
let rankSel = null, rankSide = "front";
function rankStage() {
  const top = rankTop(), worn = wornArmor(), n = rankSel ?? worn, need = RANK_AT[n] - levelInfo().n;
  const act = n > top ? `<div class="rkneed">${need} more badge${need === 1 ? "" : "s"}</div>` : n !== worn ? `<button class="btn small" data-a="rankWear" data-n="${n}">Wear</button>` : `<div class="rkneed">Wearing</div>`;
  return `<button class="rkfig ${ARMORS[n].gear ? "wide" : ""} ${n > top ? "locked" : ""}" data-a="rankTurn" aria-label="Turn the mannequin around"><svg class="${n > top ? "" : "alive"}" viewBox="${armorView(n)}" aria-hidden="true">${gearBehind(n)}${armorImage(n, rankSide)}${aliveSVG(n, rankSide)}</svg></button><div class="rkname">${PLEVELS[n]} · ${ARMORS[n].name}</div>${act}`;
}
const rankRow = () => { const top = rankTop(), worn = wornArmor(), n = rankSel ?? worn; return `<div class="rkrow">${PLEVELS.map((nm, i) => `<button class="rk ${i === n ? "on" : ""} ${i > top ? "locked" : ""}" data-a="rankPick" data-n="${i}"><svg class="${ARMORS[i].gear ? "wide" : ""}" viewBox="${armorView(i)}" aria-hidden="true">${armorImage(i, "front", 1)}</svg><b>${nm}</b><small>${i > top ? `🔒 ${RANK_AT[i]}` : i === worn ? "✓" : "Unlocked"}</small></button>`).join("")}</div>`; };
// a new rank: say so once, with the new armour
function rankCheck() {
  const lv = levelInfo().lv; if (S.rankSeen == null) { S.rankSeen = lv; save(); return; }
  if (lv <= S.rankSeen || $(".fin") || S.active) return; const from = S.settings.armor == null ? S.rankSeen - 1 : Math.min(S.settings.armor, S.rankSeen - 1);
  S.rankSeen = lv; delete S.settings.armor; rankSel = null; rankSide = "front"; save(); rerender(); rankShow(from, lv - 1);
}
SCR.profile = () => {
  const st = statsAll(), have = new Set(S.badges || []), L = levelInfo(), name = (S.settings.name || "You").trim();
  let h = nav("Profile", { back: "Back" });
  h += `<div class="profhead"><div class="rkstage">${rankStage()}</div><div class="pname" data-a="setName">${esc(name)}</div><div class="plevel">Level ${L.lv} · ${L.name}</div><div class="pbar"><i style="width:${Math.min(100, Math.round(L.into / L.per * 100))}%"></i></div><div class="psub">${have.size} of ${BADGES.length} badges${L.lv < PLEVELS.length ? ` · ${L.per - L.into} more to ${PLEVELS[L.lv]}` : ""}</div></div>`;
  h += `<div class="sechead"><span>Ranks</span></div>${rankRow()}`;
  h += `<div class="sec grid2">${[["🏋️", st.n, "workouts"], ["🧱", st.totalKg >= 1000 ? r1(st.totalKg / 1000) + " t" : fmtN(st.totalKg) + " kg", "lifted"], ["🍽️", st.foodDays, "days of food logged"], ["📅", st.streak, "week streak (best)"]].map(([i, v, l]) => `<div class="tile"><div class="tl">${i}</div><div><div class="tv">${v}</div><div class="ts">${l}</div></div></div>`).join("")}</div>`;
  const recent = [...have].sort((a, b) => (S.badgeAt?.[b] || 0) - (S.badgeAt?.[a] || 0)).slice(0, 6);
  if (recent.length) h += `<div class="sechead"><span>Latest</span></div><div class="sec"><div class="latest">${recent.map(id => { const b = BADGES.find(x => x[0] === id); return b ? `<div class="lb"><span>${b[1]}</span><small>${esc(b[2])}</small></div>` : ""; }).join("")}</div></div>`;
  BADGE_CATS.forEach(([c, label]) => {
    const list = BADGES.filter(b => b[5] === c), got = list.filter(b => have.has(b[0])).length;
    h += `<div class="sechead"><span>${label}</span><span>${got}/${list.length}</span></div><div class="sec badgegrid">${list.map(([id, ic, nm, desc, f]) => { const [v, goal] = f(st), on = have.has(id), pc = Math.min(1, v / goal); return `<div class="badge2 ${on ? "on" : ""}" data-a="badgeInfo" data-id="${id}"><div class="bi">${ic}</div><div class="bn">${esc(nm)}</div><div class="bd">${esc(desc)}</div>${on ? `<div class="bdone">✓ ${S.badgeAt?.[id] ? new Date(S.badgeAt[id]).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "unlocked"}</div>` : `<div class="bp"><i style="width:${Math.round(pc * 100)}%"></i></div>`}</div>`; }).join("")}</div>`;
  });
  h += `<div class="sec"><div class="secfoot center">Counting since ${S.settings.badgeSince ? new Date(S.settings.badgeSince).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "the start"} · your imported history doesn't count.</div></div>`;
  return h;
};
SCR.badges = SCR.profile;
function celebrate(fresh, extra) {
  if (!fresh.length && !extra) return;
  confetti();
  if (fresh.length) { const b = BADGES.find(x => x[0] === fresh[0]); setTimeout(() => alertBox({ title: `${b[1]} Badge unlocked`, msg: `<b>${esc(b[2])}</b> — ${esc(b[3])}${fresh.length > 1 ? `<br>+${fresh.length - 1} more` : ""}` }).then(rankCheck), 500); }
}
function confetti() {
  if (!motionOK("party")) return;
  const c = document.createElement("canvas"); c.className = "confetti"; c.width = innerWidth * 2; c.height = innerHeight * 2; document.body.appendChild(c);
  const x = c.getContext("2d"), cols = ["#ff2d55", "#ff9500", "#ffcc00", "#34c759", "#007aff", "#af52de"];
  const P = Array.from({ length: 150 }, () => ({ x: c.width / 2 + (Math.random() - .5) * 200, y: c.height * .35, vx: (Math.random() - .5) * 26, vy: -Math.random() * 26 - 8, s: 8 + Math.random() * 10, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now();
  (function f(t) { const dt = t - t0; x.clearRect(0, 0, c.width, c.height); P.forEach(p => { p.vy += .7; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.globalAlpha = Math.max(0, 1 - dt / 2600); x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); if (dt < 2600) requestAnimationFrame(f); else c.remove(); })(t0);
}

/* ============ share card ============ */
function roundRect(x, X, Y, W, H, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }
// Post (4:5) or Instagram story (9:16), coloured with your accent
function workoutCard(w, fmt = "post") {
  const H = fmt === "story" ? 1920 : 1350, c = document.createElement("canvas"); c.width = 1080; c.height = H; const x = c.getContext("2d");
  const ac = tabAccent("gym"), accent = ac[2];
  const g = x.createLinearGradient(0, 0, 1080, H); g.addColorStop(0, "#111114"); g.addColorStop(.6, "#1d1d24"); g.addColorStop(1, accent); x.fillStyle = g; x.fillRect(0, 0, 1080, H);
  const glow = x.createRadialGradient(980, 120, 20, 980, 120, 700); glow.addColorStop(0, accent + "66"); glow.addColorStop(1, "transparent"); x.fillStyle = glow; x.fillRect(0, 0, 1080, H);
  const F = (sz, wt = 700) => `${wt} ${sz}px -apple-system, "SF Pro Display", "Helvetica Neue", Arial, sans-serif`;
  const top = fmt === "story" ? 220 : 110; // keep clear of Instagram's top bar on stories
  x.fillStyle = accent; x.font = F(34, 800); x.fillText("COACH", 80, top);
  x.fillStyle = "#fff"; x.font = F(92); x.fillText(w.name.slice(0, 18), 80, top + 120);
  const d = parseKey(w.date); x.fillStyle = "rgba(255,255,255,.7)"; x.font = F(40, 500); x.fillText(`${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} · ${hhmm(w.start)}`, 80, top + 185);
  const sets = w.exercises.reduce((n, e) => n + e.sets.filter(s => !s.wu).length, 0);
  const stats = [[Math.round((w.end - w.start) / 60000), "min"], [fmtN(wVol(w)), "kg lifted"], [sets, "sets"]];
  let y = top + 240;
  stats.forEach(([v, l], i) => { const X = 80 + i * 320; x.fillStyle = "rgba(255,255,255,.09)"; roundRect(x, X, y, 290, 190, 32); x.fill(); x.fillStyle = "#fff"; x.font = F(76); x.fillText(String(v), X + 32, y + 105); x.fillStyle = "rgba(255,255,255,.7)"; x.font = F(32, 500); x.fillText(l, X + 32, y + 155); });
  y += 240;
  if (w.prs) { x.fillStyle = "#ffd60a"; roundRect(x, 80, y, 920, 96, 48); x.fill(); x.fillStyle = "#1c1c1e"; x.font = F(40, 800); x.fillText(`🏆  ${w.prs} new personal record${w.prs > 1 ? "s" : ""}`, 120, y + 63); y += 140; } else y += 20;
  x.font = F(30, 700); x.fillStyle = "rgba(255,255,255,.55)"; x.fillText("BEST SETS", 80, y + 20); y += 30;
  const maxRows = fmt === "story" ? 8 : (w.prs ? 4 : 5);
  const list = w.exercises.filter(e => e.sets.some(s => !s.wu && +s.r > 0));
  list.slice(0, maxRows).forEach(e => { const ws = e.sets.filter(s => !s.wu && s.t !== "drop" && +s.r > 0); if (!ws.length) return; const b = ws.reduce((a, s) => s.w * (1 + s.r / 30) > a.w * (1 + a.r / 30) ? s : a, ws[0]); y += 86; x.fillStyle = "#fff"; x.font = F(44, 600); x.fillText(EX(e.exId).name.slice(0, 24), 80, y); x.textAlign = "right"; x.fillStyle = "#fff"; x.font = F(44, 800); x.fillText(`${fmtKg(b.w)} × ${b.r}`, 1000, y); x.textAlign = "left"; x.fillStyle = "rgba(255,255,255,.08)"; x.fillRect(80, y + 30, 920, 2); });
  if (list.length > maxRows) { y += 80; x.fillStyle = "rgba(255,255,255,.6)"; x.font = F(34, 500); x.fillText(`+ ${list.length - maxRows} more exercises`, 80, y); }
  x.fillStyle = "rgba(255,255,255,.55)"; x.font = F(30, 500); x.fillText("Tracked with Coach 💪", 80, H - (fmt === "story" ? 230 : 70));
  return c;
}
function shareSheet(w) {
  const st = { fmt: S.settings.cardFmt || "story" };
  const canShare = !!(navigator.canShare && navigator.share);
  const sh = openSheet(me => { me.canvas = workoutCard(w, st.fmt); const url = me.canvas.toDataURL("image/png"); return `<div class="grab"></div><div class="sheethead"><span style="width:60px"></span><div class="ttl">Workout card</div><button class="navbtn bold" data-a="closeSheet">Done</button></div>
    <div class="seg">${[["story", "Story 9:16"], ["post", "Post 4:5"]].map(([k, l]) => `<button class="${st.fmt === k ? "on" : ""}" data-a="cardFmt" data-k="${k}">${l}</button>`).join("")}</div>
    <div class="sec" style="display:flex;justify-content:center"><img src="${url}" alt="Workout summary card" style="width:${st.fmt === "story" ? "72%" : "100%"};border-radius:16px;display:block;box-shadow:0 10px 30px rgba(0,0,0,.3)"></div>${canShare ? `<div class="sec"><button class="btn" data-a="shareCard">Share to Instagram, Messages…</button></div>` : ""}<div class="secfoot center">${canShare ? "Or p" : "P"}ress and hold the picture to save it to Photos. Colours follow your accent colour.</div>`; });
  sh.w = w; sh.st = st;
}

/* ============ GitHub Gist backup ============ */
// one Gist write at a time; GitHub answers 409 when two edits overlap, so wait and retry
let gistChain = Promise.resolve();
function gistWrite(id, tok, body) {
  const run = async () => {
    for (let i = 0; i < 4; i++) {
      const r = await fetch("https://api.github.com/gists/" + encodeURIComponent(id), { method: "PATCH", headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (r.status !== 409 && r.status !== 502) return r;
      await new Promise(res => setTimeout(res, [1500, 4000, 8000, 0][i]));
    }
    return { ok: false, status: 409 };
  };
  const p = gistChain.then(run, run); gistChain = p.catch(() => { }); return p;
}
async function backupGist(manual) {
  const id = (S.settings.gistId || "").trim(), tok = (secrets().gistToken || "").trim();
  if (!id || !tok) { if (manual) alertBox({ title: "Gist not set up", msg: "Backups use the same Gist as your watch data, plus a token with the gist permission. Add both under Watch sync first." }); return false; }
  try {
    const data = JSON.stringify({ ...S, active: null });
    const r = await gistWrite(id, tok, { files: { "coach-backup.json": { content: data } } });
    if (!r.ok) throw new Error("GitHub said " + r.status);
    S.settings.lastBackup = Date.now(); delete S.settings.backupErr; save(); if (manual) toast("Backed up to GitHub ☁️"); refreshSync(); if (tab === "sum") rerender(); return true;
  } catch (e) { S.settings.backupErr = { at: Date.now(), msg: String(e.message || e) }; save(); refreshSync(); if (manual) alertBox({ title: "Backup failed", msg: esc(e.message) + ". Check your Gist ID and token (it needs the gist permission)." }); return false; }
}
function autoBackup() { if (S.settings.autoBackup && Date.now() - (S.settings.lastBackup || 0) > 6 * 3600e3) backupGist(false); }
/* ============ Home Screen widget ============ */
// The widget can't read this phone's storage, so today's totals (and nothing else) go to a small Gist of their own.
function widgetData() {
  const t = dkey(), d = dayData(t), g = S.settings, pw = planWeek(), days = n => Array.from({ length: 7 }, (_, i) => addDays(t, n + i));
  let wk = { s: "none" };
  if (S.active) { const ex = S.active.exercises; wk = { s: "live", n: S.active.name, a: ex.filter(e => e.sets.some(x => !x.wu) && e.sets.every(x => x.wu || x.done)).length, b: ex.length }; }
  else if (pw.todayW.length) { const w = pw.todayW[pw.todayW.length - 1]; wk = { s: "done", n: w.name, m: Math.round((w.end - w.start) / 60000) }; }
  return {
    v: 1, day: t, wk, next: pw.next ? pw.next.name : "", nextN: pw.next ? pw.next.items.length : 0, week: [pw.nDone, pw.slots.length], train: pw.slots.map(x => x.wd),
    first: pw.slots.length ? pw.slots[0].r.name : "", kcal: Math.round(d.food.kcal), protein: Math.round(d.food.p || 0), proteinGoal: g.proteinGoal, steps: d.steps == null ? null : Math.round(d.steps), stepGoal: g.stepGoal,
    goals: Object.fromEntries(days(0).map(k => [k, goalsFor(k).kcal])), hist: days(-6).map(k => { const x = dayData(k); return [k, Math.round(x.food.kcal), x.steps == null ? null : Math.round(x.steps)]; }),
  };
}
function widgetQueue() { if (!S.settings.widgetGist) return; clearTimeout(wgTimer); wgTimer = setTimeout(() => widgetPush(false), 5000); }
async function widgetPush(leaving) {
  clearTimeout(wgTimer);
  const id = S.settings.widgetGist, tok = (secrets().gistToken || "").trim(); if (!id || !tok) return;
  let now; try { now = widgetData(); } catch (e) { return; }
  const key = JSON.stringify(now); if (key === wgLast) return; wgLast = key;
  try {
    const r = await fetch("https://api.github.com/gists/" + encodeURIComponent(id), { method: "PATCH", keepalive: !!leaving, headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ files: { "coach-widget.json": { content: JSON.stringify({ ...now, at: Date.now() }) } } }) });
    if (!r.ok) wgLast = "";
  } catch (e) { wgLast = ""; }
}
document.addEventListener("visibilitychange", () => { if (document.hidden) widgetPush(true); else widgetQueue(); });
function widgetSection() {
  const on = S.settings.widgetGist;
  return `<div class="sechead"><span>Home Screen widget</span></div><div class="sec"><div class="group">${on
    ? row({ t: "Copy widget link", s: "Paste it to Claude to connect the widget", a: "widgetCopy", cls: "link" }) + row({ t: "Turn off and delete the shared data", a: "widgetOff", cls: "link" })
    : row({ t: "Turn on widget data", a: "widgetOn", cls: "link" })}</div><div class="secfoot">Shares only your workout name and progress, calories, protein and steps (today and the last 7 days) in a separate unlisted Gist. Anyone who has the link can read it, so keep it to yourself. It updates while Coach is open.</div></div>`;
}

/* ============ offline ============ */
function registerSW() { try { if ("serviceWorker" in navigator && location.protocol === "https:" && /github\.io$/.test(location.hostname)) navigator.serviceWorker.register("sw.js").catch(() => { }); } catch (e) { } }

/* ============ weekly plan ============ */
/* Smart week: the plan sets the ORDER of this week's sessions. Whatever you've done since Monday is ticked off
   in order, and "next" is the first one still open — whatever day it is. Unfinished sessions stay until Sunday;
   on Monday the week starts again from the first planned routine. */
function planWeek() {
  const t = dkey(), d = new Date().getDay(), plan = S.plan || {};
  const monday = addDays(t, -((d + 6) % 7));
  const slots = [1, 2, 3, 4, 5, 6, 0].map(wd => ({ wd, r: S.routines.find(x => x.id === plan[wd]) })).filter(s => s.r);
  const done = S.workouts.filter(w => w.date >= monday && w.date <= t).sort((a, b) => a.start - b.start);
  const used = new Set();
  slots.forEach(s => {
    const w = done.find(w => !used.has(w.id) && (w.routineId === s.r.id || (!w.routineId && w.name === s.r.name)));
    if (w) { used.add(w.id); s.done = w; }
  });
  const next = slots.find(s => !s.done);
  const todayW = done.filter(w => w.date === t);
  const restToday = !plan[d] || !S.routines.some(x => x.id === plan[d]);
  return { slots, next: next && next.r, todayW, restToday, nDone: slots.filter(s => s.done).length };
}
SCR.plan = () => {
  let h = nav("Weekly plan", { back: "Workouts" }) + `<div class="large">Weekly plan</div><div class="subhead">Pick a routine for each training day. This sets the order of your week: if you miss a day, the Gym tab simply offers the next routine you haven't done yet, until Sunday. Every Monday it starts again from the first one.</div>`;
  h += `<div class="sec"><div class="group">${[1, 2, 3, 4, 5, 6, 0].map(d => { const r = S.routines.find(x => x.id === (S.plan || {})[d]); return row({ t: DAYNAMES[d], v: r ? esc(r.name) : `<span class="muted">Rest</span>`, a: "planDay", d: { day: d }, chev: 1 }); }).join("")}</div>${S.routines.length ? "" : `<div class="secfoot">Create a routine first — then you can plan it here.</div>`}</div>`;
  const n = Object.values(S.plan || {}).filter(id => S.routines.some(r => r.id === id)).length;
  if (n) h += `<div class="sechead"><span>Reminders</span></div><div class="sec"><div class="group">${row({ t: "Training time", tail: `<input type="time" class="inl" data-c="remTime" value="${esc(S.settings.remTime || "18:00")}" style="width:auto">` })}${row({ t: "Alert", tail: `<select class="inl" data-c="remBefore" style="width:auto;direction:ltr;text-align-last:right">${[[0, "At start"], [15, "15 min before"], [30, "30 min before"], [60, "1 hour before"], [120, "2 hours before"]].map(([v, l]) => `<option value="${v}" ${+(S.settings.remBefore ?? 30) === v ? "selected" : ""}>${l}</option>`).join("")}</select>` })}${row({ ico: "clock", bg: "var(--red)", t: "Add reminders to Calendar", s: `${n} weekly event${n > 1 ? "s" : ""} with an alert`, a: "remCal", chev: 1 })}</div><div class="secfoot">Adds a repeating event for each training day to your iPhone Calendar, so you get a lock-screen alert even when Coach is closed. If you change the plan, add them again (and delete the old ones in Calendar).</div></div>`;
  return h;
};
function weekChips() {
  if (S.active) return "";
  const { slots, next, nDone } = planWeek(); if (!slots.length) return "";
  return `<div class="sec"><div class="weekdots">${slots.map(s => `<span class="${s.done ? "done" : s.r === next ? "next" : ""}">${s.done ? IC.check : ""}${esc(s.r.name)}</span>`).join("")}</div><div class="secfoot" style="padding-top:6px">${nDone} of ${slots.length} done this week · resets Monday</div></div>`;
}
/* ============ next-session card with the mannequin (every skin) ============ */
// which armour plates an exercise lights up: [main muscles, helpers]
const isCardioEx = e => exKind(e) === "cardio" || e.muscle === "Cardio";
function exZones(e) {
  const n = (e.name || "").toLowerCase(), has = r => r.test(n);
  if (isCardioEx(e)) return [[], []];
  switch (e.muscle) {
    case "Chest": return [["chest"], has(/push.?up/) ? ["delts-front", "triceps", "abs"] : has(/fly|flye|crossover|pec deck|butterfly/) ? ["delts-front"] : ["delts-front", "triceps"]];
    case "Back":
      if (has(/shrug/)) return [["traps"], ["upper-back", "forearms"]];
      if (has(/deadlift|rack pull|good morning/)) return [["erectors", "upper-back"], ["traps", "lats", "glutes", "hamstrings", "quads", "forearms"]];
      if (has(/extension|hyper|superman/)) return [["erectors"], ["glutes", "hamstrings"]];
      if (has(/row/)) return [["upper-back", "lats", "traps"], ["biceps", "delts-rear", "forearms"]];
      return [["lats", "upper-back"], has(/pullover|straight.?arm/) ? ["triceps", "chest"] : ["traps", "biceps", "delts-rear", "forearms"]];
    case "Shoulders":
      if (has(/rear|reverse|face pull/)) return [["delts-rear"], ["upper-back", "traps"]];
      if (has(/upright/)) return [["delts-side"], ["delts-front", "traps", "biceps", "forearms"]];
      if (has(/lateral|side raise/)) return [["delts-side"], ["delts-front", "traps"]];
      if (has(/shrug/)) return [["traps"], []];
      if (has(/front raise/)) return [["delts-front"], ["delts-side"]];
      return [["delts-front", "delts-side"], ["triceps", "traps"]];
    case "Biceps": return [["biceps"], ["forearms"]];
    case "Triceps": return [["triceps"], has(/dip|close.?grip/) ? ["chest", "delts-front"] : []];
    case "Forearms": return [["forearms"], []];
    case "Core": return has(/twist|oblique|side|rotation|woodchop/) ? [["obliques", "abs"], []] : [["abs"], ["obliques"]];
    case "Glutes": return has(/abduct/) ? [["glutes", "abductors"], []] : [["glutes"], has(/thrust|bridge/) ? ["hamstrings", "quads"] : ["hamstrings"]];
    case "Legs":
      if (has(/calf|calves/)) return [["calves"], []];
      if (has(/adduct/)) return [["adductors"], []];
      if (has(/abduct/)) return [["abductors", "glutes"], []];
      if (has(/leg curl|nordic/)) return [["hamstrings"], ["calves"]];
      if (has(/hamstring|romanian|rdl|stiff|good morning/)) return [["hamstrings"], ["glutes", "erectors", "forearms"]];
      if (has(/extension/)) return [["quads"], []];
      return [["quads"], ["glutes", "hamstrings", "adductors", ...(has(/squat|lunge/) && !has(/hack/) ? ["erectors"] : [])]];
  }
  return [["chest", "lats", "quads"], ["glutes", "hamstrings", "abs", "delts-front", "delts-rear"]];
}
// where each plate is best seen; the ones not listed look the same from both sides
const ZONE_SIDE = { chest: "front", "delts-front": "front", biceps: "front", serratus: "front", abs: "front", obliques: "front", quads: "front", adductors: "front", shins: "front",
  lats: "back", "upper-back": "back", traps: "back", erectors: "back", "delts-rear": "back", triceps: "back", glutes: "back", hamstrings: "back", calves: "back", abductors: "back" };
const ZONE_REGION = z => /quads|hamstrings|calves|shins|ductors|glutes/.test(z) ? "lower" : /^(abs|obliques)$/.test(z) ? "core" : "upper";
const zoneBox = (side, z) => { const n = (ANATOMY[side].parts[z].match(/-?[\d.]+/g) || []).map(Number), x = n.filter((_, i) => !(i % 2)), y = n.filter((_, i) => i % 2); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
// side to show, plates to colour and how far to zoom in, for a list of exercises
function figureFor(items, flip, tight) { // tight: close-up for one exercise
  const main = {}, help = new Set();
  items.forEach(id => { const [a, b] = exZones(EX(id)), n = P(id).sets || 1; a.forEach(z => main[z] = (main[z] || 0) + n / a.length); b.forEach(z => help.add(z)); });
  const zs = Object.keys(main); if (!zs.length) return null;
  const sum = f => zs.filter(f).reduce((n, z) => n + main[z], 0), total = sum(() => true);
  let side = sum(z => ZONE_SIDE[z] === "back") > sum(z => ZONE_SIDE[z] === "front") ? "back" : "front";
  if (flip) side = side === "back" ? "front" : "back";
  // zoom on the body regions that matter today: a stray calf raise doesn't pull the camera off an upper-body day
  const share = {}; zs.forEach(z => share[ZONE_REGION(z)] = (share[ZONE_REGION(z)] || 0) + main[z] / total);
  const top = Math.max(...Object.values(share)), keep = zs.filter(z => share[ZONE_REGION(z)] >= Math.min(top, .25));
  const parts = ANATOMY[side].parts, seen = keep.filter(z => parts[z]);
  const boxes = (seen.length ? seen : keep).map(z => zoneBox(parts[z] ? side : side === "back" ? "front" : "back", z));
  let y0 = Math.min(...boxes.map(b => b[1])) - 26, y1 = Math.max(...boxes.map(b => b[3])) + 26;
  const x0 = Math.min(...boxes.map(b => b[0])) - 14;
  const head = keep.some(z => ZONE_REGION(z) === "upper") && y0 < 200 && !tight; if (head) y0 = 4; // shoulders in view: show the helmet too
  if (y1 > 600) y1 = 740;
  const minH = tight ? 190 : 215; if (y1 - y0 < minH) { const c = (y0 + y1) / 2; y0 = c - minH / 2; y1 = c + minH / 2; }
  const h = y1 - y0, w = Math.max(h * (tight ? 1.3 : .86), Math.min(380, 2 * (190 - x0)));
  return { side, main, help, head, view: [190 - w / 2, y0, w, h].map(v => +v.toFixed(1)).join(" ") };
}
function mannequin(f) {
  const parts = ANATOMY[f.side].parts;
  const paint = Object.keys(parts).map(z => { const c = f.main[z] ? "m" : f.help.has(z) ? "h" : ""; return c ? `<path class="${c}" d="${parts[z]}"/>` : ""; }).join("");
  const n = wornArmor(); // on a rank armour the colour is a see-through layer, so the armour stays visible on trained muscles too
  return `<svg class="${f.head ? "head" : ""} ${n ? "worn" : ""} ${ARMORS[n].gear ? "geared" : ""} alive arm${n}" viewBox="${f.view}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${armorImage(n, f.side)}${paint}${aliveSVG(n, f.side)}</svg>`;
}
/* the mannequin during a workout: zoomed on the exercise you're on, its muscles fill up from the bottom with every set */
let nowWas = {};
function nowEx() { // which exercise it shows: the one just finished stays (full) until its rest is over
  const a = S.active; if (!a) return null; const li = a.exercises.findIndex(x => x.exId === a.lastEx), n = nextUp();
  const ei = rest && li >= 0 && a.exercises[li].sets.every(s => s.done) ? li : n ? n.ei : -1; if (ei < 0) return null;
  const ae = a.exercises[ei], w = ae.sets.filter(isW), f = figureFor([ae.exId], false, true); if (!f || !w.length) return null;
  return { ei, ae, f, done: w.filter(s => s.done).length, all: w.length, wu: ae.sets.some(s => s.wu && !s.done) && !w.some(s => s.done) };
}
function nowFig(x) {
  const parts = ANATOMY[x.f.side].parts, n = wornArmor(), id = "nf" + uid(), main = Object.keys(parts).filter(z => x.f.main[z]), boxes = main.map(z => zoneBox(x.f.side, z));
  const y0 = Math.min(...boxes.map(b => b[1])) - 2, y1 = Math.max(...boxes.map(b => b[3])) + 2, top = p => +(y1 - p * (y1 - y0)).toFixed(1), p = x.done / x.all;
  const was = nowWas.id === x.ae.exId ? nowWas.p : p, move = was !== p && motionOK("set"); nowWas = { id: x.ae.exId, p };
  const ds = main.map(z => `<path class="m" d="${parts[z]}"/>`).join(""), help = Object.keys(parts).filter(z => !x.f.main[z] && x.f.help.has(z)).map(z => `<path class="h" d="${parts[z]}"/>`).join("");
  return `<svg class="${x.f.head ? "head" : ""} ${n ? "worn" : ""} ${ARMORS[n].gear ? "geared" : ""} alive arm${n}" viewBox="${x.f.view}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${armorImage(n, x.f.side)}<g class="faint">${help}${ds}</g><clipPath id="${id}"><rect x="0" width="380" height="744" y="${top(p)}">${move ? `<animate attributeName="y" from="${top(was)}" to="${top(p)}" dur="0.7s" calcMode="spline" keyTimes="0;1" keySplines=".2 .8 .2 1"/>` : ""}</rect></clipPath><g clip-path="url(#${id})">${ds}</g></svg>`;
}
const nowText = x => x.done >= x.all ? "Done ✓" : x.wu ? "Warm-up" : `Set ${x.done + 1} of ${x.all}`;
const nowCard = x => `<div class="nowc"><div class="nowt"><b>${nowText(x)}</b><span>${esc(EX(x.ae.exId).muscle)}</span></div><div class="hfig">${nowFig(x)}</div></div>`;
let heroFlip = "";
const heroOn = () => !S.active && !layHidden("gym", "plancard") && !!planWeek().next;
function heroNote() {
  if (layHidden("gym", "readiness")) return "";
  const k = dkey(), box = (t, b) => `<div class="hnote"><span>${t}</span><div>${b}</div></div>`;
  if (S.lightDay === k) return box("Lighter day on: weights about 10% lower.", `<button class="ghost" data-a="lightOff">Train normally</button>`);
  const r = readiness(); if (!r || !r.low || S.readyOk === k || S.workouts.some(w => w.date === k)) return "";
  return box(`${esc(r.why.join(" and ").replace(/^./, c => c.toUpperCase()))}. About 10% lighter still counts.`, `<button data-a="lightOn">Go lighter</button><button class="ghost" data-a="readyOk">I feel fine</button>`);
}
function heroCard({ next, todayW, restToday }) {
  const f = figureFor(next.items, heroFlip === next.id), mins = estMin(next), sets = {};
  next.items.forEach(id => { const e = EX(id); if (!isCardioEx(e)) sets[e.muscle] = (sets[e.muscle] || 0) + (P(id).sets || 1); });
  const mus = Object.entries(sets).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]).join(", "), n = next.items.length;
  const kick = todayW.length ? "Done today ✓ · next" : restToday ? "Rest day · next" : "Next workout";
  return `<div class="sec"><div class="hero"><div class="htop"><div class="htxt"><div class="hkick">${kick}</div><div class="hname">${esc(next.name)}</div>
    <div class="hmeta">${n} exercise${n === 1 ? "" : "s"} · ~${mins} min${todayW.length ? "" : `<br>Done around ${hhmm(Date.now() + mins * 60000)}`}${mus ? `<br>${esc(mus.charAt(0) + mus.slice(1).toLowerCase())}` : ""}</div></div>
    ${f ? `<button class="hfig" data-a="heroFlip" data-id="${next.id}" aria-label="Turn the mannequin around, showing the ${f.side}">${mannequin(f)}</button>` : ""}</div>
    ${heroNote()}${todayW.length ? "" : `<button class="btn" data-a="startRoutine" data-id="${next.id}">${IC.play}Start workout</button>`}
    <button class="hlink" data-a="openRoutine" data-id="${next.id}">View exercises</button></div></div>`;
}
function planCard() {
  if (S.active) return "";
  const { slots, next, todayW, restToday } = planWeek(); if (!slots.length) return "";
  if (heroOn()) return heroCard({ next, todayW, restToday });
  if (next) return "";
  return `<div class="sec"><div class="coach green"><span class="cicon">${IC.check}</span><div class="cbody"><b>Week complete ✓</b><br>All ${slots.length} sessions done. Rest up — Monday starts again with ${esc(slots[0].r.name)}.</div></div></div>`;
}
const dueUps = r => r.items.filter(id => S.prog[id] && S.prog[id].ready).length;

/* ============ supersets ============ */
const SS_COLORS = ["#ff9500", "#af52de", "#30b0c7", "#ff2d55", "#34c759"];
function ssInfo(L, i) {
  const g = L[i].ss; if (!g) return null;
  const members = L.map((x, j) => x.ss === g ? j : -1).filter(j => j >= 0);
  const groups = [...new Set(L.map(x => x.ss).filter(Boolean))];
  const gi = groups.indexOf(g);
  return { members, last: members[members.length - 1] === i, color: SS_COLORS[gi % SS_COLORS.length], label: "Superset " + "ABCDE"[gi % 5] };
}

/* ============ swap exercise ============ */
// Replace an exercise during a workout: search everything, or let the AI find it from a name or a photo of the machine.
// The new exercise is added to your library, gets a starting weight estimated from the old one, and can replace it in your plan.
const EQUIPS = ["Barbell", "Dumbbell", "Machine", "Cable", "Bodyweight", "EZ Bar", "Kettlebell", "Bands", "Other"];
// movement patterns: what can stand in for what when a machine is busy
const PATTERNS = [
  ["fly", /fly|flye|crossover|pec deck|butterfly/], ["incline", /incline/], ["dip", /dip/], ["pushup", /push[- ]?up/],
  ["hpress", /bench press|chest press|floor press|press machine|smith.*press(?!.*(shoulder|overhead))/], ["vpress", /overhead|shoulder press|military|arnold|push press/],
  ["lateral", /lateral raise|side raise|upright row/], ["rear", /rear delt|reverse fly|face pull/], ["front", /front raise/],
  ["pulldown", /pull[- ]?down|pull[- ]?up|chin[- ]?up|lat /], ["row", /row/], ["pullover", /pullover|straight[- ]arm/], ["shrug", /shrug/],
  ["curl", /curl(?!.*leg)(?!.*hamstring)/], ["tri", /pushdown|push[- ]down|tricep|skull|french press|kickback(?!.*glute)|close[- ]grip (bench|press)/],
  ["squat", /squat|leg press|hack/], ["lunge", /lunge|split squat|step[- ]up/], ["hinge", /deadlift|rdl|good morning|back extension|hyperextension/],
  ["hipthrust", /hip thrust|glute bridge/], ["abduct", /abduct|glute kickback|kickback.*glute/], ["adduct", /adduct/],
  ["legcurl", /leg curl|hamstring curl|nordic/], ["legext", /leg extension/], ["calf", /calf/],
  ["crunch", /crunch|sit[- ]?up|ab |abs|leg raise|knee raise|plank|rollout|wood ?chop|russian/],
];
const patOf = e => { const n = (e.name || "").toLowerCase(); const hits = PATTERNS.filter(([, re]) => re.test(n)).map(([k]) => k); return hits.length ? hits : ["other"]; };
function swapScore(cur, e) {
  const a = patOf(cur), b = patOf(e); let sc = 0;
  if (a.some(x => x !== "other" && b.includes(x)) && e.muscle === cur.muscle && a.includes("rear") === b.includes("rear")) sc += 3;
  if (a.includes("incline") !== b.includes("incline") && (a.includes("hpress") || a.includes("fly"))) sc -= 1;
  if (e.muscle === cur.muscle) sc += 1;
  if (e.equipment !== cur.equipment) sc += .5; // the busy machine probably isn't free either
  if (S.prog[e.id] && S.prog[e.id].weight != null) sc += 1; // you already know it
  if (e.custom) sc += .5;
  return sc;
}
function swapWhy(cur, e) { const eq = e.equipment === cur.equipment ? "same equipment" : `${cur.equipment.toLowerCase()} → ${e.equipment.toLowerCase()}`; return S.prog[e.id] && S.prog[e.id].weight != null ? `you've done it · ${eq}` : eq; }
function swapSheet(i) {
  const cur = EX(S.active.exercises[i].exId);
  const st = { q: "", busy: "", err: "" };
  const list = () => {
    const q = norm(st.q);
    const rowOf = (e, why) => `<button class="row ind" data-a="swapPick" data-id="${esc(e.id)}">${thumb(e)}<div class="grow"><div class="t ell">${esc(e.name)}</div><div class="s">${why ? esc(why) : esc(e.equipment)}${S.prog[e.id] && S.prog[e.id].weight != null ? ` · last ${fmtKg(S.prog[e.id].weight)} kg` : ""}</div></div>${IC.chev}</button>`;
    const ai = st.q.trim() ? row({ t: `✨ Find “${esc(st.q.trim())}” with AI`, s: "Not in the list? The AI looks it up and adds it to your machines", a: "swapAiName", cls: "link" }) : "";
    if (q) {
      const all = [...LIB.values()].filter(e => e.id !== cur.id && norm(e.name + " " + e.equipment + " " + e.muscle).includes(q)).sort((a, b) => swapScore(cur, b) - swapScore(cur, a));
      return `<div class="sec"><div class="group">${all.slice(0, 60).map(e => rowOf(e, e.muscle)).join("") || `<div class="empty">Nothing found in your exercises.</div>`}${ai}</div></div>`;
    }
    const ranked = [...LIB.values()].filter(e => e.id !== cur.id).map(e => ({ e, sc: swapScore(cur, e) })).filter(x => x.sc >= 3).sort((a, b) => b.sc - a.sc);
    const sug = ranked.slice(0, 6), rest = [...LIB.values()].filter(e => e.id !== cur.id && e.muscle === cur.muscle && !sug.some(x => x.e === e)).sort((a, b) => swapScore(cur, b) - swapScore(cur, a));
    const ideas = (st.ideas || []).map((x, k) => sug.some(y => norm(y.e.name) === norm(x.name)) ? "" : `<button class="row ind" data-a="swapIdea" data-k="${k}"><div class="grow"><div class="t ell">✨ ${esc(x.name)}</div><div class="s">${esc(x.why || x.equipment || "")}</div></div>${IC.chev}</button>`).join("");
    return `<div class="sechead"><span>Suggested — same movement</span></div><div class="sec"><div class="group">${sug.map(x => rowOf(x.e, swapWhy(cur, x.e))).join("")}${ideas}${st.ideas ? "" : row({ t: st.thinking ? "Asking the coach…" : "✨ More ideas from the AI coach", s: st.thinking ? "" : "Other machines and exercises that do the same job", a: st.thinking ? "" : "swapIdeas", cls: "link" })}</div><div class="secfoot">Works the same muscles the same way, so you keep your progress.</div></div>`
      + `<div class="sechead"><span>Other ${esc(cur.muscle.toLowerCase())} exercises</span></div><div class="sec"><div class="group">${rest.slice(0, 40).map(e => rowOf(e)).join("") || `<div class="empty">None in your list.</div>`}</div></div>`;
  };

  const sh = openSheet(() => `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="closeSheet">Cancel</button><div class="ttl">Replace exercise</div><span style="width:60px"></span></div>
   <div class="px muted mb16" style="font-size:15px">Instead of <b>${esc(cur.name)}</b>. You get a starting weight worked out from it.</div>
   <div class="search">${IC.search}<input data-i="swapSearch" placeholder="Search or type the machine's name" value="${esc(st.q)}" autocomplete="off" ${st.busy ? "disabled" : ""}></div>
   <div class="sec"><div class="group">${row({ t: "📷 Take a photo of the machine", s: "The AI recognises it and adds it", a: "swapAiPhoto", cls: "link" })}</div></div>
   ${st.busy ? `<div class="sec"><div class="card center muted" style="font-size:15px">${esc(st.busy)}</div></div>` : ""}${st.err ? `<div class="sec"><div class="card muted" style="font-size:15px">${esc(st.err)}</div></div>` : ""}
   <div id="swapl">${list()}</div>`);
  sh.swapI = i; sh.st = st; sh.list = list;
}
const MACHINE_PROMPT = (cur, w, hint) => `You are a strength coach and gym equipment expert. ${hint}
The person is replacing "${cur.name}" (${cur.equipment}, ${cur.muscle})${w ? `, which they do with ${w} kg${cur.equipment === "Dumbbell" ? " per dumbbell" : ""}` : ""}.
Identify the exercise/machine as precisely as you can (brand and model if visible, e.g. "Hammer Strength plate-loaded seated calf raise"). Reply with JSON only, no other text:
{"name":"short clear exercise name","muscle":"one of ${MUSCLES.slice(1).join(", ")}","equipment":"one of ${EQUIPS.join(", ")}","kind":"w (weight x reps) | bw (bodyweight reps) | time | cardio","plateLoaded":true/false,"perHand":true/false (weight entered per dumbbell or per handle),"start":number (suggested starting weight in kg on the NEW exercise for the same reps, considering lever/machine differences and that a plate-loaded machine total = plates only),"why":"one short sentence on how you estimated it","cues":["3 to 5 short how-to steps"],"confidence":"high|medium|low"}`;
async function swapIdeas(sh) {
  const st = sh.st, cur = EX(S.active.exercises[sh.swapI].exId); st.thinking = true; sh.refresh();
  try {
    const out = await analyzeText(`You are a strength coach. In a normal commercial gym, "${cur.name}" (${cur.equipment}, ${cur.muscle}) is busy. Suggest the 5 best replacements that train the same muscles with the same movement, using different equipment where possible (machines, cables, dumbbells, barbell, bodyweight). Reply with JSON only: {"items":[{"name":"short exercise name","muscle":"one of ${MUSCLES.slice(1).join(", ")}","equipment":"one of ${EQUIPS.join(", ")}","why":"max 8 words"}]}`);
    st.ideas = (out.items || []).filter(x => x && x.name).slice(0, 5);
  } catch (e) { st.err = e.message === "NOKEY" ? "Add your AI key in Settings to get AI ideas." : "Couldn't get ideas: " + e.message; }
  st.thinking = false; sh.refresh();
}
async function swapAi(sh, img, ready) {
  const st = sh.st, cur = EX(S.active.exercises[sh.swapI].exId), w = curWeight(sh.swapI);
  if (ready) st.q = ready.name;
  st.busy = img ? "Looking at the machine…" : `Looking up “${st.q.trim()}”…`; st.err = ""; sh.refresh();
  try {
    const hint = img ? "Look at the photo of a gym machine or exercise set-up (labels, brand and the instruction pictogram help)." : `They call the new exercise/machine: "${st.q.trim().replace(/"/g, "'")}".`;
    const out = img ? await analyzeFood(img, MACHINE_PROMPT(cur, w, hint)) : await analyzeText(MACHINE_PROMPT(cur, w, hint));
    if (ready) st.q = "";
    if (!out || !out.name) throw new Error("the AI couldn't tell");
    const muscle = MUSCLES.includes(out.muscle) ? out.muscle : cur.muscle, equipment = EQUIPS.includes(out.equipment) ? out.equipment : "Machine";
    let c = S.custom.find(x => norm(x.name) === norm(out.name));
    if (!c) { c = { id: "c:" + uid(), name: String(out.name).slice(0, 60), muscle, equipment, cues: (out.cues || []).slice(0, 6).map(String), kind: ["w", "bw", "time", "cardio"].includes(out.kind) ? out.kind : "w", inc: equipment === "Machine" ? 5 : 2.5 }; S.custom.push(c); LIB.set(c.id, { ...c, custom: true, images: [], instructions: [] }); }
    if (out.plateLoaded) { const p = P(c.id); if (!p.wMode) p.wMode = "plates"; }
    st.busy = ""; save();
    const r = await alertBox({ title: `Found: ${c.name}`, msg: `${esc(c.muscle)} · ${esc(c.equipment)}${out.plateLoaded ? " · plate-loaded" : ""}<br>Added to your exercises.${out.confidence === "low" ? "<br><i>The AI isn't sure — check it's the right one.</i>" : ""}`, buttons: [{ t: "Cancel" }, { t: "Use it", b: true }] });
    if (r.i !== 1) { sh.refresh(); return; }
    await doSwap(sh, c.id, +out.start > 0 ? { w: +out.start, why: out.why } : null);
  } catch (e) { st.busy = ""; st.err = e.message === "NOKEY" ? "Add your AI key in Settings to use this." : "Couldn't identify it: " + e.message + ". Try another photo (whole machine + its label) or type the name."; sh.refresh(); }
}
const EX_PROMPT = hint => `You are a strength coach and gym equipment expert. ${hint}
Identify the exercise/machine as precisely as you can (brand and model if visible, e.g. "Hammer Strength plate-loaded seated calf raise"). Reply with JSON only, no other text:
{"name":"short clear exercise name","muscle":"one of ${MUSCLES.slice(1).join(", ")}","equipment":"one of ${EQUIPS.join(", ")}","kind":"w (weight x reps) | bw (bodyweight reps) | time | cardio","plateLoaded":true/false,"cues":["3 to 5 short how-to steps"],"confidence":"high|medium|low"}`;
function aiCreateEx(out) {
  if (!out || !out.name) throw new Error("the AI couldn't tell");
  const muscle = MUSCLES.includes(out.muscle) ? out.muscle : MUSCLES[1], equipment = EQUIPS.includes(out.equipment) ? out.equipment : "Machine";
  let c = S.custom.find(x => norm(x.name) === norm(out.name));
  if (!c) { c = { id: "c:" + uid(), name: String(out.name).slice(0, 60), muscle, equipment, cues: (out.cues || []).slice(0, 6).map(String), kind: ["w", "bw", "time", "cardio"].includes(out.kind) ? out.kind : "w", inc: equipment === "Machine" ? 5 : 2.5 }; S.custom.push(c); LIB.set(c.id, { ...c, custom: true, images: [], instructions: [] }); }
  if (out.plateLoaded) { const p = P(c.id); if (!p.wMode) p.wMode = "plates"; }
  save(); return c;
}
// AI identify (photo or text) from the Add-exercises picker: create it in the library and tick it in the list
async function pickAi(sh, img, text) {
  try {
    toast(img ? "Looking at the machine…" : "Looking up “" + text + "”…");
    const hint = img ? "Look at the photo of a gym machine or exercise set-up (labels, brand and the instruction pictogram help)." : `The exercise/machine is: "${text.replace(/"/g, "'")}".`;
    const out = img ? await analyzeFood(img, EX_PROMPT(hint)) : await analyzeText(EX_PROMPT(hint));
    const c = aiCreateEx(out);
    const canPick = !!(sh && sh.pick);
    const r = await alertBox({ title: `Found: ${c.name}`, msg: `${esc(c.muscle)} · ${esc(c.equipment)}${out.plateLoaded ? " · plate-loaded" : ""}<br>Added to your exercises.${out.confidence === "low" ? "<br><i>The AI isn't sure — check it's the right one.</i>" : ""}`, buttons: canPick ? [{ t: "Close" }, { t: "Add to workout", b: true }] : [{ t: "OK", b: true }] });
    if (canPick && r.i === 1) sh.pick.add(c.id);
    if (sh && sh.refresh) sh.refresh(); else rerender();
  } catch (e) { toast(e.message === "NOKEY" ? "Add your AI key in Settings to use this." : "Couldn't identify it: " + e.message); }
}
function curWeight(i) { const ae = S.active.exercises[i]; const s = ae.sets.filter(isW).find(x => +x.w > 0) || ae.sets.filter(isW).find(x => +x.phW > 0); return s ? +(s.w || s.phW) : (P(ae.exId).weight || 0); }
// rough load ratios when there's no AI estimate (new ÷ old)
function guessStart(oldId, newId, w) {
  const o = EX(oldId), n = EX(newId); if (!(w > 0)) return null;
  const tot = e => e.equipment === "Dumbbell" || e.equipment === "Kettlebell" ? 2 : 1; // dumbbells are entered per hand
  let total = w * tot(o);
  if (o.equipment !== n.equipment) total *= { Barbell: 1, Machine: 1.1, Cable: .8, Dumbbell: .8, "EZ Bar": .9, Kettlebell: .8 }[n.equipment] || 1;
  return roundStep(total / tot(n), newId);
}
async function doSwap(sh, newId, est) {
  const i = sh.swapI, L = S.active.exercises, old = L[i], oldW = curWeight(i);
  const p = P(newId), fresh = p.weight == null && !lastSession(newId);
  let start = null, why = "";
  if (fresh && oldW > 0) { start = est && est.w ? roundStep(est.w, newId) : guessStart(old.exId, newId, oldW); why = est && est.why || `Estimated from your ${fmtKg(oldW)} kg on ${EX(old.exId).name}.`; }
  const nw = makeActiveExercise(newId, { sets: old.sets.filter(s => !s.done) }); if (old.ss) nw.ss = old.ss;
  if (start > 0) { nw.coach = { kind: "swap", w: start, why }; const wu = warmupSets(newId, start); nw.sets = [...(nw.sets.some(x => x.wu) ? wu : []), ...nw.sets.filter(isW).map(x => ({ ...x, w: String(start) }))]; }
  L[i] = nw;
  const inPlan = (S.routines || []).some(r => (r.items || []).some(x => (typeof x === "string" ? x : x && (x.exId || x.id)) === old.exId));
  closeSheet(sh); save(); wkSheet && wkSheet.refresh();
  if (inPlan) {
    const k = await actionSheet(`Replace ${EX(old.exId).name} in your plan too?`, [{ t: `Yes — always do ${EX(newId).name}` }, { t: "Only today" }]);
    if (k === 0) { (S.routines || []).forEach(r => { r.items = (r.items || []).map(x => typeof x === "string" ? (x === old.exId ? newId : x) : x && (x.exId || x.id) === old.exId ? { ...x, exId: newId, ...(x.id ? { id: newId } : {}) } : x); }); save(); }
  }
  toast(start > 0 ? `Start at ${fmtKg(start)} kg on ${EX(newId).name}` : `Swapped to ${EX(newId).name}`);
}
/* ============ set feel ============ */
function feelLine(ae, ei) {
  const ws = ae.sets.filter(isW); if (!ws.length || !ws.every(s => s.done) || ae.deload) return "";
  return `<div class="feel"><span class="muted">How did the last set feel?</span>${[["easy", "😌 Easy"], ["ok", "🙂 OK"], ["hard", "😤 Hard"]].map(([k, l]) => `<button class="pill ${ae.feel === k ? "on" : ""}" data-a="setFeel" data-e="${ei}" data-k="${k}">${l}</button>`).join("")}</div>`;
}

/* ============ planned lighter week ============ */
function deloadActive() { return !!(S.deload && S.deload.until && dkey() <= S.deload.until); }
function deloadDue() {
  const every = +S.settings.deloadEvery || 0; if (!every || deloadActive() || !S.workouts.length) return false;
  const d = S.deload || {}; if (d.snooze && dkey() < d.snooze) return false;
  const from = d.last || S.workouts[0].date;
  const days = (parseKey(dkey()) - parseKey(from)) / 864e5;
  const trained = S.workouts.filter(w => w.date >= from).length;
  return days >= every * 7 && trained >= every * 1.5;
}
function deloadCard() {
  if (deloadActive()) return `<div class="sec"><div class="coach orange"><span class="cicon">${IC.bolt}</span><div class="cbody"><b>Lighter week until ${fmtDay(S.deload.until).toLowerCase()}</b><br>Weights are set to about 90%. Same exercises, easier sets — your body recovers and comes back stronger. Progress is paused this week.<div class="cact"><button class="ghost" data-a="deloadEnd">End it early</button></div></div></div></div>`;
  if (!deloadDue()) return "";
  return `<div class="sec"><div class="coach orange"><span class="cicon">${IC.bolt}</span><div class="cbody"><b>Time for a lighter week</b><br>You've trained hard for ${S.settings.deloadEvery}+ weeks. One week at ~90% lets joints and muscles recover, then you push on.<div class="cact"><button data-a="deloadStart">Start lighter week</button><button class="ghost" data-a="deloadSnooze">Not now</button></div></div></div></div>`;
}
const roundStep = (w, id) => { if (weightGrid(id)) return snapW(id, w, 0); const e = EX(id), st = e.equipment === "Barbell" ? 2.5 : e.equipment === "Dumbbell" ? 2 : e.equipment === "Machine" || e.equipment === "Cable" ? 2.5 : 1; return Math.round(w / st) * st; };

/* ============ label scan ============ */
/* ---- scan your gym's weights from photos ---- */
const GYM_SCAN = {
  db: ["Dumbbell rack", "the dumbbell rack (all the numbers on the dumbbells)"],
  plates: ["Weight plates", "the weight plates (plate tree or rack)"],
  kb: ["Kettlebells", "the kettlebells"],
};
const gymPrompt = what => `This photo shows ${what} in a gym. Read every weight number you can see (in kg; if numbers are clearly in lb, convert to kg and round to 0.5). Reply with JSON only, no other text: {"weights":[2,4,6],"unit":"kg","note":"short remark if something is unclear"}. List each distinct weight once, sorted. If you can't read any number, reply {"weights":[],"note":"why"}.`;

function scanLabel() { const sh = productEditor({}, { isNew: true }); setTimeout(() => { if (sh.wrap.isConnected) toast("Tap “Photograph the nutrition table”"); }, 300); }

/* ===== TEMP: one-tap gym entry — opens the MyClubPlanner app (which then shows its rotating QR) via a 1-step Shortcut ===== */
function gymOpen() {
  const name = (S.settings.gymShortcut || "Open gym").trim();
  location.href = "shortcuts://run-shortcut?name=" + encodeURIComponent(name);
}
/* ============ water ============ */
// drinks logged as food in ml (shakes, Monster, juice, milk, coffee…) count towards your water — almost all of it is water
const drinkItems = k => (S.meals[k] || []).flatMap(i =>
  i.unit === "ml" && +i.grams > 0 ? [i]
  : Array.isArray(i.parts) ? i.parts.filter(p => p.unit === "ml" && +p.grams > 0).map(p => ({ ...p, at: i.at, id: (p.id || "") + ":" + i.id, meal: i.meal, viaMeal: i.name })) : []);
const drinksMl = k => drinkItems(k).reduce((n, i) => n + (+i.grams || 0), 0);
const waterTotal = k => ((S.water || {})[k] || 0) + drinksMl(k);
// when was it logged: new entries carry .at; older ones still have the time inside their id
function loggedAt(it, day) {
  if (it.at) return it.at; const v = parseInt(String(it.id || "").slice(-5), 36); if (isNaN(v)) return null;
  const M = 36 ** 5, d0 = parseKey(day).getTime(), d1 = d0 + 864e5, now = Date.now(); let best = null;
  for (let t = Math.floor(d0 / M) * M + v; t < d1; t += M) if (t >= d0 && t <= now + 6e4) best = t;
  return best;
}
function drinkCat(name) {
  const n = String(name || "").toLowerCase();
  if (/monster|red ?bull|energy|\bpunk\b|punch|\bbang\b|\bprime\b|rockstar|reign/.test(n)) return ["energy", "Energy drinks", "⚡"];
  if (/beer|bi[eè]re|wine|\bvin\b|vodka|\brum\b|rhum|whisk|\bgin\b|cocktail|alcool|alcohol|spritz|aperol|cider|cidre/.test(n)) return ["alcohol", "Alcohol", "🍺"];
  if (/shake|whey|protein|prot[eé]ine/.test(n)) return ["shake", "Protein shakes", "🥤"];
  if (/milk|lait|latte|kefir/.test(n)) return ["milk", "Milk", "🥛"];
  if (/juice|\bjus\b|smoothie|nectar/.test(n)) return ["juice", "Juice", "🧃"];
  if (/coffee|caf[eé]|espresso|cappucc|macchiato|\btea\b|th[eé]|matcha/.test(n)) return ["coffee", "Coffee & tea", "☕"];
  if (/soda|cola|coke|pepsi|sprite|fanta|limonade|lemonade|ice ?tea|tonic|schweppes|seltzer/.test(n)) return ["soda", "Soda", "🥤"];
  return ["other", "Other drinks", "🥛"];
}
const DRINK_ORDER = ["water", "gymwater", "bottlewater", "milk", "shake", "energy", "soda", "juice", "coffee", "alcohol", "other"];
function waterHistory(day) {
  openSheet(() => {
    const tm = t => t ? hhmm(t) : "–";
    const fmtVol = ml => ml >= 1000 ? r1(ml / 1000) + " L" : fmtN(Math.round(ml)) + " ml";
    const log = ((S.waterLog || {})[day] || []).map((x, i) => ({ t: x.t, ml: x.ml, i, src: x.src }));
    const plain = (S.water || {})[day] || 0, logged = log.reduce((n, x) => n + x.ml, 0), early = plain - logged;
    const drinks = drinkItems(day).map(i => ({ t: loggedAt(i, day), name: i.name, ml: +i.grams, via: i.viaMeal }));
    const G = {};
    const add = (key, label, emoji, item) => { (G[key] = G[key] || { label, emoji, items: [], sum: 0 }); G[key].items.push(item); G[key].sum += item.ml; };
    log.forEach(x => { const c = x.src === "gym" ? ["gymwater", "Gym fills", "🚰"] : x.src === "bottle" ? ["bottlewater", "Bottles", "🍶"] : ["water", "Water", "💧"]; add(c[0], c[1], c[2], { ...x, water: true }); });
    if (early > 0) add("water", "Water", "💧", { t: null, ml: early, early: true });
    drinks.forEach(d => { const [k, l, e] = drinkCat(d.name); add(k, l, e, d); });
    const sections = DRINK_ORDER.filter(k => G[k]).map(k => {
      const g = G[k], items = [...g.items].sort((a, b) => (b.t || 0) - (a.t || 0));
      const rows = items.map(x => x.water
        ? `<div class="row swipe" data-sdel="waterDel" data-k="${day}" data-i="${x.i}"><span class="wtime">${tm(x.t)}</span><div class="grow"><div class="t">${x.ml > 0 ? "+" : ""}${fmtN(x.ml)} ml</div></div></div>`
        : x.early
        ? `<div class="row"><span class="wtime">–</span><div class="grow"><div class="t">${fmtN(x.ml)} ml</div><div class="s">logged before times were kept</div></div></div>`
        : `<div class="row"><span class="wtime">${tm(x.t)}</span><div class="grow"><div class="t ell">${esc(x.name)}</div>${x.via ? `<div class="s">from ${esc(x.via)}</div>` : ""}</div><span class="v">${fmtN(x.ml)} ml</span></div>`).join("");
      return `<div class="sechead"><span>${g.emoji} ${esc(g.label)}</span><span>${fmtVol(g.sum)}</span></div><div class="sec"><div class="group">${rows}</div></div>`;
    }).join("");
    return `<div class="grab"></div><div class="sheethead"><span style="width:60px"></span><div class="ttl">Drinks · ${day === dkey() ? "today" : fmtDay(day)}</div><button class="navbtn bold" data-a="closeSheet">Done</button></div>
     <div class="px muted mb16" style="font-size:15px"><b style="color:var(--text)">${r1(waterTotal(day) / 1000)} L</b> in total — ${r1(plain / 1000)} L water + ${r1(drinksMl(day) / 1000)} L from drinks.</div>
     ${sections || `<div class="sec"><div class="group"><div class="empty">Nothing logged yet.</div></div></div>`}
     <div class="secfoot">Grouped by type, newest first. Swipe a water entry left to remove it. Drinks you log as food in ml count towards your water automatically.</div>`;
  });
}
function waterCard(k) {
  const ml = waterTotal(k), dm = drinksMl(k), goal = S.settings.waterGoal || 2500, glasses = Math.round(goal / 250);
  return `<div class="sec"><div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline"><button class="wlink" data-a="waterHist" data-k="${k}">💧 Water <span>History ›</span></button><div class="muted" style="font-size:15px"><b style="color:var(--text);font-size:20px">${r1(ml / 1000)}</b> / ${r1(goal / 1000)} L</div></div>${dm ? `<div class="muted" style="font-size:13px;margin-top:2px">incl. ${fmtN(dm)} ml from drinks</div>` : ""}
  <div class="glasses">${Array.from({ length: glasses }, (_, i) => `<span class="${i < Math.round(ml / 250) ? "on" : ""}"></span>`).join("")}</div>
  <div style="display:flex;gap:8px;margin-top:10px"><button class="btn small gray" style="flex:1;padding-left:0;padding-right:0;white-space:nowrap" data-a="water" data-ml="250" data-src="glass">🥛 +250</button><button class="btn small gray" style="flex:1;padding-left:0;padding-right:0;white-space:nowrap" data-a="waterGym">🚰 Gym fill</button><button class="btn small gray" style="flex:1;padding-left:0;padding-right:0;white-space:nowrap" data-a="waterBottle">🍶 Bottle</button><button class="btn small gray" data-a="water" data-ml="-250" aria-label="Remove 250 ml">−</button></div></div></div>`;
}

/* ============ weekly report ============ */
const mondayOf = k => addDays(k, -((parseKey(k).getDay() + 6) % 7));
function weekStats(mon) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(mon, i)), end = days[6];
  const ws = S.workouts.filter(w => w.date >= mon && w.date <= end);
  const dd = days.map(dayData), logged = dd.filter(x => x.logged && x.k <= dkey()), steps = dd.filter(x => x.steps != null);
  const bw = Object.entries(S.body).filter(([k]) => k >= mon && k <= end).sort();
  const vol = ws.reduce((a, w) => a + wVol(w), 0), mins = ws.reduce((a, w) => a + (w.end - w.start) / 60000, 0);
  const sets = {}; ws.forEach(w => w.exercises.forEach(e => { const m = EX(e.exId).muscle; sets[m] = (sets[m] || 0) + e.sets.filter(s => !s.wu).length; }));
  const best = []; ws.forEach(w => w.exercises.forEach(e => e.sets.filter(isW).forEach(s => best.push({ id: e.exId, w: s.w, r: s.r, e1: s.w * (1 + s.r / 30) }))));
  best.sort((a, b) => b.e1 - a.e1);
  return { mon, end, n: ws.length, vol, mins, prs: ws.reduce((a, w) => a + (w.prs || 0), 0), kcal: logged.length ? logged.reduce((a, x) => a + x.food.kcal, 0) / logged.length : null, prot: logged.length ? logged.reduce((a, x) => a + x.food.p, 0) / logged.length : null, steps: steps.length ? steps.reduce((a, x) => a + x.steps, 0) / steps.length : null, onT: logged.filter(x => !isCheatDay(x.k)).filter(x => { const v = verdict(x); return v && v.cls === "green"; }).length, logged: logged.length, bwFrom: bw[0] && bw[0][1], bwTo: bw.length && bw[bw.length - 1][1], sets, top: best[0], has: ws.length || logged.length || steps.length };
}
function reportTip(c, p) {
  const g = S.settings;
  if (!c.n) return "No workouts last week. Even two short sessions keep the progress going — plan them in your weekly plan.";
  if (c.prot != null && c.prot < g.proteinGoal * .85) return `Protein averaged ${Math.round(c.prot)} g against a goal of ${g.proteinGoal} g. Muscle needs it to grow — add a protein source to one more meal a day.`;
  if (p && p.n && c.n < p.n) return `${c.n} workout${c.n > 1 ? "s" : ""} vs ${p.n} the week before. Try to get back to ${p.n} this week.`;
  if (p && p.vol && c.vol > p.vol * 1.05) return `You lifted ${Math.round((c.vol / p.vol - 1) * 100)}% more than the week before. That's how muscle grows — keep it up.`;
  const lowM = ["Chest", "Back", "Legs", "Shoulders"].filter(m => !(c.sets[m] > 0)); if (lowM.length) return `${lowM.join(", ")} got no sets last week. Make sure your plan covers every main muscle.`;
  return "Solid week. Stay consistent, sleep well, and let the coach move your weights up.";
}
const delta = (a, b, unit = "", dec = 0) => { if (b == null || !b || a == null) return ""; const d = a - b; if (Math.abs(d) < (dec ? .05 : .5)) return `<span class="muted"> · same</span>`; return `<span style="color:${d > 0 ? "var(--green)" : "var(--orange)"}"> · ${d > 0 ? "+" : ""}${dec ? r1(d) : fmtN(d)}${unit} vs week before</span>`; };
SCR.report = ({ mon }) => {
  const c = weekStats(mon), p = weekStats(addDays(mon, -7)), g = S.settings;
  const ds = parseKey(mon), de = parseKey(c.end);
  let h = nav("Weekly report", { back: "Back" }) + `<div class="large">Weekly report</div><div class="subhead">${ds.getDate()} ${MONTHS[ds.getMonth()]} – ${de.getDate()} ${MONTHS[de.getMonth()]}</div>`;
  h += `<div class="sec"><div class="coach"><span class="cicon">${IC.spark}</span><div class="cbody"><b>Coach's note</b><br>${esc(reportTip(c, p))}</div></div></div>`;
  h += `<div class="sechead"><span>Training</span></div><div class="sec"><div class="group">
   ${row({ ico: "dumbbell", bg: "var(--blue)", t: "Workouts", v: String(c.n), s: p.has ? `${p.n} the week before` : "" })}
   ${row({ ico: "bolt", bg: "var(--indigo)", t: "Kilos lifted", v: fmtN(c.vol) + " kg", s: p.vol ? `${c.vol >= p.vol ? "+" : ""}${Math.round((c.vol / p.vol - 1) * 100)}% vs the week before` : "" })}
   ${row({ ico: "clock", bg: "var(--teal)", t: "Time trained", v: Math.round(c.mins) + " min" })}
   ${row({ ico: "trophy", bg: "var(--yellow)", t: "Personal records", v: String(c.prs) })}
   ${c.top ? row({ ico: "flame", bg: "var(--orange)", t: "Best set", s: esc(EX(c.top.id).name), v: `${fmtKg(c.top.w)} × ${c.top.r}` }) : ""}
  </div></div>`;
  h += `<div class="sechead"><span>Food & body</span></div><div class="sec"><div class="group">
   ${row({ ico: "fork", bg: "var(--pink)", t: "Average calories", v: c.kcal == null ? "–" : fmtN(c.kcal) + " kcal", s: c.kcal == null ? "no food logged" : `goal ${fmtN(g.kcalGoal)} · logged ${c.logged}/7 days` })}
   ${row({ ico: "bolt", bg: "var(--purple)", t: "Average protein", v: c.prot == null ? "–" : Math.round(c.prot) + " g", s: c.prot == null ? "" : `goal ${g.proteinGoal} g` })}
   ${row({ ico: "spark", bg: "var(--green)", t: "On-target days", v: `${c.onT} / ${c.logged}` })}
   ${row({ ico: "walk", bg: "var(--teal)", t: "Average steps", v: c.steps == null ? "–" : fmtN(c.steps) })}
   ${row({ ico: "scale", bg: "var(--green)", t: "Body weight", v: c.bwTo ? fmtKg(c.bwTo) + " kg" : "–", s: c.bwFrom && c.bwTo && c.bwFrom !== c.bwTo ? `${r1(c.bwTo - c.bwFrom) > 0 ? "+" : ""}${r1(c.bwTo - c.bwFrom)} kg this week` : "" })}
  </div></div>`;
  const ms = Object.entries(c.sets).sort((a, b) => b[1] - a[1]);
  if (ms.length) h += `<div class="sechead"><span>Sets per muscle</span></div><div class="sec"><div class="card">${ms.map(([m, n]) => `<div class="mbar"><span>${esc(m)}</span><div><i style="width:${Math.min(100, n / 20 * 100)}%;background:${MUSCLE_COLOR[m] || "#8e8e93"}"></i></div><b>${n}</b></div>`).join("")}</div></div>`;
  return h;
};
SCR.reports = () => {
  let h = nav("Weekly reports", { back: "Summary" }) + `<div class="large">Weekly reports</div>`;
  const list = []; let m = mondayOf(addDays(dkey(), -7));
  for (let i = 0; i < 26; i++, m = addDays(m, -7)) { const s = weekStats(m); if (s.has) list.push(s); }
  if (!list.length) return h + `<div class="empty">Your first report appears after your first full week.</div>`;
  return h + `<div class="sec"><div class="group">${list.map(s => { const d = parseKey(s.mon); return row({ t: `Week of ${d.getDate()} ${MONTHS[d.getMonth()]}`, s: `${s.n} workouts · ${fmtN(s.vol)} kg${s.kcal ? ` · ${fmtN(s.kcal)} kcal/day` : ""}`, chev: 1, a: "openReport", d: { mon: s.mon } }); }).join("")}</div></div>`;
};
function reportCard() {
  const d = new Date().getDay(); if (![1, 2, 3].includes(d)) return "";
  const mon = mondayOf(addDays(dkey(), -7)); if (S.reportSeen === mon || !weekStats(mon).has) return "";
  return `<div class="sec"><button class="coach" style="width:100%;text-align:left" data-a="openReport" data-mon="${mon}"><span class="cicon">${IC.spark}</span><span class="cbody"><b>Your weekly report is ready</b><br>See how last week went — tap to open.</span></button></div>`;
}

/* ============ measurements & photos (optional) ============ */
const MEAS = [["arm", "Arm"], ["chest", "Chest"], ["waist", "Waist"], ["hips", "Hips"], ["thigh", "Thigh"], ["calf", "Calf"]];
let pdb = null;
function photoDB() { if (pdb) return pdb; pdb = new Promise((res, rej) => { try { const r = indexedDB.open("coach-photos", 1); r.onupgradeneeded = () => r.result.createObjectStore("p", { keyPath: "id" }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }); return pdb; }
async function photoOp(mode, fn) { const db = await photoDB(); return new Promise((res, rej) => { const tx = db.transaction("p", mode), st = tx.objectStore("p"); const r = fn(st); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); }); }
let photoCache = null; const photoURLs = new Map();
async function loadPhotos() { try { const all = await photoOp("readonly", st => st.getAll()); photoCache = (all || []).sort((a, b) => a.date < b.date ? 1 : -1); photoCache.forEach(p => { if (!photoURLs.has(p.id)) photoURLs.set(p.id, URL.createObjectURL(p.blob)); }); } catch (e) { photoCache = []; } }
SCR.body = () => {
  if (photoCache == null) loadPhotos().then(() => { if (cur().r === "body") rerender(); });
  const entries = Object.entries(S.measure || {}).sort((a, b) => a[0] < b[0] ? 1 : -1);
  let h = nav("Body", { back: "Summary" }) + `<div class="large">Body</div><div class="subhead">Completely optional — fill in only what you want, when you want.</div>`;
  h += `<div class="sechead"><span>Measurements</span><button data-a="addMeasure">Add</button></div><div class="sec">`;
  if (!entries.length) h += `<div class="card muted" style="font-size:15px">Nothing logged. If you like, measure once a month in cm — arms and waist are the most telling for muscle gain.</div>`;
  else {
    const first = entries[entries.length - 1][1], last = entries[0][1];
    h += `<div class="group">${MEAS.filter(([k]) => entries.some(([, v]) => v[k])).map(([k, l]) => { const hist = entries.filter(([, v]) => v[k]); const now = hist[0][1][k], old = hist[hist.length - 1][1][k]; return row({ t: l, v: `${fmtKg(now)} cm`, s: hist.length > 1 ? `${r1(now - old) > 0 ? "+" : ""}${r1(now - old)} cm since ${fmtDay(hist[hist.length - 1][0])}` : fmtDay(hist[0][0]) }); }).join("")}</div>`;
    h += `<div class="secfoot">${entries.length} entr${entries.length > 1 ? "ies" : "y"} · <a href="#" data-a="manageMeasure" style="color:var(--blue)">edit or delete</a></div>`;
  }
  h += `</div><div class="sechead"><span>Progress photos</span><button data-a="addPhoto">Add</button></div><div class="sec">`;
  if (!photoCache || !photoCache.length) h += `<div class="card muted" style="font-size:15px">Photos stay on this phone only — they are never uploaded to GitHub. Same spot, same light, once a month works best.</div>`;
  else h += `<div class="photogrid">${photoCache.map(p => `<button data-a="photoTap" data-id="${p.id}" class="${(selPhotos || []).includes(p.id) ? "sel" : ""}"><img src="${photoURLs.get(p.id)}" alt="Progress photo ${esc(fmtDay(p.date))}"><span>${esc(fmtDay(p.date))}</span></button>`).join("")}</div><div class="secfoot">Tap two photos to compare them side by side. Photos stay on this phone and aren't in the GitHub backup.</div>`;
  return h + `</div>`;
};
let selPhotos = [];
function compareSheet(a, b) {
  const [p1, p2] = [a, b].map(id => photoCache.find(p => p.id === id)).sort((x, y) => x.date < y.date ? -1 : 1);
  openSheet(() => `<div class="grab"></div><div class="sheethead"><span style="width:60px"></span><div class="ttl">Compare</div><button class="navbtn bold" data-a="closeSheet">Done</button></div><div class="sec compare">${[p1, p2].map(p => `<div><img src="${photoURLs.get(p.id)}" alt=""><span>${esc(fmtDay(p.date))}</span></div>`).join("")}</div>`, { cls: "full" });
}
function measureSheet() {
  const last = Object.entries(S.measure || {}).sort().pop(), pre = (S.measure || {})[dkey()] || {};
  openSheet(() => `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="closeSheet">Cancel</button><div class="ttl">Measurements</div><button class="navbtn bold" data-a="measureSave">Save</button></div><div class="px muted mb16" style="font-size:15px">${fmtDay(dkey())} — in cm. Leave anything blank.</div><div class="sec"><div class="group">${MEAS.map(([k, l]) => row({ t: l, tail: `<input class="inl" data-mk="${k}" inputmode="decimal" placeholder="${last && last[1][k] ? "last " + last[1][k] : "cm"}" value="${esc(pre[k] ?? "")}">` })).join("")}</div></div>`, { cls: "half" });
}

/* ============ share a routine ============ */
const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64d = s => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
function routineLink(r) {
  const payload = { n: r.name, x: r.items.map(id => { const e = EX(id), p = P(id); const o = { i: id, s: p.sets, a: p.min, b: p.max }; if (e.custom) Object.assign(o, { n: e.name, m: e.muscle, q: e.equipment, c: (e.cues || []).slice(0, 6) }); return o; }) };
  const base = /github\.io$/.test(location.hostname) ? location.origin + location.pathname : "https://lisda078.github.io/coach/";
  return base + "#r=" + b64e(JSON.stringify(payload));
}
async function importRoutineFromHash() {
  const m = location.hash.match(/^#r=([\w-]+)/); if (!m) return;
  try { window.history.replaceState(null, "", location.pathname + location.search); } catch (e) { }
  let o; try { o = JSON.parse(b64d(m[1])); } catch (e) { toast("That routine link is broken"); return; }
  if (!o || !Array.isArray(o.x)) return;
  const ok = await confirmBox(`Add “${String(o.n || "Routine").slice(0, 40)}”?`, `${o.x.length} exercises will be added as a new routine. Your own weights and history aren't changed.`, "Add routine");
  if (!ok) return;
  const items = [];
  o.x.slice(0, 30).forEach(x => {
    let id = String(x.i || "");
    if (id.startsWith("c:")) { const nm = String(x.n || "Exercise").slice(0, 60); const ex = S.custom.find(c => c.name === nm); if (ex) id = ex.id; else { const c = { id: "c:" + uid(), name: nm, muscle: MUSCLES.includes(x.m) ? x.m : "Full body", equipment: String(x.q || "Other").slice(0, 20), cues: (x.c || []).map(s => String(s).slice(0, 120)).slice(0, 6), inc: 2.5 }; S.custom.push(c); LIB.set(c.id, { ...c, custom: true, images: [], instructions: [] }); id = c.id; } }
    else if (!LIB.has(id) && !id.startsWith("db:")) return;
    if (!S.prog[id]) { const p = P(id); p.sets = Math.min(10, Math.max(1, +x.s || 3)); p.min = Math.min(50, Math.max(1, +x.a || 8)); p.max = Math.min(60, Math.max(p.min, +x.b || 12)); }
    items.push(id);
  });
  S.routines.push({ id: uid(), name: String(o.n || "Shared routine").slice(0, 40), items }); save(); stacks.gym = [{ r: "gymHome" }]; setTab("gym"); render(); toast("Routine added 🎉");
}

/* ============ exercise kinds & bodyweight ============ */
function exKind(e) { if (!e) return "w"; if (e.kind) return e.kind; if (e.muscle === "Cardio") return "cardio"; if (/plank|hold|wall sit|dead hang/i.test(e.name)) return "time"; return e.equipment === "Bodyweight" ? "bw" : "w"; }
const kindOf = id => exKind(EX(id));
function LD(id, w) { w = +w || 0; if (kindOf(id) !== "bw") return `${fmtKg(w)} kg`; if (Math.abs(w) < .01) return "bodyweight"; return w > 0 ? `BW + ${fmtKg(w)} kg` : `BW − ${fmtKg(-w)} kg (assisted)`; }
const loadOf = (id, w) => kindOf(id) === "bw" ? (S.settings.bodyWeight || 75) + (+w || 0) : (+w || 0);

/* ============ strength level ============ */
const STD = { // one-rep max ÷ body weight: beginner, novice, intermediate, advanced, elite
  m: { bench: [.5, .75, 1, 1.5, 2], squat: [.75, 1.25, 1.5, 2.25, 2.75], deadlift: [1, 1.5, 2, 2.5, 3], ohp: [.4, .55, .8, 1.05, 1.35], row: [.5, .75, 1, 1.5, 1.75] },
  f: { bench: [.25, .5, .75, 1, 1.5], squat: [.5, .75, 1.25, 1.5, 2], deadlift: [.5, 1, 1.25, 1.75, 2.5], ohp: [.2, .35, .5, .75, 1], row: [.25, .4, .65, .9, 1.2] },
};
const LEVELS = ["Beginner", "Novice", "Intermediate", "Advanced", "Elite"];
const LIFTS = [["b:bench-press", "bench"], ["b:back-squat", "squat"], ["b:deadlift", "deadlift"], ["b:overhead-press", "ohp"], ["b:barbell-row", "row"]];
const LEVEL_COLOR = ["#8e8e93", "#30b0c7", "#34c759", "#5856d6", "#ff9500"];
function strengthOf(id) {
  const key = (LIFTS.find(l => l[0] === id) || [])[1]; if (!key) return null;
  const h = history(id); const bw = S.settings.bodyWeight || 75, std = STD[S.settings.sex === "f" ? "f" : "m"][key];
  const e1 = h.length ? Math.max(...h.map(x => x.e1rm)) : 0, ratio = e1 / bw;
  let lvl = -1; std.forEach((t, i) => { if (ratio >= t) lvl = i; });
  const nextT = std[lvl + 1], prevT = lvl >= 0 ? std[lvl] : 0;
  return { key, e1, ratio, lvl, name: lvl < 0 ? "Not ranked yet" : LEVELS[lvl], next: nextT != null ? LEVELS[lvl + 1] : null, toNext: nextT != null ? Math.max(0, nextT * bw - e1) : 0, pct: nextT != null ? Math.min(100, Math.max(0, (ratio - prevT) / (nextT - prevT) * 100)) : 100, std, has: h.length > 0 };
}
function strengthRow(id) {
  const s = strengthOf(id); if (!s) return "";
  return `<div class="strow"><div class="sth"><b>${esc(EX(id).name)}</b><span class="badge" style="background:${s.lvl >= 0 ? LEVEL_COLOR[s.lvl] + "26" : "var(--fill)"};color:${s.lvl >= 0 ? LEVEL_COLOR[s.lvl] : "var(--sub)"}">${s.has ? s.name : "no data yet"}</span></div>
  <div class="stbar"><i style="width:${s.has ? s.pct : 0}%;background:${s.lvl >= 0 ? LEVEL_COLOR[Math.min(4, s.lvl + 1)] : "#8e8e93"}"></i></div>
  <div class="sts">${s.has ? `Est. 1-rep max ${fmtKg(r1(s.e1))} kg · ${r1(s.ratio)}× body weight${s.next ? ` · ${fmtKg(Math.ceil(s.toNext))} kg more for ${s.next}` : " · top level 🏆"}` : "Log this lift to get a level."}</div></div>`;
}
SCR.strength = () => {
  let h = nav("Strength level", { back: "Workouts" }) + `<div class="large">Strength level</div><div class="subhead">For ${fmtKg(S.settings.bodyWeight)} kg body weight · ${S.settings.sex === "f" ? "women's" : "men's"} standards</div>`;
  h += `<div class="sec"><div class="card">${LIFTS.map(([id]) => strengthRow(id)).join("")}</div><div class="secfoot">Levels compare your estimated one-rep max (worked out from your best set) with common strength standards for your body weight. They're a rough guide, not a test. Change body weight or men's/women's standards in Settings.</div></div>`;
  h += `<div class="sechead"><span>What the levels mean</span></div><div class="sec"><div class="group">${LEVELS.map((l, i) => row({ lead: `<span class="ico" style="background:${LEVEL_COLOR[i]}">${i + 1}</span>`, t: l, s: ["Just started lifting", "A few months of regular training", "1–2 years of consistent training", "Several years, serious training", "Competitive strength athletes"][i] })).join("")}</div></div>`;
  return h;
};

/* ============ cardio & timed ============ */
function altHistory(e) {
  const k = exKind(e), out = [];
  S.workouts.forEach(w => w.exercises.forEach(x => { if (x.exId !== e.id) return; const ds = x.sets.filter(s => s.done); if (ds.length) out.push({ date: w.date, ds }); }));
  if (!out.length) return `<div class="sec"><div class="card muted" style="font-size:15px">${k === "cardio" ? "Log minutes and distance in a workout to see your history here." : "Log how many seconds you hold to see your history here."}</div></div>`;
  const best = k === "time" ? Math.max(...out.flatMap(o => o.ds.map(s => +s.sec || 0))) : Math.max(...out.map(o => o.ds.reduce((a, s) => a + (+s.min || 0), 0)));
  let h = `<div class="sec grid2"><div class="tile"><div class="tl" style="color:var(--yellow)">${IC.trophy}${k === "time" ? "Longest hold" : "Longest session"}</div><div class="tv">${fmtN(best)}<small>${k === "time" ? "s" : "min"}</small></div></div><div class="tile"><div class="tl" style="color:var(--teal)">${IC.history}Sessions</div><div class="tv">${out.length}</div></div></div>`;
  return h + `<div class="sechead"><span>History</span></div><div class="sec"><div class="group">${out.slice(-10).reverse().map(o => row({ t: fmtDay(o.date), s: o.ds.map(s => k === "time" ? `${s.sec} s` : `${s.min} min${+s.km ? ` · ${s.km} km` : ""}`).join(" · ") })).join("")}</div></div>`;
}

/* ============ spoken coach ============ */
function speak(t) { try { if (!S.settings.voice || !("speechSynthesis" in window)) return; duck(0); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "en-GB"; u.rate = 1.03; u.volume = 1; u.onend = u.onerror = () => setTimeout(unduck, 250); speechSynthesis.speak(u); setTimeout(unduck, 8000); } catch (e) { } }
function unlockAudio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); } catch (e) { } }
// Cues use the "transient" audio session: they play even with the silent switch on and only lower other audio (music) while they sound.
let _duckT = 0;
function duck(ms) { try { if (!navigator.audioSession) return; clearTimeout(_duckT); navigator.audioSession.type = "transient"; if (ms) _duckT = setTimeout(unduck, ms); } catch (e) { } }
function unduck() { try { clearTimeout(_duckT); if (navigator.audioSession && !(window.speechSynthesis && speechSynthesis.speaking)) navigator.audioSession.type = "ambient"; } catch (e) { } }
function tone(f = 880, d = .18) { if (S.settings.silent) return; try { duck(d * 1000 + 700); unlockAudio(); const t = actx.currentTime + .05, o = actx.createOscillator(), g = actx.createGain(); o.type = "square"; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.45, t + .01); g.gain.setValueAtTime(.45, t + d - .03); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + .02); } catch (e) { } }
const sayKg = w => { const n = +w || 0; return Number.isInteger(n) ? `${n}` : `${Math.floor(n)} point ${String(n).split(".")[1]}`; };
function nextSetText() {
  const a = S.active; if (!a) return "";
  { const n = nextUp(); if (n) { const ae = a.exercises[n.ei], i = n.si; const s = ae.sets[i], e = EX(ae.exId), k = exKind(e);
    if (k === "cardio") return `Next: ${e.name}.`;
    if (k === "time") return `Next: ${e.name}, ${s.ph || 30} seconds.`;
    const w = s.w === "" ? null : +s.w, r = s.r || s.ph;
    const load = k === "bw" ? (!w ? "bodyweight" : w > 0 ? `plus ${sayKg(w)} kilos` : `assisted, minus ${sayKg(-w)} kilos`) : w != null ? `${sayKg(w)} kilos` : "";
    return `Next set: ${e.name}${s.wu ? ", warm up" : ""}${load ? ", " + load : ""}${r ? `, ${r} reps` : ""}.`; } }
  return "All sets done. Tap finish when you're ready.";
}

/* ============ shopping list ============ */
const fmtG = (g, ml) => g >= 1000 ? `${r1(g / 1000)} ${ml ? "L" : "kg"}` : `${Math.round(g / 10) * 10} ${ml ? "ml" : "g"}`;
// the week ahead: each day is a gym or rest day (weekly plan; your usual Mon Tue Thu Fri Sat if no plan is set)
const USUAL_GYM = [1, 2, 4, 5, 6];
function shopDayMenu(day) { const ids = menus().map(x => x.id), hasPlan = Object.values(S.plan || {}).some(id => S.routines.some(r => r.id === id)); if (hasPlan) return planMenu(day); const gym = USUAL_GYM.includes(parseKey(day).getDay()); return gym ? (ids.includes("gym") ? "gym" : ids[0]) : (ids.includes("rest") ? "rest" : ids[0]); }
// you shop and cook on Sunday: the list covers that Sunday to Saturday (the coming Sunday, or today if it's Sunday)
const shopSunday = () => addDays(dkey(), (7 - parseKey(dkey()).getDay()) % 7);
// one usual meal per meal slot and day — the first one you saved for that slot in that day's menu
function shopWeek() {
  const counts = {}, days = []; let gym = 0;
  for (let i = 0; i < 7; i++) { const day = addDays(shopSunday(), i), mid = shopDayMenu(day); if (isCheatDay(day)) continue; if (mid === "gym") gym++; days.push(mid);
    const seen = new Set(); routineMeals().filter(m => menuOf(m) === mid).forEach(m => { if (seen.has(m.slot)) return; seen.add(m.slot); counts[m.id] = (counts[m.id] || 0) + 1; }); }
  const adj = (S.shop && S.shop.adj) || {}; Object.keys(adj).forEach(id => { counts[id] = Math.max(0, (counts[id] || 0) + adj[id]); });
  return { counts, gym, rest: days.length - gym };
}
// every ingredient × how often → total grams; scanned foods (My foods) are matched so packs can be counted
function shopItems() {
  const { counts } = shopWeek(), agg = {}, low = x => String(x || "").trim().toLowerCase(), foods = S.customFoods || [];
  (S.savedMeals || []).forEach(m => { const n = +counts[m.id] || 0; if (!n) return; const sv = Math.max(1, +m.servings || 1);
    (m.items || []).forEach(i => { const f = (i.fid && foods.find(x => x.id === i.fid)) || foods.find(x => low(x.name) === low(i.name));
      const name = i.flex ? "Vegetables (your pick)" : f ? f.name : i.name, key = low(name);
      const o = agg[key] = agg[key] || { name, g: 0, ml: unitOf(f || i) === "ml", pack: f && +f.pack > 0 ? +f.pack : 0, mine: !!f, uses: new Set(), pic: null };
      if (!o.pic && !i.flex) { const src = (f && (f.photo || f.img)) ? f : (i.photo || i.img) ? i : null; if (src) o.pic = { photo: src.photo, img: src.img, emoji: src.emoji, name }; }
      o.g += (+i.grams || 0) * n / sv; o.uses.add(m.name); }); });
  return Object.values(agg).filter(o => o.g > 0).sort((a, b) => b.mine - a.mine || b.g - a.g);
}
const shopQty = o => o.pack ? `${Math.ceil(o.g / o.pack - .05)} × ${fmtG(o.pack, o.ml)}` : fmtG(o.g, o.ml);
SCR.shop = () => {
  const sh = S.shop = S.shop || { ticks: {}, extra: [] }; sh.ticks = sh.ticks || {}; sh.extra = sh.extra || [];
  // a new market Sunday starts a fresh list
  if (sh.week !== shopSunday()) { if (sh.week) { sh.ticks = {}; sh.extra = []; delete sh.adj; } sh.week = shopSunday(); save(); }
  const meals = S.savedMeals || [], wk = shopWeek();
  let h = nav("Shopping list", { back: "Food" }) + `<div class="large">Shopping list</div><div class="subhead">Market on ${fmtDay(shopSunday())} · cooking for Sunday to Saturday (${wk.gym} gym + ${wk.rest} rest days)</div>`;
  if (!meals.length) return h + `<div class="sec"><div class="card muted" style="font-size:15px">Save your usual meals first (Food → a meal → “Save this meal”). The list is then worked out for the whole week.</div></div>`;
  const items = shopItems(), extra = sh.extra;
  h += `<div class="sechead"><span>To buy</span>${items.length || extra.length ? `<button data-a="shopCopy">Copy list</button>` : ""}</div><div class="sec"><div class="group">`;
  h += items.map(o => `<button class="row shopi ${sh.ticks[o.name] ? "got" : ""}" data-a="shopTick" data-n="${esc(o.name)}"><span class="chk">${sh.ticks[o.name] ? IC.check : ""}</span>${foodThumb(o.pic || { name: o.name }, 36)}<div class="grow"><div class="t ell">${esc(o.name)}</div><div class="s ell">${o.pack ? `${fmtG(o.g, o.ml)} needed · ` : ""}${esc([...o.uses].join(", "))}</div></div><span class="v">${shopQty(o)}</span></button>`).join("");
  h += extra.map((x, i) => `<button class="row shopi swipe ${sh.ticks["x:" + x] ? "got" : ""}" data-a="shopTick" data-n="${esc("x:" + x)}" data-sdel="shopDelX" data-i="${i}"><span class="chk">${sh.ticks["x:" + x] ? IC.check : ""}</span><div class="grow"><div class="t ell">${esc(x)}</div></div></button>`).join("");
  if (!items.length && !extra.length) h += `<div class="empty">Nothing planned for that week.</div>`;
  h += row({ t: "Add something else", a: "shopAddX", cls: "link" }) + `</div><div class="secfoot">Packs are counted from the pack size of your scanned foods. Amounts are as you weigh them — cooked rice and pasta weigh about 2.5× dry, so buy about 40% of the cooked amount dry.</div></div>`;
  const used = meals.filter(m => (wk.counts[m.id] || 0) > 0 || ((sh.adj || {})[m.id]));
  h += `<div class="sechead"><span>Meals this week</span></div><div class="sec"><div class="group">${(used.length ? used : meals).map(m => row({ t: esc(m.name), s: m.items.map(i => esc(i.name.replace(/,.*$/, ""))).join(", "), tail: `<div class="stepper"><button data-a="shopAdj" data-id="${m.id}" data-d="-1">−</button><span>${wk.counts[m.id] || 0}×</span><button data-a="shopAdj" data-id="${m.id}" data-d="1">+</button></div>` })).join("")}</div><div class="secfoot">Worked out from your gym and rest days. Use − / + for a week that's different (eating out, a guest…).</div></div>`;
  h += `<div class="sec"><div class="group">${row({ t: "Untick everything", a: "shopUntick", cls: "link" })}${row({ t: "Start a new week", s: "Clears ticks, extra items and − / + changes", a: "shopReset", cls: "danger" })}</div></div>`;
  return h;
};

/* ============ year in review story ============ */
function yearData(year) {
  const ws = S.workouts.filter(w => w.date.startsWith(String(year))); if (!ws.length) return null;
  const days = new Set(ws.map(w => w.date)), mins = ws.reduce((a, w) => a + (w.end - w.start) / 60000, 0), kg = ws.reduce((a, w) => a + wVol(w), 0);
  const byDay = {}; ws.forEach(w => byDay[w.date] = (byDay[w.date] || 0) + wVol(w)); const heavy = Object.entries(byDay).sort((a, b) => b[1] - a[1])[0];
  const cnt = {}; ws.forEach(w => w.exercises.forEach(e => cnt[e.exId] = (cnt[e.exId] || 0) + 1)); const fav = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
  const wd = Array(7).fill(0); days.forEach(k => wd[parseKey(k).getDay()]++); const mo = Array(12).fill(0); days.forEach(k => mo[+k.slice(5, 7) - 1]++);
  return { year, n: ws.length, days: days.size, mins, kg, heavy, fav, favWd: wd.indexOf(Math.max(...wd)), bestMo: mo.indexOf(Math.max(...mo)), moDays: Math.max(...mo), prs: ws.reduce((a, w) => a + (w.prs || 0), 0), badges: (S.badges || []).length };
}
const kgCompare = kg => kg >= 150000 ? `${r1(kg / 150000)} blue whales` : kg >= 6000 ? `${r1(kg / 6000)} elephants` : kg >= 1500 ? `${r1(kg / 1500)} cars` : `${Math.round(kg / 80)} people`;
function storySlides(y) {
  const d = parseKey(y.heavy[0]);
  return [
    ["linear-gradient(160deg,#1c1c3a,#5e5ce6)", `<div class="s1">Your</div><div class="sbig">${y.year}</div><div class="s1">in the gym</div>`],
    ["linear-gradient(160deg,#ff6a3d,#ff2d55)", `<div class="s1">You showed up</div><div class="sbig">${y.days}</div><div class="s1">days</div><div class="s2">${y.n} workouts in total</div>`],
    ["linear-gradient(160deg,#0062d6,#30b0c7)", `<div class="s1">You lifted</div><div class="sbig">${fmtN(y.kg / 1000)}<span> t</span></div><div class="s2">That's about ${kgCompare(y.kg)}.</div>`],
    ["linear-gradient(160deg,#1fa84f,#a6e22e)", `<div class="s1">Time under the bar</div><div class="sbig">${Math.round(y.mins / 60)}<span> h</span></div><div class="s2">${Math.round(y.mins / y.n)} min on average per session</div>`],
    ["linear-gradient(160deg,#7a1c3f,#ff9500)", `<div class="s1">Your heaviest day</div><div class="sbig sm">${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}</div><div class="s2">${fmtN(y.heavy[1])} kg moved in one session</div>`],
    ["linear-gradient(160deg,#3a1d5c,#af52de)", `<div class="s1">Your favourite exercise</div><div class="sbig sm">${esc(EX(y.fav[0]).name)}</div><div class="s2">${y.fav[1]} sessions · ${DAYNAMES[y.favWd]}s were your day · best month ${MONTHS[y.bestMo]} (${y.moDays} days)</div>`],
    ["linear-gradient(160deg,#1c1c1e,#5856d6)", `<div class="s1">Records & badges</div><div class="sbig">${y.prs}<span> PRs</span></div><div class="s2">${y.badges} of ${BADGES.length} badges unlocked</div><button class="btn small" style="margin-top:28px;background:#fff;color:#5856d6" data-a="storyShare">Share as a picture</button>`],
  ];
}
let storyT = null;
function playStory(year) {
  const y = yearData(year); if (!y) { toast("No workouts that year yet"); return; }
  const slides = storySlides(y), st = { i: 0 };
  const sh = openSheet(() => `<div class="story" style="background:${slides[st.i][0]}"><div class="sbars">${slides.map((_, j) => `<i class="${j < st.i ? "f" : j === st.i ? "a" : ""}"></i>`).join("")}</div><button class="sclose" data-a="storyClose" aria-label="Close">✕</button><div class="sbody">${slides[st.i][1]}</div><button class="snav l" data-a="storyNav" data-d="-1" aria-label="Previous"></button><button class="snav r" data-a="storyNav" data-d="1" aria-label="Next"></button></div>`, { cls: "full storysheet", onClose: () => clearInterval(storyT) });
  sh.st = st; sh.slides = slides; sh.year = year;
  clearInterval(storyT); storyT = setInterval(() => { if (!sheets.includes(sh)) return clearInterval(storyT); if (st.i < slides.length - 1) { st.i++; sh.refresh(); } else clearInterval(storyT); }, 4800);
}
function yearCard(y) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, "#1c1c3a"); g.addColorStop(.5, "#5e5ce6"); g.addColorStop(1, "#ff2d55"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  const F = (sz, wt = 700) => `${wt} ${sz}px -apple-system, "SF Pro Display", "Helvetica Neue", Arial, sans-serif`;
  x.fillStyle = "rgba(255,255,255,.7)"; x.font = F(44, 600); x.fillText("MY YEAR IN THE GYM", 90, 200);
  x.fillStyle = "#fff"; x.font = F(220); x.fillText(String(y.year), 80, 420);
  const rows = [[y.days, "days trained"], [fmtN(y.kg / 1000) + " t", "lifted in total"], [Math.round(y.mins / 60) + " h", "in the gym"], [y.prs, "personal records"], [EX(y.fav[0]).name, "favourite exercise"]];
  rows.forEach(([v, l], i) => { const Y = 640 + i * 230; x.fillStyle = "rgba(255,255,255,.12)"; roundRect(x, 80, Y - 120, 920, 190, 36); x.fill(); x.fillStyle = "#fff"; x.font = F(String(v).length > 12 ? 64 : 96); x.fillText(String(v).slice(0, 24), 130, Y); x.fillStyle = "rgba(255,255,255,.75)"; x.font = F(38, 500); x.fillText(l, 130, Y + 50); });
  x.fillStyle = "rgba(255,255,255,.6)"; x.font = F(34, 500); x.fillText("Tracked with Coach 💪", 90, 1840);
  return c;
}

/* ============ import from Strong ============ */
// Strong exercise name → built-in exercise (same movement and equipment). Anything else becomes one of your own exercises.
const STRONG_MAP = {
  "bench press (barbell)": "bench-press", "incline bench press (barbell)": "incline-bench-press", "decline bench press (barbell)": "decline-bench-press",
  "bench press (dumbbell)": "dumbbell-bench-press", "incline bench press (dumbbell)": "incline-dumbbell-press", "chest press (machine)": "chest-press-machine",
  "chest fly (dumbbell)": "dumbbell-fly", "cable crossover": "cable-crossover", "pec deck (machine)": "pec-deck", "push up": "push-up", "chest dip": "chest-dip", "chest dip (assisted)": "chest-dip",
  "pull up": "pull-up", "pull up (assisted)": "pull-up", "chin up": "chin-up", "chin up (assisted)": "chin-up",
  "lat pulldown (cable)": "lat-pulldown", "lat pulldown - wide grip (cable)": "lat-pulldown", "lat pulldown - close grip (cable)": "close-grip-lat-pulldown",
  "seated row (cable)": "seated-cable-row", "seated row (machine)": "machine-row", "bent over row (barbell)": "barbell-row", "bent over one arm row (dumbbell)": "one-arm-dumbbell-row",
  "t bar row": "t-bar-row", "deadlift (barbell)": "deadlift", "rack pull (barbell)": "rack-pull", "back extension": "back-extension", "shrug (dumbbell)": "shrug",
  "strict military press (barbell)": "overhead-press", "overhead press (barbell)": "overhead-press", "shoulder press (dumbbell)": "dumbbell-shoulder-press", "arnold press (dumbbell)": "arnold-press",
  "lateral raise (dumbbell)": "lateral-raise", "lateral raise (cable)": "cable-lateral-raise", "front raise (dumbbell)": "front-raise", "reverse fly (dumbbell)": "rear-delt-fly", "reverse fly (machine)": "reverse-pec-deck",
  "face pull (cable)": "face-pull", "upright row (barbell)": "upright-row",
  "bicep curl (barbell)": "barbell-curl", "bicep curl (dumbbell)": "dumbbell-curl", "bicep curl (cable)": "cable-curl", "hammer curl (dumbbell)": "hammer-curl", "incline curl (dumbbell)": "incline-dumbbell-curl",
  "preacher curl (barbell)": "preacher-curl", "concentration curl (dumbbell)": "concentration-curl",
  "triceps pushdown (cable - straight bar)": "triceps-pushdown", "triceps pushdown (cable - rope)": "rope-pushdown", "triceps extension (dumbbell)": "overhead-triceps-extension",
  "skullcrusher (barbell)": "skull-crusher", "skullcrusher (ez bar)": "skull-crusher", "bench press - close grip (barbell)": "close-grip-bench-press", "triceps dip": "triceps-dip", "triceps dip (assisted)": "triceps-dip",
  "squat (barbell)": "back-squat", "front squat (barbell)": "front-squat", "goblet squat (kettlebell)": "goblet-squat", "goblet squat (dumbbell)": "goblet-squat",
  "leg press": "leg-press", "hack squat": "hack-squat", "leg extension (machine)": "leg-extension", "lying leg curl (machine)": "lying-leg-curl", "seated leg curl (machine)": "seated-leg-curl",
  "romanian deadlift (barbell)": "romanian-deadlift", "stiff leg deadlift (barbell)": "romanian-deadlift", "romanian deadlift (dumbbell)": "dumbbell-romanian-deadlift",
  "lunge (dumbbell)": "walking-lunge", "walking lunge (dumbbell)": "walking-lunge", "bulgarian split squat": "bulgarian-split-squat",
  "standing calf raise (machine)": "standing-calf-raise", "seated calf raise (plate loaded)": "seated-calf-raise", "seated calf raise (machine)": "seated-calf-raise",
  "hip adductor (machine)": "adductor-machine", "hip abductor (machine)": "abductor-machine", "hip thrust (barbell)": "hip-thrust", "glute bridge": "glute-bridge", "glute kickback (cable)": "cable-kickback",
  "plank": "plank", "crunch": "crunch", "crunches": "crunch", "hanging leg raise": "hanging-leg-raise", "cable crunch": "cable-crunch", "russian twist": "russian-twist", "ab wheel": "ab-wheel-rollout",
  "running (treadmill)": "treadmill", "cycling (indoor)": "stationary-bike", "rowing (machine)": "rowing-machine", "stair climber": "stair-climber",
};
// main muscle from an exercise name: the first rule that fits wins, so the order matters. A name that fits nothing counts for no muscle.
const NAME_MUSCLE = [
  ["Shoulders", /upright row|reverse (fly|flies|flye|pec)|rear delt|face pull|(external|internal) rotation|landmine press|push press|overhead press|military|arnold|(lateral|side|front|delt) raise|shoulder press|\bdelts?\b/],
  ["Core", /\babs?\b|abdominal|crunch|torso|rotation|rouleau|around the world|sit[- ]?up|(leg|knee) raise|oblique|plank|pallof|russian twist|wood ?chop|side bend|toes[- ]to[- ]bar|dead bug|hollow/],
  ["Legs", /leg (curl|ext|press)|squat|lunge|calf|calves|adductor|step[- ]?up|hamstring|romanian|stiff|\brdl\b|leg day/],
  ["Triceps", /tricep|skull|push[- ]?down|bench dip|jm press|french press|close[- ]grip.*(bench|press)|press.*close[- ]grip|^kickback/],
  ["Glutes", /hip thrust|abductor|abduction|glute|kickback/],
  ["Forearms", /wrist|forearm|farmer|gripper/],
  ["Biceps", /curl|bicep/],
  ["Back", /\brows?\b|pull[- ]?down|pull[- ]?up|chin[- ]?up|pullover|deadlift|rack pull|back ext|hyperext|shrug|superman|\blats?\b/],
  ["Chest", /chest|bench|\b(fly|flies|flye|flyes)\b|butterfly|\bpecs?\b|push[- ]?up|\bdips?\b|crossover|floor press|svend|(incline|decline|flat|hammer).*press/],
  ["Shoulders", /shoulder/]
];
const muscleOfName = n => (NAME_MUSCLE.find(([, re]) => re.test(n.toLowerCase())) || ["Full body"])[0];
// the rules used until 3.17.0: they put every unknown "press" under Shoulders. Only used once, to correct what they got wrong.
function oldMuscleOfName(n) {
  n = n.toLowerCase();
  let muscle = "Full body";
  if (/abs|crunch|torso|rotation|rouleau|around the world|sit up|leg raise|oblique/.test(n)) muscle = "Core";
  else if (/leg curl|leg ext|squat|lunge|leg press|calf|adductor|step up/.test(n)) muscle = "Legs";
  else if (/hip thrust|abductor|glute|kickback/.test(n)) muscle = "Glutes";
  else if (/tricep|skull|pushdown|bench dip/.test(n)) muscle = "Triceps";
  else if (/curl/.test(n)) muscle = "Biceps";
  else if (/upright row|reverse fly|rear delt|face pull/.test(n)) muscle = "Shoulders";
  else if (/chest|bench|fly|pec|push up|dip/.test(n)) muscle = "Chest";
  else if (/row|pulldown|pull up|chin up|deadlift|back ext|shrug|pullover|hyperext/.test(n)) muscle = "Back";
  else if (/shoulder|lateral|front raise|military|arnold|press/.test(n)) muscle = "Shoulders";
  return muscle;
}
function fixMuscles() {
  if (S.settings.muscleV === 1) return; S.settings.muscleV = 1; let n = 0;
  S.custom.forEach(c => { if (c.kind === "cardio" || c.muscle === "Cardio") return; const now = muscleOfName(c.name); if (now === c.muscle || now === "Full body" && !/press/i.test(c.name) || oldMuscleOfName(c.name) !== c.muscle) return; c.muscle = now; n++; const l = LIB.get(c.id); if (l) l.muscle = now; });
  if (n) save();
}
function strongGuess(name) {
  const n = name.toLowerCase(), par = (name.match(/\(([^)]+)\)/) || [])[1] || "";
  const kind = /running|elliptical|cycling|bike|walking \(|rowing \(machine\)|stair|treadmill|swim/.test(n) ? "cardio" : /plank|hold|wall sit/.test(n) ? "time" : null;
  const muscle = kind === "cardio" ? "Cardio" : muscleOfName(n);
  const p = par.toLowerCase();
  const equipment = /barbell|smith/.test(p) ? "Barbell" : /dumbbell/.test(p) ? "Dumbbell" : /cable/.test(p) ? "Cable" : /machine|plate loaded/.test(p) || (!p && /leg press|machine/.test(n)) ? "Machine" : /assisted|bodyweight/.test(p) ? "Bodyweight" : /kettlebell/.test(p) ? "Kettlebell" : /band/.test(p) ? "Bands" : /plate/.test(p) ? "Other" : "Other";
  return { muscle, equipment, kind };
}
function strongExercise(name, ctx) {
  const key = name.trim().toLowerCase();
  if (ctx.map[key]) return ctx.map[key];
  let id = STRONG_MAP[key] ? "b:" + STRONG_MAP[key] : null;
  if (id && !LIB.has(id)) id = null;
  if (!id) { const own = S.custom.find(c => c.name.toLowerCase() === key) || ctx.newCustom.find(c => c.name.toLowerCase() === key); if (own) id = own.id; }
  if (!id) { const g = strongGuess(name); const c = { id: "c:" + uid(), name: name.trim().slice(0, 60), muscle: g.muscle, equipment: g.equipment, cues: [], inc: g.equipment === "Machine" || g.equipment === "Cable" ? 2.5 : 2, ...(g.kind ? { kind: g.kind } : {}) }; ctx.newCustom.push(c); id = c.id; }
  ctx.map[key] = id; return id;
}
const strongAssisted = n => /assisted/i.test(n);
function strongDur(t) { t = String(t || ""); const h = +(t.match(/(\d+)\s*h/) || [0, 0])[1], m = +(t.match(/(\d+)\s*m(?!s)/) || [0, 0])[1], s = +(t.match(/(\d+)\s*s/) || [0, 0])[1]; return (h * 60 + m + s / 60) || null; }
function parseCSV(text) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === "," || c === ";") { row.push(f); f = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; } else f += c; }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => x !== ""));
}
// returns [{name, start, dur, note, exercises:[{name, note, sets:[{w,r,wu,min,km,sec}]}]}]
function parseStrongCSV(text) {
  const rows = parseCSV(text.replace(/^\uFEFF/, "")); if (!rows.length) return [];
  const H = rows[0].map(h => h.trim().toLowerCase()), col = n => H.indexOf(n);
  const c = { date: col("date"), wname: col("workout name"), dur: col("duration"), ex: col("exercise name"), order: col("set order"), w: col("weight"), r: col("reps"), dist: col("distance"), sec: col("seconds"), note: col("notes"), wnote: col("workout notes") };
  if (c.date < 0 || c.ex < 0) throw new Error("This doesn't look like a Strong export (no Date / Exercise Name columns).");
  const wk = new Map();
  rows.slice(1).forEach(r => {
    const ord = String(r[c.order] || "").trim(); if (/rest/i.test(ord)) return;
    const k = r[c.date] + "|" + r[c.wname];
    if (!wk.has(k)) { const d = String(r[c.date]).match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/); if (!d) return; wk.set(k, { name: (r[c.wname] || "Workout").trim(), start: new Date(+d[1], +d[2] - 1, +d[3], +d[4], +d[5], +(d[6] || 0)).getTime(), dur: strongDur(r[c.dur]), note: "", exercises: [] }); }
    const w = wk.get(k); if (c.wnote >= 0 && r[c.wnote] && !w.note) w.note = r[c.wnote].trim();
    const name = (r[c.ex] || "").trim(); if (!name) return;
    let e = w.exercises[w.exercises.length - 1]; if (!e || e.name !== name) { e = { name, note: "", sets: [] }; w.exercises.push(e); }
    if (c.note >= 0 && r[c.note] && !e.note) e.note = r[c.note].trim();
    e.sets.push({ w: num(r[c.w]) || 0, r: Math.round(num(r[c.r]) || 0), wu: /^w/i.test(ord), km: num(r[c.dist]) || 0, sec: num(r[c.sec]) || 0 });
  });
  return [...wk.values()];
}
const MONTHS_ANY = { january: 1, jan: 1, janvier: 1, february: 2, feb: 2, "février": 2, fevrier: 2, march: 3, mar: 3, mars: 3, april: 4, apr: 4, avril: 4, may: 5, mai: 5, june: 6, jun: 6, juin: 6, july: 7, jul: 7, juillet: 7, august: 8, aug: 8, "août": 8, aout: 8, september: 9, sep: 9, sept: 9, septembre: 9, october: 10, oct: 10, octobre: 10, november: 11, nov: 11, novembre: 11, december: 12, dec: 12, "décembre": 12, decembre: 12 };
function parseStrongText(text) {
  const lines = text.replace(/\r/g, "").split("\n").map(l => l.trim());
  const out = []; let w = null, e = null;
  const dateRe = /(\d{1,2})\.?\s+([a-zéû]+)\.?\s+(\d{4}).*?(\d{1,2})[:h](\d{2})/i;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]; if (!l || /^https?:\/\//.test(l)) continue;
    const dm = l.match(dateRe);
    if (dm && MONTHS_ANY[dm[2].toLowerCase()]) { const title = (out.length || w) && w && !w.exercises.length ? w.name : (lines.slice(0, i).reverse().find(x => x && !/^https?:/.test(x)) || "Workout");
      w = { name: title, start: new Date(+dm[3], MONTHS_ANY[dm[2].toLowerCase()] - 1, +dm[1], +dm[4], +dm[5]).getTime(), dur: null, note: "", exercises: [] }; out.push(w); e = null; continue; }
    if (!w) continue;
    const sm = l.match(/^(?:set\s*)?(w|warm[- ]?up|d|f)?\s*(\d+)?\s*:\s*(.+)$/i);
    if (/^notes?\s*:/i.test(l)) { if (e) e.note = l.replace(/^notes?\s*:\s*/i, ""); else w.note = l.replace(/^notes?\s*:\s*/i, ""); continue; }
    if (sm && e && /^(set|w|warm|d\d|f\d|\d)/i.test(l)) {
      const body = sm[3], st = { w: 0, r: 0, wu: /^w/i.test(sm[1] || "") || /^w/i.test(l), km: 0, sec: 0 };
      let m;
      if ((m = body.match(/([\d.,]+)\s*(kg|lb)s?\s*[×x*]\s*(\d+)/i))) { st.w = num(m[1]) * (/lb/i.test(m[2]) ? .4536 : 1); st.r = +m[3]; }
      else if ((m = body.match(/([+-]?[\d.,]+)\s*kg/i)) && (m = body.match(/(\d+)\s*reps?/i))) { st.r = +m[1]; }
      else if ((m = body.match(/(\d+)\s*reps?/i))) st.r = +m[1];
      if ((m = body.match(/([\d.,]+)\s*km/i))) st.km = num(m[1]);
      if ((m = body.match(/(\d+):(\d{2})(?::(\d{2}))?/))) st.sec = m[3] != null ? (+m[1] * 3600 + +m[2] * 60 + +m[3]) : (+m[1] <= 3 ? (+m[1] * 3600 + +m[2] * 60) : (+m[1] * 60 + +m[2]));
      e.sets.push(st); continue;
    }
    // otherwise: a new exercise name
    e = { name: l, note: "", sets: [] }; w.exercises.push(e);
  }
  out.forEach(w => { w.exercises = w.exercises.filter(x => x.sets.length); const n = w.exercises.reduce((a, x) => a + x.sets.length, 0); w.dur = w.dur || Math.max(30, Math.round(n * 2.6)); });
  return out.filter(w => w.exercises.length);
}
function strongPrepare(parsed) {
  const ctx = { map: {}, newCustom: [] }, workouts = [], skipped = [];
  parsed.sort((a, b) => a.start - b.start).forEach(pw => {
    if (S.workouts.some(x => Math.abs(x.start - pw.start) < 3 * 60e3) || workouts.some(x => Math.abs(x.start - pw.start) < 3 * 60e3)) { skipped.push(pw); return; }
    const exercises = pw.exercises.map(pe => {
      const id = strongExercise(pe.name, ctx), assisted = strongAssisted(pe.name);
      const cdef = ctx.newCustom.find(c => c.id === id), kd = cdef ? exKind(cdef) : kindOf(id);
      const noteKg = (pe.note.match(/(\d+(?:[.,]\d+)?)\s*kg/i) || [])[1];
      const sets = pe.sets.map(s => {
        if (kd === "cardio") return { w: 0, r: 0, done: true, min: r1((s.sec || 0) / 60), km: r1(s.km || 0) };
        if (kd === "time") return { w: 0, r: 0, done: true, sec: Math.round(s.sec || s.r || 0) };
        let w = s.w; if (assisted && w) w = -w; if (!w && noteKg && kd !== "bw" && !assisted && !/^(abs|crunch)/i.test(pe.name)) w = num(noteKg);
        return { w: r1(w * 100) / 100 || 0, r: s.r || 0, done: true, ...(s.wu ? { wu: true } : {}) };
      }).filter(s => s.min != null || s.sec != null ? (s.min || s.sec) : s.r > 0);
      return { exId: id, note: pe.note, sets, _maxNote: +(pe.note.match(/max\s*(\d+)/i) || [])[1] || null, _name: pe.name };
    }).filter(e => e.sets.length);
    if (!exercises.length) return;
    const dur = (pw.dur || 60) * 60e3;
    workouts.push({ id: uid(), name: pw.name.slice(0, 60), note: pw.note || "", start: pw.start, end: pw.start + dur, date: dkey(new Date(pw.start)), routineId: null, prs: 0, exercises, imported: "strong" });
  });
  // own exercises logged only with reps (no kg) are tracked as bodyweight
  ctx.newCustom.forEach(c => { if (c.kind) return; const all = workouts.flatMap(w => w.exercises.filter(e => e.exId === c.id).flatMap(e => e.sets)); if (all.length && all.every(x => !x.w)) { c.kind = "bw"; c.equipment = "Bodyweight"; } });
  const names = {}; workouts.forEach(w => names[w.name] = (names[w.name] || 0) + 1);
  const generic = /^(entra[iî]nement|afternoon|morning|evening|lunch|midday|night|workout)\b/i;
  const lastOf = n => [...workouts].reverse().find(w => w.name === n).date;
  const routineNames = Object.entries(names).filter(([n, c]) => c >= 3 && !generic.test(n) && !S.routines.some(r => r.name === n) && lastOf(n) >= addDays(dkey(), -120)).map(([n]) => n).sort();
  return { workouts, skipped, newCustom: ctx.newCustom, map: ctx.map, routineNames, makeRoutines: true };
}
function strongApply(pr) {
  pr.newCustom.forEach(c => { if (!S.custom.some(x => x.id === c.id)) { S.custom.push(c); LIB.set(c.id, { ...c, custom: true, images: [], instructions: [] }); } });
  // records, chronologically against everything already logged
  const best = {}; [...S.workouts].forEach(w => w.exercises.forEach(e => e.sets.filter(s => !s.wu && +s.r > 0).forEach(s => { const v = loadOf(e.exId, s.w) * (1 + s.r / 30); if (v > (best[e.exId] || 0)) best[e.exId] = v; })));
  const all = [...S.workouts, ...pr.workouts].sort((a, b) => a.start - b.start), imported = new Set(pr.workouts);
  const seen = {};
  all.forEach(w => { let prs = 0; w.exercises.forEach(e => { const top = Math.max(0, ...e.sets.filter(s => !s.wu && +s.r > 0).map(s => loadOf(e.exId, s.w) * (1 + s.r / 30))); if (!top) return; if (seen[e.exId] != null && top > seen[e.exId] + .01) prs++; seen[e.exId] = Math.max(seen[e.exId] || 0, top); }); if (imported.has(w)) w.prs = prs; });
  pr.workouts.forEach(w => { w.kcal = trainingKcal(w); });
  // coach targets from your latest sessions (only where Coach has nothing yet)
  const lastBy = {}, lastDate = {}; pr.workouts.forEach(w => w.exercises.forEach(e => { lastBy[e.exId] = e; lastDate[e.exId] = w.date; }));
  Object.entries(lastBy).forEach(([id, e]) => {
    const kd = kindOf(id); if (kd === "cardio" || kd === "time") return;
    const fresh = !S.prog[id] || S.prog[id].weight == null; const p = P(id);
    const ws = e.sets.filter(s => !s.wu && s.r > 0); if (!ws.length) return;
    if (e._maxNote && fresh) p.max = Math.min(60, e._maxNote);
    else if (fresh) p.max = Math.min(60, Math.max(p.max, Math.max(...ws.map(s => s.r)) + 2));
    if (fresh) {
      const W = Math.max(...ws.map(s => s.w)), atW = ws.filter(s => s.w === W);
      p.sets = Math.min(10, Math.max(1, ws.length));
      const lo = Math.min(...atW.map(s => s.r)); p.min = Math.max(1, Math.min(lo, p.max - 2));
      p.weight = W; p.lastTotal = atW.reduce((a, s) => a + s.r, 0);
      p.ready = lastDate[id] >= addDays(dkey(), -45) && atW.length >= p.sets && atW.every(s => s.r >= p.max); p.topHits = p.ready ? 1 : 0;
    }
    if (e.note && !S.exNotes[id]) S.exNotes[id] = e.note;
  });
  pr.workouts.forEach(w => w.exercises.forEach(e => { delete e._maxNote; delete e._name; }));
  S.workouts = all;
  if (!S.deload || !S.deload.last) S.deload = { ...(S.deload || {}), last: dkey() };
  if (pr.makeRoutines) pr.routineNames.forEach(n => { const last = [...pr.workouts].reverse().find(w => w.name === n); if (last) S.routines.push({ id: uid(), name: n, items: [...new Set(last.exercises.map(e => e.exId))] }); });
  // last session of each routine gets linked, so "Redo" and the plan work with it
  pr.workouts.forEach(w => { const r = S.routines.find(x => x.name === w.name); if (r) w.routineId = r.id; });
  save();
}
function strongSheet() {
  const st = { step: "pick", err: "" };
  const sh = openSheet(() => {
    let h = `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="closeSheet">Cancel</button><div class="ttl">Import from Strong</div>${st.step === "review" ? `<button class="navbtn bold" data-a="strongGo">Import</button>` : `<span style="width:60px"></span>`}</div>`;
    if (st.step === "pick") {
      h += `<div class="sec card guide"><p><b>Your full history (best):</b> in Strong go to <b>Profile → ⚙︎ Settings → Export Strong Data</b>, save the CSV file, then choose it below.</p><p><b>Single workouts:</b> in Strong open a workout → Share → save as text or copy it, then choose the files or paste the text below. You can pick several files at once.</p><p class="muted" style="font-size:13px">Everything is read on this phone. Nothing is uploaded.</p></div>
      <div class="sec"><button class="btn" data-a="strongFile">Choose CSV or text files</button><button class="btn gray mt" data-a="strongPaste">Paste workout text</button></div>${st.err ? `<div class="sec"><div class="card" style="color:var(--red);font-size:15px">${esc(st.err)}</div></div>` : ""}`;
    } else if (st.step === "busy") h += `<div class="empty"><div class="spinner"></div><br>Reading your workouts…</div>`;
    else if (st.step === "review") {
      const pr = st.pr, ws = pr.workouts, first = ws[0], last = ws[ws.length - 1];
      const sets = ws.reduce((a, w) => a + w.exercises.reduce((b, e) => b + e.sets.length, 0), 0);
      const exIds = new Set(); ws.forEach(w => w.exercises.forEach(e => exIds.add(e.exId)));
      const matched = [...exIds].filter(id => !id.startsWith("c:") || S.custom.some(c => c.id === id)).length;
      h += `<div class="sec"><div class="coach green"><span class="cicon">${IC.check}</span><div class="cbody"><b>${ws.length} workout${ws.length === 1 ? "" : "s"} ready</b><br>${ws.length ? `${(d => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`)(parseKey(first.date))} → ${(d => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`)(parseKey(last.date))}<br>${sets.toLocaleString("en-GB")} sets` : "Nothing new to add."}${pr.skipped.length ? `<br>${pr.skipped.length} already in Coach — skipped.` : ""}</div></div></div>`;
      h += `<div class="sec"><div class="group">${row({ t: "Exercises", v: String(exIds.size) })}${row({ t: "Matched to the library", s: "keep photos, how-to and video", v: String(matched) })}${row({ t: "Added as your own", s: "you can edit them afterwards", v: String(pr.newCustom.length) })}</div></div>`;
      if (pr.routineNames.length) h += `<div class="sec"><div class="group">${row({ t: "Create routines from your Strong workouts", s: esc(pr.routineNames.join(", ")), tail: `<div class="seg" style="margin:0;width:110px">${[[true, "Yes"], [false, "No"]].map(([v, l]) => `<button class="${pr.makeRoutines === v ? "on" : ""}" data-a="strongRoutines" data-v="${v ? 1 : 0}">${l}</button>`).join("")}</div>` })}</div></div>`;
      if (pr.newCustom.length) h += `<div class="sechead"><span>New exercises</span></div><div class="sec"><div class="group">${pr.newCustom.map(c => row({ t: esc(c.name), s: `${esc(c.muscle)} · ${esc(c.equipment)}${c.kind === "cardio" ? " · minutes & km" : ""}` })).join("")}</div></div>`;
      h += `<div class="sec"><div class="card muted" style="font-size:14px">The coach takes your latest weights, sets and the “Max … reps” from your Strong notes as targets. Assisted exercises are stored as minus kg. Exercises you already track in Coach keep their current targets.</div></div>`;
      h += `<div class="sec"><button class="btn green" data-a="strongGo" ${ws.length ? "" : "disabled style=\"opacity:.4\""}>Import ${ws.length} workout${ws.length === 1 ? "" : "s"}</button></div>`;
    }
    return h;
  });
  sh.st = st; return sh;
}
async function strongRead(texts) {
  const sh = topSheet(); if (!sh || !sh.st) return; sh.st.step = "busy"; sh.refresh();
  try {
    let parsed = [];
    texts.forEach(t => { if (/^\uFEFF?\s*"?date"?[,;]/i.test(t)) parsed.push(...parseStrongCSV(t)); else parsed.push(...parseStrongText(t)); });
    if (!parsed.length) throw new Error("No workouts found. Use the CSV from Strong's “Export Strong Data”, or a workout shared as text.");
    sh.st.pr = strongPrepare(parsed); sh.st.step = "review";
  } catch (e) { sh.st.step = "pick"; sh.st.err = e.message || String(e); }
  sh.refresh();
}

/* ============ interactive tutorial ============ */
const INCLINE = "b:incline-dumbbell-press";
const TOUR = [
  { tab: "gym", stack: [{ r: "gymHome" }], title: "Welcome to Coach 👋", text: "A 1-minute tour of everything the app does. I'll open each screen for you. Tap Next to go on, or Skip any time." },
  { tab: "gym", stack: [{ r: "gymHome" }], sel: "routines", title: "Your routines", text: "Save your workouts as routines (Push, Pull, Legs…), plan them on your week, and start one with a single tap. You can also share a routine as a link.", action: () => !S.routines.length && { label: "Add Push / Pull / Legs for me", fn: addTemplates } },
  { tab: "gym", stack: [{ r: "gymHome" }], sel: "start", title: "Live workouts", text: "Start a routine or an empty workout. You get a timer, last time's weights next to each set, warm-up sets added for heavy lifts, a plate calculator and an automatic rest timer. Tap ••• on an exercise to swap it for another machine — search, or let AI find it from a photo. Hold an exercise to drag it into a new order." },
  { tab: "gym", stack: [{ r: "gymHome" }], sel: "coach", title: "Your smart coach", text: "Each exercise has a rep range, say 8–12. Stay on the same weight until you hit 12 on every set — then the coach tells you to go heavier. If the new weight is too much, you stay and try again later." },
  { tab: "gym", stack: [{ r: "gymHome" }, { r: "lib" }], sel: "libsearch", title: "Exercise library", text: "Hundreds of exercises, searchable and filtered by muscle. Can't find one? Tap + to create your own." },
  { tab: "gym", stack: [{ r: "gymHome" }, { r: "ex", id: INCLINE, after: startDemo }], sel: "demo", title: "Form check", text: "Every exercise shows its start and finish position and a video button. Paste your favourite YouTube link with “My link” and it plays right here." },
  { tab: "gym", stack: [{ r: "gymHome" }, { r: "ex", id: INCLINE, after: startDemo }], sel: "target", title: "Sets, reps & weight", text: "Set your sets, min and max reps, your working weight and how big each jump is. Notes for seat height or grip go further down." },
  { tab: "gym", stack: [{ r: "gymHome" }], sel: "libhist", title: "History, recap & more", text: "Every workout is saved with time and kilos lifted — open one to redo it or share it as a picture. Here you also find your year recap, the muscle balance map and your badges." },
  { tab: "food", stack: [{ r: "foodHome" }], sel: "scan", title: "Scan your meal", text: "Take a photo of your plate. AI lists what it sees — you fix the names, adjust the grams and add it. No photo? Tap “Describe what you ate” and just type it." },
  { tab: "food", stack: [{ r: "foodHome" }], sel: "foodring", title: "Calories & macros", text: "Your calories for the day against your goal, plus protein, carbs and fat. Use + or the meal sections to add food by hand. Swipe a food left to delete it, and tap › at the top to log tomorrow's meals in advance. Sundays are a cheat day by default — no targets (change it in Settings)." },
  { tab: "sum", stack: [{ r: "sumHome" }], sel: "rings", title: "Your daily rings", text: "Red: calories eaten. Green: active calories burned. Blue: steps. Close them all for a great day. Tap the Burned or Sleep tile for a full breakdown." },
  { tab: "sum", stack: [{ r: "sumHome" }], sel: "week", title: "Every day of the week", text: "Swipe the day circles to scroll back through the weeks, and tap one for its numbers. Below: your balance, a coach verdict, the week chart and your 7-day averages." },
  { tab: "sum", stack: [{ r: "sumHome" }], sel: "watch", title: "Your Amazfit watch", text: "Steps, calories and sleep arrive through an automatic iPhone Shortcut. The setup guide is one tap away. The ⌚ icon on the Gym tab force-syncs, and the QR icon opens your gym entry pass." },
  { tab: "sum", stack: [{ r: "sumHome" }, { r: "settings" }], sel: "ai", title: "Settings", text: "Your goals, the coach rules, your cheat day and the AI key for meal scanning live here. You can share a copy of the app with a friend, and replay this tour, from here too." },
  { tab: "gym", stack: [{ r: "gymHome" }], title: "You're all set 💪", text: "Start with a routine, train, and let the coach tell you when to go heavier. Have a great session!" },
];
let tourI = -1;
function tourStart() { tourI = 0; tourShow(); }
function tourEnd() { tourI = -1; $$(".tour").forEach(e => e.remove()); S.tutorialDone = true; save(); stacks.gym = [{ r: "gymHome" }]; stacks.food = [{ r: "foodHome" }]; stacks.sum = [{ r: "sumHome" }]; setTab("gym"); render(); }
function setTab(t) { tab = t; $$(".view").forEach(v => v.classList.toggle("hidden", v.id !== "v-" + t)); $$(".tabbar button").forEach(b => b.classList.toggle("on", b.dataset.t === t)); }
function tourShow() {
  const st = TOUR[tourI]; if (!st) return tourEnd();
  while (sheets.length) closeSheet();
  setTab(st.tab); stacks[st.tab] = st.stack.map(x => ({ ...x })); render(); view().scrollTop = 0;
  let block = $(".tour-block"), hole = $(".tour-hole"), tip = $(".tour-tip");
  if (!block) { block = document.createElement("div"); block.className = "tour tour-block"; hole = document.createElement("div"); hole.className = "tour tour-hole"; tip = document.createElement("div"); tip.className = "tour tour-tip"; document.body.append(block, hole, tip); }
  const act = st.action && st.action();
  tip.innerHTML = `<div class="tt-step">${tourI + 1} of ${TOUR.length}</div><h3>${esc(st.title)}</h3><p>${esc(st.text)}</p>${act ? `<button class="btn small" style="width:100%;margin-top:10px" data-tour-act>${esc(act.label)}</button>` : ""}<div class="tt-btns"><button data-tour-skip>${tourI === TOUR.length - 1 ? "" : "Skip"}</button><span style="flex:1"></span>${tourI ? `<button data-tour-back>Back</button>` : ""}<button class="tt-next" data-tour-next>${tourI === TOUR.length - 1 ? "Let's go" : "Next"}</button></div>`;
  tip.querySelector("[data-tour-next]").onclick = () => { tourI++; tourShow(); };
  const bk = tip.querySelector("[data-tour-back]"); if (bk) bk.onclick = () => { tourI--; tourShow(); };
  tip.querySelector("[data-tour-skip]").onclick = tourEnd;
  const ab = tip.querySelector("[data-tour-act]"); if (ab) ab.onclick = () => { act.fn(); tourShow(); };
  setTimeout(() => {
    const el = st.sel && view().querySelector(`[data-tour="${st.sel}"]`);
    if (el) {
      const v = view(), r0 = el.getBoundingClientRect();
      v.scrollTop += r0.top - Math.max(110, (innerHeight - r0.height) / 2 - 120);
      const r = el.getBoundingClientRect(), p = 6;
      Object.assign(hole.style, { left: r.left - p + "px", top: r.top - p + "px", width: r.width + p * 2 + "px", height: Math.min(r.height, innerHeight * .5) + p * 2 + "px", opacity: 1 });
      const below = r.top + Math.min(r.height, innerHeight * .5) + 18, th = tip.offsetHeight;
      tip.style.top = (below + th < innerHeight - 90 ? below : Math.max(12, r.top - th - 18)) + "px";
    } else { Object.assign(hole.style, { left: "50%", top: "45%", width: "0px", height: "0px", opacity: 1 }); tip.style.top = Math.max(60, (innerHeight - tip.offsetHeight) / 2) + "px"; }
  }, 120);
}
/* ============ INPUTS ============ */
const I = {
  mySearch: el => { myQ = el.value; const l = $("#mylist"); if (l) l.innerHTML = myFoodsList(); },
  swapSearch: el => { const sh = topSheet(); if (!sh || !sh.list) return; sh.st.q = el.value; $("#swapl", sh.el).innerHTML = sh.list(); },
  libSearch: el => { libQ = el.value; const sh = topSheet(); if (sh && sh.pick) { $("#pickl", sh.el).innerHTML = libList(sh.pick); return; } const l = $("#liblist"); if (l) l.innerHTML = libList(); },
  exNote: el => { const v = el.value; if (v.trim()) S.exNotes[el.dataset.id] = v; else delete S.exNotes[el.dataset.id]; save(); },
  setW: el => {
    const ae = S.active.exercises[+el.dataset.e], si = +el.dataset.s, s = ae.sets[si], old = String(s.w ?? ""), nv = el.value.replace(",", ".");
    s.w = nv;
    if (!s.wu && !s.done) ae.sets.forEach((x, i) => { if (i > si && !x.done && !x.wu && x.t !== "drop" && String(x.w ?? "") === old) { x.w = nv; const inp = document.querySelector(`input[data-i="setW"][data-e="${el.dataset.e}"][data-s="${i}"]`); if (inp) inp.value = nv; } });
    // the warm-ups (if none done yet) follow the first working set's weight
    if (!s.wu && si === ae.sets.findIndex(isW) && +nv > 0 && !ae.sets.some(x => x.wu && x.done)) {
      // keep each warm-up at the same share of the working weight (e.g. 50 % and 75 %)
      const base = +ae.wuBase || +old; if (base > 0) { ae.wuBase = +nv;
        ae.sets.forEach((x, k) => { if (!x.wu || !(+x.w > 0)) return; if (x.wuPct == null) x.wuPct = +x.w / base; x.w = String(roundStep(x.wuPct * +nv, ae.exId)); const inp = document.querySelector(`input[data-i="setW"][data-e="${el.dataset.e}"][data-s="${k}"]`); if (inp) inp.value = x.w; }); }
    }
    save();
  },
  setMin: el => { S.active.exercises[+el.dataset.e].sets[+el.dataset.s].min = el.value.replace(",", "."); save(); treadKcalRefresh(+el.dataset.e); },
  setKmh: el => { S.active.exercises[+el.dataset.e].sets[+el.dataset.s].kmh = el.value.replace(",", "."); save(); treadKcalRefresh(+el.dataset.e); },
  setInc: el => { S.active.exercises[+el.dataset.e].sets[+el.dataset.s].inc = el.value.replace(",", "."); save(); treadKcalRefresh(+el.dataset.e); },
  setKm: el => { S.active.exercises[+el.dataset.e].sets[+el.dataset.s].km = el.value.replace(",", "."); save(); },
  setSec: el => { S.active.exercises[+el.dataset.e].sets[+el.dataset.s].sec = el.value.replace(/\D/g, ""); save(); },
  setR: el => { S.active.exercises[+el.dataset.e].sets[+el.dataset.s].r = el.value.replace(/\D/g, ""); save(); },
  aeNote: el => { S.active.exercises[+el.dataset.e].note = el.value; save(); },
  wkName: el => { S.active.name = el.value; save(); },
  wkNote: el => { S.active.note = el.value; save(); },
  scanName: el => { topSheet().st.items[+el.dataset.k].name = el.value; },
  scanNote: el => { topSheet().st.note = el.value; },
  scanGrams: el => { const sh = topSheet(), it = sh.st.items[+el.dataset.k]; it.grams = Math.round(num(el.value)) || 0; const kc = $(`[data-kc="${el.dataset.k}"]`, sh.el); if (kc) kc.textContent = fmtN(it.kcal100 * it.grams / 100) + " kcal"; },
  foodSearch: el => { const sh = topSheet(); sh.st.q = el.value; $("#pickl", sh.el).innerHTML = pickerList(el.value); },
};
const C = {
  gymSet: el => { const k = el.dataset.k; if (/^db/.test(k)) delete gymCfg().dbList; if (k === "kb") gymCfg().kb = el.value; else { const n = num(el.value); if (n > 0) gymCfg()[k] = n; else delete gymCfg()[k]; } save(); rerender(); },
  tabName: el => { tabCfg().names[el.dataset.k] = el.value.trim().slice(0, 14); save(); applyTabs(); },
  remTime: el => { if (/^\d{2}:\d{2}$/.test(el.value)) { S.settings.remTime = el.value; save(); } },
  remBefore: el => { S.settings.remBefore = +el.value; save(); },
  setting: el => { const k = el.dataset.k; const numeric = !["name", "gistId"].includes(k); let v = el.value.trim(); if (numeric) { v = num(v); if (isNaN(v)) return; } if (k === "gistId") { const m = v.match(/([0-9a-f]{20,})/i); v = m ? m[1] : v; S.settings.lastSync = 0; } S.settings[k] = v; save(); if (k === "gistId" && v) syncGist(true); },
  secret: el => { setSecret(el.dataset.k, el.value.trim()); },
};

/* ============ boot ============ */
function boot() {
  fixMuscles();
  /* long-press: elements with data-hold run that action after ~0.5 s and swallow the click that follows */
  let holdT = null, holdEl = null, holdXY = null, holdFired = false;
  const holdEnd = () => { clearTimeout(holdT); holdT = null; if (holdEl) holdEl.classList.remove("holding"); holdEl = null; };
  document.addEventListener("pointerdown", e => {
    const el = e.target.closest("[data-hold]"); holdFired = false; if (!el || e.target.closest("button")) return;
    holdEl = el; holdXY = [e.clientX, e.clientY]; el.classList.add("holding");
    holdT = setTimeout(() => { const fn = A[el.dataset.hold]; holdFired = true; holdEnd(); try { navigator.vibrate && navigator.vibrate(12); } catch (_) {} if (fn) fn(el.dataset, el); }, 480);
  });
  document.addEventListener("pointermove", e => { if (holdEl && Math.hypot(e.clientX - holdXY[0], e.clientY - holdXY[1]) > 10) holdEnd(); });
  ["pointerup", "pointercancel"].forEach(t => document.addEventListener(t, holdEnd));
  document.addEventListener("scroll", holdEnd, true);
  document.addEventListener("selectstart", e => { const n = e.target.nodeType === 1 ? e.target : e.target.parentElement; if (n && n.closest("[data-hold]")) e.preventDefault(); });
  document.addEventListener("contextmenu", e => { if (e.target.closest("[data-hold]")) e.preventDefault(); });
  document.addEventListener("click", e => {
    if (holdFired) { holdFired = false; e.preventDefault(); e.stopPropagation(); return; }
    const el = e.target.closest("[data-a]"); if (!el) return;
    const fn = A[el.dataset.a]; if (!fn) return;
    e.preventDefault(); fn(el.dataset, el, e);
  });
  document.addEventListener("input", e => { const el = e.target.closest("[data-i]"); if (el && I[el.dataset.i]) I[el.dataset.i](el); });
  document.addEventListener("change", e => { const el = e.target.closest("[data-c]"); if (el && C[el.dataset.c]) C[el.dataset.c](el); });
  $$(".view").forEach(v => v.addEventListener("scroll", () => onScroll(v), { passive: true }));
  $$(".tabbar button").forEach(b => b.onclick = () => switchTab(b.dataset.t));
  importFromURL();
  applyTabs();
  render();
  setTimeout(importRoutineFromHash, 400);
  setInterval(tick, 1000);
  loadFullLibrary();
  syncGist(false);
  setTimeout(watchNudge, 4000);
  setTimeout(cloudInit, 50);
  edgeSwipeBack(); rowSwipe(); fixViewport(); pullRefresh();
  // one-off: build "No gym day" from the Gym day meals — same breakfast & morning snack, 100 g rice at lunch and dinner, 200 g Greek yogurt before training
  if (!S.settings.colorMode && S.settings.tabAccent && Object.keys(S.settings.tabAccent).length) S.settings.colorMode = "page";
  if (!S.settings.badgeResetV1) { S.badges = []; S.settings.badgeSince = Date.now(); S.settings.levelUpsBase = S.levelUps || 0; S.settings.badgeResetV1 = 1; save(); }
  if (!S.settings.restMenuV1) { try {
    menus(); const gym = (S.savedMeals || []).filter(m => menuOf(m) === "gym"), hasRest = (S.savedMeals || []).some(m => menuOf(m) === "rest");
    if (gym.length && !hasRest && menus().some(x => x.id === "rest")) {
      const kind = m => /pre|workout|training/i.test(m.name) || m.slot === "pretrain" ? "pre" : /morning|snack/i.test(m.name) || m.slot === "morning" ? "morning" : /lunch/i.test(m.name) || m.slot === "lunch" ? "lunch" : /dinner/i.test(m.name) || m.slot === "dinner" ? "dinner" : /breakfast/i.test(m.name) || m.slot === "breakfast" ? "breakfast" : "other";
      const yog = gym.flatMap(m => m.items).find(i => /greek|yog|skyr/i.test(i.name)) || allFoods().find(f => /greek yogurt/i.test(f.name));
      gym.forEach((m, k) => {
        const c = JSON.parse(JSON.stringify(m)); c.id = uid(); c.menu = "rest"; c.order = m.order ?? k;
        c.name = /gym day/i.test(m.name) ? m.name.replace(/gym day/i, "No gym day") : `${m.name} (no gym)`;
        const kd = kind(m);
        if (kd === "lunch" || kd === "dinner") c.items.forEach(i => { if (/rice|riz/i.test(i.name)) i.grams = 100; });
        if (kd === "pre" && yog) c.items = [{ name: yog.name, kcal100: yog.kcal100, p100: yog.p100, c100: yog.c100, f100: yog.f100, grams: 200, ...(yog.fid ? { fid: yog.fid } : yog.id ? { fid: yog.id } : {}) }];
        S.savedMeals.push(c);
      });
      setTimeout(() => toast("No gym day menu created from your Gym day meals"), 1500);
    }
    S.settings.restMenuV1 = 1; save();
  } catch (e) { } }
  if (!S.settings.menusV1) { menus(); (S.savedMeals || []).forEach(m => { if (!m.menu) m.menu = /no gym|rest/i.test(m.name) ? "rest" : "gym"; }); S.settings.menusV1 = 1; save(); }
  if (!S.settings.mealsV2) { const mv = { "Greek yogurt bowl": "morning", "Pre-training oats": "pretrain" }; (S.savedMeals || []).forEach(m => { if (mv[m.name] && m.slot === "snack") { m.slot = mv[m.name]; Object.values(S.meals).forEach(L => L.forEach(i => { if (i.mealId === m.id && i.meal === "snack") i.meal = m.slot; })); } }); S.settings.mealsV2 = 1; save(); }
  try { Object.keys(S.portions || {}).forEach(k => { S.portions[k] = cleanPortions(S.portions[k].filter(p => !(p.g === 100 && /^1 serving/.test(p.label)))); if (!S.portions[k].length) delete S.portions[k]; }); save(); } catch (e) { } addEventListener("online", refreshSync); addEventListener("offline", refreshSync); applyTheme(); try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme); } catch (e) { }
  try { gumFood(); rankCheck(); rerender(); } catch (e) { }
  checkUpdate(); document.addEventListener("visibilitychange", () => { if (!document.hidden) { checkUpdate(); gumSync(); } }); gumSync();
  registerSW(); setTimeout(autoBackup, 3000);
  getSample();
  if (S.active) setTimeout(openActive, 200);
  else if (!S.tutorialDone) setTimeout(() => tourStart(), 700);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { if (dkey() !== foodDay && tab === "food" && foodDay < dkey()) { /* keep user's choice */ } if (S.settings.awaitShortcut && Date.now() - S.settings.awaitShortcut < 5 * 60000) { S.settings.awaitShortcut = 0; save(); toast("Getting your watch data…"); [1500, 8000, 20000, 32000, 45000].forEach((ms, i) => setTimeout(async () => { await syncGist(false, true); rerender(); if (i === 1) { const h = S.health[dkey()] || {}; toast(S.settings.syncErr ? "Sync failed — tap the watch icon" : `Updated ✓ ${fmtN(h.steps || 0)} steps · ${fmtN(h.active || 0)} active kcal${h.sleep ? " · sleep " + fmtHm(h.sleep) : ""}`); } }, ms)); } else syncGist(false); autoBackup(); } });
}
// iOS standalone PWA: CSS viewport units (dvh / fixed bottom:0) don't reliably reach the true
// bottom edge in portrait, leaving a black band under the tab bar. window.innerHeight is always
// correct in both orientations, so we drive the app-shell height from it.
function setAppH() {
  // Size the shell to the real web-view height. Never overshoot (that clips the tab bar off the
  // bottom). If iOS hands the standalone view fewer px than the physical screen, that leftover
  // strip is outside the web view and only a fresh Home-Screen re-add can reclaim it.
  document.documentElement.style.setProperty("--app-h", window.innerHeight + "px");
}
setAppH();
[60, 250, 600, 1200].forEach(ms => setTimeout(setAppH, ms));
addEventListener("load", setAppH);
addEventListener("resize", setAppH);
addEventListener("orientationchange", () => { setAppH(); [60, 200, 500].forEach(ms => setTimeout(setAppH, ms)); });
if (window.visualViewport) visualViewport.addEventListener("resize", setAppH);

stStart(boot);

// rest bar sits above the tab bar on the main screens, at the bottom inside sheets
function syncBarPos() { document.body.classList.toggle("in-sheet", sheets.length > 0); }
{ const _o = openSheet, _c = closeSheet;
  openSheet = function (...a) { const r = _o.apply(this, a); syncBarPos(); return r; };
  closeSheet = function (...a) { const r = _c.apply(this, a); syncBarPos(); setTimeout(syncBarPos, 450); return r; }; }
syncBarPos();

// live kcal line under the treadmill table while typing
function treadKcalRefresh(ei) { try { const ae = S.active && S.active.exercises[ei], el = $(`[data-tkcal="${ei}"]`); if (!ae || !el || !isTread(ae.exId)) return; const bw = S.settings.bodyWeight || 75, est = ae.sets.reduce((n, s) => n + setKcal(ae.exId, { min: s.min || s.phMin, kmh: s.kmh || s.phKmh, inc: s.inc || s.phInc }, bw), 0); el.textContent = `≈ ${Math.round(est)} kcal` + (ae.sets.some(s => nz(s.kmh || s.phKmh)) ? "" : " · add your speed for a better estimate"); } catch (e) { } }

// default treadmill pace (5 km/h, 5 % incline) for workouts already running
try { if (S.active) { let ch = false; S.active.exercises.forEach(e => { if (isTread(e.exId)) e.sets.forEach(x => { if (!x.phKmh) { x.phKmh = "5"; ch = true; } if (!x.phInc) { x.phInc = "5"; ch = true; } }); }); if (ch) save(); } } catch (e) { }

// re-read nutrition for a day's log from My foods and the saved meals (grams stay as logged)
function refreshDayFood(day) {
  const L = S.meals[day] || [], low = x => String(x || "").trim().toLowerCase(), N = ["kcal100", "p100", "c100", "f100"];
  const findFood = x => (S.customFoods || []).find(f => (x.fid && f.id === x.fid)) || (S.customFoods || []).find(f => low(f.name) === low(x.name));
  const dayK = () => L.reduce((a, i) => a + (i.kcal100 || 0) * (+i.grams || 0) / 100, 0), before = dayK(); let changed = 0;
  const apply = (x, src) => { if (!src) return false; let d = false; N.forEach(k => { const v = +src[k] || 0; if (Math.abs((+x[k] || 0) - v) > .05) { x[k] = v; d = true; } }); return d; };
  L.forEach(e => {
    if (Array.isArray(e.parts) && e.parts.length) {
      const sm = (S.savedMeals || []).find(m => m.id === e.mealId); let d = false;
      e.parts.forEach(pt => { const it = sm && (sm.items || []).find(i => (pt.fid && i.fid === pt.fid) || low(i.name) === low(pt.name)); if (apply(pt, findFood(pt) || it)) d = true; });
      if (d) { const t = mealTotals({ items: e.parts }), g = Math.max(1, t.g); Object.assign(e, { grams: Math.round(g), kcal100: r1(t.k / g * 100), p100: r1(t.p / g * 100), c100: r1(t.c / g * 100), f100: r1(t.f / g * 100) }); changed++; }
    } else if (apply(e, findFood(e))) changed++;
  });
  // also bring the saved meals' own ingredients in line with My foods
  (S.savedMeals || []).forEach(m => (m.items || []).forEach(i => apply(i, findFood(i))));
  if (changed) save();
  return { changed, before: Math.round(before), after: Math.round(dayK()) };
}
// one-time refresh of today after the food values were re-scanned
try { if (!S.settings.foodRefresh1) { S.settings.foodRefresh1 = 1; const r = refreshDayFood(dkey()); save(); if (r.changed) setTimeout(() => { toast(`Today updated: ${r.changed} item${r.changed > 1 ? "s" : ""} · ${fmtN(r.before)} → ${fmtN(r.after)} kcal`); rerender(); }, 1200); } } catch (e) { }

// calorie goal from measured burn (watch when available) + the goal's surplus/deficit, and the planned meals' total
function goalCalc() {
  const g = S.settings, bw = g.bodyWeight || 75, [lo, hi] = goalBand(), mid = Math.round((lo + hi) / 2 / 10) * 10, today = dkey();
  const days = Array.from({ length: 21 }, (_, i) => addDays(today, -(i + 1)));
  const wDay = new Set((S.workouts || []).map(w => (w.date || "").slice(0, 10) || dkey(new Date(w.start))));
  const wat = days.map(k => [k, S.health[k]]).filter(([, h]) => h && h.src === "watch");
  const restW = wat.map(([, h]) => h.resting).filter(x => x > 800), rest = restW.length >= 3 ? median(restW) : (g.restingEst || 1750);
  const gymW = wat.filter(([k, h]) => wDay.has(k) && h.active > 0).map(([, h]) => h.active), offW = wat.filter(([k, h]) => !wDay.has(k) && h.active > 0).map(([, h]) => h.active);
  const lastW = (S.workouts || []).filter(w => w.end).slice(-10).map(w => trainingKcal(w)).filter(x => x > 0);
  const gymActive = gymW.length >= 3 ? median(gymW) : (lastW.length ? median(lastW) : 500) + 250, offActive = offW.length >= 3 ? median(offW) : 250;
  const rnd = x => Math.round(x / 10) * 10;
  const src = gymW.length >= 3 || restW.length >= 3 ? "Based on your watch data from the last 3 weeks." : "Based on your workouts and estimates — gets more accurate once watch data comes in.";
  // perfect day = the gym-day menu's routine meals, one per meal slot
  let plan = null, planName = "";
  try { const mid0 = (menus().find(m => /gym/i.test(m.name) && !/no/i.test(m.name)) || menus()[0]); planName = mid0.name; const seen = new Set(), t = { k: 0, p: 0, c: 0, f: 0 };
    routineMeals().filter(m => menuOf(m) === mid0.id).forEach(m => { if (seen.has(m.slot)) return; seen.add(m.slot); const x = mealTotals(m), sv = Math.max(1, +m.servings || 1); t.k += x.k / sv; t.p += x.p / sv; t.c += x.c / sv; t.f += x.f / sv; });
    if (seen.size) plan = t; } catch (e) { }
  return { bw, rest: rnd(rest), gymActive: rnd(gymActive), offActive: rnd(offActive), mid, gym: rnd(rest + gymActive + mid), off: rnd(rest + offActive + mid), plan, planName, src };
}

/* ---- per-exercise weights from a photo (machine stack, cable, plate-loaded) ---- */
function gymPlates() { const l = gymCfg().plateList; return l && l.length ? l : [1.25, 2.5, 5, 10, 15, 20, 25].filter(x => x >= GV("plate")); };
// totals you can load on a plate-loaded machine (any mix of your plates), up to 160 kg of plates
function plateTotals(plates) { const ps = [...new Set(plates.filter(x => x > 0))]; const sums = new Set([0]); ps.forEach(pl => [...sums].forEach(x => { for (let n = 1; n <= 8; n++) { const v = (x => Math.round(x * 100) / 100)(x + pl * n); if (v <= 160) sums.add(v); } })); return [...sums].filter(x => x > 0).sort((a, b) => a - b); }
function plateLoaded(id) { return /lever|plate[- ]?loaded|hammer strength|leg press|hack squat|t-?bar|sled/i.test(`${EX(id).name} ${EX(id).equipment || ""}`); }
function usePlatesFor(id, quiet) { P(id); S.prog[id].wMode = "plates"; delete S.prog[id].wList; delete S.prog[id].step; save(); if (!quiet) { rerender(); toast(`${EX(id).name}: uses your plates`); } }
function wLogChip(ae) {
  const id = ae.exId, k = kindOf(id), fam = eqFamily(id), p = S.prog[id];
  if (k !== "w" || ["db", "bb", "ez", "kb"].includes(fam) || (p && (p.wMode || (p.wList && p.wList.length))) || (S.wLogSkip || {})[id] === dkey()) return "";
  // obviously plate-loaded and the plates are already known → set it up silently, nothing to ask
  if (plateLoaded(id) && gymCfg().plateList) { usePlatesFor(id, true); return ""; }
  return `<div class="wlog"><button class="wlogbtn" data-a="wPlates" data-id="${esc(id)}">🏋️ Uses my plates</button><button class="wlogbtn" data-a="wLog" data-id="${esc(id)}">📸 Weight stack</button><button class="wlogx" data-a="wLogLater" data-id="${esc(id)}" aria-label="Not today">✕</button></div>`;
}
function wPrompt(name) { return `This photo shows the weights of a gym machine used for "${name}". It is either a weight stack (numbered plates with a pin) or a plate-loaded machine. Read every weight number on the stack, top to bottom (in kg; if clearly lb, convert to kg and round to 0.5). If the stack has a small add-on weight (e.g. +1.25 or +2.5 kg) note it. Reply with JSON only: {"type":"stack" or "plates","weights":[5,10,15],"addon":0,"start":0,"note":"short remark if unclear"}. For a plate-loaded machine put the plate sizes you see in "weights" and the machine's own starting weight in "start" if printed (else 0). If you can't read any number reply {"weights":[],"note":"why"}.`; }
// pick one or several photos (camera or library), read them all, merge the weights
function pickPhotos(cb) { const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.multiple = true; inp.onchange = () => { const fs = [...(inp.files || [])]; if (fs.length) cb(fs); }; inp.click(); }
async function readWeightPhotos(files, prompt, label) {
  const wait = openSheet(() => `<div class="grab"></div><div class="empty"><div class="spinner"></div><br>Reading ${files.length > 1 ? files.length + " photos" : "the photo"} · ${esc(label)}…</div>`, { cls: "half" });
  const out = { stack: [], plates: [], start: 0, addon: 0, notes: [] };
  try {
    for (const f of files) {
      try { const img = await fileToJpeg(f, 1600), o = await analyzeFood(img, prompt); const ws = (o.weights || []).map(Number).filter(x => x > 0);
        if (o.type === "plates") { out.plates.push(...ws); if (+o.start) out.start = +o.start; } else out.stack.push(...ws);
        if (+o.addon > 0) out.addon = +o.addon; if (o.note) out.notes.push(o.note);
      } catch (e) { if (e.message === "NOKEY") throw e; out.notes.push("One photo couldn't be read."); }
    }
  } finally { closeSheet(wait); }
  return out;
}
function machineListFrom(o) { let l = uniqSort(o.stack); if (o.addon > 0) l = uniqSort([...l, ...l.map(x => x + o.addon)]); if (o.plates.length) l = uniqSort([...l, ...plateTotals(uniqSort(o.plates)).map(x => x + (o.start || 0))]); return l; }
function wLogStart(id) {
  pickPhotos(async files => {
    let list = [], note = "";
    try { const o = await readWeightPhotos(files, wPrompt(EX(id).name), EX(id).name); list = machineListFrom(o); note = o.notes.join(" "); }
    catch (e) { if (e.message === "NOKEY") note = "Add your AI key in Settings to read photos — or type the weights in below."; }
    wLogReview(id, list, note, true);
  });
}
function wLogReview(id, list, note, fromPhoto, mode) {
  const p = S.prog[id] || {}, cur = p.wList || [];
  mode = mode || (fromPhoto || list.length ? "list" : p.wMode || (cur.length ? "list" : eqFamily(id) === "db" ? "db" : plateLoaded(id) ? "plates" : "list"));
  wEditor({ title: EX(id).name, sub: "Machine weights", machine: id, mode, sled: +p.sled || 0, list: list.length ? list : cur, note, prompt: wPrompt(EX(id).name), plates: true,
    onSave: l => { P(id); Object.assign(S.prog[id], { wList: l, wSrc: fromPhoto ? "photo" : "manual", wAt: Date.now() }); delete S.prog[id].wMode; delete S.prog[id].step; save(); resnapActive(id); toast(`${EX(id).name}: ${l.length} weights saved`); },
    onPlates: sled => { P(id); Object.assign(S.prog[id], { wMode: "plates", sled }); delete S.prog[id].wList; delete S.prog[id].wSrc; delete S.prog[id].step; save(); resnapActive(id); toast(`${EX(id).name}: uses your plates`); },
    onDb: () => { P(id); S.prog[id].wMode = "db"; ["wList", "wSrc", "sled", "step"].forEach(k => delete S.prog[id][k]); save(); resnapActive(id); toast(`${EX(id).name}: uses your dumbbells`); },
    onClear: cur.length || p.wMode ? () => { ["wList", "wSrc", "wMode", "sled"].forEach(k => delete S.prog[id][k]); save(); resnapActive(id); toast(`${EX(id).name}: back to the defaults`); } : null });
}
/* ---- clean table editor for a list of weights ---- */
function wEditor({ title, sub = "", list = [], note = "", prompt, plates, onSave, onClear, machine, mode = "list", sled = 0, onPlates, onDb }) {
  const sh = openSheet(sh => {
    if (!sh.st) return "";
    const st = sh.st, L = st.list, valid = uniqSort(L.map(x => parseFloat(String(x).replace(",", "."))));
    const seg = st.machine ? `<div class="seg wedseg"><button class="${st.mode === "plates" ? "on" : ""}" data-a="wedMode" data-m="plates">🏋️ Plates</button><button class="${st.mode === "db" ? "on" : ""}" data-a="wedMode" data-m="db">💪 Dumbbells</button><button class="${st.mode === "list" ? "on" : ""}" data-a="wedMode" data-m="list">📋 Own list</button></div>` : "";
    if (st.machine && st.mode === "db") { const g = dbGrid(), dl = g.list || (() => { const o = []; for (let x = g.min; x <= g.max + 1e-6 && o.length < 200; x = r2(x + g.step)) o.push(x); return o; })();
      return `<div class="sheethead"><button class="navbtn" data-a="wedCancel">Cancel</button><div class="ttl ell">${esc(title)}</div><button class="navbtn" style="font-weight:600" data-a="wedSave">Save</button></div>
      <div class="px">${seg}<div class="wedsub">Uses the dumbbells at your gym</div></div>
      <div class="sec"><div class="group">${row({ t: "Your dumbbells", s: `${dl.length} weights · ${fmtKg(dl[0])}–${fmtKg(dl[dl.length - 1])} kg`, a: "wpEdit", d: { k: "db" }, chev: 1 })}</div><div class="secfoot">Change the dumbbells once on the Weights page — every dumbbell exercise follows.</div></div>
      ${st.onClear ? `<div class="sec"><button class="btn gray" style="color:var(--red)" data-a="wedClear">Reset this exercise</button></div>` : ""}<div style="height:30px"></div>`; }
    if (st.machine && st.mode === "plates") { const pl = gymPlates(), ws = uniqSort(plateTotals(pl).map(x => (+st.sled || 0) + 2 * x)), mx = ws.filter(x => x <= 400);
      return `<div class="sheethead"><button class="navbtn" data-a="wedCancel">Cancel</button><div class="ttl ell">${esc(title)}</div><button class="navbtn" style="font-weight:600" data-a="wedSave">Save</button></div>
      <div class="px">${seg}<div class="wedsub">Plate-loaded · same plates on both sides</div></div>
      <div class="sec"><div class="group">${row({ t: "Your plates", s: pl.map(fmtKg).join(" · ") + " kg", a: "wpEdit", d: { k: "plates" }, chev: 1 })}${row({ t: "Machine's own weight", s: "Leave 0 to count only the plates", tail: `<input class="inl" data-sled="1" inputmode="decimal" value="${esc(fmtKg(+st.sled || 0))}" style="width:70px"><span class="v" style="margin-left:4px">kg</span>` })}</div></div>
      <div class="sechead"><span>Weights you can load · ${mx.length}</span></div><div class="sec"><div class="card wedchips">${mx.slice(0, 40).map(x => `<span>${fmtKg(x)}</span>`).join("")}${mx.length > 40 ? `<span class="muted">… up to ${fmtKg(mx[mx.length - 1])}</span>` : ""}</div><div class="secfoot">During a workout, tap the plate line under the sets to see exactly what goes on each side.</div></div>
      ${st.onClear ? `<div class="sec"><button class="btn gray" style="color:var(--red)" data-a="wedClear">Reset this machine</button></div>` : ""}<div style="height:30px"></div>`; }
    return `<div class="sheethead"><button class="navbtn" data-a="wedCancel">Cancel</button><div class="ttl ell">${esc(title)}</div><button class="navbtn" style="font-weight:600" data-a="wedSave">Save</button></div>
    <div class="px">${seg}<div class="wedsub">${esc(sub)}${valid.length ? ` · <b>${valid.length}</b> weights · ${fmtKg(valid[0])}–${fmtKg(valid[valid.length - 1])} kg` : ""}</div>${st.note ? `<div class="wednote">${esc(st.note)}</div>` : ""}
    <div class="wedacts"><button class="btn small gray" data-a="wedPhotos">📸 Add from photos</button>${plates ? `<button class="btn small gray" data-a="wedPlates">🏋️ From my plates</button>` : ""}</div></div>
    <div class="sec"><div class="group wedtable">${L.length ? L.map((x, i) => `<div class="row wedrow swipe" data-sdel="wedDel" data-i="${i}"><span class="wednum">${i + 1}</span><input class="wedin" data-wv="${i}" inputmode="decimal" value="${esc(x)}" placeholder="0"><span class="wedkg">kg</span></div>`).join("") : `<div class="empty" style="padding:22px">No weights yet — add photos or type them in.</div>`}
    <button class="row wedadd" data-a="wedAdd">＋ Add weight</button></div><div class="secfoot">Sorted lightest to heaviest when you save. Tap a number to change it.</div></div>
    ${st.onClear ? `<div class="sec"><button class="btn gray" style="color:var(--red)" data-a="wedClear">Remove these weights</button></div>` : ""}<div style="height:30px"></div>`;
  }, { cls: "full" });
  sh.st = { list: list.map(fmtKg), note, prompt, onSave, onClear, plates, machine, mode, sled, onPlates, onDb };
  sh.refresh(); return sh;
}
document.addEventListener("input", e => { const el = e.target.closest && e.target.closest("[data-sled]"); if (!el) return; const sh = topSheet(); if (sh && sh.st && sh.st.machine) sh.st.sled = el.value; });
document.addEventListener("input", e => { const el = e.target.closest && e.target.closest("[data-wv]"); if (!el) return; const sh = topSheet(); if (sh && sh.st && sh.st.list) sh.st.list[+el.dataset.wv] = el.value; });

/* ---- Weights page: plates, dumbbells, kettlebells and every machine ---- */
function routineExIds() { return [...new Set((S.routines || []).flatMap(r => (r.items || []).map(x => typeof x === "string" ? x : x && (x.exId || x.id))).filter(Boolean))]; }
function isMachineEx(id) { return kindOf(id) === "w" && !["db", "bb", "ez", "kb"].includes(eqFamily(id)); }
function weightsEdit(k, id) {
  const c = gymCfg();
  if (k === "plates") wEditor({ title: "Weight plates", sub: "Plates at your gym", list: gymPlates(), prompt: gymPrompt(GYM_SCAN.plates[1]), onSave: l => { c.plateList = l; c.plate = l[0]; save(); toast("Plates saved"); } });
  if (k === "db") { const dl = c.dbList && c.dbList.length ? c.dbList : (() => { const o = []; for (let x = GV("dbMin"); x <= GV("dbMax") + 1e-6 && o.length < 200; x = r1(x + GV("dbStep"))) o.push(x); return o; })(); wEditor({ title: "Dumbbells", sub: "Dumbbells at your gym", list: dl, prompt: gymPrompt(GYM_SCAN.db[1]), onSave: l => { c.dbList = l; c.dbMin = l[0]; c.dbMax = l[l.length - 1]; save(); toast("Dumbbells saved"); } }); }
  if (k === "kb") wEditor({ title: "Kettlebells", sub: "Kettlebells at your gym", list: String(GV("kb")).split(/[^\d.]+/).map(Number).filter(x => x > 0), prompt: gymPrompt(GYM_SCAN.kb[1]), onSave: l => { c.kb = l.join(", "); save(); toast("Kettlebells saved"); } });
  if (k === "mach") wLogReview(id, [], "", false);
}
SCR.weightsPage = () => {
  let h = nav("Weights", { back: "Back" }) + `<div class="large">Weights</div><div class="subhead">Everything Coach is allowed to suggest. Tap any line to see and change its weights.</div>`;
  const c = gymCfg(), pl = gymPlates(), kb = String(GV("kb")).split(/[^\d.]+/).map(Number).filter(x => x > 0);
  const rng = l => l.length ? `${fmtKg(l[0])}–${fmtKg(l[l.length - 1])} kg` : "not set";
  h += `<div class="sechead"><span>Free weights</span></div><div class="sec"><div class="group">
    ${row({ ico: "spark", bg: "var(--orange)", t: "Weight plates", s: pl.map(fmtKg).join(" · ") + " kg", a: "wpEdit", d: { k: "plates" }, chev: 1 })}
    ${row({ ico: "spark", bg: "var(--blue)", t: "Dumbbells", s: c.dbList && c.dbList.length ? `${c.dbList.length} weights · ${rng(c.dbList)}` : `${fmtKg(GV("dbMin"))}–${fmtKg(GV("dbMax"))} kg in ${fmtKg(GV("dbStep"))} kg steps`, a: "wpEdit", d: { k: "db" }, chev: 1 })}
    ${row({ ico: "spark", bg: "var(--purple)", t: "Kettlebells", s: kb.length ? kb.map(fmtKg).join(" · ") + " kg" : "not set", a: "wpEdit", d: { k: "kb" }, chev: 1 })}
    ${row({ ico: "spark", bg: "var(--gray,#8e8e93)", t: "Bars & default steps", s: `Olympic bar ${fmtKg(S.settings.barWeight || 20)} kg · EZ ${fmtKg(GV("ez"))} kg`, a: "openGymEq", chev: 1 })}</div></div>`;
  const done = Object.keys(S.prog).filter(id => S.prog[id] && (S.prog[id].wMode || (S.prog[id].wList && S.prog[id].wList.length)) && LIB.has(id)).sort((a, b) => EX(a).name.localeCompare(EX(b).name));
  const src = { photo: "from photo", plates: "your plates", manual: "typed in" };
  h += `<div class="sechead"><span>Exercises with their own setup · ${done.length}</span></div><div class="sec"><div class="group">${done.length ? done.map(id => { const l = S.prog[id].wList; if (S.prog[id].wMode === "db") return row({ lead: thumb(EX(id)), t: esc(EX(id).name), s: "💪 Your dumbbells", a: "wpEdit", d: { k: "mach", id }, chev: 1 }); if (S.prog[id].wMode === "plates") { const pw = plateMachineWeights(id); return row({ lead: thumb(EX(id)), t: esc(EX(id).name), s: `🏋️ Your plates · up to ${fmtKg(pw[pw.length - 1])} kg${+S.prog[id].sled ? ` · machine ${fmtKg(+S.prog[id].sled)} kg` : ""}`, a: "wpEdit", d: { k: "mach", id }, chev: 1 }); } return row({ lead: thumb(EX(id)), t: esc(EX(id).name), s: `${l.length} weights · ${rng(l)} · ${src[S.prog[id].wSrc] || "saved"}`, a: "wpEdit", d: { k: "mach", id }, chev: 1 }); }).join("") : `<div class="empty" style="padding:18px">No machine logged yet. Tap one below, or use 📸 in a workout.</div>`}</div></div>`;
  const todo = routineExIds().filter(id => LIB.has(id) && isMachineEx(id) && !done.includes(id));
  h += `<div class="sec"><div class="group">${row({ t: "＋ Add an exercise", s: "Machine, cable or dumbbell exercise — set which weights it uses", a: "wpAdd", cls: "link" })}</div></div>`;
  if (todo.length) h += `<div class="sechead"><span>Not set up yet</span></div><div class="sec"><div class="group">${todo.map(id => row({ lead: thumb(EX(id)), t: esc(EX(id).name), s: "using the general machine steps", a: "wpEdit", d: { k: "mach", id }, chev: 1 })).join("")}</div><div class="secfoot">Machines from your routines. Coach won't ask about them — set one up only if its suggestions are off.</div></div>`;
  return h;
};

try { ["gymRemind", "gymRemindSkip", "gymRemindAfter", "gymEqDone", "gymScanned"].forEach(k => delete S.settings[k]); } catch (e) { }

/* ---- plate-mode machines + loading helper ---- */
function plateMachineWeights(id) { const base = +(S.prog[id] && S.prog[id].sled) || 0; return uniqSort(plateTotals(gymPlates()).map(x => base + 2 * x)).filter(x => x <= 400); };
function loadSheet(ei) {
  const ae = S.active && S.active.exercises[ei]; if (!ae) return;
  const id = ae.exId, base = plateBase(id), isBar = EX(id).equipment === "Barbell";
  openSheet(() => {
    const sets = ae.sets.map((x, i) => ({ i, w: +(x.w || x.phW) || 0, done: x.done, wu: !isW(x) })).filter(x => x.w > 0);
    const top = sets.reduce((m, x) => Math.max(m, x.w), 0), rt = platesFor(top, base), grab = {};
    rt.out.forEach(kg => grab[kg] = (grab[kg] || 0) + 2);
    const nxt = sets.find(x => !x.done) || sets[sets.length - 1];
    const rn = nxt ? platesFor(nxt.w, base) : null;
    return `<div class="grab"></div><div class="sheethead"><span style="width:60px"></span><div class="ttl ell">${esc(EX(id).name)}</div><button class="navbtn bold" data-a="closeSheet">Done</button></div>
    ${rn ? `<div class="sec center"><div class="loadnext">${nxt.done ? "Last set" : "Next set"} · <b>${fmtKg(nxt.w)} kg</b></div><div class="card">${plateSVG(rn.out, base)}</div><div class="loadside">${rn.out.length ? `Each side: ${plateChips(rn.out)}` : "No plates"}${rn.ok ? "" : ` <span style="color:var(--orange)">· ${fmtKg(rn.rest)} kg short per side</span>`}</div></div>` : ""}
    <div class="sechead"><span>Every set</span></div><div class="sec"><div class="group">${sets.map(x => { const r = platesFor(x.w, base); return `<div class="row loadrow ${x.done ? "dimrow" : ""}"><span class="wednum">${x.wu ? "W" : x.i + 1 - ae.sets.slice(0, x.i).filter(y => !isW(y)).length}</span><b class="loadw">${fmtKg(x.w)}</b><span class="loadchips">${r.out.length ? plateChips(r.out) : `<span class="muted">—</span>`}</span></div>`; }).join("") || `<div class="empty" style="padding:16px">Enter a weight first.</div>`}</div><div class="secfoot">Plates shown for one side — put the same on the other side.</div></div>
    ${top ? `<div class="sechead"><span>Grab for your heaviest set · ${fmtKg(top)} kg</span></div><div class="sec"><div class="group">${Object.entries(grab).sort((a, b) => b[0] - a[0]).map(([kg, n]) => row({ lead: plateChips([+kg]), t: `${n} × ${fmtKg(+kg)} kg`, v: `${n / 2} each side` })).join("") || row({ t: "No plates needed" })}</div><div class="secfoot">${isBar ? `Bar ${fmtKg(base)} kg` : base ? `Machine counts as ${fmtKg(base)} kg` : "Machine's own weight not counted"} · your plates: ${gymPlates().map(fmtKg).join(", ")} kg</div></div>` : ""}<div style="height:24px"></div>`;
  }, { cls: "half" });
}
// one-time: machines set up from plates earlier now follow your plates live
try { Object.values(S.prog || {}).forEach(p => { if (p && p.wSrc === "plates") { p.wMode = "plates"; delete p.wList; delete p.wSrc; } }); } catch (e) { }

try { Object.keys(S.prog || {}).forEach(id => { const p = S.prog[id]; if (p && p.sets == null) { const keep = { ...p }; delete S.prog[id]; Object.assign(P(id), keep); } }); save(); rerender(); } catch (e) { }

// small one-side plate picture for focus mode: sleeve + coloured plates + "each side"
function miniPlates(id, w) {
  const base = plateBase(id); if (base == null || !(w > 0)) return "";
  const r = platesFor(w, base); if (!r.out.length) return `<div class="fplates"><span>no plates</span></div>`;
  let x = 14, g = `<rect x="0" y="15" width="${Math.max(60, 20 + r.out.length * 13)}" height="6" rx="3" fill="#8e8e93"/><rect x="8" y="9" width="5" height="18" rx="2" fill="#6e6e73"/>`;
  r.out.forEach(kg => { const h = kg >= 20 ? 34 : kg >= 15 ? 30 : kg >= 10 ? 26 : kg >= 5 ? 20 : kg >= 2.5 ? 16 : 12, wd = kg >= 10 ? 10 : 7; g += `<rect x="${x}" y="${18 - h / 2}" width="${wd}" height="${h}" rx="2" fill="${plateColor(kg)}" stroke="rgba(0,0,0,.3)" stroke-width=".5"/>`; x += wd + 2; });
  const W = Math.max(60, x + 8);
  return `<div class="fplates"><svg viewBox="0 0 ${W} 36" width="${W}" height="36">${g}</svg><span>${r.out.map(fmtKg).join(" + ")} each side${r.ok ? "" : ` · ${fmtKg(r.rest)} short`}</span></div>`;
}

const fmtHm = h => h == null ? "–" : `${Math.floor(h)}h${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;
const sleepWord = h => h >= 7.5 ? "well rested" : h >= 6.5 ? "OK night" : h >= 5.5 ? "a bit short" : "short night";
