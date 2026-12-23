/* ============ motion ============
   Everything that moves lives here and in motion.css. Settings → Animations has a switch for each kind and one for all;
   the iPhone's Reduce Motion turns everything off. The moving background starts switched off. */
const MOTIONS = [["body", "Mannequin moves"], ["light", "Light on the armour"], ["bg", "Moving background", 1], ["water", "Water waves"], ["set", "Sets and rest timer"], ["num", "Numbers and rings"], ["party", "Confetti and big moments"]];
const motionOn = k => { const m = (S.settings.motions || {})[k]; return m == null ? !MOTIONS.find(x => x[0] === k)[2] : !!m; };
const motionOK = k => S.settings.motion !== false && !matchMedia("(prefers-reduced-motion: reduce)").matches && (!k || motionOn(k));
function motionClasses() { const c = document.documentElement.classList; c.toggle("still", !motionOK()); ["body", "light", "bg", "water"].forEach(k => c.toggle("no-" + k, !motionOn(k))); }
function motionSheet() {
  const sw_ = (on, d) => `<button class="switch ${on ? "on" : ""}" data-a="toggleMotion" ${d} aria-label="Switch"><i></i></button>`;
  return openSheet(() => { const all = S.settings.motion !== false; return `<div class="grab"></div><div class="sheethead"><span style="width:60px"></span><div class="ttl">Animations</div><button class="navbtn bold" data-a="closeSheet">Done</button></div>
    <div class="sec"><div class="group">${row({ t: "All animations", tail: sw_(all, "") })}</div></div>${all ? `<div class="sec"><div class="group">${MOTIONS.map(([k, t]) => row({ t, tail: sw_(motionOn(k), `data-k="${k}"`) })).join("")}</div></div>` : ""}${matchMedia("(prefers-reduced-motion: reduce)").matches ? `<div class="secfoot">Your iPhone is set to Reduce Motion, so nothing moves for now.</div>` : ""}`; });
}
const animOf = (el, k, o) => { try { return el && el.animate ? el.animate(k, { easing: "cubic-bezier(.2,.8,.2,1)", ...o }) : null; } catch (e) { return null; } };
const wait = ms => new Promise(r => setTimeout(r, ms));

/* the living mannequin: light over the armour, a glowing visor, twinkling stars on Galaxy (breathing is in motion.css) */
const SHEEN = ["#fff", "#cfe6ff", "#f4ffd0", "#ffffff", "#e9f2c8", "#e8fbff", "#fff3c0", "#f0d8ff", "#d8f2ff", "#ffb27a", "#ffd0b0", "#fffbe8", "#ffe0ff"];
const STARS = { front: [[150, 172], [226, 190], [120, 420], [262, 400], [190, 250], [96, 176], [284, 172], [132, 600], [250, 610], [190, 30], [206, 330], [140, 370]], back: [[160, 180], [222, 210], [126, 420], [258, 440], [190, 280], [98, 176], [282, 176], [128, 570], [254, 580], [190, 36], [170, 350], [214, 360]] };
function aliveSVG(n, side) {
  if (!motionOK("light")) return "";
  const id = "al" + uid(), vis = ARMORS[n].visor ? ARMORS[n].visor[0] : "#9fb4c8";
  return `<defs><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="${SHEEN[n]}" stop-opacity="0"/><stop offset=".5" stop-color="${SHEEN[n]}" stop-opacity="${n === 6 ? .95 : n === 5 ? .9 : .6}"/><stop offset="1" stop-color="${SHEEN[n]}" stop-opacity="0"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="380" height="744"><image width="380" height="744" href="${ISAAC_IMG[side]}"/></mask></defs>
    <g mask="url(#${id}m)" class="sheenbox"><g transform="skewX(-16)"><rect class="sheen" x="-150" y="0" width="150" height="744" fill="url(#${id}g)"/></g></g>${side === "front" ? `<path class="visorglow" d="${VISOR}" fill="${vis}"/>` : ""}${ARMORS[n].gear ? gearAlive(n, side) : ""}${n === 7 || n === 12 ? STARS[side].map(([x, y], i) => `<circle class="star" cx="${x}" cy="${y}" r="${i % 3 ? 1.6 : 2.4}" style="animation-delay:${(i * .41) % 3}s"/>`).join("") : ""}`;
}
/* the top armours: something that moves behind the body, and small lights in front of it */
function gearBehind(n) {
  if (!motionOK("light") || n !== 12) return "";
  const id = "gb" + uid(); return `<defs><radialGradient id="${id}"><stop offset=".25" stop-color="#ff8af0" stop-opacity=".75"/><stop offset="1" stop-color="#7a4cff" stop-opacity="0"/></radialGradient></defs><g class="rays">${Array.from({ length: 14 }, (_, i) => `<path d="M190 170L${190 + 255 * Math.cos(i * .4488)} ${170 + 255 * Math.sin(i * .4488)}L${190 + 255 * Math.cos(i * .4488 + .15)} ${170 + 255 * Math.sin(i * .4488 + .15)}Z" fill="url(#${id})"/>`).join("")}</g>`;
}
function gearAlive(n, side) {
  const g = ARMORS[n].gear, r = seeded(n * 97 + (side === "back" ? 5 : 0)), dots = (m, col, cls, f) => Array.from({ length: m }, (_, i) => { const [X, Y, R] = f(i); return `<circle class="${cls}" cx="${X.toFixed(0)}" cy="${Y.toFixed(0)}" r="${R.toFixed(1)}" fill="${col[i % col.length]}" style="animation-delay:-${(r() * 5).toFixed(1)}s"/>`; }).join(""), wide = () => { const s = r() > .5 ? 1 : -1; return 190 + s * (90 + r() * 200); };
  if (g === "storm") return `<g class="zap"><path d="M26 78L4 40L18 34L-30 -10L-14 -16L-62 -58"/><path d="M354 78L388 52L380 40L424 8L418 -6L470 -40"/></g><g class="zap z2"><path d="M28 400L4 440L18 448L-22 500L-10 508L-44 560"/><path d="M352 400L372 436L360 446L398 492L388 502L420 548"/></g>`;
  if (g === "magma") return dots(18, ["#ff8a1a", "#ffd36a", "#ff5a0a"], "ember", () => [wide(), 80 + r() * 460, 1.6 + r() * 2.6]);
  if (g === "dragon") return dots(10, ["#ffb04a", "#ff6a2a"], "ember", () => [wide(), 200 + r() * 460, 1.4 + r() * 2]);
  if (g === "seraph") return dots(16, ["#fff6cc", "#ffd96a"], "mote", () => [wide(), -40 + r() * 560, 1.4 + r() * 2.2]);
  return `<g class="orbit">${[0, 1, 2].map(i => `<circle r="${[7, 4.5, 5.5][i]}" fill="${["#ffe27a", "#6ae0ff", "#ff8af0"][i]}"><animateMotion dur="${[7, 9, 11][i]}s" begin="-${i * 3}s" repeatCount="indefinite" path="M-20 330C-20 290 400 250 400 300S-20 370 -20 330Z"/></circle>`).join("")}</g>` + dots(16, ["#fff", "#ffd1fa", "#bff0ff"], "mote", () => [wide(), -60 + r() * 620, 1.2 + r() * 2.4]);
}
/* turn around: half a turn, change the side, the other half */
async function turnFig(sel, change) {
  const el = $$(sel).pop(); if (!el || !motionOK("body")) { change(); return; }
  const a = animOf(el, [{ transform: "perspective(700px) rotateY(0)" }, { transform: "perspective(700px) rotateY(90deg)" }], { duration: 170, easing: "ease-in", fill: "forwards" }); if (a) await a.finished.catch(() => { });
  change(); animOf($$(sel).pop(), [{ transform: "perspective(700px) rotateY(-90deg)" }, { transform: "perspective(700px) rotateY(0)" }], { duration: 260, easing: "ease-out" });
}

/* a page opens: numbers count up, rings and bars fill */
function countUp(node, ms = 650) {
  const txt = node.nodeValue, m = txt.match(/^(\s*[-−]?)(\d[\d  ]*(?:\.\d+)?)(\s*)$/); if (!m) return;
  const to = parseFloat(m[2].replace(/[  ]/g, "")), dec = (m[2].split(".")[1] || "").length; if (!(to > 0)) return;
  const t0 = performance.now(), put = v => { node.nodeValue = m[1] + (dec ? v.toFixed(dec) : fmtN(v)) + m[3]; };
  (function f(t) { if (!node.isConnected) return; const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3; if (k < 1) { put(to * e); requestAnimationFrame(f); } else node.nodeValue = txt; })(t0);
}
function enterFx(root) {
  if (!root || !motionOK("num")) return;
  root.querySelectorAll(".tv,.rl2").forEach(el => [...el.childNodes].forEach(n => { if (n.nodeType === 3 && n.nodeValue.trim()) countUp(n); }));
  root.querySelectorAll("circle[stroke-dasharray]").forEach((c, i) => { const v = c.getAttribute("stroke-dasharray"), all = v.split(/[ ,]+/)[1]; if (all && !/^0(\s|$)/.test(v)) animOf(c, [{ strokeDasharray: `0px ${all}px` }, { strokeDasharray: `${parseFloat(v)}px ${all}px` }], { duration: 800, delay: i < 8 ? i * 25 : 0, fill: "backwards" }); });
  root.querySelectorAll(".mb i,.pbar i,.mbar i,.stbar i").forEach(b => { b.style.transformOrigin = "0 50%"; animOf(b, [{ transform: "scaleX(0)" }, { transform: "none" }], { duration: 700 }); });
  if (motionOK("water")) root.querySelectorAll(".lev").forEach(l => animOf(l, [{ transform: "translateY(112%)" }, { transform: getComputedStyle(l).transform }], { duration: 1100, fill: "backwards" }));
}

/* a set is done: the tick pops, the row lights up, the kilos count up; a record gets a gold burst */
function setIsRecord(ae, s) {
  const e1 = x => (+x.w || 0) * (1 + (+x.r || 0) / 30), h = history(ae.exId); if (!h.length || !(e1(s) > 0) || s.wu) return false;
  return e1(s) > Math.max(...h.map(x => x.e1rm), ...ae.sets.filter(x => x !== s && x.done && !x.wu).map(e1)) + .01;
}
function burst(x, y) {
  const b = document.createElement("div"); b.className = "burst"; b.style.left = x + "px"; b.style.top = y + "px"; document.body.appendChild(b);
  for (let i = 0; i < 16; i++) { const p = document.createElement("i"), a = i / 16 * 6.283, d = 60 + (i % 3) * 26; b.appendChild(p); animOf(p, [{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.2)`, opacity: 0 }], { duration: 800 + (i % 4) * 90, fill: "forwards" }); }
  setTimeout(() => b.remove(), 1300);
}
function setFx(ei, si) {
  const ae = S.active && S.active.exercises[ei], s = ae && ae.sets[si]; if (!s || !s.done || !motionOK("set")) return;
  const rec = setIsRecord(ae, s), kg = s.wu || kindOf(ae.exId) === "cardio" || kindOf(ae.exId) === "time" ? 0 : loadOf(ae.exId, s.w) * (+s.r || 0);
  const btn = focusOn ? $("#fRestT") || $("#focus .fdone") : document.querySelector(`.sheet [data-a="toggleSet"][data-e="${ei}"][data-s="${si}"]`); if (!btn) return;
  const tr = btn.closest("tr"), r = btn.getBoundingClientRect(), x = focusOn ? innerWidth / 2 : r.left + r.width / 2, y = focusOn ? innerHeight * .2 : r.top + r.height / 2;
  if (!focusOn) { animOf(btn, [{ transform: "scale(.5)" }, { transform: "scale(1.35)", offset: .45 }, { transform: "scale(1)" }], { duration: 420 }); if (tr) tr.querySelectorAll("td").forEach(td => animOf(td, [{ boxShadow: `inset 0 0 0 60px ${rec ? "rgba(255,200,60,.55)" : "color-mix(in srgb,var(--green) 45%,transparent)"}` }, { boxShadow: "inset 0 0 0 60px transparent" }], { duration: 700, easing: "ease-out" })); }
  if (rec) burst(x, y);
  if (kg > 0 || rec) {
    const f = document.createElement("div"); f.className = "kgfly" + (rec ? " rec" : ""); f.innerHTML = `${rec ? "<b>Record</b>" : ""}${kg > 0 ? `<span>+</span><span> </span><span> kg</span>` : ""}`; f.style.top = y - 26 + "px"; document.body.appendChild(f); const n = kg > 0 && f.querySelectorAll("span")[1].firstChild; if (n) n.nodeValue = fmtN(kg);
    f.style.left = Math.min(x, innerWidth - f.offsetWidth / 2 - 12) + "px"; if (n) countUp(n, 450);
    animOf(f, [{ transform: "translate(-50%,0) scale(.7)", opacity: 0 }, { transform: "translate(-50%,-26px) scale(1)", opacity: 1, offset: .25 }, { transform: "translate(-50%,-40px) scale(1)", opacity: 1, offset: .75 }, { transform: "translate(-50%,-70px) scale(.95)", opacity: 0 }], { duration: rec ? 1900 : 1200, fill: "forwards" }); setTimeout(() => f.remove(), rec ? 1950 : 1250);
  }
}

/* rest ring in the full-screen workout */
const RING = 2 * Math.PI * 118;
const restRing = left => `<div class="rring" id="fRing"><svg viewBox="0 0 260 260" aria-hidden="true"><circle cx="130" cy="130" r="118" class="bg"/><circle cx="130" cy="130" r="118" class="fg" id="fRestBar" stroke-dasharray="${RING}" stroke-dashoffset="${RING * (1 - Math.min(1, left / 1000 / rest.total))}" transform="rotate(-90 130 130)"/></svg><div class="frest" id="fRestT">${fmtDur(left + 999)}</div></div>`;
function restRingTick(left) {
  const c = $("#fRestBar"); if (c) c.style.strokeDashoffset = RING * (1 - Math.max(0, Math.min(1, left / 1000 / rest.total)));
  const hot = left > 0 && left <= 5000; [$("#fRing"), $("#rest")].forEach(el => el && el.classList.toggle("hot", hot && motionOK("set")));
}

/* tired muscles on the rest-day card: what you trained in the last three days, fading as it recovers */
function tiredFig() {
  const last = {}, now = Date.now(); S.workouts.forEach(w => { if (now - w.start > 72 * 36e5) return; w.exercises.forEach(e => { if (e.sets.some(s => s.done && !s.wu)) exZones(EX(e.exId))[0].forEach(z => last[z] = Math.max(last[z] || 0, w.start)); }); });
  if (!Object.keys(last).length) return "";
  const n = wornArmor(), fig = side => `<svg viewBox="${armorView(n)}" aria-hidden="true">${armorImage(n, side)}${Object.entries(ANATOMY[side].parts).map(([z, d]) => last[z] ? `<path class="tired" d="${d}" style="--t:${(.25 + .6 * Math.max(0, 1 - (now - last[z]) / (72 * 36e5))).toFixed(2)}"/>` : "").join("")}</svg>`;
  return `<div class="tiredrow">${fig("front")}${fig("back")}</div>`;
}

/* a new rank: the armour goes on plate by plate */
async function rankShow(from, to) {
  const got = i => ARMORS[i].plate ? (armorSrc(i, "front"), armorJob[`${i}-front-l`]) : null;
  await Promise.race([Promise.all([got(from), got(to)]), wait(2500)]).catch(() => { });
  const order = ["calves", "shins", "quads", "adductors", "abductors", "abs", "obliques", "serratus", "forearms", "biceps", "triceps", "chest", "delts-front", "delts-side", "traps"], P = ANATOMY.front.parts, id = "rs" + uid(), show = motionOK("party");
  const zs = order.filter(z => P[z]);
  const sh = openSheet(() => `<div class="grab"></div><div class="sheethead"><span style="width:60px"></span><div class="ttl">New rank</div><button class="navbtn bold" data-a="closeSheet">Done</button></div><div class="rkstage"><div class="rkfig rkshow ${ARMORS[to].gear ? "wide" : ""}"><svg viewBox="${armorView(to)}" aria-hidden="true">${show ? `<g class="oldarm" style="animation-delay:${.6 + zs.length * .11}s">${armorImage(from, "front")}</g>` + `<defs>${zs.map((z, i) => `<clipPath id="${id}${i}"><path d="${P[z]}"/></clipPath>`).join("")}</defs>` + zs.map((z, i) => `<g class="plate" style="animation-delay:${.35 + i * .11}s">${armorImage(to, "front", 0, `clip-path="url(#${id}${i})"`)}<path class="spark" d="${P[z]}" style="animation-delay:${.35 + i * .11}s"/></g>`).join("") + `<g class="whole" style="animation-delay:${.6 + zs.length * .11}s">${gearBehind(to)}${armorImage(to, "front")}${aliveSVG(to, "front")}</g>` : armorImage(to, "front")}</svg></div><div class="rkname rkpop" style="animation-delay:${show ? .7 + zs.length * .11 : 0}s">${PLEVELS[to]} · ${ARMORS[to].name}</div>${to === 7 ? `<div class="rkneed">Galaxy skin unlocked</div>` : ""}</div>`);
  sh.refresh = () => { }; // a page refresh must not start it again
  setTimeout(() => { if (sh.wrap.isConnected) confetti(); }, show ? 900 + zs.length * 110 : 100);
}

/* the end of a workout: everything you trained lights up, then the numbers come in one by one */
function finishShow(w, after) {
  const main = {}, help = new Set(); w.exercises.forEach(e => { const [a, b] = exZones(EX(e.exId)); a.forEach(z => main[z] = 1); b.forEach(z => help.add(z)); });
  const n = wornArmor(), mv = motionOK("party"); let k = 0;
  const fig = side => `<svg class="${n ? "worn" : ""} arm${n}" viewBox="${ARMORS[n].gear ? armorView(n) : "12 6 356 734"}" aria-hidden="true">${armorImage(n, side)}${aliveSVG(n, side)}${Object.entries(ANATOMY[side].parts).map(([z, d]) => main[z] || help.has(z) ? `<path class="${main[z] ? "m" : "h"} lit" d="${d}" style="animation-delay:${(.35 + .09 * k++).toFixed(2)}s"/>` : "").join("")}</svg>`;
  const figs = Object.keys(main).length ? `<div class="hfig finfig">${fig("front")}${fig("back")}</div>` : "", t0 = mv ? .5 + Math.min(k, 14) * .09 : 0;
  const sets = w.exercises.reduce((a, e) => a + e.sets.filter(s => !s.wu).length, 0), kg = Math.round(wVol(w)), st = [[Math.round((w.end - w.start) / 60000), "min"], ...(kg ? [[kg, "kg lifted"]] : []), [sets, "sets"], ...(w.prs ? [[w.prs, w.prs > 1 ? "records 🏆" : "record 🏆"]] : [])];
  const el = document.createElement("div"); el.className = "fin" + (mv ? " mv" : ""); el.innerHTML = `<div class="fintop"><div class="hkick">Workout done</div><div class="hname">${esc(w.name)}</div></div>${figs}<div class="finstats">${st.map(([v, l], i) => `<div style="animation-delay:${(t0 + i * .28).toFixed(2)}s"><b>${fmtN(v)}</b><span>${l}</span></div>`).join("")}</div><div class="finbtns" style="animation-delay:${(t0 + st.length * .28).toFixed(2)}s"><button class="btn" data-f="share">Share</button><button class="hlink" data-f="done">Done</button></div>`;
  document.body.appendChild(el);
  if (mv) st.forEach((x, i) => { const b = el.querySelectorAll(".finstats b")[i]; setTimeout(() => { if (b.firstChild) countUp(b.firstChild, 600); }, (t0 + i * .28) * 1000); });
  if (w.prs) setTimeout(() => { if (el.isConnected) confetti(); }, (t0 + st.length * .28) * 1000);
  el.addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b) return; el.classList.add("out"); setTimeout(() => el.remove(), 260); after(b.dataset.f === "share"); });
}
