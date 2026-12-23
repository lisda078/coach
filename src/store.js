/* ============ storage ============
   The app keeps two copies: the small browser storage (fast, about 5 MB, read at start) and a database on the phone (large).
   Whichever is newer wins when the app opens. The database also keeps the last state of each of the past 7 days. */
let stDBp = null, stT = null, stSmall = true, stBig = null, stBlock = false, stLastDay = "", stWarned = 0, stLoaded = 0, stReady = false, stDirty = false, stChain = Promise.resolve();
const ST_MARK = "coach.idb", ST_KEEP = 7;
function stDB() { return stDBp = stDBp || new Promise((res, rej) => { try { const r = indexedDB.open("coach-state", 1); r.onupgradeneeded = () => r.result.createObjectStore("s", { keyPath: "id" }); r.onsuccess = () => { r.result.onclose = () => { stDBp = null; }; res(r.result); }; r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error("blocked")); } catch (e) { rej(e); } }).catch(e => { stDBp = null; throw e; }); }
async function stOp(mode, fn) { const db = await stDB(); return new Promise((res, rej) => { let tx; try { tx = db.transaction("s", mode); } catch (e) { stDBp = null; rej(e); return; } const r = fn(tx.objectStore("s")); tx.oncomplete = () => res(r && r.result); tx.onerror = tx.onabort = () => rej(tx.error || new Error("write failed")); }); }
const stGet = id => stOp("readonly", s => s.get(id));
const stRec = (id, st) => ({ id, at: st.savedAt || Date.now(), n: (st.workouts || []).length, txt: JSON.stringify(st) });
function stSaveSmall() {
  if (!stReady || stBlock) { stDirty = true; return; } // nothing is written until the right copy is chosen
  try { localStorage.setItem(LS, JSON.stringify(S)); stSmall = true; } catch (e) { stSmall = false; }
  clearTimeout(stT); stT = setTimeout(stFlush, stSmall ? 500 : 0);
}
// writes follow each other, so an older one can never land on top of a newer one
function stFlush() { clearTimeout(stT); stT = null; return stChain = stChain.then(stWrite, stWrite); }
async function stWrite() {
  if (stBlock) return;
  const was = stBad();
  try {
    const rec = stRec("now", S), day = dkey(new Date(rec.at));
    if (stLastDay !== day) { const old = await stGet("now"); if (old && old.txt && dkey(new Date(old.at)) !== day) { await stOp("readwrite", s => s.put({ ...old, id: "d:" + dkey(new Date(old.at)) })); await stPrune(); } stLastDay = day; }
    await stOp("readwrite", s => s.put(rec)); stBig = true;
    // the small storage is full: its copy is old by now, drop it so it can never be taken for the real one
    if (!stSmall) { const back = await stGet("now"); if (back && back.at === rec.at) try { localStorage.removeItem(LS); } catch (e) { } }
    try { localStorage.setItem(ST_MARK, String(rec.at)); } catch (e) { }
  } catch (e) { stBig = false; console.warn("storage", e); }
  if (stBad() && Date.now() - stWarned > 10 * 60000) { stWarned = Date.now(); alertBox({ title: "Not saved", msg: "Your phone refused to save the last changes. Free up some space, then open Settings → Back up now before closing Coach." }); }
  if (was !== stBad()) try { refreshSync(); } catch (e) { }
}
const stBad = () => !stSmall && stBig === false;
async function stPrune() { const ids = (await stOp("readonly", s => s.getAllKeys())).filter(k => /^d:/.test(k)).sort(); const old = ids.slice(0, -ST_KEEP); if (old.length) await stOp("readwrite", s => { old.forEach(k => s.delete(k)); }); }
const stParse = txt => { const o = JSON.parse(txt); if (!o || !o.v) throw new Error("Not a Coach backup"); const d = defaults(); return { ...d, ...o, settings: { ...d.settings, ...(o.settings || {}) } }; };
// before the app starts: normally the small copy is up to date and there is nothing to wait for
function stStart(boot) {
  let mark = 0; try { mark = +localStorage.getItem(ST_MARK) || 0; } catch (e) { }
  const go = () => { stReady = true; if (stDirty) stSaveSmall(); boot(); enterFx(view()); };
  if (stLoaded && stLoaded >= mark) { go(); return; }
  let done = false; const once = () => { if (!done) { done = true; go(); } };
  const lost = () => { if (done) return; if (mark) { stBlock = true; setTimeout(() => alertBox({ title: "Couldn't open your data", msg: "It's still on this phone. Close Coach completely and open it again before you log anything." }), 600); } once(); };
  const t = setTimeout(lost, 6000);
  stGet("now").then(r => { clearTimeout(t); if (done) return; if (r && r.txt && r.at > stLoaded) { S = stParse(r.txt); stDirty = false; addCustomToLib(); } else if (!r && mark > stLoaded) return lost(); once(); }, () => { clearTimeout(t); lost(); });
}
try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => { }); } catch (e) { }
document.addEventListener("visibilitychange", () => { if (document.hidden && stT) stFlush(); });
addEventListener("pagehide", () => { if (stT) stFlush(); });

/* ---- go back to an earlier day: from this phone, or from GitHub, which keeps every earlier version of the backup ---- */
async function applyBackup(o) {
  const next = stParse(typeof o === "string" ? o : JSON.stringify(o)), g = S.settings;
  if (!stBlock) await stOp("readwrite", s => s.put({ ...stRec("undo", S), at: Date.now() })).catch(() => { });
  stBlock = false; const keep = { gistId: g.gistId || next.settings.gistId, lastBackup: g.lastBackup };
  S = next; Object.assign(S.settings, keep); S.active = null; addCustomToLib(); fixMuscles(); save(); await stFlush(); applyTheme(); applyTabs(); rerender();
}
async function ghBackups() {
  const id = (S.settings.gistId || "").trim(), tok = (secrets().gistToken || "").trim(); if (!id || !tok) return [];
  const hdr = { Accept: "application/vnd.github+json", Authorization: "Bearer " + tok }, base = "https://api.github.com/gists/" + encodeURIComponent(id), from = addDays(dkey(), -ST_KEEP), by = new Map();
  for (let p = 1; p <= 4; p++) {
    const r = await fetch(`${base}/commits?per_page=100&page=${p}`, { headers: hdr, cache: "no-store" }); if (!r.ok) throw new Error("GitHub said " + r.status);
    const L = await r.json(); L.forEach(c => { const t = +new Date(c.committed_at), d = dkey(new Date(t)); if (d >= from && !by.has(d)) by.set(d, { day: d, at: t, src: "GitHub", load: async () => { const g = await fetch(`${base}/${c.version}`, { headers: hdr, cache: "no-store" }); if (!g.ok) throw new Error("GitHub said " + g.status); const f = ((await g.json()).files || {})["coach-backup.json"]; if (!f) throw new Error("There was no backup yet on that day"); if (!f.truncated) return f.content; const x = await fetch(f.raw_url); if (!x.ok) throw new Error("GitHub said " + x.status); return x.text(); } }); });
    if (L.length < 100 || dkey(new Date(L[L.length - 1].committed_at)) < from) break;
  }
  return [...by.values()];
}
function restoreSheet() {
  const st = { list: null, net: true, err: "" }, sort = L => L.sort((a, b) => b.at - a.at);
  const sh = openSheet(() => {
    const L = st.list || [], hm = t => new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    return `<div class="grab"></div><div class="sheethead"><button class="navbtn" data-a="closeSheet">Cancel</button><div class="ttl">Restore a backup</div><span style="width:60px"></span></div>
    <div class="sec"><div class="group">${L.map((b, i) => row({ t: b.undo ? "Before your last restore" : esc(fmtDay(b.day)), s: `${b.undo ? esc(fmtDay(b.day)) + ", " : ""}${hm(b.at)} · ${b.src}`, a: "restorePick", d: { i }, chev: 1 })).join("")}${st.net || !st.list ? `<div class="row"><div class="spinner" style="width:20px;height:20px;margin:0"></div><div class="grow muted">Looking on GitHub…</div></div>` : !L.length ? `<div class="empty">No earlier day saved yet.</div>` : ""}</div>${st.err ? `<div class="secfoot">GitHub: ${esc(st.err)}</div>` : ""}</div>`;
  });
  sh.st = st;
  (async () => {
    try { const all = (await stOp("readonly", s => s.getAll())) || []; st.list = sort(all.filter(r => /^d:|^undo$/.test(r.id)).map(r => ({ day: r.id === "undo" ? dkey(new Date(r.at)) : r.id.slice(2), at: r.at, undo: r.id === "undo", src: "this phone", load: async () => r.txt }))); } catch (e) { st.list = []; }
    sh.refresh();
    try { const gh = await ghBackups(), days = new Set(st.list.filter(b => !b.undo).map(b => b.day)); st.list = sort([...st.list, ...gh.filter(b => !days.has(b.day))]); } catch (e) { st.err = String(e.message || e); }
    st.net = false; if (sh.wrap.isConnected) sh.refresh();
  })();
  return sh;
}
async function restorePick(d) {
  const sh = topSheet(), b = sh && sh.st && sh.st.list[+d.i]; if (!b) return;
  try {
    const o = JSON.parse(await b.load()), n = (o.workouts || []).length, now = S.workouts.length;
    if (!(await confirmBox(b.undo ? "Undo your last restore?" : `Go back to ${fmtDay(b.day)}?`, `${n} workout${n === 1 ? "" : "s"} in this backup, ${now} on this phone now. You can undo this from the same list.`, "Restore"))) return;
    await applyBackup(o); closeSheet(sh); toast("Backup restored");
  } catch (e) { alertBox({ title: "Restore failed", msg: esc(e.message) }); }
}
