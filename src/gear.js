/* ============ gear: horns, blades, wings and halos of the top armours ============ */
// Drawn on the same canvas as the armour, in the mannequin's own 380 x 744 space; GEAR_BOX is how far it may stick out.
// back(x) goes behind the body, front(x) over it, wings(x) behind it seen from the front and over it seen from the back.
const GEAR_BOX = { x: -130, y: -100, w: 640, h: 850 };
const both = (x, f) => { f(x, 1); x.save(); x.translate(380, 0); x.scale(-1, 1); f(x, -1); x.restore(); };
const gline = (x, a, b, cols) => { const g = x.createLinearGradient(...a, ...b); cols.forEach((c, i) => g.addColorStop(Array.isArray(c) ? c[0] : i / (cols.length - 1), Array.isArray(c) ? c[1] : c)); return g; };
const glowOn = (x, c, r, k) => { x.shadowColor = c; x.shadowBlur = r * k; }, glowOff = x => { x.shadowColor = "transparent"; x.shadowBlur = 0; };
// one metal piece: gradient from a to b, dark outline, a bright edge
function piece(x, d, a, b, cols, edge, line = "#05060a") { const p = new Path2D(d); x.fillStyle = gline(x, a, b, cols); x.fill(p); x.save(); x.clip(p); x.lineWidth = 3; x.strokeStyle = edge; x.globalAlpha = .55; x.stroke(p); x.restore(); x.lineWidth = 1.3; x.strokeStyle = line; x.stroke(p); }
const orb = (x, X, Y, r, cols) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c)); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); };
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function bolt(x, a, b, seed, k, w = 1.6, col = "#5ad0ff") {
  const r = seeded(seed), n = 9, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), pts = [a]; for (let i = 1; i < n; i++) { const t = i / n, o = (r() - .5) * L * .24; pts.push([a[0] + dx * t - dy / L * o, a[1] + dy * t + dx / L * o]); } pts.push(b);
  const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); [3, 6].forEach(i => { const q = pts[i], s = r() > .5 ? 1 : -1; p.moveTo(...q); p.lineTo(q[0] - dy / L * 14 * s + dx * .07, q[1] + dx / L * 14 * s + dy * .07); p.lineTo(q[0] - dy / L * 20 * s + dx * .16, q[1] + dx / L * 20 * s + dy * .16); });
  x.lineJoin = "round"; glowOn(x, col, 9, k); x.strokeStyle = col; x.lineWidth = w * 1.9; x.stroke(p); glowOff(x); x.strokeStyle = "#fff"; x.lineWidth = w * .8; x.stroke(p);
}
function flame(x, X, Y, h, w, lean, k) {
  const one = (s, cols) => { const H = h * s, W = w * s; x.fillStyle = gline(x, [X, Y], [X + lean, Y - H], cols); x.beginPath(); x.moveTo(X - W, Y); x.bezierCurveTo(X - W * 1.5, Y - H * .4, X - W * .1 + lean * .3, Y - H * .5, X + lean, Y - H); x.bezierCurveTo(X + W * .5 + lean * .6, Y - H * .6, X + W * 1.6, Y - H * .4, X + W, Y); x.quadraticCurveTo(X, Y + W * .8, X - W, Y); x.fill(); };
  glowOn(x, "#ff4a00", 10, k); one(1, ["#ff3c00", "#ff5a00", "#d4140088"]); glowOff(x); one(.68, ["#ffb300", "#ff8a00", "#ff6a0066"]); one(.38, ["#fffbe0", "#ffe27a", "#ffb30055"]);
}
function feather(x, X, Y, deg, len, w, cols, edge) {
  x.save(); x.translate(X, Y); x.rotate(deg * Math.PI / 180); const p = new Path2D(`M0 ${-w * .3}C${len * .3} ${-w} ${len * .8} ${-w * .9} ${len} 0C${len * .82} ${w * .75} ${len * .35} ${w * .8} 0 ${w * .3}Z`);
  x.fillStyle = gline(x, [0, 0], [len, 0], cols); x.fill(p); x.strokeStyle = edge; x.lineWidth = .9; x.stroke(p); x.beginPath(); x.moveTo(0, 0); x.lineTo(len * .93, 0); x.lineWidth = .7; x.stroke(); x.restore();
}
const bez = (t, a, b, c) => [0, 1].map(i => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * b[i] + t * t * c[i]);
const hslA = (h, s, l, a = 1) => `hsla(${((h % 360) + 360) % 360},${s}%,${l}%,${a})`;

const GEAR = {
  storm: {
    back: (x, k) => both(x, x => { const m = ["#0b1c36", "#2f78c4", "#e2f6ff"]; glowOn(x, "#2aa4ff", 7, k);
      piece(x, "M100 158L26 74L62 176Z", [60, 180], [26, 74], m, "#8fd6ff"); piece(x, "M88 168L2 116L58 200Z", [70, 200], [2, 116], m, "#8fd6ff"); piece(x, "M82 186L-6 166L62 222Z", [70, 210], [-6, 166], m, "#8fd6ff");
      piece(x, "M62 262L2 214L30 330Z", [50, 320], [2, 214], m, "#8fd6ff"); piece(x, "M154 58L122 -26L172 24Z", [160, 50], [122, -26], m, "#8fd6ff"); piece(x, "M98 548L60 486L110 500Z", [100, 540], [60, 486], m, "#8fd6ff"); }),
    front: (x, k, side) => { if (side === "front") { piece(x, "M190 46L176 6L190 -44L204 6Z", [176, 40], [204, -40], ["#0a1220", "#3c74b8", "#e6f6ff"], "#bfeaff"); }
      bolt(x, [26, 78], [-60, -20], 11, k); bolt(x, [2, 118], [-104, 132], 23, k, 1.3); bolt(x, [354, 78], [442, -34], 37, k); bolt(x, [378, 118], [486, 160], 41, k, 1.3); bolt(x, [28, 400], [-40, 520], 53, k); bolt(x, [352, 400], [424, 500], 67, k); bolt(x, [122, -24], [258, -24], 71, k, 1.2); both(x, x => orb(x, 28, 396, 40, ["#d8f6ffcc", "#36a8ff66", "#36a8ff00"])); }
  },
  magma: {
    back: (x, k) => both(x, x => { flame(x, 92, 170, 150, 20, -34, k); flame(x, 64, 186, 116, 17, -40, k); flame(x, 122, 158, 118, 15, -14, k); flame(x, 27, 400, 70, 13, -16, k); flame(x, 27, 402, 46, 9, 12, k); flame(x, 84, 720, 52, 12, -22, k); }),
    front: (x, k, side) => { both(x, x => { const m = ["#120806", "#3a2620", "#8a6a5c"], t = ["#1a0b07", "#5a2a18", [.86, "#ff7a1a"], [1, "#ffe08a"]].map((c, i) => Array.isArray(c) ? c : [i * .45, c]);
      // ram horns
      piece(x, "M158 44C118 34 92 2 104 -38C108 -58 124 -72 140 -72C124 -58 122 -38 130 -20C138 0 152 14 170 20Z", [160, 40], [136, -72], t, "#ff9a4a", "#0a0302");
      x.strokeStyle = "#0a0302aa"; x.lineWidth = 1.6; [[150, 38, 162, 18], [136, 30, 146, 8], [122, 16, 136, -6], [110, -4, 128, -22], [104, -26, 124, -36]].forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); });
      // rock shoulders
      piece(x, "M72 196L56 150L78 160L74 108L100 144L112 116L120 150L134 148C118 160 100 172 92 200Z", [90, 200], [84, 112], t, "#ff7a2a", "#0a0302");
      piece(x, "M118 512L106 462L128 486L140 470L142 506L132 520Z", [128, 520], [116, 462], t, "#ff7a2a", "#0a0302"); if (side === "front") piece(x, "M58 262L22 236L38 276L10 274L32 306L20 322L46 330Z", [56, 300], [12, 270], t, "#ff7a2a", "#0a0302"); }); const r = seeded(77); for (let i = 0; i < 70; i++) { const X = -90 + r() * 560, Y = -80 + r() * 560, R = .8 + r() * 2.2; if (Math.abs(X - 190) < 90 && Y > 0) continue; glowOn(x, "#ff5a00", 5, k); x.fillStyle = r() > .4 ? "#ff8a1a" : "#ffd36a"; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); } glowOff(x); }
  },
  dragon: {
    wings: (x, k) => both(x, x => { const tips = [[-124, 74], [-114, 222], [-64, 344], [22, 372]], W = [18, -40];
      const m = new Path2D("M160 172L18 -40Q-74 -10 -124 74Q-84 128 -114 222Q-58 252 -64 344Q-10 316 22 372Q58 300 128 322L170 230Z");
      x.fillStyle = gline(x, [150, 200], [-110, 120], ["#1c0206", "#7d0c18", "#e0301f"]); x.fill(m); x.save(); x.clip(m); tips.forEach(([a, b], i) => { x.fillStyle = gline(x, [W[0], W[1]], [a, b], ["#ffb04a55", "#ff5a2a22", "#ff5a2a00"]); x.beginPath(); x.moveTo(...W); x.lineTo(a, b); x.lineTo(a + 36, b + 26); x.fill(); }); x.strokeStyle = "#2a030a88"; x.lineWidth = 1; const r = seeded(5); for (let i = 0; i < 26; i++) { const T = tips[i % 4], t = .25 + r() * .7, X = W[0] + (T[0] - W[0]) * t, Y = W[1] + (T[1] - W[1]) * t; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + 14, Y + 14, X + 20 + r() * 16, Y + 34); x.stroke(); } x.restore();
      x.strokeStyle = "#2a0206"; x.lineWidth = 1.6; x.stroke(m); x.lineCap = "round";
      const bone = (a, b, w) => { const n = 14; for (let p = 0; p < 2; p++) for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n; x.strokeStyle = p ? "#e2a24a" : "#260a04"; x.lineWidth = (w * (1 - t * .75)) * (p ? .55 : 1) + (p ? 0 : 1.5); x.beginPath(); x.moveTo(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); x.lineTo(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u); x.stroke(); } };
      tips.forEach(T => bone(W, T, 7)); bone([160, 176], W, 13); piece(x, "M10 -34L-4 -92L30 -46Z", [16, -36], [-4, -92], ["#7a4a14", "#f2c46a", "#fff2c8"], "#fff0c0", "#260a04"); }),
    back: (x, k, side) => { if (side === "front") { x.lineCap = "round"; const q = t => [bez(t, [236, 400], [282, 500], [312, 590]), bez(t, [312, 590], [372, 760], [446, 610])]; for (let p = 0; p < 2; p++) for (let s = 0; s < 2; s++) for (let i = 0; i < 40; i++) { const a = q(i / 40)[s], b = q((i + 1) / 40)[s], T = (s + i / 40) / 2; x.strokeStyle = p ? (i % 4 < 2 ? "#a81420" : "#c9242a") : "#1c0206"; x.lineWidth = 26 * (1 - T * .8) * (p ? .8 : 1) + (p ? 0 : 2); x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); } piece(x, "M438 622L424 584L450 556L470 590L454 624Z", [440, 620], [450, 556], ["#7a4a14", "#f2c46a", "#fff2c8"], "#fff0c0", "#260a04"); } },
    front: (x, k, side) => both(x, x => { const h = ["#5a3208", "#e0a03c", "#fff4cc"], r = ["#1c0206", "#8c0f1c", "#ff5a3a"];
      piece(x, "M160 38C130 24 116 -8 122 -62C138 -30 150 -6 176 18Z", [166, 34], [122, -62], h, "#fff0c0", "#260a04"); piece(x, "M150 66C128 60 108 42 102 10C118 30 136 40 154 46Z", [152, 60], [102, 10], h, "#fff0c0", "#260a04"); piece(x, "M150 88C134 90 118 82 110 66C124 74 138 74 152 72Z", [150, 84], [110, 66], h, "#fff0c0", "#260a04");
      piece(x, "M70 204C60 170 66 144 40 116C76 120 92 128 104 142C122 138 134 142 142 150C118 154 98 168 92 200Z", [92, 200], [50, 120], r, "#ffb04a", "#1c0206"); piece(x, "M70 172C52 160 40 150 22 150C40 168 52 184 70 194Z", [70, 190], [22, 150], h, "#fff0c0", "#260a04"); piece(x, "M96 142C92 122 82 106 70 96C96 102 110 118 116 138Z", [108, 142], [70, 96], h, "#fff0c0", "#260a04");
      piece(x, "M56 262C34 252 20 238 12 216C12 250 18 280 34 312Z", [50, 300], [12, 216], h, "#fff0c0", "#260a04"); piece(x, "M114 508C104 490 104 474 112 456C122 474 134 484 146 500C134 494 122 498 114 508Z", [126, 508], [112, 456], h, "#fff0c0", "#260a04"); if (side === "back") for (let i = 0; i < 6; i++) piece(x, `M${184 - i * .4} ${176 + i * 24}L190 ${148 + i * 24}L190 ${182 + i * 24}Z`, [186, 180 + i * 24], [190, 148 + i * 24], h, "#fff0c0", "#260a04"); })
  },
  seraph: {
    back: (x, k) => { orb(x, 190, 58, 156, ["#fff6d0aa", "#ffd86a44", "#ffd86a00"]); x.save(); x.translate(190, 58); for (let i = 0; i < 24; i++) { x.save(); x.rotate(i * Math.PI / 12); x.fillStyle = gline(x, [0, -84], [0, i % 2 ? -112 : -138], ["#ffe08a", "#ffd04a00"]); x.beginPath(); x.moveTo(-3.4, -84); x.lineTo(0, i % 2 ? -112 : -138); x.lineTo(3.4, -84); x.fill(); x.restore(); } x.restore();
      glowOn(x, "#ffc83a", 12, k); x.lineWidth = 7; x.strokeStyle = "#e0a020"; x.beginPath(); x.arc(190, 58, 78, 0, 7); x.stroke(); glowOff(x); x.lineWidth = 3; x.strokeStyle = "#fff6cc"; x.stroke(); x.lineWidth = 1.6; x.strokeStyle = "#ffd96a"; x.beginPath(); x.arc(190, 58, 68, 0, 7); x.stroke(); },
    wings: (x, k) => both(x, x => { const w1 = ["#c9b48a", "#fffaf0", "#ffffff"], w2 = ["#d8b25a", "#fff3d2", "#ffffff"], e = "#a98d5acc", fan = (R, C, W, a0, a1, len, n, wd, cols, tip) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), [X, Y] = bez(t, R, C, W); feather(x, X, Y, a0 + (a1 - a0) * t, len(t), wd, tip && i % 1 === 0 ? [...cols.slice(0, 2), [.8, "#fff"], [1, tip]].map((c, j) => Array.isArray(c) ? c : [j * .4, c]) : cols, e); } };
      fan([152, 250], [110, 270], [70, 262], 96, 152, t => 180 + 26 * Math.sin(t * 3), 9, 13, w1, "#ffce5a"); fan([150, 238], [110, 246], [74, 240], 100, 150, t => 92, 8, 10, w2);
      fan([158, 190], [100, 40], [26, -8], 112, 216, t => 158 + 60 * Math.sin(t * 2.6) - 62 * t, 15, 15, w1, "#ffce5a"); fan([158, 184], [100, 34], [26, -10], 116, 212, t => 104 + 26 * Math.sin(t * 2.6) - 34 * t, 14, 12, w2); fan([158, 178], [100, 28], [26, -12], 122, 206, t => 54, 13, 10, ["#e8c468", "#fff7e0", "#ffffff"]);
      x.lineCap = "round"; [["#a8741a", 13], ["#ffd96a", 9], ["#fffbe6", 3]].forEach(([c, w]) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(160, 182); x.quadraticCurveTo(100, 28, 26, -14); x.stroke(); }); }),
    front: (x, k, side) => { both(x, x => { const g = ["#7a4c08", "#f0b83a", "#fff6cc"];
        piece(x, "M66 206C52 168 70 134 108 132C126 131 138 138 146 148C120 150 100 166 94 200Z", [94, 204], [84, 132], g, "#fffbe0", "#4a2c04"); piece(x, "M62 178C42 160 34 140 36 112C52 130 70 138 92 140C78 148 68 160 62 178Z", [70, 176], [36, 112], g, "#fffbe0", "#4a2c04");
        piece(x, "M152 62C132 50 118 26 116 -10C134 16 148 28 164 34Z", [156, 58], [116, -10], g, "#fffbe0", "#4a2c04"); feather(x, 54, 272, 236, 52, 7, ["#e8c468", "#fff7e0", "#fff"], "#a98d5a"); feather(x, 50, 290, 226, 46, 7, ["#e8c468", "#fff7e0", "#fff"], "#a98d5a"); feather(x, 98, 566, 238, 50, 7, ["#e8c468", "#fff7e0", "#fff"], "#a98d5a"); feather(x, 98, 586, 228, 44, 7, ["#e8c468", "#fff7e0", "#fff"], "#a98d5a"); });
      if (side === "front") { piece(x, "M190 186L206 208L190 236L174 208Z", [174, 190], [206, 236], ["#fff", "#8fe0ff", "#1c86d6"], "#fff", "#7a4c08"); piece(x, "M190 40L180 16L190 -16L200 16Z", [180, 30], [200, -10], ["#7a4c08", "#f0b83a", "#fff6cc"], "#fff", "#4a2c04"); } }
  },
  nova: {
    back: (x, k) => { orb(x, 190, 190, 288, ["#fff4ffdd", "#ff5ad888", "#6a3cff55", "#2a9cff00"]);
      x.save(); x.translate(190, 718); x.scale(1, .13); for (let i = 0; i < 22; i++) { const t = i / 21; x.lineWidth = 6.5; x.strokeStyle = `hsla(${46 - t * 130},100%,${90 - t * 34}%,${.95 - t * .85})`; x.beginPath(); x.arc(0, 0, 70 + i * 6, 0, 7); x.stroke(); } x.restore();
      x.save(); x.translate(190, 52); x.rotate(-.24); x.scale(1, .34); for (let i = 0; i < 26; i++) { const r = 92 + i * 3.6, t = i / 25; x.lineWidth = 3.4; x.strokeStyle = `hsla(${50 - t * 110},100%,${88 - t * 34}%,${1 - t * .72})`; if (i < 2) glowOn(x, "#ffd36a", 16, k); x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); glowOff(x); } x.restore(); },
    wings: (x, k) => both(x, (x, s) => { const N = 10; for (let q = 0; q < 2; q++) for (let i = 0; i < N; i++) { const t = i / (N - 1), a = (104 + t * 134) * Math.PI / 180, r0 = 78 + 26 * Math.sin(t * 3), L = (136 + 70 * Math.sin(t * 2.7) + (i % 2 ? -34 : 0)) * (q ? .8 : 1), wd = q ? 4 : 17, h = 200 + t * 190;
        x.save(); x.translate(178, 190); x.rotate(a); if (!q) glowOn(x, hslA(h, 100, 60), 14, k); x.fillStyle = q ? gline(x, [r0, 0], [r0 + L, 0], ["#ffffff", "#ffffffdd", "#ffffff00"]) : gline(x, [r0, 0], [r0 + L, 0], [hslA(h + 40, 100, 86), hslA(h, 100, 62), hslA(h - 40, 100, 58), hslA(h - 60, 100, 60, .5)]); x.beginPath(); x.moveTo(r0, 0); x.lineTo(r0 + L * .2, -wd); x.lineTo(r0 + L, 0); x.lineTo(r0 + L * .12, wd); x.closePath(); x.fill(); glowOff(x); if (!q) { x.lineWidth = 1; x.strokeStyle = hslA(h, 100, 88, .8); x.stroke(); x.beginPath(); x.moveTo(r0 - 26, 0); x.lineTo(r0 - 16, -5); x.lineTo(r0 - 6, 0); x.lineTo(r0 - 16, 5); x.closePath(); x.fillStyle = hslA(h + 40, 100, 82); x.fill(); } x.restore(); } }),
    front: (x, k, side) => { both(x, x => { const v = ["#2a0f6e", "#8a4cff", "#ffc2f6"], e = "#fff";
        piece(x, "M68 206C54 172 62 142 34 96C78 112 100 124 112 138C128 134 140 140 146 150C120 152 98 170 92 202Z", [92, 204], [40, 100], v, e, "#0a0218"); piece(x, "M66 182C46 172 28 160 4 160C24 178 44 196 66 206Z", [66, 200], [4, 160], ["#0a2a4a", "#19a8ff", "#e6fbff"], e, "#0a0218"); piece(x, "M54 262C30 246 16 224 12 194C2 236 10 286 34 318Z", [48, 300], [12, 194], v, e, "#0a0218"); piece(x, "M112 512C98 488 100 462 108 436C118 468 134 480 148 500C134 494 122 500 112 512Z", [126, 512], [108, 436], v, e, "#0a0218"); piece(x, "M156 46C136 28 126 0 130 -34C146 -8 158 6 176 16Z", [164, 40], [130, -34], v, e, "#0a0218");
        orb(x, 28, 396, 58, ["#ffffff", "#ffb0f8cc", "#9a4cff66", "#2a9cff00"]); });
      [[190, -58, 13, 28], [160, -46, 9, 20], [220, -46, 9, 20], [134, -28, 7, 15], [246, -28, 7, 15]].forEach(([X, Y, w, h], i) => { glowOn(x, "#ffd36a", 12, k); piece(x, `M${X} ${Y - h}L${X + w} ${Y - h * .2}L${X} ${Y + h * .8}L${X - w} ${Y - h * .2}Z`, [X - w, Y - h], [X + w, Y + h], ["#fffbe0", "#ffc83a", "#ff5ad8"], "#fff", "#6a2a00"); glowOff(x); });
      if (side === "front") { x.save(); x.globalCompositeOperation = "lighter"; orb(x, 190, 206, 62, ["#ffffff", "#ffe9a0cc", "#ff7ae055", "#ff7ae000"]); x.restore(); glowOn(x, "#ffe27a", 16, k); x.fillStyle = "#fff"; x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 6 : i % 4 ? 15 : 26; x.lineTo(190 + Math.sin(a) * r, 206 - Math.cos(a) * r); } x.fill(); glowOff(x); } }
  }
};
