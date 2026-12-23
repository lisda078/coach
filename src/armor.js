/* ============ ranks: 13 levels, each unlocks an armour for the mannequin ============ */
// Every armour is painted on the phone from the same two pictures, so all views (next workout, muscle map, profile) stay in step.
// plate / trim: shadow, middle and light colour. parts: the plates that get the trim colour. visor: top and bottom colour.
// seam: light in the gaps between the plates. gear: name in GEAR (gear.js), what sticks out of the body.
const ARMORS = [
  { name: "Factory" },
  { name: "Steel", plate: ["#0d1620", "#54708c", "#d3e4f4"], trim: ["#071019", "#1f4468", "#6fa6d8"], parts: ["delts-front", "delts-side", "delts-rear", "forearms", "shins", "calves"], suit: "#0c1218", visor: ["#4f86b8", "#0d1c2b"] },
  { name: "Sprint", plate: ["#23262b", "#c3c9d1", "#ffffff"], trim: ["#1e2a02", "#8fc21c", "#dcff6a"], parts: ["delts-front", "delts-side", "delts-rear", "obliques", "erectors", "shins", "calves", "forearms"], suit: "#15181d", visor: ["#d3ff4d", "#3f5b05"] },
  { name: "Carbon", plate: ["#050607", "#2b2f35", "#878f99"], trim: ["#15181c", "#aeb6c0", "#ffffff"], parts: ["delts-side", "serratus", "obliques", "erectors", "abductors", "forearms"], suit: "#08090a", visor: ["#ff8a2b", "#4a1a00"], pattern: "weave" },
  { name: "Jungle", plate: ["#0d120a", "#5f6d43", "#c5cfa0"], trim: ["#0a0d08", "#2d3823", "#75845a"], parts: ["delts-front", "delts-side", "delts-rear", "calves", "shins"], suit: "#0c0f0a", visor: ["#ffc64d", "#4d2f00"], pattern: "camo" },
  { name: "Chrome", plate: ["#05080d", "#7f93a8", "#ffffff"], trim: ["#03202a", "#1597b5", "#a5f3ff"], parts: ["delts-side", "abs", "erectors", "shins"], suit: "#0a0e13", visor: ["#7ff0ff", "#04384a"], pattern: "chrome" },
  { name: "Gold", plate: ["#241300", "#c98a17", "#fff0b0"], trim: ["#050505", "#2a2724", "#8d857a"], parts: ["delts-front", "delts-rear", "obliques", "forearms", "calves", "shins", "erectors"], suit: "#0e0b07", visor: ["#ffe08a", "#5a3400"], pattern: "chrome" },
  { name: "Galaxy", plate: ["#0a0524", "#5a35c9", "#e6c8ff"], trim: ["#031a2e", "#1c86d6", "#b0f2ff"], parts: ["delts-front", "delts-side", "delts-rear", "abs", "forearms", "calves", "shins"], suit: "#070418", visor: ["#f4ffff", "#19c8ff"], pattern: "stars" },
  { name: "Storm", plate: ["#050a14", "#1f3a63", "#b4d6f7"], trim: ["#04182c", "#1c86e0", "#d6f3ff"], parts: ["delts-front", "delts-side", "delts-rear", "forearms", "shins", "calves", "abs"], suit: "#04080f", visor: ["#ffffff", "#38b6ff"], pattern: "bolts", seam: "#37b4ff", gear: "storm" },
  { name: "Magma", plate: ["#060303", "#33211c", "#94796c"], trim: ["#0a0403", "#4a261a", "#b98468"], parts: ["delts-front", "delts-side", "delts-rear", "forearms", "shins", "calves"], suit: "#0a0302", visor: ["#fff3a0", "#ff4a00"], pattern: "cracks", seam: "#ff5a0a", gear: "magma" },
  { name: "Dragon", plate: ["#120104", "#a3121f", "#ff9a72"], trim: ["#2a1400", "#c98a2a", "#fff0bc"], parts: ["abs", "forearms", "shins", "calves", "erectors"], suit: "#0b0203", visor: ["#fff27a", "#e07800"], pattern: "scales", gear: "dragon" },
  { name: "Seraph", plate: ["#6d6350", "#e6dfd0", "#ffffff"], trim: ["#4a2c04", "#e2a828", "#fff6cc"], parts: ["delts-front", "delts-side", "delts-rear", "abs", "obliques", "forearms", "shins", "calves", "erectors"], suit: "#3a2a10", visor: ["#ffffff", "#5fcfff"], pattern: "chrome", seam: "#ffd45a", gear: "seraph" },
  { name: "Supernova", plate: ["#04020c", "#3a1c86", "#e8d4ff"], trim: ["#04020c", "#0c5aa6", "#c8f6ff"], parts: ["delts-front", "delts-side", "delts-rear", "forearms", "calves", "shins"], suit: "#06020f", visor: ["#ffffff", "#ff8af0"], pattern: "cosmos", seam: "#ffe6a8", gear: "nova" },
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
  // how much plate there is around a point: tells a thin gap (which may glow) from a big dark area
  const [ex, em] = A.seam || A.pattern === "cracks" ? layer(() => { }) : [], el = em && em.createImageData(W, H), near = em && (() => { const m = cx.createImageData(W, H); for (let o = 0; o < d.length; o += 4) { const L = .3 * d[o] + .59 * d[o + 1] + .11 * d[o + 2]; m.data[o] = d[o + 3] && L > 80 ? 255 : 0; m.data[o + 3] = 255; } const f = document.createElement("canvas"); f.width = 48; f.height = 94; const [t, tx] = layer(x => x.putImageData(m, 0, 0)), fx = f.getContext("2d"); fx.imageSmoothingQuality = "high"; const h = document.createElement("canvas"); h.width = 190; h.height = 372; h.getContext("2d").drawImage(t, 0, 0, 190, 372); const h2 = document.createElement("canvas"); h2.width = 95; h2.height = 186; h2.getContext("2d").drawImage(h, 0, 0, 95, 186); fx.drawImage(h2, 0, 0, 48, 94); tx.drawImage(f, 0, 0, W, H); return tx.getImageData(0, 0, W, H).data; })(), seam = hexRGB(A.seam || "#000000");
  const cell = (x, y, s) => { const gx = Math.floor(x / s), gy = Math.floor(y / s); let a = 9e9, b = 9e9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const u = gx + i, v = gy + j, q = Math.hypot((u + .15 + .7 * rnd(u, v)) * s - x, (v + .15 + .7 * rnd(v + 9, u + 3)) * s - y); if (q < a) { b = a; a = q; } else if (q < b) b = q; } return b - a; };
  for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o += 4) {
    if (!d[o + 3]) continue;
    const X = x / k, Y = y / k; let L = .3 * d[o] + .59 * d[o + 1] + .11 * d[o + 2];
    const tr = mask[o] / 255, vi = mask[o + 2] / 255, pl = Math.min(1, Math.max(0, (L - 62) / 42)); // 0 = the black suit between the plates
    let l = L, r = 0;
    if (A.pattern === "chrome") l = Math.min(255, Math.max(0, L + 34 * Math.sin(L * .085) - 8));
    else if (A.pattern === "weave" && tr < .5) { const a = Math.floor(X / 3.2) + Math.floor(Y / 3.2); l = L * (a % 2 ? 1.08 : .8); }
    else if (A.pattern === "camo" && tr < .5) { const c = camo(X, Y); l = L * (c > .9 ? .62 : c < -.7 ? 1.12 : .88); }
    else if (A.pattern === "scales" && tr < .5 && !vi && Y > 112) { const s = 9, row = Math.floor(Y / (s * .62)), sx = X + (row % 2) * s / 2, u = (sx / s - Math.floor(sx / s) - .5) * 2, v = Y / (s * .62) - row, e = v - Math.sqrt(Math.max(0, 1 - u * u)) * .9; l = L * (e > 0 ? .55 + .2 * v : .82 + .42 * v); }
    l = Math.min(255, l) | 0; let em1 = 0, eh = seam;
    if (near) em1 = (1 - pl) * Math.min(1, Math.max(0, (near[o] - 112) / 70)) * (Y > 112 ? 1 : .55);
    if (A.pattern === "cracks" && !vi && pl > .3) { const w = cell(X + 5 * Math.sin(Y * .13), Y + 5 * Math.sin(X * .11), 25), heat = .5 + .5 * Math.sin(X * .021 + Y * .017 + 2); em1 = Math.max(em1, Math.max(0, 1 - w / (1.1 + 1.6 * heat)) * (.55 + .45 * heat)); }
    if (A.pattern === "bolts" && !vi && pl > .5) { const q = Math.abs(Math.sin(X * .05 + 1.7 * Math.sin(Y * .045) + .8 * Math.sin(Y * .21 + X * .12))) + .35 * Math.abs(Math.sin(X * .31 + Y * .27)); em1 = Math.max(em1, Math.max(0, 1 - q / .1)); }
    for (let j = 0; j < 3; j++) {
      let c = P[l * 3 + j] * (1 - tr) + T[l * 3 + j] * tr;
      if (A.pattern === "stars" && tr < .5) { const neb = .5 + .5 * Math.sin(X * .035 + Math.sin(Y * .028) * 2 + 1); c = c * (.72 + .28 * neb) + [150, 20, 120][j] * neb * .28 * (l / 255); }
      c = c * pl + (suit[j] + L * .32) * (1 - pl);
      if (A.pattern === "cosmos" && pl > 0 && !vi) { const n1 = .5 + .5 * Math.sin(X * .03 + 2.2 * Math.sin(Y * .021) + 1), h = .5 + .5 * Math.sin(X * .016 + Y * .011 + 1.6 * n1), q = l / 255, C = h < .5 ? [40, 150, 255][j] * (1 - h * 2) + [140, 50, 255][j] * h * 2 : [140, 50, 255][j] * (2 - h * 2) + [255, 90, 190][j] * (h * 2 - 1); c = c * (.5 + .25 * n1) + C * (.16 + .75 * q * q) * pl + 200 * Math.max(0, q - .72); }
      if (vi) { const g = Math.min(1, Math.max(0, (Y - 51) / 47)), shine = L * .55; c = c * (1 - vi) + (v0[j] * (1 - g) + v1[j] * g + shine) * vi; }
      d[o + j] = em1 && !vi ? c * (1 - em1) + (eh[j] * .8 + 60 * em1 * em1) * em1 : c;
      if (el) el.data[o + j] = vi ? v0[j] : eh[j];
    }
    if (el) el.data[o + 3] = 255 * Math.max(em1, vi * .22) * d[o + 3] / 255;
    if ((A.pattern === "stars" || A.pattern === "cosmos") && pl > .9 && !vi) { r = rnd(Math.floor(X / 1.6), Math.floor(Y / 1.6)); if (r > .988) { d[o] = d[o + 1] = d[o + 2] = 255; } }
  }
  cx.putImageData(px, 0, 0);
  if (el) { em.putImageData(el, 0, 0); const s = document.createElement("canvas"); s.width = 95; s.height = 186; const sx = s.getContext("2d"); sx.imageSmoothingQuality = "high"; sx.drawImage(ex, 0, 0, 95, 186); cx.globalCompositeOperation = "lighter"; cx.globalAlpha = .75; cx.imageSmoothingQuality = "high"; cx.drawImage(s, 0, 0, W, H); cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; }
  const G = GEAR[A.gear]; let out = cv;
  if (G) {
    const B = GEAR_BOX; out = document.createElement("canvas"); out.width = B.w * k; out.height = B.h * k; const x = out.getContext("2d"); x.scale(k, k); x.translate(-B.x, -B.y);
    const part = f => { if (!f) return; x.save(); f(x, k, side); x.restore(); };
    part(G.back); if (side === "front") part(G.wings); x.drawImage(cv, 0, 0, 380, 744); part(G.front); if (side === "back") part(G.wings);
  }
  return new Promise(ok => out.toBlob(b => ok(URL.createObjectURL(b)), "image/png"));
}
// address of the picture: the grey one until the armour is painted, then every place that shows it is updated by itself
function armorSrc(n, side, small) {
  if (!ARMORS[n] || !ARMORS[n].plate) return ISAAC_IMG[side];
  const key = `${n}-${side}-${small ? "s" : "l"}`; if (armorURL[key]) return armorURL[key];
  armorJob[key] = armorJob[key] || paintArmor(n, side, small).then(u => { armorURL[key] = u; document.querySelectorAll(`[data-armor="${key}"]`).forEach(i => { i.setAttribute("href", u); Object.entries(armorBox(n)).forEach(([a, v]) => i.setAttribute(a, v)); }); }).catch(e => { delete armorJob[key]; console.warn("armour", e); });
  return ISAAC_IMG[side];
}
const armorBox = n => { const B = ARMORS[n].gear ? GEAR_BOX : { x: 0, y: 0, w: 380, h: 744 }; return { x: B.x, y: B.y, width: B.w, height: B.h }; };
const armorView = n => ARMORS[n].gear ? `${GEAR_BOX.x} ${GEAR_BOX.y} ${GEAR_BOX.w} ${GEAR_BOX.h}` : "0 0 380 744"; // the whole figure, wings included
const armorImage = (n, side, small, more = "") => { const u = armorSrc(n, side, small), b = u === ISAAC_IMG[side] ? { x: 0, y: 0, width: 380, height: 744 } : armorBox(n); return `<image x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" ${more} data-armor="${n}-${side}-${small ? "s" : "l"}" href="${u}"/>`; };
