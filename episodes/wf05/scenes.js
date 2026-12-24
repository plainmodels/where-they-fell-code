/* Where They Fell, wf05 (Byju's): episode scenes, loaded after the channel engine (wherefell/engine/engine.js) by render.py.
   THE ILLUSTRATED-STYLE TEST. Same engine, same facts discipline, but the frame is a classroom: the "rise" chapters sit on a
   bright notebook page (cream paper, blue rules, a red margin) and the "fall" chapters on a dark chalkboard. Each beat carries
   p.pal = "rise" | "fall"; renderAt swaps the engine's colour table C before drawing, so the engine's own scenes (title,
   bullets, timeline, quote, endcard) follow the palette. Drawings with more character than wf01-wf04: a stadium of seats that
   becomes a tablet, a valuation rocket that climbs and then falls, a team shirt with a blank sponsor panel, a money bag, a
   boardroom whose chairs go empty, a courthouse. All generic: no logos, no trade dress, no real people (figures are faceless
   shapes), no real product designs. Every number comes from EP.data (data.json <- data.csv) or the storyboard params. */
"use strict";
const BD = () => EP.data;
const PAL = {
  rise: { bg: "#f7f1e3", bg2: "#eee5d0", card: "#fffdf7", line: "#dcd2bd", faint: "#c3b79c", ink: "#1f2433", dim: "#5e6475", bone: "#2f4d7a",
          steel: "#8c93a3", paper: "#ffffff", paperInk: "#1d1b18", paperDim: "#6b655a", red: "#d4372c", redDim: "rgba(212,55,44,0.14)", redGlow: "rgba(212,55,44,0.35)",
          sun: "#f0a020", teal: "#2a8f83", rule: "rgba(70,120,190,0.16)", margin: "rgba(212,55,44,0.35)", ruler: "#9a9283" },
  fall: { bg: "#111715", bg2: "#18201d", card: "#1b2421", line: "#2c3833", faint: "#3e4b45", ink: "#ece9e1", dim: "#9aa39e", bone: "#cfd8d2",
          steel: "#6d7a74", paper: "#e7e0cf", paperInk: "#1d1b18", paperDim: "#6b655a", red: "#e2382d", redDim: "rgba(226,56,45,0.18)", redGlow: "rgba(226,56,45,0.45)",
          sun: "#e9b44c", teal: "#5fbfb0", rule: "rgba(236,233,225,0.035)", margin: "rgba(236,233,225,0.06)", ruler: "#5d6066" },
};
let MOOD = "rise";
function setPal(m) { MOOD = m in PAL ? m : "rise"; Object.assign(C, PAL[MOOD]); }
const usdbn = (v) => v >= 1 ? `$${v % 1 ? v.toFixed(v < 10 && (v * 100) % 10 ? 2 : 1) : v.toFixed(0)}bn` : v > 0 ? `$${(v * 1000).toFixed(0)}m` : "$0";
const rs = (v) => `₹${v.toFixed(1)}bn`;

/* ---------- backgrounds: notebook page (rise) and chalkboard (fall), cached per palette ---------- */
const BGC = {};
function paperBG(c) {
  c.fillStyle = PAL.rise.bg; c.fillRect(0, 0, W + 240, H);
  c.strokeStyle = PAL.rise.rule; c.lineWidth = 2; for (let y = 150; y < H - 80; y += 54) { c.beginPath(); c.moveTo(0, y); c.lineTo(W + 240, y); c.stroke(); }
  c.strokeStyle = PAL.rise.margin; c.lineWidth = 3; c.beginPath(); c.moveTo(118, 0); c.lineTo(118, H); c.stroke();
  for (const y of [260, 540, 820]) { c.beginPath(); c.arc(54, y, 16, 0, 7); c.fillStyle = "#e6dcc4"; c.fill(); }    // punched holes
  const g = c.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1300); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(120,100,60,0.16)"); c.fillStyle = g; c.fillRect(0, 0, W + 240, H);
}
function chalkBG(c) {
  c.fillStyle = PAL.fall.bg; c.fillRect(0, 0, W + 240, H);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;          // deterministic smudges
  for (let i = 0; i < 46; i++) { const x = rnd() * W, y = 120 + rnd() * (H - 260), r = 60 + rnd() * 220, g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(236,233,225,${(0.012 + rnd() * 0.03).toFixed(3)})`); g.addColorStop(1, "rgba(236,233,225,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  c.strokeStyle = "rgba(236,233,225,0.05)"; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = 160 + rnd() * 760, x = rnd() * W; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 120, y - 30, x + 260, y + 20, x + 420, y - 10); c.stroke(); }
  c.fillStyle = "#2a211a"; c.fillRect(0, H - 14, W + 240, 14);                       // the chalk ledge
  const g = c.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.55)"); c.fillStyle = g; c.fillRect(0, 0, W + 240, H);
}
function background() {
  if (!BGC[MOOD]) { const cv = document.createElement("canvas"); cv.width = W + 240; cv.height = H; (MOOD === "fall" ? chalkBG : paperBG)(cv.getContext("2d")); BGC[MOOD] = cv; }
  return BGC[MOOD];
}

/* ---------- frame: the engine's renderAt with the palette swap and a 2010-2027 ruler ---------- */
const BY0 = 2010, BY1 = 2027;
function rulerX(y) { return 130 + (y - BY0) / (BY1 - BY0) * (W - 260); }
function renderAt(T) {
  const tl = EP.timeline.beats; let k = 0;
  while (k < tl.length - 1 && T >= tl[k + 1].start) k++;
  const b = tl[k], beat = EP.storyboard.beats[k], t = Math.max(0, T - b.start), last = k === tl.length - 1, d = last ? (EP.timeline.total - b.start) : b.dur;
  setPal((beat.p || {}).pal);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(background(), 0, 0);
  const edge = Math.min(ease(prog(t, 0, 0.35)), last ? 1 : 1 - ease(prog(t, d - 0.25, d)));
  const z = 1 + 0.01 * prog(t, 0, d) + 0.02 * (1 - edge);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  S[beat.scene](t, b.speech + 0.01, beat.p || {});
  ctx.restore(); ctx.globalAlpha = 1;
  if (edge < 1) { ctx.globalAlpha = 1 - edge; ctx.drawImage(background(), 0, 100, W, H - 170, 0, 100, W, H - 170); ctx.globalAlpha = 1; }
  if (beat.chapter) { const fresh = k === 0 || EP.storyboard.beats[k - 1].chapter !== beat.chapter, s1 = fresh ? ease(prog(t, 0.05, 0.6)) : 1;
    const label = beat.chapter.toUpperCase(), w = measure(label, 24, "mono", 700) + 44; ctx.globalAlpha = s1;
    rect(60 - (1 - s1) * 40, 36, w, 46, C.bg2, 2, C.line, 2); ctx.fillStyle = C.red; ctx.fillRect(60 - (1 - s1) * 40, 36, 6, 46);
    text(label, 84 - (1 - s1) * 40, 67, { px: 24, f: "mono", weight: 700, color: C.ink }); ctx.globalAlpha = 1; }
  text(EP.storyboard.case || "", W - 60, 66, { px: 22, f: "mono", weight: 700, color: C.dim, align: "right" });
  const yr = beat.yr, prev = k > 0 ? (EP.storyboard.beats[k - 1].yr || yr) : yr;
  const ry = H - 52; ctx.fillStyle = C.line; ctx.fillRect(130, ry, W - 260, 2);
  for (let y = BY0; y <= BY1; y++) { const x = rulerX(y), big = y % 5 === 0; ctx.fillStyle = C.line; ctx.fillRect(x, ry - (big ? 12 : 6), 2, big ? 12 : 6); if (big) text(String(y), x, ry + 28, { px: 18, f: "mono", color: C.ruler, align: "center" }); }
  if (yr) { const cy = prev ? lerp(prev, yr, ease(prog(t, 0, 0.9))) : yr, x = rulerX(cy); ctx.fillStyle = C.red; ctx.fillRect(x - 2, ry - 22, 4, 26);
    ctx.beginPath(); ctx.moveTo(x - 9, ry - 30); ctx.lineTo(x + 9, ry - 30); ctx.lineTo(x, ry - 20); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = C.bg2; ctx.fillRect(0, H - 6, W, 6); ctx.fillStyle = C.red; ctx.fillRect(0, H - 6, W * (T / EP.timeline.total), 6);
}

/* ---------- illustrated pieces (generic, faceless, logo-free) ---------- */
function circ(x, y, r, fill, stroke, lw = 3) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
function person(x, y, s, col) {          // a faceless figure from the shoulders up: head circle + rounded body
  circ(x, y - s * 0.62, s * 0.26, col); ctx.beginPath(); ctx.moveTo(x - s * 0.42, y + s * 0.1); ctx.quadraticCurveTo(x - s * 0.42, y - s * 0.3, x, y - s * 0.32);
  ctx.quadraticCurveTo(x + s * 0.42, y - s * 0.3, x + s * 0.42, y + s * 0.1); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function slate(x, y, w, h, col, screen, glow) {   // a generic tablet; screen: "lesson" | "play" | "dark" | "crack"
  ctx.save(); if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 40; } rect(x, y, w, h, C.ink === PAL.rise.ink ? "#2a3042" : "#0c100f", w * 0.06, col, Math.max(2, w / 110)); ctx.restore();
  const sx = x + w * 0.06, sy = y + h * 0.08, sw = w * 0.88, sh = h * 0.84;
  if (screen === "dark" || screen === "crack") { rect(sx, sy, sw, sh, "#05080a", w * 0.02); if (screen === "crack") line([[sx + sw * 0.62, sy], [sx + sw * 0.52, sy + sh * 0.3], [sx + sw * 0.66, sy + sh * 0.5], [sx + sw * 0.5, sy + sh * 0.78], [sx + sw * 0.57, sy + sh]], "#9aa39e", Math.max(2, w / 160)); return; }
  const g = ctx.createLinearGradient(sx, sy, sx, sy + sh); g.addColorStop(0, "#fef6df"); g.addColorStop(1, "#ffe7b8"); rect(sx, sy, sw, sh, g, w * 0.02);
  if (screen === "play") { circ(sx + sw / 2, sy + sh * 0.45, sh * 0.2, PAL.rise.red); ctx.fillStyle = "#fff"; ctx.beginPath(); const cx = sx + sw / 2 + sh * 0.03, cy = sy + sh * 0.45, r = sh * 0.09;
    ctx.moveTo(cx - r * 0.6, cy - r); ctx.lineTo(cx + r, cy); ctx.lineTo(cx - r * 0.6, cy + r); ctx.closePath(); ctx.fill();
    rect(sx + sw * 0.1, sy + sh * 0.82, sw * 0.8, sh * 0.05, "#e3d3ad", 4); rect(sx + sw * 0.1, sy + sh * 0.82, sw * 0.5, sh * 0.05, PAL.rise.sun, 4); return; }
  // lesson: a right triangle and two lines of "text"
  const tx = sx + sw * 0.12, ty = sy + sh * 0.78, tw = sw * 0.38, th = sh * 0.58; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + tw, ty); ctx.lineTo(tx, ty - th); ctx.closePath();
  ctx.fillStyle = "rgba(42,143,131,0.25)"; ctx.fill(); ctx.strokeStyle = PAL.rise.teal; ctx.lineWidth = Math.max(2, w / 120); ctx.stroke(); rect(tx, ty - sh * 0.08, sh * 0.08, sh * 0.08, null, 0, PAL.rise.teal, 2);
  for (let i = 0; i < 3; i++) rect(sx + sw * 0.6, sy + sh * (0.25 + i * 0.17), sw * (0.3 - i * 0.06), sh * 0.07, i ? "#e3d3ad" : PAL.rise.sun, 4);
}
function rocketShape(x, y, s, ang, body, flame, t) {  // a stylised rocket centred at (x,y), pointing up when ang = 0
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  if (flame > 0) { const fl = s * (0.55 + 0.12 * Math.sin(t * 31)) * flame; const g = ctx.createLinearGradient(0, s * 0.45, 0, s * 0.45 + fl); g.addColorStop(0, "#ffd36a"); g.addColorStop(1, "rgba(240,90,40,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-s * 0.14, s * 0.45); ctx.quadraticCurveTo(0, s * 0.45 + fl * 1.2, s * 0.14, s * 0.45); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = body; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(2, s / 40);
  ctx.beginPath(); ctx.moveTo(0, -s * 0.6); ctx.bezierCurveTo(s * 0.24, -s * 0.35, s * 0.22, s * 0.2, s * 0.16, s * 0.45); ctx.lineTo(-s * 0.16, s * 0.45); ctx.bezierCurveTo(-s * 0.22, s * 0.2, -s * 0.24, -s * 0.35, 0, -s * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * s * 0.15, s * 0.12); ctx.lineTo(k * s * 0.34, s * 0.42); ctx.lineTo(k * s * 0.16, s * 0.42); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke(); }
  circ(0, -s * 0.18, s * 0.08, "#9fd3ff", C.ink, Math.max(2, s / 50)); ctx.restore();
}
function shirt(x, y, s, col, panel) {  // a generic sports shirt, front view, with a blank sponsor panel
  ctx.beginPath(); ctx.moveTo(x - s * 0.18, y); ctx.lineTo(x - s * 0.5, y + s * 0.12); ctx.lineTo(x - s * 0.62, y + s * 0.42); ctx.lineTo(x - s * 0.42, y + s * 0.5); ctx.lineTo(x - s * 0.36, y + s * 0.36);
  ctx.lineTo(x - s * 0.36, y + s * 1.05); ctx.lineTo(x + s * 0.36, y + s * 1.05); ctx.lineTo(x + s * 0.36, y + s * 0.36); ctx.lineTo(x + s * 0.42, y + s * 0.5); ctx.lineTo(x + s * 0.62, y + s * 0.42); ctx.lineTo(x + s * 0.5, y + s * 0.12); ctx.lineTo(x + s * 0.18, y);
  ctx.quadraticCurveTo(x, y + s * 0.14, x - s * 0.18, y); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke();
  rect(x - s * 0.26, y + s * 0.34, s * 0.52, s * 0.2, "#ffffff", 6, C.ink, 2); text(panel || "SPONSOR", x, y + s * 0.47, { px: s * 0.085, f: "mono", weight: 700, align: "center", color: "#1d1b18", maxW: s * 0.46 });
}
function ball(x, y, r) { circ(x, y, r, "#ffffff", C.ink, 3); ctx.fillStyle = C.ink; const pent = (cx, cy, rr, rot) => { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = rot + i * Math.PI * 2 / 5; ctx[i ? "lineTo" : "moveTo"](cx + rr * Math.cos(a), cy + rr * Math.sin(a)); } ctx.closePath(); ctx.fill(); };
  pent(x, y, r * 0.3, -Math.PI / 2); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5 + Math.PI / 5; ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); pent(x + r * 0.85 * Math.cos(a), y + r * 0.85 * Math.sin(a), r * 0.26, a); ctx.restore(); } }
function parcel(x, y, w, h, col, label, sub) { rect(x, y, w, h, col, 6, C.ink, 3); rect(x + w * 0.44, y, w * 0.12, h, "rgba(255,255,255,0.35)"); line([[x, y + h * 0.18], [x + w, y + h * 0.18]], C.ink, 2);
  text(label, x + w / 2, y + h * 0.58, { px: Math.min(46, h * 0.3), f: "head", align: "center", color: "#1d1b18", maxW: w - 20 }); if (sub) text(sub, x + w / 2, y + h * 0.84, { px: Math.min(26, h * 0.17), f: "mono", weight: 700, align: "center", color: "#1d1b18", maxW: w - 20 }); }
function bag(x, y, s, col, label) {   // a money sack centred at x, top at y
  ctx.beginPath(); ctx.moveTo(x - s * 0.18, y + s * 0.2); ctx.bezierCurveTo(x - s * 0.62, y + s * 0.45, x - s * 0.62, y + s * 1.1, x, y + s * 1.1); ctx.bezierCurveTo(x + s * 0.62, y + s * 1.1, x + s * 0.62, y + s * 0.45, x + s * 0.18, y + s * 0.2); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - s * 0.18, y + s * 0.2); ctx.lineTo(x - s * 0.26, y); ctx.lineTo(x + s * 0.26, y); ctx.lineTo(x + s * 0.18, y + s * 0.2); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); line([[x - s * 0.22, y + s * 0.2], [x + s * 0.22, y + s * 0.2]], C.red, 6);
  text(label, x, y + s * 0.78, { px: s * 0.26, f: "head", align: "center", color: "#1d1b18" }); }
function docSheet(x, y, w, h, title) { ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; rect(x, y, w, h, C.paper, 3); ctx.restore();
  text(title, x + 40, y + 62, { px: 34, f: "head", color: C.paperInk, maxW: w - 80 }); line([[x + 40, y + 82], [x + w - 40, y + 82]], C.paperDim, 2); }
function courthouse(x, y, w, h, col) { const roofH = h * 0.24; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w * 0.04, y + roofH); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w * 1.04, y + roofH); ctx.closePath(); ctx.fill();
  rect(x, y + roofH + 6, w, h * 0.08, col); const n = 5, cw = w / (n * 2 - 1); for (let i = 0; i < n; i++) rect(x + i * 2 * cw, y + roofH + h * 0.08 + 12, cw, h * 0.5, col, 2);
  rect(x - w * 0.04, y + h * 0.86, w * 1.08, h * 0.07, col); rect(x - w * 0.08, y + h * 0.94, w * 1.16, h * 0.06, col); }
function chair(x, y, s, col, filled, who) { rect(x - s * 0.3, y - s * 0.9, s * 0.6, s * 0.62, null, 8, col, 4); rect(x - s * 0.36, y - s * 0.28, s * 0.72, s * 0.14, col, 4); line([[x - s * 0.3, y - s * 0.14], [x - s * 0.3, y + s * 0.3]], col, 4); line([[x + s * 0.3, y - s * 0.14], [x + s * 0.3, y + s * 0.3]], col, 4);
  if (filled) person(x, y - s * 0.42, s * 0.9, who || C.bone); }
function coin(x, y, r, col) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.32, 0, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke(); }
function calPage(x, y, w, h, top, big, col) { rect(x, y, w, h, C.paper, 6, C.ink, 3); rect(x, y, w, h * 0.24, col || C.red, 6); text(top, x + w / 2, y + h * 0.17, { px: h * 0.12, f: "mono", weight: 700, align: "center", color: "#fff", maxW: w - 16 });
  text(big, x + w / 2, y + h * 0.72, { px: h * 0.4, f: "head", align: "center", color: C.paperInk, maxW: w - 20 }); for (const k of [0.3, 0.7]) circ(x + w * k, y, 8, C.bg, C.ink, 3); }
function stars(seed, n, a) { let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const x = rnd() * W, y = 110 + rnd() * 600, r = 1 + rnd() * 2.2; ctx.globalAlpha = a * (0.3 + rnd() * 0.7); circ(x, y, r, "#ece9e1"); } ctx.globalAlpha = 1; }

/* a classroom vignette inside a box: desks with faceless students, a tablet on the wall; dark = empty and unlit */
function classroom(x, y, w, h, dark, t) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const P = dark ? PAL.fall : PAL.rise; const g = ctx.createLinearGradient(x, y, x, y + h);
  if (dark) { g.addColorStop(0, "#0b1020"); g.addColorStop(1, "#131a1a"); } else { g.addColorStop(0, "#cfe9f6"); g.addColorStop(1, "#fbf1dc"); }
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  if (dark) { ctx.save(); ctx.translate(x, y); ctx.scale(w / W, h / H); stars(11, 80, 0.9); ctx.restore(); circ(x + w * 0.82, y + h * 0.16, h * 0.06, "#e8e4d6"); circ(x + w * 0.835, y + h * 0.15, h * 0.055, "#0b1020"); }
  else { circ(x + w * 0.84, y + h * 0.16, h * 0.07, P.sun); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * 0.2; line([[x + w * 0.84 + Math.cos(a) * h * 0.09, y + h * 0.16 + Math.sin(a) * h * 0.09], [x + w * 0.84 + Math.cos(a) * h * 0.12, y + h * 0.16 + Math.sin(a) * h * 0.12]], P.sun, 4); } }
  rect(x, y + h * 0.62, w, h * 0.38, dark ? "#1a1f1d" : "#e8d6b0");                                  // floor
  slate(x + w * 0.3, y + h * 0.2, w * 0.4, h * 0.34, dark ? "#5d6662" : "#1f2433", dark ? "crack" : "lesson", dark ? null : "rgba(240,160,32,0.6)");
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const dx = x + w * (0.14 + c * 0.24), dy = y + h * (0.74 + r * 0.16);
    if (!dark) person(dx, dy - h * 0.02, h * 0.12, ["#2f4d7a", "#2a8f83", "#d4372c", "#f0a020"][(r + c) % 4]);
    rect(dx - w * 0.08, dy, w * 0.16, h * 0.035, dark ? "#2c3833" : "#a8794a", 3); }
  ctx.restore(); rect(x, y, w, h, null, 4, dark ? PAL.fall.faint : PAL.rise.ink, 3);
}

/* ---------- scenes ---------- */
/* split: bright classroom + rocket ($22bn, 2022) | dark empty classroom ($0, 2024) */
S.split = (t, d, p) => {
  const rep = p.reprise, a = fadeIn(t, 0.05, 0.6), bAt = rep ? 0.2 : d * p.loAt, b = fadeIn(t, bAt, 0.7);
  ctx.globalAlpha = a; classroom(150, 170, 780, 560, false, t);
  const up = rep ? 1 : ease(prog(t, 0.2, d * 0.5)); rocketShape(260, 640 - 380 * up, 120, 0.12, "#ffffff", 1, t);
  text("2022 · VALUED AT", 150, 800, { px: 30, f: "mono", weight: 700, color: C.dim }); text(p.hi, 146, 930, { px: 150, f: "head", color: PAL.rise.bone === C.bone ? C.bone : C.ink });
  ctx.globalAlpha = b; classroom(990, 170, 780, 560, true, t);
  const fall = rep ? 1 : ease(prog(t, bAt, bAt + 1.6)); rocketShape(1660, 260 + 380 * fall, 120, 2.6 * fall, "#9aa39e", 0, t);
  text("2024 · WRITTEN DOWN TO", 990, 800, { px: 30, f: "mono", weight: 700, color: C.dim }); text(p.lo, 986, 930, { px: 150, f: "head", color: C.red });
  text("by two investors", 1200, 920, { px: 30, f: "mono", color: C.dim });
  ctx.globalAlpha = 1; src("Funding-round valuation (Mar 2022, as reported) · write-downs: a BlackRock fund (Mar 2024), Prosus (Jun 2024)", 150, 985, fadeIn(t, 1));
};
/* teaser: ₹100 in, ₹258 out; then the loan; then a LATE calendar and a courthouse */
S.teaser = (t, d, p) => {
  const ai = fadeIn(t, d * p.inAt, 0.5), ao = fadeIn(t, d * p.outAt, 0.5), al = fadeIn(t, d * p.loanAt, 0.5), aL = fadeIn(t, d * p.lateAt, 0.5), aC = fadeIn(t, d * p.courtAt, 0.5);
  ctx.globalAlpha = fadeIn(t, 0.05); text("THE YEAR TO MARCH 2022, FROM BYJU'S OWN ACCOUNTS", 170, 180, { px: 40, f: "head", maxW: 1580 });
  ctx.globalAlpha = ai; card(170, 250, 520, 330, "came in"); for (let i = 0; i < 4; i++) coin(330, 500 - i * 26, 70, PAL.rise.sun); text("₹100", 520, 470, { px: 96, f: "head" });
  ctx.globalAlpha = ao; card(740, 250, 620, 330, "went out", true); for (let c = 0; c < 3; c++) for (let i = 0; i < [4, 4, 3][c]; i++) coin(860 + c * 60, 520 - i * 26 - c * 8, 56, "#f5c26b");
  text(`₹${p.per100}`, 1080, 470, { px: 110, f: "head", color: C.red });
  ctx.globalAlpha = al; bag(1560, 250, 240, "#d9c08a", "$1.2bn"); text("the loan, Nov 2021", 1560, 560, { px: 26, f: "mono", align: "center", color: C.dim });
  ctx.globalAlpha = aL; calPage(330, 650, 260, 250, "FY2022 ACCOUNTS", "LATE"); stamp("DEFAULT", 820, 790, aL, -0.08, 56);
  ctx.globalAlpha = aC; courthouse(1250, 650, 320, 230, C.ink); text("the courts", 1410, 925, { px: 28, f: "mono", align: "center", color: C.dim });
  ctx.globalAlpha = 1; src("Think & Learn consolidated accounts FY2022 (Inc42): income ₹5,298.4 crore, expenses ₹13,668.4 crore", 170, 985, fadeIn(t, 1) * (1 - aC * 0));
};
/* the stadium of seats that turns into a tablet */
S.classroom = (t, d, p) => {
  const sA = fadeIn(t, d * p.stadAt, 0.6), m = ease(prog(t, d * p.tabAt - 0.3, d * p.tabAt + 1.2));
  ctx.globalAlpha = fadeIn(t, 0.05); text("FROM EXAM COACHING TO AN APP", 170, 180, { px: 44, f: "head" });
  if (sA > 0 && m < 1) { ctx.globalAlpha = sA * (1 - m); const cx = 760, cy = 900; for (let r = 0; r < 9; r++) { const R = 220 + r * 62, n = 14 + r * 4;
      for (let i = 0; i < n; i++) { const a = Math.PI * (1.08 + 0.84 * i / (n - 1)); person(cx + R * Math.cos(a), cy + R * Math.sin(a) * 0.95, 30, ["#2f4d7a", "#2a8f83", "#d4372c", "#f0a020"][(r + i) % 4]); } }
    rect(cx - 70, cy - 150, 140, 90, PAL.rise.ink, 6); text("stage", cx, cy - 40, { px: 22, f: "mono", color: C.dim, align: "center" });
    text(`~${fmt(p.n)}`, 1300, 420, { px: 110, f: "head", color: C.red }); text("students in one indoor stadium, Delhi", 1304, 470, { px: 28, f: "mono", color: C.dim }); text("by one account (Onmanorama, 2019)", 1304, 508, { px: 24, f: "mono", color: C.dim }); }
  if (m > 0) { ctx.globalAlpha = m; slate(300, 260, 900, 600, PAL.rise.ink, t > d * p.appAt ? "play" : "lesson", "rgba(240,160,32,0.5)");
    const a1 = fadeIn(t, d * p.tabAt, 0.5); ctx.globalAlpha = a1; calPage(1330, 280, 220, 210, "FORMED", "2011", PAL.rise.bone); text("Think and Learn Pvt Ltd", 1580, 400, { px: 30, f: "head" }); text("Bengaluru", 1580, 436, { px: 24, f: "mono", color: C.dim });
    const a2 = fadeIn(t, d * p.appAt, 0.5); ctx.globalAlpha = a2; calPage(1330, 560, 220, 210, "AUGUST", "2015"); text("the Byju's", 1580, 660, { px: 30, f: "head" }); text("learning app", 1580, 700, { px: 30, f: "head" }); }
  ctx.globalAlpha = 1; src("Onmanorama (12 Jan 2019): coaching origins, the 2011 company, the August 2015 app", 170, 985, fadeIn(t, 1));
};
/* users: tablets multiply; company figures */
S.users = (t, d, p) => {
  ctx.globalAlpha = fadeIn(t, 0.05); text("USERS, AS BYJU'S REPORTED THEM", 170, 180, { px: 44, f: "head" });
  const a1 = fadeIn(t, d * p.a1, 0.5), a2 = fadeIn(t, d * p.a2, 0.5), n = Math.floor(lerp(8, 15, ease(prog(t, d * p.a2, d * p.a2 + 1.2))) * a1 + 0.0001);
  for (let i = 0; i < 15; i++) { const ai = i < 8 ? a1 : a2 * (i < n ? 1 : 0); if (ai <= 0) continue; ctx.globalAlpha = ai; const c = i % 5, r = Math.floor(i / 5); slate(170 + c * 170, 280 + r * 210, 140, 180, PAL.rise.ink, i % 3 ? "lesson" : "play"); }
  ctx.globalAlpha = a1; text(`${p.u1}m`, 1150, 400, { px: 120, f: "head" }); text(`users, early 2021 · ${p.p1}m paying`, 1154, 450, { px: 28, f: "mono", color: C.dim });
  ctx.globalAlpha = a2; text(`${p.u2}m`, 1150, 660, { px: 150, f: "head", color: C.red }); text("users, March 2022", 1154, 712, { px: 28, f: "mono", color: C.dim });
  ctx.globalAlpha = 1; src("Company figures as reported by TechCrunch (12 Jun 2021; 11 Mar 2022). 'Users' is Byju's own measure.", 170, 985, fadeIn(t, 1));
};
/* the valuation rocket: rise (funding rounds) or fall (investors' marks); linear $bn scale */
S.rocket = (t, d, p) => {
  const P = BD().path, rounds = P.filter((q) => q.kind === "round"), marks = P.filter((q) => q.kind === "mark"), x0 = 330, x1 = 1500, yB = 900, yT = 240, vmax = 24, Y = (v) => yB - v / vmax * (yB - yT);
  const fall = p.mode === "fall";
  ctx.globalAlpha = fadeIn(t, 0.05); text(fall ? "WHAT INVESTORS' OWN BOOKS SAID IT WAS WORTH" : "WHAT EACH FUNDING ROUND SAID BYJU'S WAS WORTH", 170, 180, { px: 42, f: "head", maxW: 1580 });
  for (const g of [0, 5, 10, 15, 20]) { line([[x0, Y(g)], [x1 + 240, Y(g)]], g ? C.line : C.faint, g ? 1.5 : 3); text(`$${g}bn`, x0 - 16, Y(g) + 8, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  ctx.globalAlpha = 1;
  if (!fall) { const n = rounds.length, X = (i) => x0 + 60 + i * (x1 - x0 - 60) / (n - 1); let top = -1, tv = 0;
    rounds.forEach((r, i) => { if (i >= p.upto) return; const at = i < (p.from || 0) ? -1 : d * (p.ats[i] || 0), g = at < 0 ? 1 : ease(prog(t, at, at + 0.8)); if (g <= 0) return; top = i; tv = lerp(i ? rounds[i - 1].v : 0, r.v, g);
      ctx.globalAlpha = 1; rect(X(i) - 34, Y(r.v * g), 68, yB - Y(r.v * g), i === 4 ? PAL.rise.sun : "rgba(47,77,122,0.75)", 4);
      ctx.globalAlpha = prog(g, 0.6, 1); text(usdbn(r.v).replace("$11bn", "~$11bn"), X(i), Y(r.v) - 24, { px: i === 4 ? 64 : 44, f: "head", align: "center", color: i === 4 ? C.red : C.ink });
      const [yy, mm] = r.t.split("-"); text(`${["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+mm]} ${yy}`, X(i), yB + 40, { px: 26, f: "mono", align: "center", color: C.dim }); });
    if (top >= 0) { ctx.globalAlpha = 1; const rx = X(top) + 120, ry = Y(tv) - 40; for (let k = 1; k < 6; k++) { ctx.globalAlpha = 0.12 * (6 - k) / 5; circ(rx - k * 4, ry + 70 + k * 34, 18 + k * 6, "#c8b99a"); } ctx.globalAlpha = 1; rocketShape(rx, ry, 130, 0.05, "#ffffff", 1, t); }
    if (p.peak) { const a = fadeIn(t, d * p.noteAt, 0.5); ctx.globalAlpha = a; text("India's most valuable startup, as reported", 1150, 300, { px: 34, f: "head", color: C.red, align: "right" }); }
    ctx.globalAlpha = 1; src("Funding-round valuations as reported (TechCrunch, 2021-22): prices paid by new investors, not stock-market prices.", 170, 985, fadeIn(t, 1));
  } else { const ms = [marks[0], marks[1], marks[2], marks[3]], labs = ["BlackRock fund, late 2022", "BlackRock fund, Mar 2023", "BlackRock fund, Oct 2023", "rights issue, Jan 2024 (reported)"], n = 5, X = (i) => x0 + 60 + i * (x1 - x0 - 60) / (n - 1);
    rect(X(0) - 34, Y(22), 68, yB - Y(22), "rgba(207,216,210,0.25)", 4, C.faint, 2); text("$22bn", X(0), Y(22) - 24, { px: 44, f: "head", align: "center", color: C.dim }); text("Mar 2022 round", X(0), yB + 40, { px: 24, f: "mono", align: "center", color: C.dim });
    let lastV = 22, lastI = 0;
    ms.forEach((m, i) => { if (!p.marks.includes(i)) return; const at = p.ats[i] < 0 ? -1 : d * p.ats[i], g = at < 0 ? 1 : ease(prog(t, at, at + 0.8)); if (g <= 0) return; lastV = lerp(lastV, m.v, g); lastI = i + 1;
      const h = Math.max(6, yB - Y(m.v)); ctx.globalAlpha = 1; rect(X(i + 1) - 34, yB - h, 68, h, i === 3 ? C.red : "rgba(226,56,45,0.55)", 4);
      ctx.globalAlpha = prog(g, 0.6, 1); text(usdbn(m.v).replace("$1bn", "~$1bn").replace("$225m", "~$225m"), X(i + 1), yB - h - 22, { px: 46, f: "head", align: "center", color: i === 3 ? C.red : C.ink });
      text(labs[i], X(i + 1), yB + 40, { px: 20, f: "mono", align: "center", color: C.dim, maxW: 260 }); });
    const rx = Math.min(1740, X(lastI) + 190), ry = Math.min(Y(lastV) - 60, 760); ctx.globalAlpha = 1; for (let k = 1; k < 7; k++) { ctx.globalAlpha = 0.1 * (7 - k) / 6; circ(rx + k * 10, ry - 40 - k * 40, 16 + k * 7, "#9aa39e"); }
    ctx.globalAlpha = 1; rocketShape(rx, ry, 120, Math.PI * 0.86 + 0.05 * Math.sin(t * 3), "#9aa39e", 0, t);
    if (p.pctAt != null) { const a = fadeIn(t, d * p.pctAt, 0.5); ctx.globalAlpha = a; text(`−${BD().derived.rights_fall_pct.toFixed(0)}%`, 1760, 420, { px: 120, f: "head", color: C.red, align: "right" }); text("from the $22bn round", 1760, 468, { px: 26, f: "mono", color: C.dim, align: "right" }); }
    if (p.noteAt != null) { const a = fadeIn(t, d * p.noteAt, 0.5); ctx.globalAlpha = a; text("some investors challenged the offer in court", 1760, 530, { px: 26, f: "mono", color: C.dim, align: "right" }); }
    ctx.globalAlpha = 1; src("BlackRock fund filings as reported by TechCrunch (May 2023, Jan 2024); rights issue: Inc42 / TechCrunch (Jan-Feb 2024).", 170, 985, fadeIn(t, 1)); }
};
/* the shirt and the ball */
S.stadium = (t, d, p) => {
  ctx.globalAlpha = fadeIn(t, 0.05); text("SPENDING LIKE IT WOULD KEEP GROWING", 170, 180, { px: 44, f: "head" });
  const a1 = fadeIn(t, d * p.shirtAt, 0.6), a2 = fadeIn(t, d * p.ballAt, 0.6);
  ctx.globalAlpha = a1; ctx.save(); ctx.globalAlpha = a1 * 0.5; for (let i = 0; i < 7; i++) { const a = Math.PI * (1.1 + 0.8 * i / 6); line([[600, 700], [600 + 520 * Math.cos(a), 700 + 520 * Math.sin(a)]], PAL.rise.sun, 3); } ctx.restore();
  ctx.globalAlpha = a1; shirt(600, 260, 400, "#4d7fc4", "SPONSOR"); calPage(170, 720, 220, 200, "25 JULY", "2019", PAL.rise.bone);
  text("team sponsor: India's national cricket team", 420, 790, { px: 30, f: "head", maxW: 560 }); text("BCCI 'Team Sponsor Agreement'", 420, 830, { px: 24, f: "mono", color: C.dim }); text("(generic shirt, no team marks)", 420, 866, { px: 22, f: "mono", color: C.dim });
  ctx.globalAlpha = a2; const bounce = Math.abs(Math.sin(t * 2.4)) * 40 * (1 - prog(t, d * p.ballAt + 2, d * p.ballAt + 4)); ball(1400, 470 - bounce, 140); line([[1250, 640], [1550, 640]], C.faint, 3);
  calPage(1180, 720, 220, 200, "24 MARCH", "2022"); text("official sponsor,", 1430, 790, { px: 30, f: "head" }); text("FIFA World Cup Qatar 2022", 1430, 830, { px: 30, f: "head" }); text("FIFA media release", 1430, 866, { px: 22, f: "mono", color: C.dim });
  ctx.globalAlpha = 1; src("Supreme Court of India, 23 Oct 2024 (agreement of 25 Jul 2019); FIFA media release, 24 Mar 2022", 170, 985, fadeIn(t, 1));
};
/* acquisitions stack up as parcels; the founder's own phrase */
S.shopping = (t, d, p) => {
  ctx.globalAlpha = fadeIn(t, 0.05); text("BUYING COMPANIES, 2021", 170, 180, { px: 44, f: "head" });
  const F = BD().fact, items = [["Aakash", `~$${F.aakash_bn}bn`, "coaching centres", 420, 260, "#f0c36b"], ["Epic", `$${F.epic_m}m`, "US reading app", 340, 210, "#9cc7e8"], ["Tynker", `$${F.tynker_m}m`, "kids' coding", 280, 170, "#a8d5b8"]];
  let yb = 900; items.forEach(([nm, v, s, w, h, col], i) => { const a = fadeIn(t, d * p.ats[i], 0.5); const drop = (1 - ease(prog(t, d * p.ats[i], d * p.ats[i] + 0.6))) * 300; yb -= h; if (a <= 0) return;
    ctx.globalAlpha = a; parcel(560 - w / 2, yb - drop, w, h, col, nm, v); text(s, 560 + w / 2 + 24, yb + h * 0.6 - drop, { px: 26, f: "mono", color: C.dim }); });
  const qa = fadeIn(t, d * p.quoteAt, 0.6); if (qa > 0) { ctx.globalAlpha = qa; paperCard(980, 330, 780, 380); text("“", 1020, 430, { px: 120, f: "head", color: C.red });
    ["The takeaways from a uniquely", "belligerent year, which included", "nine acquisitions, are life-long", "learnings."].forEach((l, i) => text(l, 1090, 420 + i * 56, { px: 38, f: "mono", weight: 700, color: C.paperInk, maxW: 640 }));
    text("Byju Raveendran, founder, on the year to March 2022", 1090, 668, { px: 22, f: "mono", color: C.paperDim, maxW: 640 }); }
  ctx.globalAlpha = 1; src("Prices: TechCrunch, 11 Mar 2022. Quote: statement on the FY2022 results, Reuters, 4 Nov 2023.", 170, 985, fadeIn(t, 1));
};
/* the loan */
S.loan = (t, d, p) => {
  const F = BD().fact; ctx.globalAlpha = fadeIn(t, 0.05); text("24 NOVEMBER 2021 · THE TERM LOAN", 170, 180, { px: 44, f: "head" });
  const a = fadeIn(t, d * p.bagAt, 0.6), sway = Math.sin(t * 1.6) * 0.03; ctx.globalAlpha = a; ctx.save(); ctx.translate(560, 300); ctx.rotate(sway); bag(0, 0, 420, "#d9c08a", `$${F.loan_bn}bn`); ctx.restore();
  text("borrower: Byju's Alpha, Inc.", 560, 820, { px: 32, f: "head", align: "center" }); text("a US subsidiary, incorporated in Delaware", 560, 858, { px: 24, f: "mono", align: "center", color: C.dim });
  const b = fadeIn(t, d * p.lendAt, 0.6); ctx.globalAlpha = b; for (let i = 0; i < F.lenders; i++) { const c = i % 8, r = Math.floor(i / 8); const ai = fadeIn(t, d * p.lendAt + i * 0.04, 0.3); ctx.globalAlpha = b * ai; person(1080 + c * 82, 340 + r * 100, 52, ["#2f4d7a", "#5e6475"][(c + r) % 2]); }
  ctx.globalAlpha = b; text(`${F.lenders} lenders`, 1080, 860, { px: 40, f: "head" }); text("after the loan was sold on", 1080, 896, { px: 24, f: "mono", color: C.dim });
  const c = fadeIn(t, d * p.agentAt, 0.6); ctx.globalAlpha = c; card(1490, 790, 300, 120, "their agent", true); text("GLAS Trust", 1515, 875, { px: 46, f: "head", color: C.red });
  ctx.globalAlpha = 1; src("Delaware Supreme Court, Ravindran v. GLAS Trust Co., No. 463, 2023 (decided 23 Sep 2024): credit agreement of 24 Nov 2021", 170, 985, fadeIn(t, 1));
};
/* income vs expenses, FY2020-FY2022 */
S.spend = (t, d, p) => {
  const FN = BD().fin, x0 = 330, yB = 800, yT = 280, vmax = 140, Y = (v) => yB - v / vmax * (yB - yT), slot = 360;
  ctx.globalAlpha = fadeIn(t, 0.05); text("MONEY IN AND MONEY OUT, ₹ BILLION (YEARS TO 31 MARCH)", 170, 180, { px: 40, f: "head", maxW: 1580 });
  for (const g of [0, 50, 100]) { line([[x0 - 40, Y(g)], [x0 + slot * 3 + 20, Y(g)]], g ? C.line : C.faint, g ? 1.5 : 3); text(`₹${g}bn`, x0 - 56, Y(g) + 8, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  ctx.globalAlpha = 1;
  FN.forEach((f, i) => { const at = p.ats[i] < 0 ? -1 : d * p.ats[i], g = at < 0 ? 1 : ease(prog(t, at, at + 0.9)); if (g <= 0) return; const cx = x0 + i * slot + 110, inc = f.inc / 100, ex = f.exp / 100;
    rect(cx - 90, Y(inc * g), 80, yB - Y(inc * g), PAL.rise.teal, 3); rect(cx + 10, Y(ex * g), 80, yB - Y(ex * g), C.red, 3);
    if (p.promo && i === 2) { const pa = ease(prog(t, d * p.promoAt, d * p.promoAt + 0.8)); const ph = (yB - Y(f.promo / 100)) * pa; rect(cx + 10, yB - ph, 80, ph, null, 0, C.ink, 4); hatchP(cx + 10, yB - ph, 80, ph);
      ctx.globalAlpha = pa; text(`advertising ${rs(f.promo / 100)}`, cx + 110, yB - ph + 40, { px: 30, f: "head", color: C.ink }); text(`= ${Math.round(f.promo_pct)}% of money in`, cx + 110, yB - ph + 76, { px: 26, f: "mono", color: C.red }); ctx.globalAlpha = 1; }
    ctx.globalAlpha = prog(g, 0.6, 1); text(rs(inc), cx - 50, Y(inc) - 16, { px: 26, f: "head", align: "center", color: PAL.rise.teal }); text(rs(ex), cx + 50, Y(ex) - 16, { px: 26, f: "head", align: "center", color: C.red });
    text(f.fy, cx, yB + 40, { px: 26, f: "mono", align: "center", color: C.dim });
    const tag = `₹${f.spend_per_100} out per ₹100 in`; rect(cx - 150, yB + 62, 300, 50, i === 2 ? C.red : C.card, 6, C.red, 2); text(tag, cx, yB + 96, { px: 24, f: "mono", weight: 700, align: "center", color: i === 2 ? "#fff" : C.red, maxW: 290 });
    ctx.globalAlpha = 1; });
  ctx.globalAlpha = fadeIn(t, 0.3); rect(1440, 250, 26, 26, PAL.rise.teal, 3); text("money in (total income)", 1480, 272, { px: 24, f: "mono" }); rect(1440, 294, 26, 26, C.red, 3); text("money out (total expenses)", 1480, 316, { px: 24, f: "mono" });
  if (p.usdAt != null) { const a = fadeIn(t, d * p.usdAt, 0.5), f = FN[2]; ctx.globalAlpha = a; card(1460, 430, 330, 220, "FY2022 in dollars"); text(`~$${Math.round(f.inc_usd_m / 10) * 10}m in`, 1490, 530, { px: 40, f: "head" });
    text(`~$${(f.loss_usd_m / 1000).toFixed(1)}bn loss`, 1490, 590, { px: 40, f: "head", color: C.red }); text(`at ₹${f.fx.toFixed(1)} per $`, 1490, 630, { px: 22, f: "mono", color: C.dim }); }
  ctx.globalAlpha = 1; src("Consolidated accounts as reported: FY2020-21 Business Today (14 Sep 2022); FY2022 Inc42 (23 Jan 2024). ₹1bn = 100 crore", 170, 985, fadeIn(t, 1));
};
function hatchP(x, y, w, h) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 3; for (let k = -h; k < w; k += 14) { ctx.beginPath(); ctx.moveTo(x + k, y + h); ctx.lineTo(x + k + h, y); ctx.stroke(); } ctx.restore(); }
/* one coin of income against a tower of 31 */
S.multiple = (t, d, p) => {
  const DV = BD().derived, f = BD().fin[2]; ctx.globalAlpha = fadeIn(t, 0.05); text("THE PRICE AGAINST A YEAR'S INCOME", 170, 180, { px: 44, f: "head" });
  ctx.globalAlpha = fadeIn(t, d * p.at, 0.5); coin(420, 820, 110, PAL.rise.teal); text(`~$${(f.inc_usd_m / 1000).toFixed(2)}bn`, 420, 900, { px: 44, f: "head", align: "center" }); text("income, FY2022", 420, 940, { px: 24, f: "mono", align: "center", color: C.dim });
  const n = Math.round(DV.mult_fy22), shown = Math.floor(n * ease(prog(t, d * p.towerAt, d * p.towerAt + 2.4)));
  for (let i = 0; i < shown; i++) { ctx.globalAlpha = 1; coin(980, 820 - i * 19, 110, i === n - 1 ? PAL.rise.sun : "#f5c26b"); }
  if (shown > 0) { ctx.globalAlpha = prog(shown, n - 2, n); text("$22bn valuation", 1140, 820 - n * 19 + 40, { px: 50, f: "head", color: C.red }); text(`≈ ${DV.mult_fy22.toFixed(0)} times`, 1140, 820 - n * 19 + 96, { px: 44, f: "head" }); }
  ctx.globalAlpha = fadeIn(t, d * p.noteAt, 0.6); text("our arithmetic: $22bn ÷ FY2022 total income", 1140, 760, { px: 26, f: "mono", color: C.dim }); text(`(₹${(f.inc / 100).toFixed(1)}bn at ₹${f.fx.toFixed(1)} per $)`, 1140, 796, { px: 26, f: "mono", color: C.dim });
  ctx.globalAlpha = 1; src("Valuation: March 2022 round (TechCrunch). Income: FY2022 consolidated accounts (Inc42). FX: FRED EXINUS, Apr 2021-Mar 2022 average.", 170, 985, fadeIn(t, 1));
};
/* dusk: the notebook page darkens into a chalkboard; the six-month deadline and the first late year */
S.dusk = (t, d, p) => {
  const k = 1 - ease(prog(t, 0.1, 2.4)); if (k > 0) { ctx.save(); ctx.globalAlpha = k; ctx.drawImage((setPal("rise"), background()), 0, 0); setPal("fall"); ctx.restore();
    ctx.globalAlpha = k * 0.8; circ(W * 0.8, 200 + 500 * (1 - k), 70, PAL.rise.sun); ctx.globalAlpha = 1; }
  stars(5, 60, 1 - k);
  ctx.globalAlpha = fadeIn(t, 1.2, 0.6); text("THE PAPERWORK STARTS TO SLIP", 170, 180, { px: 44, f: "head" });
  const la = fadeIn(t, d * p.lawAt, 0.5), fa = fadeIn(t, d * p.fyAt, 0.5), L = BD().late;
  ctx.globalAlpha = la; calPage(240, 330, 300, 290, "LEGAL DEADLINE", `${L.deadline} mo`, PAL.rise.teal); text("annual meeting with audited accounts:", 240, 680, { px: 28, f: "head" }); text("within six months of the year's end", 240, 716, { px: 26, f: "mono", color: C.dim }); text("Companies Act 2013, s.96", 240, 752, { px: 22, f: "mono", color: C.dim });
  ctx.globalAlpha = fa; calPage(980, 330, 300, 290, "FY2021 RESULTS", `${L.FY2021} mo`); text("year to 31 March 2021:", 980, 680, { px: 28, f: "head" }); text("results out 14 September 2022", 980, 716, { px: 26, f: "mono", color: C.dim });
  stamp("LATE", 1500, 470, fa, -0.1, 70);
  ctx.globalAlpha = 1; src("Months after the financial year ended. FY2021: TechCrunch, 14 Sep 2022 ('18-month delay'; Reuters: 17)", 170, 985, fadeIn(t, 1));
};
/* the loan's own list of defaults */
S.defaults = (t, d, p) => {
  ctx.globalAlpha = fadeIn(t, 0.05); text("WHAT THE LOAN REQUIRED, AND WHAT WAS MISSING", 170, 180, { px: 42, f: "head" });
  const a = fadeIn(t, d * p.docAt, 0.6); ctx.globalAlpha = a; docSheet(330, 240, 1260, 640, "Credit agreement, amendment no. 2 (12 Oct 2022): “Specified Defaults”");
  const rows = ["failure to deliver audited financials for the year ended 31 March 2022", "failure to deliver full quarterly financials (quarters to 31 Dec 2021 and 30 Jun 2022)", "failure of a subsidiary (Whitehat India) to join as a guarantor"];
  rows.forEach((r, i) => { const ai = fadeIn(t, d * p.ats[i], 0.4); if (ai <= 0) return; ctx.globalAlpha = a * ai; const y = 420 + i * 140; rect(390, y - 46, 60, 60, null, 6, C.red, 4); line([[400, y - 34], [440, y + 4]], C.red, 6); line([[440, y - 34], [400, y + 4]], C.red, 6);
    text(r, 480, y - 6, { px: 34, f: "head", color: C.paperInk, maxW: 1060 }); });
  ctx.globalAlpha = a * fadeIn(t, d * p.ats[2] + 1, 0.5); text("Byju's later argued there was no event of default; the court found the breach had been conceded in these amendments.", 390, 850, { px: 22, f: "mono", color: C.paperDim, maxW: 1160 });
  ctx.globalAlpha = 1; src("Delaware Supreme Court, Ravindran v. GLAS Trust Co., No. 463, 2023, decided 23 Sep 2024, quoting the Second Amendment", 170, 985, fadeIn(t, 1));
};
/* the boardroom: the auditor's chair and three investor chairs go empty */
S.board = (t, d, p) => {
  ctx.globalAlpha = fadeIn(t, 0.05); text("JUNE 2023 · THE AUDITOR AND THREE DIRECTORS LEAVE", 170, 180, { px: 42, f: "head", maxW: 1580 });
  ctx.globalAlpha = 1; const tx = 360, ty = 620; ctx.beginPath(); ctx.ellipse(W / 2, ty, 620, 120, 0, 0, Math.PI * 2); ctx.fillStyle = "#2a211a"; ctx.fill(); ctx.strokeStyle = C.faint; ctx.lineWidth = 3; ctx.stroke();
  const seats = [[560, "auditor", "aud"], [780, "investor", "inv"], [960, "investor", "inv"], [1140, "investor", "inv"], [1360, "", "stay"]];
  seats.forEach(([x, lab, kind]) => { const gone = kind === "aud" ? ease(prog(t, d * p.audAt, d * p.audAt + 0.8)) : kind === "inv" ? ease(prog(t, d * p.invAt, d * p.invAt + 0.8)) : 0;
    chair(x, 520, 150, C.bone, false); if (gone < 1) { ctx.globalAlpha = 1 - gone; person(x, 520 - 150 * 0.42 - gone * 40, 135, kind === "stay" ? C.steel : C.bone); ctx.globalAlpha = 1; }
    if (lab) { ctx.globalAlpha = Math.max(0.35, gone); text(lab, x, 790, { px: 26, f: "mono", weight: 700, align: "center", color: gone > 0.5 ? C.red : C.dim }); ctx.globalAlpha = 1; } });
  ctx.globalAlpha = fadeIn(t, d * p.audAt, 0.5); card(170, 830, 820, 110, "22 june 2023 · deloitte resigns", true); text("FY2022 accounts 'long delayed': could not start the audit", 200, 905, { px: 28, f: "head", maxW: 770 });
  ctx.globalAlpha = fadeIn(t, d * p.invAt, 0.5); card(1040, 830, 720, 110, "the same month"); text("directors from Prosus, Peak XV, Chan Zuckerberg Initiative step down", 1070, 905, { px: 26, f: "head", maxW: 670 });
  ctx.globalAlpha = 1; src("Reuters/PTI via ThePrint (22 Jun 2023); TechCrunch (23 Jun 2023). Byju's said the directors left as their shareholdings had fallen.", 170, 985, fadeIn(t, 1));
};
/* months late: deadline, FY2021, FY2022, FY2023 (still none) */
S.late = (t, d, p) => {
  const L = BD().late, x0 = 520, x1 = 1330, mmax = 44, X = (m) => x0 + m / mmax * (x1 - x0);
  ctx.globalAlpha = fadeIn(t, 0.05); text("HOW LATE THE AUDITED ACCOUNTS CAME, MONTHS AFTER THE YEAR ENDED", 170, 180, { px: 38, f: "head", maxW: 1580 });
  for (const g of [0, 12, 24, 36]) { line([[X(g), 260], [X(g), 860]], g ? C.line : C.faint, g ? 1.5 : 3); text(`${g}`, X(g), 890, { px: 24, f: "mono", align: "center", color: C.dim }); }
  ctx.globalAlpha = 1; const rows = [["legal deadline", L.deadline, "annual meeting within 6 months", PAL.fall.teal], ["year to Mar 2021", L.FY2021, "results out Sep 2022", C.bone], ["year to Mar 2022", L.FY2022, "filed Jan 2024", C.bone], ["year to Mar 2023", L.FY2023, "none audited as of Oct 2026", C.red]];
  rows.forEach(([lab, m, sub, col], i) => { const at = d * p.ats[i], g = ease(prog(t, at, at + 1.0)); if (g <= 0) return; const y = 300 + i * 140, w = X(m * g) - x0;
    ctx.globalAlpha = Math.min(1, g * 2); text(lab, x0 - 24, y + 44, { px: 32, f: "head", align: "right" });
    rect(x0, y, w, 64, i === 3 ? null : col, 3, i === 3 ? C.red : null, 3); if (i === 3) { ctx.save(); ctx.beginPath(); ctx.rect(x0, y, w, 64); ctx.clip(); for (let k = 0; k < w + 64; k += 18) line([[x0 + k, y + 64], [x0 + k + 64, y]], "rgba(226,56,45,0.5)", 3); ctx.restore(); }
    ctx.globalAlpha = prog(g, 0.6, 1); text(i === 3 ? `${m}+` : `${m}`, x0 + w + 18, y + 46, { px: 40, f: "head", color: i === 3 ? C.red : C.ink }); text(sub, x0 + w + 18 + measure(i === 3 ? `${m}+` : `${m}`, 40, "head") + 16, y + 42, { px: 22, f: "mono", color: C.dim, maxW: 400 }); });
  if (p.formAt != null) { const a = fadeIn(t, d * p.formAt, 0.5); ctx.globalAlpha = a; text("“The last audited financial statements available are for the financial year 2022.”", 170, 930, { px: 26, f: "mono", weight: 700, color: C.ink, maxW: 1580 }); }
  ctx.globalAlpha = 1; src("TechCrunch (14 Sep 2022); Inc42 (23 Jan 2024); resolution professional's Form G, 15 Oct 2026 (IBBI); Companies Act 2013 s.96", 170, 985, fadeIn(t, 1));
};
/* the two zeros */
S.zero = (t, d, p) => {
  const F = BD().fact; ctx.globalAlpha = fadeIn(t, 0.05); text("THEN THE ZEROS", 170, 180, { px: 44, f: "head" });
  const led = (x, at, head, l1, l2) => { const a = fadeIn(t, at, 0.5); if (a <= 0) return; ctx.globalAlpha = a; docSheet(x, 250, 700, 470, head); text(l1, x + 40, 400, { px: 30, f: "mono", color: C.paperInk, maxW: 620 }); text(l2, x + 40, 444, { px: 26, f: "mono", color: C.paperDim, maxW: 620 });
    text("$0", x + 190, 650, { px: 150, f: "head", color: C.red, align: "center" }); stamp("WRITTEN DOWN", x + 480, 600, fadeIn(t, at + 0.5, 0.4), -0.12, 32); };
  led(170, d * p.bAt, "A BlackRock fund · filing for March 2024", "Byju's holding valued at:", "(Form N-PORT, as reported by TechCrunch, 7 Jun 2024)");
  led(1050, d * p.pAt, `Prosus · annual report, June 2024`, `${F.prosus_stake_pct}% stake valued at:`, `$${F.prosus_loss_m}m fair-value loss in the year to March 2024`);
  ctx.globalAlpha = fadeIn(t, d * p.qAt, 0.5); text("“…due to the significant decrease in value for equity investors.”", 1050, 790, { px: 28, f: "mono", weight: 700, color: C.ink, maxW: 720 }); text("Prosus, on its Byju's stake", 1050, 826, { px: 22, f: "mono", color: C.dim });
  ctx.globalAlpha = fadeIn(t, d * p.peakAt, 0.5); text(`that stake at the $22bn peak: about $${F.prosus_stake_peak_bn}bn`, 1050, 880, { px: 30, f: "head", color: C.ink, maxW: 720 });
  ctx.globalAlpha = 1; src("TechCrunch, 7 Jun 2024 (BlackRock) and 24 Jun 2024 (Prosus annual report). A write-down is an estimate, not a sale", 170, 985, fadeIn(t, 1));
};
/* the courts: US (Delaware) */
S.court = (t, d, p) => {
  if (p.mode === "us") {
    ctx.globalAlpha = fadeIn(t, 0.05); text("IN AMERICA · DELAWARE", 170, 180, { px: 44, f: "head" }); courthouse(200, 280, 420, 330, C.bone); text("generic courthouse", 410, 660, { px: 22, f: "mono", align: "center", color: C.dim });
    ctx.globalAlpha = fadeIn(t, d * p.c11At, 0.5); card(170, 720, 520, 190, "1 february 2024"); text("Byju's Alpha files for", 200, 800, { px: 36, f: "head" }); text("Chapter 11 bankruptcy", 200, 846, { px: 36, f: "head", color: C.red }); text("run by the lenders' appointee since Mar 2023", 200, 886, { px: 20, f: "mono", color: C.dim, maxW: 470 });
    quoteBox(t, d, { lines: ["…Appellees were entitled to exercise", "the default remedies because", "Appellants conceded the breach of", "the Credit Agreement in the Second,", "Third, and Seventh Amendments…"], who: "Delaware Supreme Court", where: "Ravindran v. GLAS Trust Co., No. 463, 2023 · decided 23 Sep 2024", px: 36 }, [780, 250, 980, 520], d * p.quoteAt);
    ctx.globalAlpha = 1; src("Delaware Supreme Court opinion (courts.delaware.gov); Chapter 11 date: Delaware bankruptcy court record, as reported", 170, 985, fadeIn(t, 1));
  } else {
    ctx.globalAlpha = fadeIn(t, 0.05); text("IN AMERICA · THE 533 MILLION DOLLARS", 170, 180, { px: 44, f: "head" });
    const a = fadeIn(t, d * p.at, 0.5); ctx.globalAlpha = a; bag(420, 300, 340, "#9aa39e", `$${BD().fact.alpha_transfer_m}m`); text("moved out of Byju's Alpha, April-July 2022", 420, 720, { px: 28, f: "head", align: "center", maxW: 560 });
    const r = fadeIn(t, d * p.rulingAt, 0.5); ctx.globalAlpha = r; card(820, 300, 940, 230, "27 february 2025 · us bankruptcy court, delaware", true);
    text("Summary judgment: the court ruled the transfer", 850, 400, { px: 36, f: "head", maxW: 880 }); text("was a fraudulent transfer.", 850, 448, { px: 36, f: "head", color: C.red, maxW: 880 }); text("a ruling in the lenders' case; damages were left to a later phase", 850, 496, { px: 22, f: "mono", color: C.dim, maxW: 880 });
    const dn = fadeIn(t, d * p.denyAt, 0.5); ctx.globalAlpha = dn; card(820, 600, 940, 200, "the other side"); text("Byju's founders deny any wrongdoing.", 850, 690, { px: 36, f: "head", maxW: 880 }); text("The litigation continues, in the US and in India.", 850, 740, { px: 30, f: "head", color: C.dim, maxW: 880 });
    ctx.globalAlpha = 1; src("The News Minute on the 27 Feb 2025 judgment; TechCrunch (22 Nov 2025), Inc42 (10 Dec 2025): founders' position", 170, 985, fadeIn(t, 1)); }
};
/* India: the shirt again, the claim, the tribunal */
S.india = (t, d, p) => {
  const F = BD().fact; ctx.globalAlpha = fadeIn(t, 0.05); text("IN INDIA · THE CRICKET BILL", 170, 180, { px: 44, f: "head" });
  ctx.globalAlpha = fadeIn(t, d * p.shirtAt, 0.5); shirt(420, 270, 380, "#6d7a74", "SPONSOR"); text("the 2019 team sponsorship deal", 420, 720, { px: 26, f: "mono", align: "center", color: C.dim });
  ctx.globalAlpha = fadeIn(t, d * p.claimAt, 0.5); card(800, 270, 960, 200, "the bcci's petition, sept 2023"); text(`about ₹${(F.bcci_claim_cr / 100).toFixed(2)}bn owed`, 830, 375, { px: 54, f: "head", color: C.red }); text(`(₹${F.bcci_claim_cr} crore) on sponsorship invoices`, 830, 425, { px: 26, f: "mono", color: C.dim });
  ctx.globalAlpha = fadeIn(t, d * p.admitAt, 0.5); courthouse(820, 540, 260, 210, C.bone); card(1140, 540, 620, 240, "16 july 2024 · nclt bengaluru", true); text("petition admitted:", 1170, 625, { px: 36, f: "head" }); text("Think and Learn enters insolvency", 1170, 672, { px: 36, f: "head", color: C.red, maxW: 570 }); text("board suspended; a resolution professional takes over", 1170, 720, { px: 20, f: "mono", color: C.dim, maxW: 570 });
  ctx.globalAlpha = 1; src("Supreme Court of India, GLAS Trust v. Byju Raveendran, 23 Oct 2024 (paras 4, 11); IBBI process record for Think & Learn", 170, 985, fadeIn(t, 1));
};
/* claims as of 13 Nov 2026 */
S.claims = (t, d, p) => {
  const F = BD().fact, DV = BD().derived, x0 = 170, x1 = 1750, tot = F.claims_admitted_cr, X = (v) => x0 + v / tot * (x1 - x0);
  ctx.globalAlpha = fadeIn(t, 0.05); text("WHO IS OWED · LIST OF CREDITORS, 13 NOVEMBER 2026", 170, 180, { px: 42, f: "head" });
  const a = fadeIn(t, d * p.at, 0.5); ctx.globalAlpha = a; text(`₹${DV.admitted_bn_inr.toFixed(0)}bn admitted`, 170, 300, { px: 70, f: "head" }); text(`(₹${fmt(F.claims_admitted_cr)} crore)`, 170, 344, { px: 26, f: "mono", color: C.dim });
  const g = ease(prog(t, d * p.glasAt, d * p.glasAt + 1.2)); rect(x0, 420, (x1 - x0), 150, "rgba(207,216,210,0.15)", 4, C.faint, 2); rect(x0, 420, (X(F.glas_claim_cr) - x0) * g, 150, C.red, 4);
  ctx.globalAlpha = a * prog(g, 0.5, 1); text(`GLAS Trust (the lenders' agent): ₹${DV.glas_bn_inr.toFixed(1)}bn`, x0 + 30, 510, { px: 44, f: "head", color: "#fff" });
  text(`about $${DV.glas_usd_bn.toFixed(2)}bn · ${F.glas_vote_pct}% of the creditors' votes`, x0, 630, { px: 36, f: "head", color: C.red }); text("all other admitted claims: the thin slice at the right", x0, 672, { px: 24, f: "mono", color: C.dim });
  const b = fadeIn(t, d * p.bcciAt, 0.5); ctx.globalAlpha = b; const bw = Math.max(8, (X(F.bcci_claim_cr) - x0)); rect(x0, 760, bw, 60, C.bone, 3); line([[x0 + bw + 10, 790], [x0 + 120, 790]], C.faint, 2, [6, 6]);
  text(`the BCCI's claim that opened the case: ₹${DV.bcci_bn_inr.toFixed(1)}bn, 1/${DV.glas_over_bcci.toFixed(0)} of GLAS's`, x0 + 140, 800, { px: 32, f: "head", maxW: 1440 }); text("drawn to the same scale", x0 + 140, 838, { px: 22, f: "mono", color: C.dim });
  ctx.globalAlpha = 1; src("IBBI: Think & Learn list of creditors, 13 Nov 2026 (summary, Annexure 4). $ at the Jul 2024 average rate (FRED)", 170, 985, fadeIn(t, 1));
};
/* what is left: employee claims, staff, bids due */
S.today = (t, d, p) => {
  const F = BD().fact; ctx.globalAlpha = fadeIn(t, 0.05); text("WHAT IS LEFT", 170, 180, { px: 44, f: "head" });
  const ea = fadeIn(t, d * p.empAt, 0.5); ctx.globalAlpha = ea; for (let i = 0; i < 40; i++) { const c = i % 10, r = Math.floor(i / 10); docSheetMini(190 + c * 58 + r * 6, 300 + r * 34); }
  text(fmt(F.employee_claims), 190, 560, { px: 110, f: "head", color: C.red }); text("claims filed by employees", 194, 604, { px: 28, f: "mono", color: C.dim }); text(`₹${(F.employee_claims_cr).toFixed(1)} crore claimed (list of 13 Nov 2026)`, 194, 640, { px: 22, f: "mono", color: C.dim });
  const sa = fadeIn(t, d * p.staffAt, 0.5); ctx.globalAlpha = sa; for (let i = 0; i < 31; i++) person(1000 + (i % 11) * 64, 330 + Math.floor(i / 11) * 92, 56, C.bone);
  text(`~${fmt(F.staff_2026)}`, 1000, 620, { px: 80, f: "head" }); text("Think and Learn's staff, per the resolution professional (Oct 2026)", 1004, 660, { px: 22, f: "mono", color: C.dim, maxW: 760 }); text("one figure = 100 people", 1004, 692, { px: 20, f: "mono", color: C.dim });
  const da = fadeIn(t, d * p.dueAt, 0.5); ctx.globalAlpha = da; calPage(190, 720, 210, 200, "DECEMBER", "30"); text("resolution plans due:", 440, 800, { px: 40, f: "head" }); text("bids for what is left of Think and Learn", 440, 846, { px: 30, f: "head", color: C.red }); text("Form G, re-issued 16 Oct 2026", 440, 884, { px: 22, f: "mono", color: C.dim });
  ctx.globalAlpha = 1; src("IBBI: list of creditors (13 Nov 2026) and Form G (15 Oct 2026) for Think & Learn Pvt Ltd", 170, 985, fadeIn(t, 1));
};
function docSheetMini(x, y) { rect(x, y, 44, 56, C.paper, 2); for (let k = 0; k < 4; k++) line([[x + 7, y + 14 + k * 10], [x + 37 - (k === 3 ? 12 : 0), y + 14 + k * 10]], C.paperDim, 2); }
/* the whole path, 2019-2024 */
S.path = (t, d, p) => {
  const P = BD().path, x0 = 300, x1 = 1680, yB = 850, yT = 280, vmax = 24, t0 = 2019.3, t1 = 2024.6, tv = (s) => { const [y, m] = s.split("-"); return +y + (+m - 0.5) / 12; };
  const X = (s) => x0 + (tv(s) - t0) / (t1 - t0) * (x1 - x0), Y = (v) => yB - v / vmax * (yB - yT);
  ctx.globalAlpha = fadeIn(t, 0.05); text("BYJU'S: WHAT IT WAS SAID TO BE WORTH, 2019-2024", 170, 180, { px: 42, f: "head" });
  for (const g of [0, 5, 10, 15, 20]) { line([[x0, Y(g)], [x1, Y(g)]], g ? C.line : C.faint, g ? 1.5 : 3); text(`$${g}bn`, x0 - 16, Y(g) + 8, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  for (let y = 2020; y <= 2024; y++) text(String(y), X(`${y}-01`), yB + 40, { px: 24, f: "mono", color: C.dim, align: "center" });
  ctx.globalAlpha = 1; const pts = P.filter((q, i) => !(q.t === "2024-06")), up = pts.filter((q) => q.kind === "round"), dn = [up[up.length - 1], ...pts.filter((q) => q.kind === "mark")];
  const gu = ease(prog(t, d * p.at, d * p.at + 2.5)), gd = ease(prog(t, d * p.fallAt, d * p.fallAt + 3));
  const draw = (arr, g, col) => { const n = Math.max(1, Math.ceil((arr.length - 1) * g)); line(arr.slice(0, n + 1).map((q) => [X(q.t), Y(q.v)]), col, 6);
    arr.slice(0, n + 1).forEach((q, i) => { circ(X(q.t), Y(q.v), 10, col === C.red ? C.bg : PAL.rise.sun, col, 4); }); };
  if (gu > 0) draw(up, gu, PAL.rise.sun); if (gd > 0) draw(dn, gd, C.red);
  ctx.globalAlpha = gu; up.forEach((q) => text(usdbn(q.v).replace("$11bn", "~$11bn"), X(q.t) - 10, Y(q.v) - 22, { px: 30, f: "head", align: "right" }));
  ctx.globalAlpha = gd; dn.slice(1).forEach((q, i) => { const lab = usdbn(q.v).replace("$1bn", "~$1bn").replace("$225m", "~$225m"); if (q.v === 0) text(lab, X(q.t) + 22, Y(q.v) - 8, { px: 28, f: "head", color: C.red }); else if (q.v < 2) text(lab, X(q.t), Y(q.v) - [0, 0, 70, 40, 0][i], { px: 28, f: "head", color: C.red, align: "center" }); else text(lab, X(q.t) + 14, Y(q.v) - 18, { px: 28, f: "head", color: C.red }); });
  ctx.globalAlpha = gu; rect(340, 280, 26, 26, PAL.rise.sun, 3); text("funding rounds (as reported)", 380, 302, { px: 24, f: "mono" });
  ctx.globalAlpha = gd; rect(340, 324, 26, 26, C.red, 3); text("investors' marks, rights issue, write-downs", 380, 346, { px: 24, f: "mono" });
  ctx.globalAlpha = 1; src("TechCrunch (2021-24): rounds, BlackRock fund filings, Prosus (Jun 2024); Inc42: rights issue. Not market prices", 170, 985, fadeIn(t, 1));
};
/* bullets with an optional note line (b04) */
const engineBullets = S.bullets;
S.bullets = (t, d, p) => { engineBullets(t, d, p); if (p.note) { ctx.globalAlpha = fadeIn(t, d * 0.75, 0.6); text(p.note, 250, 960, { px: 26, f: "mono", color: C.dim, maxW: 1500 }); ctx.globalAlpha = 1; } };
