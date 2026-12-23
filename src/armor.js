/* ============ ranks: 8 levels, each unlocks an armour for the mannequin ============ */
// Every armour is painted on the phone from the same two pictures, so all views (next workout, muscle map, profile) stay in step.
// plate / trim: shadow, middle and light colour. parts: the plates that get the trim colour. visor: top and bottom colour.
const ARMORS = [
  { name: "Factory" },
  { name: "Steel", plate: ["#0d1620", "#54708c", "#d3e4f4"], trim: ["#071019", "#1f4468", "#6fa6d8"], parts: ["delts-front", "delts-side", "delts-rear", "forearms", "shins", "calves"], suit: "#0c1218", visor: ["#4f86b8", "#0d1c2b"] },
  { name: "Sprint", plate: ["#23262b", "#c3c9d1", "#ffffff"], trim: ["#1e2a02", "#8fc21c", "#dcff6a"], parts: ["delts-front", "delts-side", "delts-rear", "obliques", "erectors", "shins", "calves", "forearms"], suit: "#15181d", visor: ["#d3ff4d", "#3f5b05"] },
  { name: "Carbon", plate: ["#050607", "#2b2f35", "#878f99"], trim: ["#15181c", "#aeb6c0", "#ffffff"], parts: ["delts-side", "serratus", "obliques", "erectors", "abductors", "forearms"], suit: "#08090a", visor: ["#ff8a2b", "#4a1a00"], pattern: "weave" },
  { name: "Jungle", plate: ["#0d120a", "#5f6d43", "#c5cfa0"], trim: ["#0a0d08", "#2d3823", "#75845a"], parts: ["delts-front", "delts-side", "delts-rear", "calves", "shins"], suit: "#0c0f0a", visor: ["#ffc64d", "#4d2f00"], pattern: "camo" },
  { name: "Chrome", plate: ["#05080d", "#7f93a8", "#ffffff"], trim: ["#03202a", "#1597b5", "#a5f3ff"], parts: ["delts-side", "abs", "erectors", "shins"], suit: "#0a0e13", visor: ["#7ff0ff", "#04384a"], pattern: "chrome" },
  { name: "Gold", plate: ["#241300", "#c98a17", "#fff0b0"], trim: ["#050505", "#2a2724", "#8d857a"], parts: ["delts-front", "delts-rear", "obliques", "forearms", "calves", "shins", "erectors"], suit: "#0e0b07", visor: ["#ffe08a", "#5a3400"], pattern: "chrome" },
  { name: "Galaxy", plate: ["#0a0524", "#5a35c9", "#e6c8ff"], trim: ["#031a2e", "#1c86d6", "#b0f2ff"], parts: ["delts-front", "delts-side", "delts-rear", "abs", "forearms", "calves", "shins"], suit: "#070418", visor: ["#f4ffff", "#19c8ff"], pattern: "stars" },
];
const VISOR = "M155.5 51.5H224.5L221 80Q216 92 207 97.5H173Q164 92 159 80Z";
const armorURL = {}, armorJob = {}, armorImg = {};
const armorPic = side => armorImg[side] = armorImg[side] || new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = ISAAC_IMG[side]; });
const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
async function paintArmor(n, side, small) {
  const A = ARMORS[n], img = await armorPic(side), W = small ? 380 : 760, H = small ? 744 : 1488, k = W / 380;
  const layer = f => { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", { willReadFrequently: true }); f(x); return [c, x]; };
  const [cv, cx] = layer(x => x.drawImage(img, 0, 0, W, H)), px = cx.getImageData(0, 0, W, H), d = px.data;
  const mask = layer(x => { x.scale(k, k); x.fillStyle = "#f00"; A.parts.forEach(p => { if (ANATOMY[side].parts[p]) x.fill(new Path2D(ANATOMY[side].parts[p])); }); if (side === "front") { x.fillStyle = "#00f"; x.fill(new Path2D(VISOR)); } })[1].getImageData(0, 0, W, H).data;
  const ramp = c => { const [a, b, e] = c.map(hexRGB), t = new Uint8ClampedArray(768); for (let i = 0; i < 256; i++) { const v = i / 255, u = v < .6 ? v / .6 : (v - .6) / .4, p = v < .6 ? a : b, q = v < .6 ? b : e; for (let j = 0; j < 3; j++) t[i * 3 + j] = p[j] + (q[j] - p[j]) * u; } return t; };
  const P = ramp(A.plate), T = ramp(A.trim), suit = hexRGB(A.suit), v0 = hexRGB(A.visor[0]), v1 = hexRGB(A.visor[1]);
  const camo = (x, y) => Math.sin(x * .061 + Math.sin(y * .043) * 2.1) + Math.sin(y * .072 + Math.sin(x * .037) * 2.4) + .6 * Math.sin((x + y) * .11);
  const rnd = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o += 4) {
    if (!d[o + 3]) continue;
    const X = x / k, Y = y / k; let L = .3 * d[o] + .59 * d[o + 1] + .11 * d[o + 2];
    const tr = mask[o] / 255, vi = mask[o + 2] / 255, pl = Math.min(1, Math.max(0, (L - 62) / 42)); // 0 = the black suit between the plates
    let l = L, r = 0;
    if (A.pattern === "chrome") l = Math.min(255, Math.max(0, L + 34 * Math.sin(L * .085) - 8));
    else if (A.pattern === "weave" && tr < .5) { const a = Math.floor(X / 3.2) + Math.floor(Y / 3.2); l = L * (a % 2 ? 1.08 : .8); }
    else if (A.pattern === "camo" && tr < .5) { const c = camo(X, Y); l = L * (c > .9 ? .62 : c < -.7 ? 1.12 : .88); }
    l = Math.min(255, l) | 0;
    for (let j = 0; j < 3; j++) {
      let c = P[l * 3 + j] * (1 - tr) + T[l * 3 + j] * tr;
      if (A.pattern === "stars" && tr < .5) { const neb = .5 + .5 * Math.sin(X * .035 + Math.sin(Y * .028) * 2 + 1); c = c * (.72 + .28 * neb) + [150, 20, 120][j] * neb * .28 * (l / 255); }
      c = c * pl + (suit[j] + L * .32) * (1 - pl);
      if (vi) { const g = Math.min(1, Math.max(0, (Y - 51) / 47)), shine = L * .55; c = c * (1 - vi) + (v0[j] * (1 - g) + v1[j] * g + shine) * vi; }
      d[o + j] = c;
    }
    if (A.pattern === "stars" && pl > .9 && !vi) { r = rnd(Math.floor(X / 1.6), Math.floor(Y / 1.6)); if (r > .988) { d[o] = d[o + 1] = d[o + 2] = 255; } }
  }
  cx.putImageData(px, 0, 0);
  return new Promise(ok => cv.toBlob(b => ok(URL.createObjectURL(b)), "image/png"));
}
// address of the picture: the grey one until the armour is painted, then every place that shows it is updated by itself
function armorSrc(n, side, small) {
  if (!ARMORS[n] || !ARMORS[n].plate) return ISAAC_IMG[side];
  const key = `${n}-${side}-${small ? "s" : "l"}`; if (armorURL[key]) return armorURL[key];
  armorJob[key] = armorJob[key] || paintArmor(n, side, small).then(u => { armorURL[key] = u; document.querySelectorAll(`[data-armor="${key}"]`).forEach(i => i.setAttribute("href", u)); }).catch(e => { delete armorJob[key]; console.warn("armour", e); });
  return ISAAC_IMG[side];
}
const armorImage = (n, side, small) => `<image width="380" height="744" data-armor="${n}-${side}-${small ? "s" : "l"}" href="${armorSrc(n, side, small)}"/>`;
