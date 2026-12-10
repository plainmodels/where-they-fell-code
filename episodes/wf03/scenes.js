/* Where They Fell, wf03 (Nokia): episode scenes, loaded after the channel engine (wherefell/engine/engine.js) by render.py.
   Uses the engine's primitives (text, rect, line, card, paperCard, stamp, src, fadeIn, ease, prog, lerp, phoneKB, phoneSlab, C)
   and adds scenes to S. Everything is drawn: no logos, no product photos, no portraits; phones are generic diagrams.
   Every number comes from EP.data (data.json <- data.csv) or from the storyboard params, which make_storyboard.py fills from data.json. */
"use strict";
const ND = () => EP.data;
const eur = (v) => v >= 1 ? `€${v >= 10 ? v.toFixed(0) : v.toFixed(1)}bn` : `€${(v * 1000).toFixed(0)}m`;
function hatch(x, y, w, h, col, step = 12) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.strokeStyle = col; ctx.lineWidth = 2;
  for (let k = -h; k < w; k += step) { ctx.beginPath(); ctx.moveTo(x + k, y + h); ctx.lineTo(x + k + h, y); ctx.stroke(); } ctx.restore(); }
function miniPhone(x, y, s, col, fill) {          // a tiny generic keypad phone, s = height
  rect(x, y, s * 0.46, s, fill || null, s * 0.08, col, Math.max(1, s / 30)); rect(x + s * 0.07, y + s * 0.1, s * 0.32, s * 0.32, null, 1, col, Math.max(1, s / 40)); }

/* generic bars: p.bars = [{v, txt, label, sub, hot, part: {v, txt, label}}], p.max, p.head, p.foot, p.ats, p.dash = {v, lab} */
S.bars = (t, d, p) => {
  const rows = p.bars, n = rows.length, max = p.max, base = 800, top = 290, x0 = p.x0 || 420, x1 = p.x1 || W - 420, bw = Math.min(250, (x1 - x0) / n * 0.55);
  ctx.globalAlpha = fadeIn(t, 0.1); text(p.head.toUpperCase(), 170, 175, { px: 42, f: "head", maxW: 1580 }); if (p.kicker) text(p.kicker, 172, 222, { px: 24, f: "mono", color: C.dim, maxW: 1580 });
  line([[x0 - 80, base], [x1 + 80, base]], C.faint, 3);
  rows.forEach((r, i) => { const at = p.ats ? d * p.ats[i] : 0.4 + i * d * 0.2, g = ease(prog(t, at, at + 1.0)); if (g <= 0) return;
    const cx = x0 + (x1 - x0) * (i + 0.5) / n, h = Math.max(5, (base - top) * r.v / max * g);
    ctx.globalAlpha = 1; rect(cx - bw / 2, base - h, bw, h, r.hot ? C.red : C.bone, 2);
    if (r.part) { const pa = fadeIn(t, d * (p.partAt ?? 0.7), 0.6), ph = (base - top) * r.part.v / max * g; if (pa > 0) { ctx.globalAlpha = pa; rect(cx - bw / 2, base - ph, bw, ph, C.red, 0);
      text(r.part.txt, cx + bw / 2 + 20, base - ph / 2 + 4, { px: 40, f: "head", color: C.red }); text(r.part.label, cx + bw / 2 + 20, base - ph / 2 + 36, { px: 22, f: "mono", color: C.red }); } }
    ctx.globalAlpha = prog(g, 0.6, 1);
    text(r.txt, cx, base - h - 22, { px: 60, f: "head", align: "center", color: r.hot ? C.red : C.ink });
    text(r.label, cx, base + 50, { px: 32, f: "head", align: "center", maxW: (x1 - x0) / n + 40 }); text(r.sub || "", cx, base + 88, { px: 22, f: "mono", align: "center", color: C.dim, maxW: (x1 - x0) / n + 60 }); });
  if (p.dash) { const a = fadeIn(t, d * (p.dashAt ?? 0.5), 0.6); if (a > 0) { ctx.globalAlpha = a; const y = base - (base - top) * p.dash.v / max; line([[x0 - 60, y], [x1 + 60, y]], C.red, 3, [12, 8]);
    text(p.dash.lab, x1 + 60, y - 14, { px: 24, f: "mono", weight: 700, color: C.red, align: "right" }); } }
  if (p.card) { const a = fadeIn(t, d * (p.cardAt ?? 0.6), 0.6); ctx.globalAlpha = a; card(W - 690, 270, 540, 170, p.card[0]); text(p.card[1], W - 660, 365, { px: 52, f: "head", color: C.red, maxW: 480 }); text(p.card[2], W - 660, 408, { px: 22, f: "mono", color: C.dim, maxW: 480 }); }
  ctx.globalAlpha = 1; if (p.foot) src(p.foot, 170, 975, fadeIn(t, 1));
};

/* cold open: a generic keypad phone draws itself; ~€300bn, then €5.4bn; the phone slides across a line to the buyer */
S.coldopen = (t, d, p) => {
  const a = fadeIn(t, 0.05, 0.6), mv = ease(prog(t, d * 0.62, d * 0.88)), px = lerp(1180, 1440, mv), py = 230;
  ctx.globalAlpha = a; line([[1330, 170], [1330, 900]], C.faint, 3, [12, 10]);
  text("NOKIA", 1180 - 20, 150, { px: 26, f: "mono", weight: 700, color: C.dim, align: "center" }); ctx.globalAlpha = a * fadeIn(t, d * 0.6, 0.5);
  text("MICROSOFT, 2014", 1600, 150, { px: 26, f: "mono", weight: 700, color: C.red, align: "center" }); ctx.globalAlpha = a;
  phoneKB(px - 150, py, 300, 600, mv > 0.5 ? C.red : C.ink);
  ctx.globalAlpha = fadeIn(t, d * 0.15, 0.5); text("2000", 170, 300, { px: 30, f: "mono", weight: 700, color: C.dim });
  text(p.hi, 166, 430, { px: 150, f: "head", color: C.ink }); text("stock-market value at its peak, our estimate", 172, 478, { px: 26, f: "mono", color: C.dim });
  ctx.globalAlpha = fadeIn(t, d * 0.5, 0.5); text("2013", 170, 600, { px: 30, f: "mono", weight: 700, color: C.dim });
  text(p.lo, 166, 730, { px: 150, f: "head", color: C.red }); text("agreed by Microsoft: the phones + a patent licence", 172, 778, { px: 26, f: "mono", color: C.dim });
  ctx.globalAlpha = 1;
};

/* teaser: the payoff first (Nokia survived, the phones were written down), then the headline bars */
S.teaser = (t, d, p) => {
  const DD = ND(), sw = d * p.barsAt, A = 1 - ease(prog(t, sw - 0.4, sw + 0.2)), B = ease(prog(t, sw, sw + 0.6));
  if (A > 0) { const a1 = fadeIn(t, 0.1, 0.5), a2 = fadeIn(t, d * p.phoneAt, 0.5);
    ctx.globalAlpha = A * a1; card(170, 260, 740, 520, "nokia, 2025"); tower(330, 470, 110, C.bone); tower(470, 500, 80, C.bone);
    text("still here", 600, 430, { px: 64, f: "head" }); text(`€${DD.today["net sales 2025"].toFixed(1)}bn`, 600, 560, { px: 96, f: "head", color: C.ink });
    text("net sales, mostly network equipment", 600, 600, { px: 24, f: "mono", color: C.dim }); text("Nokia 20-F for 2025", 200, 750, { px: 22, f: "mono", color: C.dim });
    ctx.globalAlpha = A * a2; card(1010, 260, 740, 520, "the phones", true); phoneKB(1060, 330, 150, 300, C.steel);
    text("written down", 1250, 430, { px: 64, f: "head" }); text(`$${DD.deal["Microsoft impairment 2015"].toFixed(1)}bn`, 1250, 560, { px: 96, f: "head", color: C.red });
    text("by Microsoft, July 2015", 1250, 600, { px: 24, f: "mono", color: C.dim }); text("Microsoft 10-K for fiscal 2015", 1040, 750, { px: 22, f: "mono", color: C.dim });
    stamp("WRITTEN DOWN", 1500, 690, a2 * fadeIn(t, d * p.phoneAt + 0.6, 0.4), -0.06, 34); }
  if (B > 0) { ctx.globalAlpha = B; const base = 820, top = 270, max = 320, x = [700, 1220], vals = [[DD.derived.peak_bn, "2000: peak market value", "all of Nokia, our estimate", C.bone], [DD.deal.total, "2013: agreed by Microsoft", "the phones + a patent licence", C.red]];
    text("WHAT IT WAS WORTH, AND WHAT ITS PHONES SOLD FOR", 170, 170, { px: 42, f: "head" }); line([[300, base], [1620, base]], C.faint, 3);
    vals.forEach(([v, l, s2, col], i) => { const g = ease(prog(t, sw + 0.2 + i * 1.2, sw + 1.2 + i * 1.2)); if (g <= 0) return; const h = Math.max(6, (base - top) * v / max * g);
      ctx.globalAlpha = B; rect(x[i] - 140, base - h, 280, h, col, 2); ctx.globalAlpha = B * prog(g, 0.6, 1);
      text(i ? `€${v.toFixed(2)}bn` : `~${eur(v)}`, x[i], base - h - 24, { px: 64, f: "head", align: "center", color: i ? C.red : C.ink }); text(l, x[i], base + 50, { px: 30, f: "head", align: "center" });
      text(s2, x[i], base + 86, { px: 22, f: "mono", align: "center", color: C.dim }); });
    src("Market value: highest quoted share price x shares (Nokia 20-F). Price: Microsoft and Nokia press release, 2 Sep 2013.", 170, 975, B); }
  ctx.globalAlpha = 1;
};

/* 1998: one phone icon per million phones sold worldwide; Nokia's lit red */
S.phones1998 = (t, d, p) => {
  const tot = p.market, mine = Math.round(p.units), cols = 21, sp = 42, gx = 170, gy = 270;
  ctx.globalAlpha = fadeIn(t, 0.1); text("1998: PHONES SOLD WORLDWIDE", 170, 175, { px: 44, f: "head" }); text("each icon: 1 million phones (Nokia's estimate of the market: about 163 million)", 170, 218, { px: 22, f: "mono", color: C.dim });
  const shown = Math.floor(tot * ease(prog(t, 0.3, 2.2))), lit = Math.floor(mine * ease(prog(t, d * p.litAt, d * p.litAt + 1.6)));
  for (let i = 0; i < shown; i++) { const x = gx + (i % cols) * sp, y = gy + Math.floor(i / cols) * 74; ctx.globalAlpha = 1; miniPhone(x, y, 58, i < lit ? C.red : C.faint, i < lit ? C.redDim : null); }
  const c = fadeIn(t, d * p.litAt, 0.6); ctx.globalAlpha = c; const v = p.units * ease(prog(t, d * p.litAt, d * p.litAt + 1.6));
  text(`${v.toFixed(1)} million`, 1150, 400, { px: 104, f: "head", color: C.red }); text("sold by Nokia in 1998", 1156, 448, { px: 30, f: "mono", color: C.ink });
  text(`≈ ${Math.round(p.units / tot * 100)}% of the market, our arithmetic`, 1156, 492, { px: 26, f: "mono", color: C.dim });
  stamp("WORLD'S LARGEST", 1450, 640, fadeIn(t, d * p.bigAt, 0.4), -0.05, 46);
  ctx.globalAlpha = fadeIn(t, d * p.quoteAt, 0.6); text("“a position Nokia has held since 1998”", 1156, 790, { px: 36, f: "head", color: C.ink }); text("Nokia 20-F, 2006, 2007 and 2008", 1156, 830, { px: 22, f: "mono", color: C.dim });
  ctx.globalAlpha = 1; src("Nokia Annual Report 1998 (Review of Operations): 40.8 million phones sold; market about 163 million.", 170, 975, fadeIn(t, 1));
};

/* the main chart: market value range (top), phones sold with Nokia's share estimate (bottom), from data.csv */
S.nchart = (t, d, p) => {
  const R = ND().years, y0 = 1998, y1 = 2013, n = y1 - y0 + 1, x0 = 300, x1 = 1700, slot = (x1 - x0) / n, X = (y) => x0 + slot * (y - y0 + 0.5);
  const tT = 255, tB = 520, mvMax = 320, MY = (v) => tB - v / mvMax * (tB - tT), bT = 600, bB = 860, uMax = 700, BY = (v) => bB - v / uMax * (bB - bT);
  ctx.globalAlpha = fadeIn(t, 0.1); text("NOKIA, YEAR BY YEAR: MARKET VALUE, AND PHONES SOLD", 170, 170, { px: 40, f: "head", maxW: 1580 });
  for (const g of [0, 100, 200, 300]) { line([[x0, MY(g)], [x1, MY(g)]], g ? C.line : C.faint, g ? 1.5 : 3); text(`€${g}bn`, x0 - 14, MY(g) + 8, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  for (const g of [0, 250, 500]) { line([[x0, BY(g)], [x1, BY(g)]], g ? C.line : C.faint, g ? 1.5 : 3); text(`${g}m`, x0 - 14, BY(g) + 8, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  text("MARKET VALUE: RANGE IN THE YEAR (OUR ESTIMATE)", x1, tT - 14, { px: 22, f: "mono", weight: 700, color: C.dim, align: "right" });
  text("PHONES SOLD BY NOKIA, MILLIONS · % = NOKIA'S ESTIMATE OF ITS MARKET SHARE", x1, bT - 14, { px: 22, f: "mono", weight: 700, color: C.dim, align: "right" });
  ctx.globalAlpha = 1;
  const show = R.filter((r) => r.y <= p.to), nNew = show.filter((r) => r.y > (p.from || 0)).length, step = (d * (p.gspan || 0.3)) / Math.max(1, nNew);
  let k = 0; const G = {};
  show.forEach((r) => { const old = r.y <= (p.from || 0), at = old ? -1 : d * (p.gat || 0.05) + (k++) * step, g = old ? 1 : ease(prog(t, at, at + 0.7)); G[r.y] = g; if (g <= 0) return;
    const cx = X(r.y), hot = (p.hl || []).includes(r.y);
    if (r.units != null) rect(cx - slot * 0.3, BY(r.units * g), slot * 0.6, BY(0) - BY(r.units * g), hot ? C.red : C.bone, 1);
    const ga = p.mvAt != null && !old ? ease(prog(t, d * p.mvAt + (k - 1) * 0.25, d * p.mvAt + (k - 1) * 0.25 + 0.8)) : g;
    if (ga > 0) { const yh = MY(lerp(r.mvl, r.mvh, ga)), yl = MY(r.mvl); rect(cx - slot * 0.22, yh, slot * 0.44, Math.max(3, yl - yh), hot ? C.red : "rgba(207,200,184,0.55)", 1, hot ? C.red : C.bone, 2); }
    ctx.globalAlpha = 1; text(`'${String(r.y).slice(2)}`, cx, bB + 34, { px: 22, f: "mono", color: hot ? C.red : C.dim, align: "center" }); });
  (p.labels || []).forEach(([y, kind]) => { const r = R.find((z) => z.y === y), g = G[y] || 0; if (g < 0.7) return; ctx.globalAlpha = prog(g, 0.7, 1); const cx = X(y);
    if (kind === "units") text(`${r.units >= 100 ? r.units.toFixed(0) : r.units.toFixed(1)}m`, cx, BY(r.units) - 12, { px: 24, f: "head", align: "center" });
    if (kind === "share") { const est = y !== 2012; ctx.font = `700 22px ${MONO}`; const s = `${r.share.toFixed(0)}%`, w = ctx.measureText(s).width + 14;
      rect(cx - w / 2, BY(r.units) - 72, w, 30, est ? C.bg2 : null, 3, est ? C.red : C.red, 2); text(s, cx, BY(r.units) - 50, { px: 22, f: "mono", weight: 700, color: C.red, align: "center" }); }
    if (kind === "mvh") text(eur(r.mvh), cx, MY(r.mvh) - 12, { px: 26, f: "head", align: "center" });
    if (kind === "mvl") text(r.mvl < 10 ? `€${r.mvl.toFixed(1)}bn` : eur(r.mvl), cx, MY(r.mvl) + 32, { px: 26, f: "head", color: C.red, align: "center" }); });
  ctx.globalAlpha = 1;
  if (p.peak) { const a = fadeIn(t, d * p.peakAt, 0.5); if (a > 0) { ctx.globalAlpha = a; const r = R.find((z) => z.y === 2000);
    text(`~${eur(r.mvh)}`, X(2000) + 30, MY(r.mvh) + 26, { px: 44, f: "head", color: C.red }); text("highest quoted price, Q2 2000", X(2000) + 32, MY(r.mvh) + 56, { px: 22, f: "mono", color: C.red });
    ctx.globalAlpha = 1; } }
  if (p.card) { const a = fadeIn(t, d * p.cardAt, 0.6); ctx.globalAlpha = a; card(x1 - 560, 290, 520, 160, p.card[0]); text(p.card[1], x1 - 530, 380, { px: 50, f: "head", color: C.red, maxW: 470 }); text(p.card[2], x1 - 530, 420, { px: 22, f: "mono", color: C.dim, maxW: 470 }); ctx.globalAlpha = 1; }
  src("Market value: highest and lowest quoted share price in the 20-F x shares at the start of the year. Our estimate, all of Nokia.", 170, 940, fadeIn(t, 0.8));
  src("Phones: Nokia annual reports and 20-F filings (2011-12: smartphones + basic phones). Share: Nokia's estimates; 2012 (hollow) an analyst's.", 170, 975, fadeIn(t, 0.8));
};

/* Symbian: S60 on Symbian OS, used by Nokia and licensed to other makers */
S.symbian = (t, d, p) => {
  const a = fadeIn(t, 0.1, 0.6); ctx.globalAlpha = a; phoneKB(220, 230, 300, 600, C.ink);
  const st = [["S60", "the user interface and apps", C.bone], ["Symbian OS", "the operating system", C.steel]];
  st.forEach(([nm, sub, col], i) => { const g = fadeIn(t, d * p.stackAt + i * 0.4, 0.5); ctx.globalAlpha = g; const y = 300 + i * 150; rect(640, y, 520, 120, C.bg2, 3, col, 3);
    text(nm, 670, y + 62, { px: 52, f: "head" }); text(sub, 670, y + 100, { px: 24, f: "mono", color: C.dim }); });
  const l = fadeIn(t, d * p.licAt, 0.6); ctx.globalAlpha = l; for (let i = 0; i < 3; i++) { arrow(1170, 420, 1330, 300 + i * 120, C.bone, 3, 12); phoneKB(1350 + i * 10, 250 + i * 120, 60, 110, C.steel); }
  text("licensed to other phone makers", 1450, 650, { px: 26, f: "mono", color: C.dim, align: "center" });
  text("“the world’s leading smartphone software platform”", 640, 720, { px: 34, f: "head" }); text("Nokia 20-F for 2007", 642, 756, { px: 22, f: "mono", color: C.dim });
  const c = fadeIn(t, d * p.cardAt, 0.6); ctx.globalAlpha = c; card(640, 800, 1120, 120, "2007, nokia's estimate", true); text(`about ${p.pct}% of all smartphones sold were Nokia's`, 670, 878, { px: 44, f: "head", color: C.red, maxW: 1060 });
  ctx.globalAlpha = 1; src("Nokia 20-F for 2007: S60 on Symbian OS; smartphone market share 'approximately 50%' (52% in the 20-F for 2008).", 170, 975, fadeIn(t, 1));
};

/* the rivals: keys, then one touchscreen, then many phones on free software */
S.rivals = (t, d, p) => {
  const a = fadeIn(t, 0.1, 0.6); ctx.globalAlpha = a; phoneKB(200, 300, 220, 440, C.bone); text("keys", 310, 800, { px: 28, f: "mono", color: C.dim, align: "center" });
  const b = fadeIn(t, d * p.appleAt, 0.6); ctx.globalAlpha = b; phoneSlab(620, 260, 260, 520, C.ink); text("JUNE 2007", 750, 830, { px: 26, f: "mono", weight: 700, color: C.red, align: "center" });
  text("one touchscreen, one maker", 750, 866, { px: 26, f: "mono", color: C.dim, align: "center" });
  const c = fadeIn(t, d * p.androidAt, 0.6); ctx.globalAlpha = c; const xs = [1080, 1250, 1420, 1590];
  xs.forEach((x, i) => { const ci = fadeIn(t, d * p.androidAt + i * 0.25, 0.4); ctx.globalAlpha = c * ci; phoneSlab(x, 330 + (i % 2) * 30, 140, 300, [C.bone, C.steel, C.bone, C.steel][i]); });
  ctx.globalAlpha = c; line([[1080, 700], [1730, 700]], C.red, 3); text("2008: FREE, OPEN-SOURCE SOFTWARE", 1405, 750, { px: 26, f: "mono", weight: 700, color: C.red, align: "center" });
  text("for any phone maker to install", 1405, 786, { px: 26, f: "mono", color: C.dim, align: "center" });
  ctx.globalAlpha = 1; src("Apple 10-K for 2007 ('in June 2007 began shipping iPhone'); Google 10-K for 2008 (Android: 'free, open-source mobile software platform').", 170, 975, fadeIn(t, 1));
};

/* the jump: off the burning platform (Symbian) to Windows Phone, licensed from Microsoft */
S.jump = (t, d, p) => {
  const a = fadeIn(t, 0.1, 0.6), j = ease(prog(t, d * p.jumpAt, d * p.jumpAt + 1.2)); ctx.globalAlpha = a;
  const px = 200, py = 560; rect(px, py, 560, 40, C.bg2, 2, C.bone, 3); for (const lx of [240, 480, 720]) line([[lx, py + 40], [lx - 30, 900], [lx + 30, 900]], C.bone, 3);
  text("SYMBIAN", px + 280, py + 30, { px: 26, f: "mono", weight: 700, color: C.ink, align: "center" });
  for (let i = 0; i < 7; i++) { const fx = px + 40 + i * 80, h = 60 + 40 * Math.abs(Math.sin(t * 3 + i * 1.7)); ctx.fillStyle = C.red; ctx.globalAlpha = a * 0.85;
    ctx.beginPath(); ctx.moveTo(fx - 26, py); ctx.lineTo(fx, py - h); ctx.lineTo(fx + 26, py); ctx.closePath(); ctx.fill(); }
  ctx.globalAlpha = a; const dx = lerp(px + 520, 1180, j), dy = lerp(py - 40, 470, j) - Math.sin(j * Math.PI) * 160; ctx.beginPath(); ctx.arc(dx, dy, 18, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
  if (j > 0) line([[px + 520, py - 40], [lerp(px + 520, dx, 0.5), Math.min(py - 40, dy) - 60], [dx, dy]], C.faint, 2, [8, 8]);
  const b = fadeIn(t, d * p.jumpAt + 0.6, 0.6); ctx.globalAlpha = b; card(1160, 380, 600, 200, "11 february 2011"); text("Windows Phone", 1190, 470, { px: 56, f: "head" });
  text("primary smartphone platform, licensed from Microsoft", 1190, 512, { px: 22, f: "mono", color: C.dim, maxW: 550 });
  const c = fadeIn(t, d * p.cardAt, 0.6); ctx.globalAlpha = c; card(1160, 650, 600, 170, "during the transition", true); text(`~${p.more} million`, 1190, 740, { px: 56, f: "head", color: C.red });
  text("more Symbian phones still expected", 1190, 782, { px: 24, f: "mono", color: C.dim });
  ctx.globalAlpha = 1; src("Nokia 20-F for 2010 (Microsoft partnership, 11 Feb 2011) and 20-F for 2011 ('approximately 150 million more Symbian devices').", 170, 975, fadeIn(t, 1));
};

/* the deal: 3.79 + 1.65 = 5.44, against the 2012 low of the whole company */
S.deal = (t, d, p) => {
  const DL = ND().deal, base = 820, top = 300, max = 6.5, Hh = (v) => (base - top) * v / max, bx = 640, bw = 320;
  ctx.globalAlpha = fadeIn(t, 0.1); text("2 SEPTEMBER 2013 · WHAT MICROSOFT AGREED TO PAY", 170, 175, { px: 42, f: "head" }); line([[300, base], [1620, base]], C.faint, 3);
  const g1 = ease(prog(t, d * p.ats[0], d * p.ats[0] + 0.8)), g2 = ease(prog(t, d * p.ats[1], d * p.ats[1] + 0.8)), g3 = fadeIn(t, d * p.ats[2], 0.6);
  if (g1 > 0) { ctx.globalAlpha = 1; rect(bx, base - Hh(DL["D&S business"] * g1), bw, Hh(DL["D&S business"] * g1), C.red, 0); ctx.globalAlpha = prog(g1, 0.6, 1);
    text(`€${DL["D&S business"].toFixed(2)}bn`, bx - 24, base - Hh(DL["D&S business"] / 2), { px: 48, f: "head", align: "right", color: C.red }); text("the Devices & Services business", bx - 24, base - Hh(DL["D&S business"] / 2) + 34, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  if (g2 > 0) { ctx.globalAlpha = 1; const y0 = base - Hh(DL["D&S business"]); rect(bx, y0 - Hh(DL["patent licence"] * g2), bw, Hh(DL["patent licence"] * g2), C.bone, 0); ctx.globalAlpha = prog(g2, 0.6, 1);
    text(`€${DL["patent licence"].toFixed(2)}bn`, bx - 24, y0 - Hh(DL["patent licence"] / 2), { px: 48, f: "head", align: "right" }); text("a 10-year licence to Nokia's patents", bx - 24, y0 - Hh(DL["patent licence"] / 2) + 34, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  if (g3 > 0) { ctx.globalAlpha = g3; text(`€${DL.total.toFixed(2)}bn in cash`, bx + bw / 2, base - Hh(DL.total) - 24, { px: 56, f: "head", align: "center" }); }
  const g4 = fadeIn(t, d * p.ats[3], 0.6); if (g4 > 0) { ctx.globalAlpha = g4; const y = base - Hh(p.low); line([[bx - 40, y], [1620, y]], C.ink, 3, [12, 8]);
    text(`~€${p.low.toFixed(1)}bn: all of Nokia, Q3 2012 low`, 1620, y + 44, { px: 32, f: "head", color: C.ink, align: "right" }); text("our estimate, networks included", 1620, y + 78, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  ctx.globalAlpha = 1; src("Microsoft and Nokia joint press release, 2 September 2013 (Microsoft 8-K exhibit 99.1). Market value: Nokia 20-F, our estimate.", 170, 975, fadeIn(t, 1));
};

/* the split: what went to Microsoft, what stayed with Nokia */
S.split = (t, d, p) => {
  const keep = p.mode === "stays", a = fadeIn(t, 0.1, 0.6), o = keep ? fadeIn(t, d * p.outAt, 0.6) : 0;
  ctx.globalAlpha = a; rect(760, 190, 400, 100, C.paper, 3); text("NOKIA, 2013", 960, 254, { px: 36, f: "mono", weight: 700, color: C.paperInk, align: "center" });
  ctx.globalAlpha = a * (keep ? 0.35 : 1); arrow(900, 300, 560, 390, C.red, 4); card(170, 400, 760, 500, "to microsoft", true);
  ["the smartphones (Lumia) and basic phones (Asha)", "the design team", "the factories", "sales and marketing", "about 32,000 people", "a licence to use the Nokia name on basic phones"]
    .forEach((x, i) => { ctx.globalAlpha = a * (keep ? 0.35 : fadeIn(t, d * (p.at || 0.05) + i * d * 0.09, 0.4)); text("· " + x, 200, 480 + i * 58, { px: 32, f: "body", maxW: 700 }); });
  ctx.globalAlpha = a * (keep ? 0.35 : fadeIn(t, d * (p.footAt || 0.7), 0.5)); text(`€${p.sales}bn of 2012 sales: almost half`, 200, 870, { px: 28, f: "mono", color: C.red, maxW: 700 });
  if (keep) { ctx.globalAlpha = o; arrow(1020, 300, 1260, 390, C.bone, 4); card(990, 400, 760, 500, "stays with nokia");
    ["the Nokia brand", "its patents (licensed to Microsoft for 10 years)", "HERE, the mapping business", `the networks: Siemens' half bought for €${p.nsn}bn, Aug 2013`]
      .forEach((x, i) => { ctx.globalAlpha = o * fadeIn(t, d * p.outAt + i * d * 0.12, 0.4); text("· " + x, 1020, 480 + i * 70, { px: 32, f: i === 3 ? "head" : "body", maxW: 700 }); });
    ctx.globalAlpha = o * fadeIn(t, d * p.elopAt, 0.5); text("Elop: from chief executive to head of the phones being sold", 1020, 870, { px: 24, f: "mono", color: C.dim, maxW: 700 }); }
  ctx.globalAlpha = 1; src("Microsoft and Nokia joint press release, 2 Sep 2013; Nokia 20-F for 2013 (Nokia Siemens Networks).", 170, 975, fadeIn(t, 1));
};

/* Microsoft's own books: the $9.5bn purchase price and what it contains */
S.msbooks = (t, d, p) => {
  const DL = ND().deal, base = 840, top = 300, max = 10.5, Hh = (v) => (base - top) * v / max, bx = 640, bw = 320, tot = DL["Microsoft purchase price"];
  ctx.globalAlpha = fadeIn(t, 0.1); text("IN MICROSOFT'S ACCOUNTS (US DOLLARS)", 170, 175, { px: 42, f: "head" }); line([[300, base], [1620, base]], C.faint, 3);
  const g = ease(prog(t, d * p.ats[0], d * p.ats[0] + 1)); if (g > 0) { ctx.globalAlpha = 1; rect(bx, base - Hh(tot * g), bw, Hh(tot * g), C.bone, 2); ctx.globalAlpha = prog(g, 0.6, 1);
    text(`$${tot.toFixed(1)}bn`, bx + bw / 2, base - Hh(tot) - 24, { px: 60, f: "head", align: "center" }); text("total purchase price, recorded at closing", bx + bw / 2, base + 46, { px: 26, f: "mono", color: C.dim, align: "center" }); }
  const c1 = fadeIn(t, d * p.ats[1], 0.6); if (c1 > 0) { ctx.globalAlpha = c1; const h = Hh(DL["Microsoft cash acquired"]); hatch(bx, base - h, bw, h, "rgba(14,15,17,0.8)");
    line([[bx + bw + 10, base - h], [bx + bw + 30, base - h], [bx + bw + 30, base], [bx + bw + 10, base]], C.ink, 3);
    text(`$${DL["Microsoft cash acquired"].toFixed(1)}bn: cash that came with the business`, bx + bw + 50, base - h / 2 + 8, { px: 30, f: "head", maxW: 760 }); }
  const c2 = fadeIn(t, d * p.ats[2], 0.6); if (c2 > 0) { ctx.globalAlpha = c2; const y = base - Hh(tot); line([[bx + bw + 10, y], [bx + bw + 30, y], [bx + bw + 30, y + Hh(2.1)], [bx + bw + 10, y + Hh(2.1)]], C.red, 3);
    text("$2.1bn: convertible notes Microsoft had lent Nokia,", bx + bw + 50, y + Hh(2.1) / 2, { px: 30, f: "head", color: C.red, maxW: 760 }); text("settled as part of the price (non-cash)", bx + bw + 50, y + Hh(2.1) / 2 + 34, { px: 24, f: "mono", color: C.dim }); }
  ctx.globalAlpha = 1; src("Microsoft 10-K for fiscal 2014, note 9 (business combinations): total purchase price $9,465 million.", 170, 975, fadeIn(t, 1));
};

/* Nokia today: 2025 net sales by business group */
S.today = (t, d, p) => {
  const T = ND().today, parts = [["Network Infrastructure", T["Network Infrastructure 2025"], C.bone], ["Mobile Networks", T["Mobile Networks 2025"], C.steel],
    ["Cloud and Network Services", T["Cloud and Network Services 2025"], "#8d8a80"], ["Nokia Technologies (licensing)", T["Nokia Technologies 2025"], C.red]];
  const x = 170, y = 380, w = W - 340, h = 140, tot = parts.reduce((s, q) => s + q[1], 0);
  ctx.globalAlpha = fadeIn(t, 0.1); text("NOKIA IN 2025: NET SALES BY BUSINESS", x, 200, { px: 44, f: "head" });
  text(`€${T["net sales 2025"].toFixed(1)}bn`, x, 300, { px: 80, f: "head" }); text("net sales in 2025", x + 330, 296, { px: 24, f: "mono", color: C.dim });
  let cx = x; parts.forEach(([lab, v, col], i) => { const g = ease(prog(t, d * p.at + i * 0.45, d * p.at + i * 0.45 + 0.8)), ww = w * v / tot; if (g > 0) { ctx.globalAlpha = 1; rect(cx, y, ww * g, h, col, 0); }
    ctx.globalAlpha = prog(g, 0.5, 1); const ly = 620 + i * 70; rect(x, ly - 30, 34, 34, col, 2); text(lab, x + 56, ly, { px: 38, f: "head" }); text(`€${v.toFixed(1)}bn`, x + 760, ly, { px: 38, f: "head", color: i === 3 ? C.red : C.ink, align: "right" }); cx += ww; });
  const c = fadeIn(t, d * p.alAt, 0.6); ctx.globalAlpha = c; card(1060, 600, 690, 230, "how it got here"); text("Aug 2013: Siemens' half of NSN", 1090, 690, { px: 34, f: "head" });
  text("Jan 2016: Alcatel Lucent", 1090, 746, { px: 34, f: "head" }); text("Nokia 20-F for 2013 and 2016", 1090, 800, { px: 22, f: "mono", color: C.dim });
  ctx.globalAlpha = 1; src("Nokia 20-F for 2025 (filed 5 March 2026): group net sales EUR 19,889 million; business group net sales as reported.", 170, 975, fadeIn(t, 1));
};
