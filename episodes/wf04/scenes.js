/* Where They Fell, wf04 (Kodak): episode scenes, loaded after the channel engine (wherefell/engine/engine.js) by render.py.
   Uses the engine's primitives (text, rect, line, card, paperCard, stamp, src, fadeIn, ease, prog, lerp, phoneKB, tablet, C)
   and adds scenes to S. Everything is drawn: no logos, no product photos, no portraits, no trade dress; the film canister,
   the cameras, the television and the printer are generic diagrams in the channel's palette.
   Every number comes from EP.data (data.json <- data.csv) or from the storyboard params, which make_storyboard.py fills from data.json.
   This file also replaces the engine's year ruler (1984-2027) with one that starts in 1972, so 1975 is on it; the rest of
   renderAt is the engine's, unchanged. */
"use strict";
const KD = () => EP.data;
const usd = (v) => v >= 1 ? `$${v >= 10 ? v.toFixed(1) : v.toFixed(2)}bn` : `$${(v * 1000).toFixed(0)}m`;
const KY0 = 1972, KY1 = 2027;
function rulerX(y) { return 130 + (y - KY0) / (KY1 - KY0) * (W - 260); }
function renderAt(T) {
  const tl = EP.timeline.beats; let k = 0;
  while (k < tl.length - 1 && T >= tl[k + 1].start) k++;
  const b = tl[k], beat = EP.storyboard.beats[k], t = Math.max(0, T - b.start), last = k === tl.length - 1, d = last ? (EP.timeline.total - b.start) : b.dur;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  const dr = (T * 2) % 120; ctx.drawImage(background(), -dr, 0);
  const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1250); g.addColorStop(0, "rgba(14,15,17,0)"); g.addColorStop(1, "rgba(0,0,0,0.6)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const edge = Math.min(ease(prog(t, 0, 0.35)), last ? 1 : 1 - ease(prog(t, d - 0.25, d)));
  const z = 1 + 0.01 * prog(t, 0, d) + 0.02 * (1 - edge);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  S[beat.scene](t, b.speech + 0.01, beat.p || {});
  ctx.restore(); ctx.globalAlpha = 1;
  if (edge < 1) { ctx.globalAlpha = 1 - edge; ctx.fillStyle = C.bg; ctx.fillRect(0, 100, W, H - 100 - 70); ctx.globalAlpha = 1; }
  if (beat.chapter) { const fresh = k === 0 || EP.storyboard.beats[k - 1].chapter !== beat.chapter, s1 = fresh ? ease(prog(t, 0.05, 0.6)) : 1;
    const label = beat.chapter.toUpperCase(), w = measure(label, 24, "mono", 700) + 44; ctx.globalAlpha = s1;
    rect(60 - (1 - s1) * 40, 36, w, 46, C.bg2, 2, C.line, 2); ctx.fillStyle = C.red; ctx.fillRect(60 - (1 - s1) * 40, 36, 6, 46);
    text(label, 84 - (1 - s1) * 40, 67, { px: 24, f: "mono", weight: 700, color: C.ink }); ctx.globalAlpha = 1; }
  text(EP.storyboard.case || "", W - 60, 66, { px: 22, f: "mono", weight: 700, color: C.dim, align: "right" });
  const yr = beat.yr, prev = k > 0 ? (EP.storyboard.beats[k - 1].yr || yr) : yr;
  const ry = H - 52; ctx.fillStyle = C.line; ctx.fillRect(130, ry, W - 260, 2);
  for (let y = KY0; y <= KY1; y++) { const x = rulerX(y), big = y % 5 === 0; ctx.fillStyle = C.line; ctx.fillRect(x, ry - (big ? 12 : 6), 2, big ? 12 : 6); if (big) text(String(y), x, ry + 28, { px: 18, f: "mono", color: "#5d6066", align: "center" }); }
  if (yr) { const cy = prev ? lerp(prev, yr, ease(prog(t, 0, 0.9))) : yr, x = rulerX(cy); ctx.fillStyle = C.red; ctx.fillRect(x - 2, ry - 22, 4, 26);
    ctx.beginPath(); ctx.moveTo(x - 9, ry - 30); ctx.lineTo(x + 9, ry - 30); ctx.lineTo(x, ry - 20); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = C.bg2; ctx.fillRect(0, H - 6, W, 6); ctx.fillStyle = C.red; ctx.fillRect(0, H - 6, W * (T / EP.timeline.total), 6);
}

/* ---------- generic drawings ---------- */
function hatch(x, y, w, h, col, step = 12) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.strokeStyle = col; ctx.lineWidth = 2;
  for (let k = -h; k < w; k += step) { ctx.beginPath(); ctx.moveTo(x + k, y + h); ctx.lineTo(x + k + h, y); ctx.stroke(); } ctx.restore(); }
function canister(x, y, s, col, tongue = 1) {     // a generic 35 mm film canister seen from the side, s = height; film tongue to the right
  const w = s * 0.62; rect(x, y + s * 0.08, w, s * 0.84, C.bg2, s * 0.06, col, Math.max(2, s / 60));
  rect(x + w * 0.32, y - s * 0.02, w * 0.36, s * 0.1, null, 2, col, Math.max(2, s / 70)); rect(x + w * 0.32, y + s * 0.92, w * 0.36, s * 0.08, null, 2, col, Math.max(2, s / 70));
  for (const f of [0.3, 0.7]) line([[x + s * 0.06, y + s * f], [x + w - s * 0.06, y + s * f]], col, Math.max(1, s / 120));
  if (tongue > 0) { const tw = s * 0.9 * tongue, ty = y + s * 0.3, th = s * 0.42; rect(x + w, ty, tw, th, null, 0, col, Math.max(2, s / 70));
    for (let i = 0; i * s * 0.09 < tw - 4; i++) { rect(x + w + 6 + i * s * 0.09, ty + 6, s * 0.04, s * 0.05, col, 1); rect(x + w + 6 + i * s * 0.09, ty + th - 6 - s * 0.05, s * 0.04, s * 0.05, col, 1); } }
}
function boxCam(x, y, w, h, col) {                 // the 1975 prototype as a generic box: lens in front, a tape deck on the side
  rect(x, y, w, h, C.bg2, 8, col, 3); ctx.beginPath(); ctx.arc(x + w * 0.3, y + h * 0.5, h * 0.28, 0, 7); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + w * 0.3, y + h * 0.5, h * 0.16, 0, 7); ctx.stroke(); rect(x + w * 0.6, y + h * 0.18, w * 0.32, h * 0.64, null, 4, col, 2.5);
  for (const cx of [0.68, 0.84]) { ctx.beginPath(); ctx.arc(x + w * cx, y + h * 0.5, h * 0.1, 0, 7); ctx.stroke(); }
  for (let i = 0; i < 4; i++) rect(x + w * 0.08 + i * w * 0.05, y + h + 6, w * 0.035, h * 0.12, col, 2);
}
function compactCam(x, y, w, h, col) {             // a generic compact digital camera, front view
  rect(x, y, w, h, C.bg2, h * 0.12, col, 3); rect(x + w * 0.12, y - h * 0.08, w * 0.18, h * 0.1, col, 3);
  ctx.beginPath(); ctx.arc(x + w * 0.58, y + h * 0.52, h * 0.32, 0, 7); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + w * 0.58, y + h * 0.52, h * 0.18, 0, 7); ctx.stroke(); rect(x + w * 0.1, y + h * 0.18, w * 0.16, h * 0.14, null, 2, col, 2);
}
function tvSet(x, y, w, h, col) { rect(x, y, w, h, C.bg2, 14, col, 3); rect(x + w * 0.07, y + h * 0.09, w * 0.7, h * 0.78, "#0b0c0e", 18, col, 2);
  for (const f of [0.3, 0.55]) { ctx.beginPath(); ctx.arc(x + w * 0.88, y + h * f, w * 0.035, 0, 7); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); }
  line([[x + w * 0.3, y], [x + w * 0.2, y - h * 0.25]], col, 2); line([[x + w * 0.42, y], [x + w * 0.55, y - h * 0.25]], col, 2); }
function printerBox(x, y, w, h, col) { rect(x, y + h * 0.25, w, h * 0.6, C.bg2, 8, col, 3); rect(x + w * 0.15, y, w * 0.7, h * 0.3, null, 3, col, 2.5);
  rect(x + w * 0.2, y + h * 0.75, w * 0.6, h * 0.3, C.paper, 2); line([[x + w * 0.1, y + h * 0.42], [x + w * 0.9, y + h * 0.42]], col, 2); }

/* generic bars (as wf03): p.bars = [{v, txt, label, sub, hot}], p.max, p.head, p.foot, p.ats */
S.bars = (t, d, p) => {
  const rows = p.bars, n = rows.length, max = p.max, base = 800, top = 290, x0 = p.x0 || 420, x1 = p.x1 || W - 420, bw = Math.min(250, (x1 - x0) / n * 0.55);
  ctx.globalAlpha = fadeIn(t, 0.1); text(p.head.toUpperCase(), 170, 175, { px: 42, f: "head", maxW: 1580 }); if (p.kicker) text(p.kicker, 172, 222, { px: 24, f: "mono", color: C.dim, maxW: 1580 });
  line([[x0 - 80, base], [x1 + 80, base]], C.faint, 3);
  rows.forEach((r, i) => { const at = p.ats ? d * p.ats[i] : 0.4 + i * d * 0.2, g = ease(prog(t, at, at + 1.0)); if (g <= 0) return;
    const cx = x0 + (x1 - x0) * (i + 0.5) / n, h = Math.max(4, (base - top) * r.v / max * g);
    ctx.globalAlpha = 1; rect(cx - bw / 2, base - h, bw, h, r.hot ? C.red : C.bone, 2);
    ctx.globalAlpha = prog(g, 0.6, 1);
    text(r.txt, cx, base - h - 22, { px: 60, f: "head", align: "center", color: r.hot ? C.red : C.ink });
    text(r.label, cx, base + 50, { px: 32, f: "head", align: "center", maxW: (x1 - x0) / n + 40 }); text(r.sub || "", cx, base + 88, { px: 22, f: "mono", align: "center", color: C.dim, maxW: (x1 - x0) / n + 60 }); });
  ctx.globalAlpha = 1; if (p.foot) src(p.foot, 170, 975, fadeIn(t, 1));
};

/* cold open: a film canister and the box prototype; ~$31bn (1997), then ~$60m (2012) */
S.coldopen = (t, d, p) => {
  const a = fadeIn(t, 0.05, 0.6); ctx.globalAlpha = a; canister(1130, 250, 260, C.ink, ease(prog(t, 0.3, 1.6)));
  ctx.globalAlpha = a * fadeIn(t, d * 0.35, 0.6); boxCam(1180, 640, 380, 190, C.red); text("1975: A DIGITAL PROTOTYPE", 1370, 900, { px: 24, f: "mono", weight: 700, color: C.red, align: "center" });
  ctx.globalAlpha = fadeIn(t, d * 0.4, 0.5); text("1997", 170, 300, { px: 30, f: "mono", weight: 700, color: C.dim });
  text(p.hi, 166, 430, { px: 150, f: "head", color: C.ink }); text("stock-market value at its peak, our estimate", 172, 478, { px: 26, f: "mono", color: C.dim });
  ctx.globalAlpha = fadeIn(t, d * 0.72, 0.5); text("2012", 170, 600, { px: 30, f: "mono", weight: 700, color: C.dim });
  text(p.lo, 166, 730, { px: 150, f: "head", color: C.red }); text("publicly held shares, five months into bankruptcy", 172, 778, { px: 26, f: "mono", color: C.dim });
  ctx.globalAlpha = 1;
};

/* teaser: the twist first (digital was over half of sales; #1 in US cameras), then the two value bars */
S.teaser = (t, d, p) => {
  const DD = KD(), Y = (y) => DD.years.find((z) => z.y === y), sw = d * p.barsAt, A = 1 - ease(prog(t, sw - 0.4, sw + 0.2)), B = ease(prog(t, sw, sw + 0.6));
  if (A > 0) { const a1 = fadeIn(t, d * p.cardsAt, 0.5), a2 = fadeIn(t, d * p.card2At, 0.5);
    ctx.globalAlpha = A * a1; card(170, 260, 740, 520, "2005: digital sales"); compactCam(230, 360, 260, 170, C.bone);
    text(`${Y(2005).dig_pct.toFixed(0)}%`, 560, 520, { px: 150, f: "head", color: C.ink }); text("of Kodak's sales were digital", 560, 570, { px: 26, f: "mono", color: C.dim });
    text("Kodak 10-K for 2005", 200, 750, { px: 22, f: "mono", color: C.dim });
    ctx.globalAlpha = A * a2; card(1010, 260, 740, 520, "2004: us digital cameras"); text("#1", 1060, 520, { px: 170, f: "head", color: C.ink });
    text(`${DD.fact.idc_us_share_2004}% of the market`, 1300, 470, { px: 40, f: "head" }); text("research firm IDC, quoted by Kodak", 1300, 510, { px: 24, f: "mono", color: C.dim });
    text("Kodak 10-K for 2004", 1040, 750, { px: 22, f: "mono", color: C.dim });
    ctx.globalAlpha = A * fadeIn(t, d * p.card2At + 1.2, 0.5); text("WHAT IT NEVER REPLACED: FILM'S PROFIT", W / 2, 880, { px: 40, f: "head", color: C.red, align: "center" }); }
  if (B > 0) { ctx.globalAlpha = B; const base = 820, top = 270, max = 33, x = [700, 1220], vals = [[DD.derived.peak_bn, "Q1 1997: peak market value", "all of Kodak, our estimate", C.bone, `~${usd(DD.derived.peak_bn)}`], [DD.derived.mv_jun2012_m / 1000, "30 June 2012: in bankruptcy", "publicly held shares, Kodak's 10-K", C.red, `~$${DD.derived.mv_jun2012_m.toFixed(0)}m`]];
    text("WHAT THE STOCK MARKET SAID KODAK WAS WORTH", 170, 170, { px: 42, f: "head" }); line([[300, base], [1620, base]], C.faint, 3);
    vals.forEach(([v, l, s2, col, lab], i) => { const g = ease(prog(t, sw + 0.2 + i * 1.4, sw + 1.2 + i * 1.4)); if (g <= 0) return; const h = Math.max(4, (base - top) * v / max * g);
      ctx.globalAlpha = B; rect(x[i] - 140, base - h, 280, h, col, 2); ctx.globalAlpha = B * prog(g, 0.6, 1);
      text(lab, x[i], base - h - 24, { px: 64, f: "head", align: "center", color: i ? C.red : C.ink }); text(l, x[i], base + 50, { px: 30, f: "head", align: "center" });
      text(s2, x[i], base + 86, { px: 22, f: "mono", align: "center", color: C.dim }); });
    src("Market value: highest quarterly share price x shares (Kodak 10-K for 1997). 2012: cover page of Kodak's 10-K for 2012.", 170, 975, B); }
  ctx.globalAlpha = 1;
};

/* the razor-and-blades loop: camera -> film -> processing -> prints -> film again */
S.filmloop = (t, d, p) => {
  ctx.globalAlpha = fadeIn(t, 0.1); text("ROCHESTER, NEW YORK", 170, 175, { px: 44, f: "head" });
  p.dates.forEach(([yy, s], i) => { const a = fadeIn(t, 0.3 + i * 0.8, 0.5); ctx.globalAlpha = a; text(yy, 170, 290 + i * 110, { px: 64, f: "head", color: i ? C.red : C.ink }); text(s, 350, 282 + i * 110, { px: 30, f: "mono", color: C.dim }); });
  const qa = fadeIn(t, d * p.quoteAt, 0.6); ctx.globalAlpha = qa; text("“You press the button –", 170, 560, { px: 44, f: "head" }); text("we do the rest.”", 170, 614, { px: 44, f: "head", color: C.red });
  text("Kodak's slogan, 1888", 172, 652, { px: 22, f: "mono", color: C.dim });
  const la = fadeIn(t, d * p.loopAt, 0.6); if (la > 0) { const cx = 1330, cy = 560, R = 270, nodes = [["camera", -90], ["film", 0], ["processing", 90], ["prints and paper", 180]];
    ctx.globalAlpha = la; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.strokeStyle = C.faint; ctx.lineWidth = 3; ctx.setLineDash([10, 10]); ctx.stroke(); ctx.setLineDash([]);
    const sp = ease(prog(t, d * p.loopAt, d * p.loopAt + 3.5)) * Math.PI * 2; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + sp); ctx.strokeStyle = C.red; ctx.lineWidth = 5; ctx.stroke();
    nodes.forEach(([nm, deg], i) => { const ai = fadeIn(t, d * p.loopAt + i * 0.6, 0.4); ctx.globalAlpha = la * ai; const x = cx + R * Math.cos(deg * Math.PI / 180), y = cy + R * Math.sin(deg * Math.PI / 180);
      rect(x - 120, y - 40, 240, 80, C.card, 3, i ? C.bone : C.steel, 2); text(nm, x, y + 11, { px: 30, f: "head", align: "center", maxW: 220, color: i ? C.ink : C.dim }); });
    ctx.globalAlpha = la * fadeIn(t, d * p.loopAt + 2.6, 0.5); canister(cx - 60, cy - 70, 140, C.red, 0); text("bought again", cx + 40, cy + 120, { px: 26, f: "mono", weight: 700, color: C.red, align: "center" }); text("with every photo", cx + 40, cy + 152, { px: 26, f: "mono", weight: 700, color: C.red, align: "center" }); }
  ctx.globalAlpha = 1; src("Kodak company milestones (kodak.com): dry plates 1880, the first Kodak camera and slogan 1888.", 170, 975, fadeIn(t, 1));
};

/* the main chart: market value range (top) and sales with net income (bottom), 1994-2012, from data.csv */
S.kchart = (t, d, p) => {
  const R = KD().years, y0 = 1994, y1 = 2012, n = y1 - y0 + 1, x0 = 300, x1 = 1700, slot = (x1 - x0) / n, X = (y) => x0 + slot * (y - y0 + 0.5);
  const tT = 250, tB = 500, mvMax = 33, MY = (v) => tB - v / mvMax * (tB - tT), bT = 590, bZ = 820, bMax = 17, BY = (v) => bZ - v / bMax * (bZ - bT);
  const aMV = p.mv === false ? 0.35 : 1, aFin = p.fin ? 1 : 0.35;
  ctx.globalAlpha = fadeIn(t, 0.1); text("KODAK, YEAR BY YEAR: MARKET VALUE, SALES AND PROFIT", 170, 170, { px: 40, f: "head", maxW: 1580 });
  ctx.globalAlpha = fadeIn(t, 0.1) * aMV; for (const g of [0, 10, 20, 30]) { line([[x0, MY(g)], [x1, MY(g)]], g ? C.line : C.faint, g ? 1.5 : 3); text(`$${g}bn`, x0 - 14, MY(g) + 8, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  text("MARKET VALUE: RANGE IN THE YEAR (OUR ESTIMATE)", x1, tT - 14, { px: 22, f: "mono", weight: 700, color: C.dim, align: "right" });
  ctx.globalAlpha = fadeIn(t, 0.1) * aFin; for (const g of [0, 5, 10, 15]) { line([[x0, BY(g)], [x1, BY(g)]], g ? C.line : C.faint, g ? 1.5 : 3); text(`$${g}bn`, x0 - 14, BY(g) + 8, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  text("SALES (BARS) AND NET INCOME (RED WHEN A LOSS), US$ BN", x1, bT - 14, { px: 22, f: "mono", weight: 700, color: C.dim, align: "right" });
  ctx.globalAlpha = 1;
  const show = R.filter((r) => r.y <= p.to), nNew = show.filter((r) => r.y > (p.from || 0)).length, step = (d * (p.gspan || 0.3)) / Math.max(1, nNew);
  let k = 0; const G = {};
  show.forEach((r) => { const old = r.y <= (p.from || 0), at = old ? -1 : d * (p.gat || 0.05) + (k++) * step, g = old ? 1 : ease(prog(t, at, at + 0.7)); G[r.y] = g; if (g <= 0) return;
    const cx = X(r.y), hot = (p.hl || []).includes(r.y);
    ctx.globalAlpha = aFin; rect(cx - slot * 0.3, BY(r.rev * g), slot * 0.34, BY(0) - BY(r.rev * g), hot ? C.bone : "rgba(207,200,184,0.6)", 1);
    const ni = r.ni * g; rect(cx + slot * 0.06, ni >= 0 ? BY(ni) : BY(0), slot * 0.22, Math.max(2, Math.abs(BY(ni) - BY(0))), ni >= 0 ? C.steel : C.red, 1);
    ctx.globalAlpha = aMV; const yh = MY(lerp(r.mvl, r.mvh, g)), yl = MY(r.mvl); rect(cx - slot * 0.22, yh, slot * 0.44, Math.max(3, yl - yh), hot ? C.red : "rgba(207,200,184,0.55)", 1, hot ? C.red : C.bone, 2);
    ctx.globalAlpha = 1; text(`'${String(r.y).slice(2)}`, cx, bZ + 90, { px: 22, f: "mono", color: hot ? C.red : C.dim, align: "center" }); });
  (p.labels || []).forEach(([y, kind]) => { const r = R.find((z) => z.y === y), g = G[y] || 0; if (g < 0.7) return; ctx.globalAlpha = prog(g, 0.7, 1); const cx = X(y);
    if (kind === "rev") text(`$${r.rev.toFixed(1)}bn`, cx - slot * 0.13, BY(r.rev) - 12, { px: 24, f: "head", align: "center" });
    if (kind === "ni") text(`${r.ni < 0 ? "−" : "+"}$${Math.abs(r.ni).toFixed(2)}bn`, cx + slot * 0.17, r.ni >= 0 ? BY(r.ni) - 10 : BY(r.ni) + 28, { px: 22, f: "head", align: "center", color: r.ni < 0 ? C.red : C.ink });
    if (kind === "mvh") text(usd(r.mvh), cx, MY(r.mvh) - 12, { px: 26, f: "head", align: "center" });
    if (kind === "mvl") text(usd(r.mvl), cx, MY(r.mvl) + 32, { px: 26, f: "head", color: C.red, align: "center" }); });
  ctx.globalAlpha = 1;
  if (p.peak) { const a = fadeIn(t, d * p.peakAt, 0.5); if (a > 0) { ctx.globalAlpha = a; const r = R.find((z) => z.y === 1997);
    text(`~${usd(r.mvh)}`, X(1997) + 36, MY(r.mvh) + 26, { px: 44, f: "head", color: C.red }); text("highest quarterly price, Q1 1997: $94.75", X(1997) + 38, MY(r.mvh) + 56, { px: 22, f: "mono", color: C.red }); ctx.globalAlpha = 1; } }
  if (p.note) { const a = fadeIn(t, d * p.noteAt, 0.5); ctx.globalAlpha = a; const cx = X(p.note[0]), r = R.find((z) => z.y === p.note[0]); text(p.note[1], x1, bT + 36, { px: 22, f: "mono", weight: 700, align: "right", color: C.ink }); line([[cx + slot * 0.17, bT + 44], [cx + slot * 0.17, BY(r.rev) - 40]], C.ink, 2, [6, 6]); ctx.globalAlpha = 1; }
  src("Market value: highest and lowest quarterly share price in the 10-K x shares at the start of the year. Our estimate.", 170, 940, fadeIn(t, 0.8));
  src("Sales, net income: Kodak 10-K five-year summaries. 2007 on: after the sale of the Health Group. Not inflation-adjusted.", 170, 975, fadeIn(t, 0.8));
};

/* the 1975 prototype: capture (grid fills, 23 s to tape) or playback (tape -> TV; patent card) */
S.proto = (t, d, p) => {
  const F = KD().fact, a = fadeIn(t, 0.1, 0.6);
  if (p.mode === "capture") {
    ctx.globalAlpha = a; text("DECEMBER 1975 · A KODAK LAB", 170, 175, { px: 44, f: "head" }); boxCam(200, 330, 560, 280, C.ink);
    text("about the size of a toaster", 480, 690, { px: 28, f: "mono", color: C.dim, align: "center" }); text(`${F.sasson_weight_kg} kg (about 8 lb) · 16 AA batteries`, 480, 730, { px: 28, f: "mono", color: C.dim, align: "center" });
    const ga = fadeIn(t, d * p.gridAt, 0.4); if (ga > 0) { ctx.globalAlpha = ga; const gx = 960, gy = 260, gs = 420, fill = Math.floor(100 * ease(prog(t, d * p.gridAt, d * p.gridAt + 2.5)));
      rect(gx, gy, gs, gs, "#0b0c0e", 2, C.bone, 2); for (let r = 0; r < fill; r++) for (let c = 0; c < 100; c += 1) { const v = 0.5 + 0.5 * Math.sin(r * 0.21 + Math.cos(c * 0.17) * 2.4) * Math.cos(c * 0.09 - r * 0.05);
        ctx.fillStyle = `rgba(236,233,225,${(0.12 + 0.75 * v).toFixed(2)})`; ctx.fillRect(gx + c * gs / 100, gy + r * gs / 100, gs / 100 + 0.5, gs / 100 + 0.5); }
      text("100 × 100 pixels", gx + gs / 2, gy + gs + 50, { px: 34, f: "head", align: "center" }); text("black and white: 0.01 megapixels", gx + gs / 2, gy + gs + 88, { px: 24, f: "mono", color: C.dim, align: "center" }); }
    const ta = fadeIn(t, d * p.tapeAt, 0.4); if (ta > 0) { ctx.globalAlpha = ta; const s = Math.min(F.sasson_record_s, 23 * prog(t, d * p.tapeAt, d * p.tapeAt + 1.2));
      card(1440, 300, 320, 380, "to tape", true); rect(1480, 380, 240, 150, null, 8, C.bone, 3); for (const cx of [1550, 1650]) { ctx.beginPath(); ctx.arc(cx, 455, 30, 0, 7); ctx.strokeStyle = C.bone; ctx.lineWidth = 3; ctx.stroke(); }
      text(`${s.toFixed(0)} s`, 1600, 620, { px: 80, f: "head", color: C.red, align: "center" }); }
    ctx.globalAlpha = 1; src("IEEE Spectrum, The Institute (6 Apr 2022), with Steven Sasson's account. 'World's first digital camera': Kodak's own milestone list.", 170, 975, fadeIn(t, 1));
  } else {
    ctx.globalAlpha = a; text("PLAYBACK, AND A PATENT", 170, 175, { px: 44, f: "head" }); rect(200, 380, 260, 170, null, 10, C.bone, 3); for (const cx of [275, 385]) { ctx.beginPath(); ctx.arc(cx, 465, 36, 0, 7); ctx.strokeStyle = C.bone; ctx.lineWidth = 3; ctx.stroke(); }
    text("the tape", 330, 600, { px: 28, f: "mono", color: C.dim, align: "center" });
    const tv = fadeIn(t, d * p.tvAt + 0.4, 0.6); ctx.globalAlpha = tv; arrow(480, 465, 600, 465, C.red, 4); tvSet(620, 330, 420, 300, C.ink);
    ctx.globalAlpha = tv * fadeIn(t, d * p.tvAt + 1.0, 0.6); for (let r = 0; r < 30; r++) for (let c = 0; c < 30; c++) { const v = 0.5 + 0.5 * Math.sin(r * 0.7 + Math.cos(c * 0.5) * 2.4) * Math.cos(c * 0.3 - r * 0.15);
      ctx.fillStyle = `rgba(236,233,225,${(0.1 + 0.7 * v).toFixed(2)})`; ctx.fillRect(700 + c * 7.6, 375 + r * 7.2, 7.8, 7.4); }
    text("shown on a television", 830, 690, { px: 28, f: "mono", color: C.dim, align: "center" });
    const pa = fadeIn(t, d * p.patAt, 0.6); ctx.globalAlpha = pa; paperCard(1150, 280 + (1 - pa) * 14, 600, 440);
    text("U.S. PATENT 4,131,919", 1200, 360, { px: 30, f: "mono", weight: 700, color: C.paperInk }); text("Electronic still camera", 1200, 440, { px: 46, f: "head", color: C.paperInk });
    text("Gareth A. Lloyd, Steven J. Sasson", 1200, 500, { px: 28, f: "mono", color: C.paperInk, maxW: 520 }); text("assigned to Eastman Kodak Company", 1200, 540, { px: 26, f: "mono", color: C.paperDim, maxW: 520 });
    text("filed 20 May 1977 · granted 26 Dec 1978", 1200, 640, { px: 26, f: "mono", weight: 700, color: C.red, maxW: 520 });
    ctx.globalAlpha = 1; src("US patent 4,131,919 (Google Patents); IEEE Spectrum (2022) on the playback unit.", 170, 975, fadeIn(t, 1));
  }
};

/* EasyShare years: a generic compact camera on a dock; IDC share card */
S.camera = (t, d, p) => {
  const a = fadeIn(t, d * p.camAt, 0.6); ctx.globalAlpha = a; text("2001: EASYSHARE", 170, 175, { px: 44, f: "head" }); text("digital cameras built to make photos simple to share and print", 172, 220, { px: 26, f: "mono", color: C.dim });
  compactCam(260, 330, 460, 290, C.ink); rect(220, 640, 540, 70, C.bg2, 10, C.bone, 3); text("dock: charge, share, print", 490, 765, { px: 26, f: "mono", color: C.dim, align: "center" });
  const c = fadeIn(t, d * p.cardAt, 0.6); ctx.globalAlpha = c; card(960, 330, 780, 380, "2004 · united states", true);
  text("#1", 1000, 560, { px: 200, f: "head", color: C.red }); text(`${p.pct}%`, 1300, 500, { px: 96, f: "head" }); text("of US digital camera sales", 1304, 550, { px: 28, f: "mono", color: C.dim, maxW: 420 });
  text("IDC full-year 2004 study, quoted in Kodak's 10-K", 990, 680, { px: 24, f: "mono", color: C.dim });
  ctx.globalAlpha = 1; src("Kodak 10-K for 2001 (EasyShare launch, 'number two' in the US by end-2001) and 10-K for 2004 (IDC: Kodak leads the US with 21.9%).", 170, 975, fadeIn(t, 1));
};

/* digital share of sales, 2002-2006: stacked bars */
S.digshare = (t, d, p) => {
  const R = KD().years.filter((r) => r.dig != null), base = 800, top = 300, max = 15, x0 = 420, x1 = 1500, n = R.length, bw = 150, HH = (v) => (base - top) * v / max;
  ctx.globalAlpha = fadeIn(t, 0.1); text("KODAK'S SALES: DIGITAL PRODUCTS AND EVERYTHING ELSE", 170, 175, { px: 42, f: "head" }); line([[x0 - 100, base], [x1 + 100, base]], C.faint, 3);
  rect(1560, 300, 34, 34, C.red, 2); text("digital products", 1610, 328, { px: 28, f: "head" }); rect(1560, 360, 34, 34, "rgba(207,200,184,0.6)", 2); text("everything else", 1610, 388, { px: 28, f: "head" });
  R.forEach((r, i) => { const at = 0.3 + i * 0.5, g = ease(prog(t, at, at + 0.8)); if (g <= 0) return; const cx = x0 + (x1 - x0) * (i + 0.5) / n;
    ctx.globalAlpha = 1; rect(cx - bw / 2, base - HH(r.rev * g), bw, HH(r.rev * g), "rgba(207,200,184,0.6)", 1); rect(cx - bw / 2, base - HH(r.dig * g), bw, HH(r.dig * g), C.red, 1);
    ctx.globalAlpha = prog(g, 0.6, 1); const hot = (r.y === 2002 && t > d * p.ats[0]) || (r.y === 2005 && t > d * p.ats[1]);
    text(`${r.dig_pct.toFixed(0)}%`, cx, base - HH(r.dig) - 16, { px: hot ? 52 : 34, f: "head", align: "center", color: hot ? C.ink : C.bone });
    text(String(r.y), cx, base + 44, { px: 30, f: "head", align: "center" }); text(`$${r.dig.toFixed(1)}bn of $${r.rev.toFixed(1)}bn`, cx, base + 80, { px: 20, f: "mono", align: "center", color: C.dim, maxW: (x1 - x0) / n - 20 }); });
  const q = fadeIn(t, d * p.quoteAt, 0.6); ctx.globalAlpha = q; text("“Kodak achieved a level of digital revenues that exceeded traditional revenues.” (10-K for 2005)", W / 2, 935, { px: 30, f: "head", align: "center", maxW: 1600 });
  ctx.globalAlpha = 1; src("Kodak 10-Ks for 2004-2006: digital product sales (company level; definitions shifted slightly). Total: five-year summaries.", 170, 975, fadeIn(t, 1));
};

/* gross margin, 1994-2012, as first reported: one line, three labels */
S.gmline = (t, d, p) => {
  const R = KD().years, x0 = 300, x1 = 1680, y0 = 1994, y1 = 2012, X = (y) => x0 + (x1 - x0) * (y - y0) / (y1 - y0), T0 = 270, B0 = 800, Y = (v) => B0 - v / 55 * (B0 - T0);
  ctx.globalAlpha = fadeIn(t, 0.1); text("GROSS MARGIN: WHAT WAS LEFT OF EACH SALES DOLLAR AFTER THE COST OF GOODS", 170, 175, { px: 38, f: "head", maxW: 1580 });
  for (const g of [0, 10, 20, 30, 40, 50]) { line([[x0, Y(g)], [x1, Y(g)]], g ? C.line : C.faint, g ? 1.5 : 3); text(`${g}%`, x0 - 16, Y(g) + 8, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  for (const y of [1994, 1998, 2002, 2006, 2010, 2012]) text(String(y), X(y), B0 + 40, { px: 22, f: "mono", color: C.dim, align: "center" });
  const g = ease(prog(t, d * p.at, d * p.at + d * 0.55)), lastX = lerp(x0, x1, g), pts = R.filter((r) => X(r.y) <= lastX + 0.5).map((r) => [X(r.y), Y(r.gm)]);
  ctx.globalAlpha = 1; if (pts.length > 1) line(pts, C.red, 5); pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fillStyle = C.red; ctx.fill(); });
  p.labs.forEach(([yy, at]) => { const a = fadeIn(t, d * at, 0.5), r = R.find((z) => z.y === yy); if (a <= 0 || X(yy) > lastX + 1) return; ctx.globalAlpha = a;
    text(`${r.gm.toFixed(1)}%`, X(yy), Y(r.gm) - 26, { px: 52, f: "head", align: "center" }); text(String(yy), X(yy), Y(r.gm) - 84, { px: 24, f: "mono", weight: 700, color: C.red, align: "center" }); });
  const n = fadeIn(t, d * p.noteAt, 0.6); ctx.globalAlpha = n; card(340, 600, 640, 170, "why"); text("digital cameras: hardware, sold on price", 370, 680, { px: 30, f: "head", maxW: 590 });
  text("film: bought again with every roll", 370, 730, { px: 30, f: "head", color: C.red, maxW: 590 });
  ctx.globalAlpha = 1; src("Kodak 10-K for each year, statement of earnings, as first reported: (sales - cost of goods sold) / sales. Classifications changed over time.", 170, 975, fadeIn(t, 1));
};

/* film vs consumer digital: segment earnings 2005-2007 (10-K for 2007) */
S.seg = (t, d, p) => {
  const S2 = KD().seg, film = Object.values(S2.film).reduce((a, b) => a + b, 0), cdg = Object.values(S2.cdg).reduce((a, b) => a + b, 0), z = 560, sc = 0.17, bw = 300;
  ctx.globalAlpha = fadeIn(t, 0.1); text("2005-2007: SEGMENT EARNINGS BEFORE INTEREST AND TAX", 170, 175, { px: 42, f: "head" }); text("as reported in Kodak's 10-K for 2007", 172, 222, { px: 24, f: "mono", color: C.dim });
  line([[300, z], [1620, z]], C.faint, 3);
  const g1 = ease(prog(t, d * p.at1, d * p.at1 + 1)), g2 = ease(prog(t, d * p.at2, d * p.at2 + 1));
  if (g1 > 0) { ctx.globalAlpha = 1; rect(560, z - film * sc * g1, bw, film * sc * g1, C.bone, 2); ctx.globalAlpha = prog(g1, 0.6, 1);
    text(`+$${(film / 1000).toFixed(2)}bn`, 710, z - film * sc - 24, { px: 64, f: "head", align: "center" }); text("Film Products Group", 710, z + 50, { px: 30, f: "head", align: "center" });
    ["2005", "2006", "2007"].forEach((y, i) => text(`${y}: +$${S2.film[y]}m`, 710, z + 90 + i * 32, { px: 22, f: "mono", color: C.dim, align: "center" })); }
  if (g2 > 0) { ctx.globalAlpha = 1; rect(1060, z, bw, -cdg * sc * g2, C.red, 2); ctx.globalAlpha = prog(g2, 0.6, 1);
    text(`−$${(-cdg).toFixed(0)}m`, 1210, z - cdg * sc + 70, { px: 64, f: "head", align: "center", color: C.red }); text("Consumer Digital Imaging Group", 1210, z - 24, { px: 30, f: "head", align: "center" });
    ["2005", "2006", "2007"].forEach((y, i) => text(`${y}: −$${-S2.cdg[y]}m`, 1500, z + 60 + i * 32, { px: 22, f: "mono", color: C.dim })); }
  stamp("FILM PAID FOR DIGITAL", 1300, 330, fadeIn(t, d * p.stampAt, 0.4), -0.05, 40);
  ctx.globalAlpha = 1; src("Kodak 10-K for 2007, segment information: earnings (losses) from continuing operations before interest, other income (charges) and taxes.", 170, 975, fadeIn(t, 1));
};

/* Fujifilm today: four segments in the Jan-Mar 2026 quarter, and the full year */
S.fuji = (t, d, p) => {
  const F = KD().fact, segs = [["Healthcare", F.fuji_q4_healthcare, C.bone], ["Business Innovation (office printers, copiers)", F.fuji_q4_bi, C.steel], ["Imaging (incl. instant cameras)", F.fuji_q4_imaging, C.red], ["Electronics", F.fuji_q4_electronics, "#8d8a80"]];
  ctx.globalAlpha = fadeIn(t, 0.1); text("FUJIFILM, JANUARY-MARCH 2026: REVENUE BY BUSINESS", 170, 175, { px: 42, f: "head" }); text("billion yen, the last quarter of its fiscal year", 172, 222, { px: 24, f: "mono", color: C.dim });
  segs.forEach(([lab, v, col], i) => { const g = ease(prog(t, d * p.at + i * 0.5, d * p.at + i * 0.5 + 0.8)); if (g <= 0) return; const y = 300 + i * 120, w = 1000 * v / 340 * g;
    ctx.globalAlpha = 1; rect(170, y, w, 80, col, 2); ctx.globalAlpha = prog(g, 0.6, 1); text(`¥${v.toFixed(1)}bn`, 190 + w, y + 56, { px: 44, f: "head", color: i === 2 ? C.red : C.ink }); text(lab, 172, y + 112, { px: 24, f: "mono", color: C.dim }); });
  const c = fadeIn(t, d * p.cmpAt, 0.5); ctx.globalAlpha = c; text(`healthcare ÷ imaging ≈ ${(F.fuji_q4_healthcare / F.fuji_q4_imaging).toFixed(1)}×`, 1700, 262, { px: 36, f: "head", align: "right", color: C.red });
  const k = fadeIn(t, d * p.cardAt, 0.6); ctx.globalAlpha = k; card(1220, 620, 530, 230, "year to march 2026");
  text(`¥${F.fuji_revenue_fy2025.toLocaleString("en-US", { minimumFractionDigits: 1 })}bn`, 1250, 720, { px: 56, f: "head" }); text("revenue", 1254, 755, { px: 22, f: "mono", color: C.dim });
  text(`¥${F.fuji_opinc_fy2025.toFixed(1)}bn operating income`, 1250, 815, { px: 32, f: "head", color: C.ink });
  ctx.globalAlpha = 1; src("Fujifilm results release, 12 May 2026 (fiscal year ended 31 March 2026). Yen are not converted.", 170, 975, fadeIn(t, 1));
};

/* the patents: valuation band vs sale */
S.patents = (t, d, p) => {
  const F = KD().fact, base = 800, top = 300, max = 3.2, Hh = (v) => (base - top) * v / max;
  ctx.globalAlpha = fadeIn(t, 0.1); text("KODAK'S DIGITAL IMAGING PATENTS", 170, 175, { px: 44, f: "head" }); line([[300, base], [1620, base]], C.faint, 3);
  for (let i = 0; i < 5; i++) { ctx.globalAlpha = fadeIn(t, 0.2 + i * 0.12, 0.4) * 0.9; paperCard(190 + i * 14, 300 + i * 16, 220, 280); text("PATENT", 220 + i * 14, 350 + i * 16, { px: 22, f: "mono", weight: 700, color: C.paperInk }); }
  const v = fadeIn(t, d * p.valAt, 0.6); if (v > 0) { ctx.globalAlpha = v; rect(700, base - Hh(F.patent_valuation_low), 300, Hh(F.patent_valuation_low), "rgba(207,200,184,0.6)", 2);
    hatch(700, base - Hh(F.patent_valuation_high), 300, Hh(F.patent_valuation_high - F.patent_valuation_low), C.bone); rect(700, base - Hh(F.patent_valuation_high), 300, Hh(F.patent_valuation_high), null, 2, C.bone, 2);
    text(`$${F.patent_valuation_low}-${F.patent_valuation_high}bn`, 850, base - Hh(F.patent_valuation_high) - 24, { px: 56, f: "head", align: "center" });
    text("valuation, January 2012", 850, base + 46, { px: 30, f: "head", align: "center" }); text("by 284 Partners, shared with creditors", 850, base + 82, { px: 22, f: "mono", color: C.dim, align: "center" }); }
  const s = ease(prog(t, d * p.saleAt, d * p.saleAt + 1)); if (s > 0) { ctx.globalAlpha = 1; rect(1200, base - Hh(F.patent_sale / 1000 * s), 300, Hh(F.patent_sale / 1000 * s), C.red, 2); ctx.globalAlpha = prog(s, 0.6, 1);
    text(`~$${F.patent_sale}m`, 1350, base - Hh(F.patent_sale / 1000) - 24, { px: 56, f: "head", align: "center", color: C.red });
    text("sold and licensed, Dec 2012", 1350, base + 46, { px: 30, f: "head", align: "center" }); text("Intellectual Ventures + RPX group", 1350, base + 82, { px: 22, f: "mono", color: C.dim, align: "center" }); }
  const l = fadeIn(t, d * p.licAt, 0.6); ctx.globalAlpha = l * (1 - 0.6 * fadeIn(t, d * p.saleAt, 0.5)); text(`licensing since 2003: more than $${F.licensing_since_2003}bn (Kodak's chief executive)`, 1620, 270, { px: 26, f: "mono", align: "right" });
  stamp("ABOUT ONE FIFTH", 1350, 400, fadeIn(t, d * p.pctAt, 0.4), -0.05, 38);
  ctx.globalAlpha = 1; src("Kodak 8-Ks: 19 Jan 2012 (Reg FD exhibit: valuation; press release: licensing) and 19 Dec 2012 (sale, about $525 million).", 170, 975, fadeIn(t, 1));
};

/* Kodak today: 2025 revenue by segment; film card; market value */
S.today = (t, d, p) => {
  const F = KD().fact, parts = [["Print", F.print_2025, C.bone], ["Advanced Materials and Chemicals (incl. film)", F.amc_2025, C.red], ["Brand licensing", F.brand_2025, C.steel], ["Other", F.revenue_2025 - F.print_2025 - F.amc_2025 - F.brand_2025, "#8d8a80"]];
  const x = 170, y = 330, w = W - 340, h = 120, tot = F.revenue_2025, A = p.at < 0 ? 1 : fadeIn(t, d * p.at, 0.5);
  ctx.globalAlpha = fadeIn(t, 0.1); text("KODAK IN 2025", x, 175, { px: 44, f: "head" });
  ctx.globalAlpha = A; text(`$${(tot / 1000).toFixed(2)}bn`, x, 280, { px: 72, f: "head" }); text(`revenue · net loss $${-F.net_2025}m · about ${F.employees_2025.toLocaleString("en-US")} employees`, x + 300, 274, { px: 26, f: "mono", color: C.dim });
  let cx = x; parts.forEach(([lab, v, col], i) => { const g = p.at < 0 ? 1 : ease(prog(t, d * p.at + i * 0.4, d * p.at + i * 0.4 + 0.8)), ww = w * v / tot; if (g > 0) { ctx.globalAlpha = 1; rect(cx, y, ww * g, h, col, 0); }
    ctx.globalAlpha = prog(g, 0.5, 1) * (p.printAt >= 0 && i === 0 ? 1 : 0.9); const ly = 540 + i * 64; rect(x, ly - 28, 30, 30, col, 2); text(lab, x + 50, ly, { px: 32, f: "head", maxW: 640 });
    text(`$${v.toFixed(0)}m`, x + 820, ly, { px: 32, f: "head", align: "right", color: i === 1 ? C.red : C.ink }); cx += ww; });
  const pa = p.printAt < 0 ? 1 : fadeIn(t, d * p.printAt, 0.5); ctx.globalAlpha = pa; text(`${Math.round(F.print_2025 / tot * 100)}%: printing plates, presses, software`, x, y + h + 46, { px: 28, f: "mono", color: C.ink });
  const fa = fadeIn(t, d * p.filmAt, 0.6); if (fa > 0) { ctx.globalAlpha = fa; card(1080, 500, 670, 230, "still making film", true); canister(1110, 560, 120, C.red, 0);
    text("motion picture film for studios", 1230, 600, { px: 28, f: "head", maxW: 500 }); text("still photo film for Kodak Alaris", 1230, 645, { px: 28, f: "head", maxW: 500 });
    text(`Kodak Alaris ≈ ${F.alaris_share_amc}% of that segment's revenue`, 1230, 690, { px: 22, f: "mono", color: C.dim, maxW: 500 }); }
  const ma = fadeIn(t, d * p.mvAt, 0.6); if (ma > 0) { ctx.globalAlpha = ma; text(`$${F.cover_mv_jun2025}m`, 1110, 840, { px: 64, f: "head" }); text("publicly held shares, 30 June 2025", 1350, 832, { px: 24, f: "mono", color: C.dim }); }
  ctx.globalAlpha = 1; src("Kodak 10-K for 2025 (filed 12 March 2026): segment revenues, net loss, employees, cover page; Kodak Alaris as a customer.", 170, 975, fadeIn(t, 1));
};
