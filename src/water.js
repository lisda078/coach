/* ============ water card ============ */
// the water rises with every drink; the waves keep their place when the page is drawn again (delay from the clock)
const waterPct = (ml, goal) => ml >= goal ? 114 : Math.max(0, ml / goal * 92);
const WAVE = "M0 12C50 2 100 2 200 12S350 22 400 12C450 2 500 2 600 12S750 22 800 12V24H0Z", WAVE_PX = "M0 12H40V6H140V12H200V18H340V12H440V6H540V12H600V18H740V12H800V24H0Z"; // square steps for the LCD skin
function waterCard(k) {
  const ml = waterTotal(k), dm = drinksMl(k), goal = S.settings.waterGoal || 2500, L = v => String(Math.round(v / 10) / 100), left = goal - ml, now = performance.now() / 1000;
  const svg = (c, s) => `<svg class="${c}" viewBox="0 0 800 22" preserveAspectRatio="none" aria-hidden="true" style="animation-delay:-${(now % s).toFixed(2)}s"><path d="${skinId() === "retro" ? WAVE_PX : WAVE}"/></svg>`;
  const b = (t, d) => `<button class="btn small gray" ${d}>${t}</button>`;
  return `<div class="sec"><div class="card water"><button class="tank" data-a="waterHist" data-k="${k}" aria-label="Water, ${L(ml)} of ${L(goal)} litres. Open the history"><div class="lev" style="--p:${waterPct(ml, goal).toFixed(1)}"><div class="swell">${svg("b", 9)}${svg("", 6)}</div></div>
    <span><span class="wt">Water${dm ? `<small>${L(dm)} L from drinks</small>` : ""}</span><span>${left > 0 ? `${L(left)} L to go` : "Goal reached ✓"}</span></span><span class="wn">${L(ml)}<small> / ${L(goal)} L</small></span></button>
  <div class="wbtns">${b("+250 ml", `data-a="water" data-ml="250" data-src="glass"`)}${b("Gym fill", `data-a="waterGym"`)}${b("Bottle", `data-a="waterBottle"`)}${b("−", `data-a="water" data-ml="-250" aria-label="Remove 250 ml"`)}</div></div></div>`;
}
// from: the litres before; plays on the card that is on screen now
function waterFx(from, to) {
  const t = $("#v-food .tank"); if (!t || from === to || !motionOK("water")) return;
  const goal = S.settings.waterGoal || 2500, a = waterPct(from, goal), z = waterPct(to, goal), up = to > from, ms = up ? Math.min(2600, 1100 + (to - from) * .9) : 700, y = p => `translateY(${100 - p}%)`, over = z > 100 ? z : z + Math.min(5, (z - a) * .3);
  animOf(t.querySelector(".lev"), up ? [{ transform: y(a) }, { transform: y(over), offset: .7 }, { transform: y(z) }] : [{ transform: y(a) }, { transform: y(z) }], { duration: ms, delay: up ? 260 : 0, fill: "backwards", easing: "cubic-bezier(.4,.1,.3,1)" });
  const n = t.querySelector(".wn").firstChild, end = n.nodeValue, t0 = performance.now(); (function f(q) { if (!n.isConnected) return; const e = Math.min(1, Math.max(0, (q - t0) / ms)); if (e < 1) { n.nodeValue = ((from + (to - from) * (1 - (1 - e) ** 2)) / 1000).toFixed(2); requestAnimationFrame(f); } else n.nodeValue = end; })(t0);
  if (!up) return;
  animOf(t.querySelector(".swell"), [1, 2.4, .8, 1.6, .9, 1].map(s => ({ transform: `scaleY(${s})` })), { duration: ms + 700, delay: 260, easing: "ease-in-out" });
  const add = (c, st) => { const i = document.createElement("i"); i.className = c; i.style.cssText = st; t.appendChild(i); return i; }, go = (i, kf, o) => { const an = animOf(i, kf, o); if (an) an.finished.finally(() => i.remove()).catch(() => { }); else i.remove(); };
  go(add("dr", ""), [{ opacity: 0, transform: "translateY(-16px) scale(.6)" }, { opacity: 1, offset: .25 }, { opacity: 1, transform: `translateY(${Math.max(6, 142 * (1 - a / 100) - 8)}px)` }], { duration: 380, easing: "cubic-bezier(.5,0,.9,.6)" });
  for (let i = 0; i < 12; i++) { const s = 5 + Math.random() * 8; go(add("bb", `left:${5 + i * 7.6}%;width:${s}px;height:${s}px`), [{ opacity: 0, transform: "none" }, { opacity: 1, offset: .15 }, { opacity: 0, transform: `translate(${Math.random() * 20 - 10}px,${-Math.max(30, 142 * z / 100)}px)` }], { duration: 1500 + Math.random() * 700, delay: 300 + Math.random() * 700, easing: "ease-in", fill: "backwards" }); }
  if (from < goal && to >= goal) { go(add("sh", ""), [{ transform: "translateX(-120%)" }, { transform: "translateX(120%)" }], { duration: 1100, delay: ms * .8, easing: "ease-out" }); if (navigator.vibrate) navigator.vibrate(20); }
}
