/* Where They Fell, wf06 (WeWork): episode scenes, loaded after the channel engine (wherefell/engine/engine.js) by render.py.
   Uses the engine's primitives (text, rect, line, arrow, card, paperCard, stamp, src, fadeIn, ease, prog, lerp, measure, C)
   and adds scenes to S. Everything is drawn: no logos, no product photos, no portraits, no trade dress. The office floor,
   the building and the people are generic diagrams in the channel's palette.
   Every number comes from EP.data (data.json <- data.csv) or from the storyboard params, which make_storyboard.py fills from data.json.
   As wf04, this file replaces the engine's year ruler (1984-2027) with one for this story (2008-2027); the rest of renderAt is
   the engine's, unchanged. */
"use strict";
const WD = () => EP.data;
const usd = (v) => v >= 1 ? `$${v >= 10 ? v.toFixed(1) : v.toFixed(2)}bn` : `$${(v * 1000).toFixed(0)}m`;   // v in USD billion
const usdM = (m) => m >= 1000 ? `$${(m / 1000).toFixed(m >= 10000 ? 0 : 1)}bn` : `$${m.toFixed(m < 100 ? 1 : 0)}m`;  // m in USD million
const KY0 = 2008, KY1 = 2027;
/* the engine's src() caps width at 1780 px whatever x is, so a long source line starting at x=170 ran off the right edge
   (QC of the first build: b02, b05, b08-b10, b15, b20, b22, b30, b31). Same look; width now measured from x. */
function src(s, x, y, a = 1, align = "left") { ctx.globalAlpha = a; text(s, x, y, { px: 24, f: "mono", color: C.dim, align, maxW: align === "left" ? W - 60 - x : align === "right" ? x - 60 : W - 120 }); ctx.globalAlpha = 1; }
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
/* a generic open-plan floor seen from above: a glass outline, rows of desks with chairs, two glass meeting rooms */
function officeFloor(x, y, w, h, col, fill = 1) {
  rect(x, y, w, h, C.bg2, 6, col, 3);
  const mw = w * 0.22; for (const k of [0, 1]) { const my = y + 16 + k * (h / 2 - 8), mh = h / 2 - 24; rect(x + w - mw - 16, my, mw, mh, "rgba(207,200,184,0.06)", 4, col, 2);
    rect(x + w - mw * 0.78 - 16, my + mh * 0.32, mw * 0.56, mh * 0.36, null, 3, col, 1.5); }
  const cols = 5, rows = 4, dx = (w - mw - 60) / cols, dy = (h - 40) / rows; let n = 0, tot = Math.round(cols * rows * fill);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (n++ >= tot) continue; const xx = x + 24 + c * dx, yy = y + 24 + r * dy;
    rect(xx, yy, dx * 0.72, dy * 0.38, null, 2, col, 2); ctx.beginPath(); ctx.arc(xx + dx * 0.36, yy + dy * 0.62, Math.min(dx, dy) * 0.1, 0, 7); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); }
}
function building(x, y, w, h, col) {             // a generic office tower, front view
  rect(x, y, w, h, C.bg2, 2, col, 3); const cols = 4, rows = Math.floor(h / 60);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) rect(x + 22 + c * (w - 44) / cols, y + 24 + r * (h - 80) / rows, (w - 44) / cols - 14, (h - 80) / rows - 18, null, 1, col, 1.5);
  rect(x + w / 2 - 30, y + h - 52, 60, 52, null, 1, col, 2);
}
function person(x, y, s, col) { ctx.beginPath(); ctx.arc(x, y - s * 0.55, s * 0.22, 0, 7); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y + s * 0.15, s * 0.36, Math.PI, 0); ctx.stroke(); }
function crack(pts, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; line(pts, C.red, 6); ctx.restore(); }

/* generic bars (as wf03/wf04): p.bars = [{v, txt, label, sub, hot}], p.max, p.head, p.foot, p.ats */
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
  ctx.globalAlpha = 1; if (p.stamp) stamp(p.stamp[0], p.stamp[1], p.stamp[2], fadeIn(t, d * p.stamp[3], 0.4), -0.05, 38);
  if (p.foot) src(p.foot, 170, 975, fadeIn(t, 1));
};

/* cold open: a glass office floor; $47bn (Jan 2019), then ~$45m (Nov 2023) as a crack runs through the floor */
S.coldopen = (t, d, p) => {
  const a = fadeIn(t, 0.05, 0.6); ctx.globalAlpha = a; officeFloor(1040, 230, 700, 520, C.ink);
  text("A GENERIC FLEXIBLE OFFICE FLOOR", 1390, 800, { px: 22, f: "mono", weight: 700, color: C.dim, align: "center" });
  ctx.globalAlpha = fadeIn(t, d * 0.35, 0.5); text("JANUARY 2019", 170, 300, { px: 30, f: "mono", weight: 700, color: C.dim });
  text(p.hi, 166, 430, { px: 150, f: "head", color: C.ink }); text("valuation in a SoftBank deal, as reported", 172, 478, { px: 26, f: "mono", color: C.dim });
  const b = fadeIn(t, d * 0.62, 0.5); ctx.globalAlpha = b; text("3 NOVEMBER 2023", 170, 600, { px: 30, f: "mono", weight: 700, color: C.dim });
  text(p.lo, 166, 730, { px: 150, f: "head", color: C.red }); text("stock market value, last close before bankruptcy", 172, 778, { px: 26, f: "mono", color: C.dim });
  ctx.globalAlpha = 1; const c = ease(prog(t, d * 0.62, d * 0.62 + 0.9)), pts = [[1250, 230], [1215, 360], [1290, 470], [1240, 600], [1320, 750]];
  crack(pts.slice(0, Math.max(2, Math.ceil(pts.length * c))), c);
};

/* teaser: the filing's rent vs committed revenue, then the two value bars */
S.teaser = (t, d, p) => {
  const F = WD().fact, sw = d * p.barsAt, A = 1 - ease(prog(t, sw - 0.4, sw + 0.2)), B = ease(prog(t, sw, sw + 0.6));
  if (A > 0) { const a1 = fadeIn(t, d * p.rentAt, 0.5), a2 = fadeIn(t, d * p.backAt, 0.5), x = 170, wmax = 1300, k = wmax / F.lease_obligations_bn;
    ctx.globalAlpha = A * fadeIn(t, 0.1); text("WEWORK'S OWN FILING, 30 JUNE 2019", x, 175, { px: 42, f: "head" });
    ctx.globalAlpha = A * a1; text("future rent it had signed up to pay", x, 300, { px: 30, f: "mono", color: C.dim });
    rect(x, 320, k * F.lease_obligations_bn * ease(prog(t, d * p.rentAt, d * p.rentAt + 1.2)), 110, C.bone, 2); text(`$${F.lease_obligations_bn}bn`, x + wmax + 20, 400, { px: 64, f: "head" });
    text(`leases in the US: about ${F.lease_term_years} years on average`, x, 470, { px: 26, f: "mono", color: C.dim });
    ctx.globalAlpha = A * a2; text("revenue its members had committed to", x, 590, { px: 30, f: "mono", color: C.dim });
    rect(x, 610, k * F.backlog_bn * ease(prog(t, d * p.backAt, d * p.backAt + 0.8)), 110, C.red, 2); text(`$${F.backlog_bn.toFixed(1)}bn`, x + k * F.backlog_bn + 20, 690, { px: 64, f: "head", color: C.red });
    src("The We Company, Form S-1 (14 Aug 2019): future undiscounted minimum lease payments; committed revenue backlog. As quoted by CNBC and Business Insider.", 170, 975, A * a1); }
  if (B > 0) { ctx.globalAlpha = B; const F2 = WD().fact, base = 820, top = 270, max = 50, x = [700, 1220],
      vals = [[F2.val_jan2019_bn, "January 2019: SoftBank deal", "private valuation, as reported", C.bone, `$${F2.val_jan2019_bn}bn`], [F2.mv_nov3_2023_m / 1000, "3 Nov 2023: last close", "stock market value, as reported", C.red, `~$${Math.round(F2.mv_nov3_2023_m)}m`]];
    text("THE PRICE PUT ON WEWORK", 170, 170, { px: 42, f: "head" }); line([[300, base], [1620, base]], C.faint, 3);
    vals.forEach(([v, l, s2, col, lab], i) => { const g = ease(prog(t, sw + 0.2 + i * 1.4, sw + 1.2 + i * 1.4)); if (g <= 0) return; const h = Math.max(4, (base - top) * v / max * g);
      ctx.globalAlpha = B; rect(x[i] - 140, base - h, 280, h, col, 2); ctx.globalAlpha = B * prog(g, 0.6, 1);
      text(lab, x[i], base - h - 24, { px: 64, f: "head", align: "center", color: i ? C.red : C.ink }); text(l, x[i], base + 50, { px: 30, f: "head", align: "center" });
      text(s2, x[i], base + 86, { px: 22, f: "mono", align: "center", color: C.dim }); });
    src("$47bn: Reuters (7 Jan 2019), Fortune, CNBC. ~$45m: Forbes ($44.5m), CNBC, Axios; our check 84 cents x 52.8m shares = $44.3m.", 170, 975, B); }
  ctx.globalAlpha = 1;
};

/* the model: landlord's building -> WeWork's floor -> members; long lease in, short memberships out */
S.model = (t, d, p) => {
  const A = (i) => fadeIn(t, d * p.ats[i], 0.6);
  ctx.globalAlpha = fadeIn(t, 0.1); text("THE BUSINESS, DRAWN", 170, 175, { px: 44, f: "head" }); text("New York, 2010", 172, 222, { px: 26, f: "mono", color: C.dim });
  ctx.globalAlpha = A(0); building(200, 300, 300, 520, C.bone); text("LANDLORD", 350, 870, { px: 30, f: "mono", weight: 700, align: "center", color: C.dim });
  ctx.globalAlpha = A(1); arrow(520, 560, 700, 560, C.red, 5); text("long lease", 610, 530, { px: 26, f: "mono", weight: 700, color: C.red, align: "center" });
  officeFloor(720, 380, 520, 360, C.ink, ease(prog(t, d * p.ats[1], d * p.ats[1] + 2))); text("WEWORK", 980, 790, { px: 30, f: "mono", weight: 700, align: "center", color: C.ink });
  text("desks and meeting rooms", 980, 828, { px: 24, f: "mono", align: "center", color: C.dim });
  ctx.globalAlpha = A(2); arrow(1260, 560, 1420, 560, C.bone, 5); text("short memberships", 1340, 530, { px: 26, f: "mono", weight: 700, color: C.bone, align: "center" });
  const who = [["freelancers", 0], ["startups", 1], ["big companies", 2]];
  who.forEach(([lab, i]) => { const ai = fadeIn(t, d * p.ats[2] + i * 0.5, 0.4); ctx.globalAlpha = ai; const yy = 400 + i * 150; for (let k = 0; k < (i === 2 ? 4 : i + 1); k++) person(1470 + k * 46, yy, 60, C.ink);
    text(lab, 1470, yy + 62, { px: 26, f: "mono", color: C.dim }); });
  ctx.globalAlpha = 1; src("WeWork (founded 2010, first location in New York); co-founders as reported by CNBC. A generic diagram, not a real building.", 170, 975, fadeIn(t, 1));
};

/* the main chart: revenue (up) and net loss (down), 2016-2022, from data.csv; dashed = that year's revenue mirrored */
S.wchart = (t, d, p) => {
  const R = WD().years, y0 = 2016, y1 = 2022, n = y1 - y0 + 1, x0 = 360, x1 = 1640, slot = (x1 - x0) / n, X = (y) => x0 + slot * (y - y0 + 0.5), Z = 500, K = 66, bw = slot * 0.5;
  ctx.globalAlpha = fadeIn(t, 0.1); text("WEWORK, YEAR BY YEAR: REVENUE AND NET LOSS", 170, 170, { px: 40, f: "head", maxW: 1580 });
  text("REVENUE UP · NET LOSS DOWN (RED) · US$ BN", 172, 222, { px: 22, f: "mono", weight: 700, color: C.dim });
  for (const g of [-4, -3, -2, -1, 1, 2, 3]) { line([[x0, Z - g * K], [x1, Z - g * K]], C.line, 1.5); text(`${g < 0 ? "−" : ""}$${Math.abs(g)}bn`, x0 - 14, Z - g * K + 8, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  line([[x0, Z], [x1, Z]], C.faint, 3); ctx.globalAlpha = 1;
  const show = R.filter((r) => r.y <= p.to), nNew = show.filter((r) => r.y > (p.from || 0)).length, step = (d * (p.gspan || 0.3)) / Math.max(1, nNew);
  let k = 0; const G = {};
  show.forEach((r) => { const old = r.y <= (p.from || 0), at = old ? -1 : d * (p.gat || 0.05) + (k++) * step, g = old ? 1 : ease(prog(t, at, at + 0.7)); G[r.y] = g; if (g <= 0) return;
    const cx = X(r.y), hot = (p.hl || []).includes(r.y);
    rect(cx - bw / 2, Z - r.rev * K * g, bw, r.rev * K * g, hot ? C.bone : "rgba(207,200,184,0.7)", 1);
    if (p.loss) { const la = p.lossAts ? d * p.lossAts[r.y - y0] : at + 0.3, gl = (old && !p.lossAts) ? 1 : ease(prog(t, la, la + 0.7));
      if (gl > 0) { rect(cx - bw / 2, Z, bw, -r.nl * K * gl, C.red, 1);
        if (p.mirror) { ctx.globalAlpha = fadeIn(t, d * p.mirror, 0.5); rect(cx - bw / 2 - 6, Z, bw + 12, r.rev * K, null, 1, C.bone, 2); ctx.globalAlpha = 1; } } }
    text(String(r.y), cx, 900, { px: 24, f: "mono", color: hot ? C.red : C.dim, align: "center" }); });
  (p.labels || []).forEach(([y, kind, at]) => { const r = R.find((z) => z.y === y), g = G[y] || 0; if (g < 0.7) return; const a = at != null ? fadeIn(t, d * at, 0.4) : prog(g, 0.7, 1); if (a <= 0) return; ctx.globalAlpha = a; const cx = X(y);
    if (kind === "rev") text(r.rev < 1 ? `$${Math.round(r.rev * 1000)}m` : `$${r.rev.toFixed(2)}bn`, cx, Z - r.rev * K - 14, { px: 28, f: "head", align: "center" });
    if (kind === "nl") text(-r.nl < 1 ? `−$${Math.round(-r.nl * 1000)}m` : `−$${(-r.nl).toFixed(-r.nl >= 2.5 ? 1 : 2)}bn`, cx, Z - r.nl * K + 32, { px: 28, f: "head", align: "center", color: C.red }); ctx.globalAlpha = 1; });
  if (p.mirror) { ctx.globalAlpha = fadeIn(t, d * p.mirror, 0.5); text("outline = that year's revenue, mirrored · red past the outline (▲): net loss bigger than revenue", W / 2, 942, { px: 22, f: "mono", color: C.bone, align: "center", maxW: 1500 });
    const L = WD().derived.loss_gt_rev_years; L.forEach((y) => text("▲", X(y), 866, { px: 22, f: "mono", color: C.red, align: "center" })); ctx.globalAlpha = 1; }
  if (p.card) { const a = fadeIn(t, d * p.cardAt, 0.6); if (a > 0) { const [cx0, cy0, cw] = p.cardBox || [1180, 290, 560]; ctx.globalAlpha = a; card(cx0, cy0, cw, 60 + p.card.length * 50, p.cardLabel || "", true);
    p.card.forEach((l, i) => text(l, cx0 + 30, cy0 + 70 + i * 50, { px: i ? 28 : 40, f: i ? "mono" : "head", color: i ? C.ink : C.red, maxW: cw - 60 })); ctx.globalAlpha = 1; } }
  src(p.src || "Consolidated figures: S-1 for 2016-18 (via Crunchbase News); WeWork Inc. filings for 2019-22, losses rounded as stated.", 170, 975, fadeIn(t, 0.8));
};

/* burn: what the 2018 net loss was per day and per membership (our arithmetic); a day-dial sweeps */
S.burn = (t, d, p) => {
  const D = WD().derived, a1 = fadeIn(t, d * p.dayAt, 0.5), a2 = fadeIn(t, d * p.memAt, 0.5);
  ctx.globalAlpha = fadeIn(t, 0.1); text("2018, OUR ARITHMETIC", 170, 175, { px: 44, f: "head" });
  ctx.globalAlpha = a1; text(`$${D.loss_per_day_2018_m.toFixed(1)}m`, 166, 450, { px: 190, f: "head", color: C.red }); text("net loss per day (2018 net loss ÷ 365)", 172, 505, { px: 28, f: "mono", color: C.dim });
  ctx.globalAlpha = a2; text(`≈ $${(Math.round(D.loss_per_member_2018 / 100) * 100).toLocaleString("en-US")}`, 166, 720, { px: 130, f: "head" }); text("per membership (401,000 at the end of 2018)", 172, 770, { px: 28, f: "mono", color: C.dim });
  const cx = 1440, cy = 520, r = 230, s = ease(prog(t, d * p.dayAt, d * p.dayAt + Math.min(4, d * 0.5)));
  ctx.globalAlpha = a1; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.strokeStyle = C.faint; ctx.lineWidth = 4; ctx.stroke();
  for (let h = 0; h < 24; h++) { const an = -Math.PI / 2 + h / 24 * Math.PI * 2; line([[cx + Math.cos(an) * (r - 16), cy + Math.sin(an) * (r - 16)], [cx + Math.cos(an) * r, cy + Math.sin(an) * r]], C.faint, 3); }
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r - 24, -Math.PI / 2, -Math.PI / 2 + s * Math.PI * 2); ctx.closePath(); ctx.fillStyle = C.redDim; ctx.fill();
  text("ONE DAY", cx, cy + 12, { px: 34, f: "mono", weight: 700, align: "center", color: C.ink });
  ctx.globalAlpha = 1; src("Net loss $1.93bn (S-1, 2018) ÷ 365; ÷ 401,000 memberships at 31 Dec 2018. A net loss, not cash spent.", 170, 975, fadeIn(t, 1));
};

/* the leases: $47.2bn of future rent vs $4.0bn of committed revenue; 11.8 : 1; ~26 years of 2018 revenue */
S.leases = (t, d, p) => {
  const F = WD().fact, D = WD().derived, x = 170, wmax = 1300, k = wmax / F.lease_obligations_bn, r18 = WD().years.find((z) => z.y === 2018).rev;
  const a1 = fadeIn(t, d * p.rentAt, 0.5), a2 = fadeIn(t, d * p.backAt, 0.5);
  ctx.globalAlpha = fadeIn(t, 0.1); text("THE LEASES · S-1, AS OF 30 JUNE 2019", x, 175, { px: 42, f: "head" });
  ctx.globalAlpha = a1; text("future rent it had signed up to pay (undiscounted)", x, 290, { px: 30, f: "mono", color: C.dim });
  rect(x, 310, k * F.lease_obligations_bn * ease(prog(t, d * p.rentAt, d * p.rentAt + 1.2)), 110, C.bone, 2); text(`$${F.lease_obligations_bn}bn`, x + wmax + 20, 390, { px: 64, f: "head" });
  ctx.globalAlpha = fadeIn(t, d * p.termAt, 0.5); text(`its US leases: about ${F.lease_term_years} years on average`, x, 460, { px: 28, f: "mono", color: C.ink });
  ctx.globalAlpha = a2; text("revenue its members had committed to (backlog)", x, 570, { px: 30, f: "mono", color: C.dim });
  rect(x, 590, k * F.backlog_bn * ease(prog(t, d * p.backAt, d * p.backAt + 0.8)), 110, C.red, 2); text(`$${F.backlog_bn.toFixed(1)}bn`, x + k * F.backlog_bn + 20, 670, { px: 64, f: "head", color: C.red });
  stamp(`${D.lease_to_backlog} : 1`, 1350, 660, fadeIn(t, d * p.ratioAt, 0.4), -0.05, 56);
  const ya = fadeIn(t, d * p.yearsAt, 0.5); if (ya > 0) { ctx.globalAlpha = ya; const n = Math.floor(F.lease_obligations_bn / r18), sl = k * r18, m = Math.floor(n * ease(prog(t, d * p.yearsAt, d * p.yearsAt + 2)));
    for (let i = 1; i <= m; i++) line([[x + i * sl, 314], [x + i * sl, 416]], C.bg, 3);
    text(`= about ${Math.round(D.lease_years_of_2018_rev)} years of its 2018 revenue ($${r18.toFixed(2)}bn a year)`, x, 800, { px: 40, f: "head" }); }
  ctx.globalAlpha = 1; src("The We Company, Form S-1 (14 Aug 2019), as quoted by CNBC and Business Insider. Ratios: our arithmetic.", 170, 975, fadeIn(t, 1));
};

/* the price ladder: every price put on WeWork, log scale, each labelled by kind */
S.ladder = (t, d, p) => {
  const L = WD().ladder.slice(0, p.n), bx = 680, dec = 245, lo = 10, Xv = (v) => bx + dec * Math.log10(v / lo);
  ctx.globalAlpha = fadeIn(t, 0.1); text("THE PRICE PUT ON WEWORK, US$", 170, 170, { px: 42, f: "head" });
  for (const [v, lab] of [[10, "$10m"], [100, "$100m"], [1000, "$1bn"], [10000, "$10bn"], [100000, "$100bn"]]) { line([[Xv(v), 235], [Xv(v), 860]], C.line, 1.5); text(lab, Xv(v), 225, { px: 20, f: "mono", color: C.dim, align: "center" }); }
  if (p.pre) for (const q of p.pre) { const a = fadeIn(t, d * q.at, 0.5) * (1 - prog(t, d * q.out, d * q.out + 0.5)); if (a <= 0) continue; ctx.globalAlpha = a;
    text(q.big, W / 2, 520, { px: 170, f: "head", color: C.ink, align: "center" }); text(q.small, W / 2, 600, { px: 34, f: "mono", color: C.dim, align: "center", maxW: 1300 }); ctx.globalAlpha = 1; }
  L.forEach((r, i) => { const old = i < (p.from || 0), at = old ? -1 : d * (p.ats ? p.ats[i - (p.from || 0)] : 0.1 + i * 0.12), g = old ? 1 : ease(prog(t, at, at + 0.8)); if (g <= 0) return; const y = 260 + i * 102;
    ctx.globalAlpha = old ? 1 : prog(g, 0, 0.4); text(r.d, 170, y + 32, { px: 28, f: "mono", weight: 700, color: r.hot ? C.red : C.ink }); text(r.kind, 170, y + 62, { px: 21, f: "mono", color: C.dim, maxW: 480 });
    ctx.globalAlpha = 1; const w = (Xv(r.v) - bx) * g; rect(bx, y + 6, w, 56, r.hot ? C.red : "rgba(207,200,184,0.75)", 2);
    ctx.globalAlpha = prog(g, 0.6, 1); text(usdM(r.v), bx + w + 18, y + 50, { px: 44, f: "head", color: r.hot ? C.red : C.ink }); });
  ctx.globalAlpha = 1; if (p.note) { const a = fadeIn(t, d * p.noteAt, 0.5); ctx.globalAlpha = a; text(p.note, W - 170, 912, { px: 28, f: "head", color: C.bone, align: "right", maxW: 1500 }); ctx.globalAlpha = 1; }
  src("Log scale: each gridline is ten times the last. Different kinds of number, each labelled; none adjusted for inflation. Sources in the description.", 170, 975, fadeIn(t, 1));
};

/* the filing itself, as a typed paper card */
S.doc = (t, d, p) => {
  const a = fadeIn(t, 0.1, 0.6), x = 520, y = 220; ctx.globalAlpha = a; paperCard(x, y + (1 - a) * 14, 880, 640);
  text("FORM S-1", x + 60, y + 100, { px: 64, f: "head", color: C.paperInk }); text("REGISTRATION STATEMENT UNDER THE SECURITIES ACT OF 1933", x + 62, y + 145, { px: 22, f: "mono", color: C.paperDim, maxW: 760 });
  text("The We Company", x + 60, y + 235, { px: 54, f: "head", color: C.paperInk }); text("filed 14 August 2019 · New York", x + 62, y + 280, { px: 26, f: "mono", color: C.paperDim });
  line([[x + 60, y + 320], [x + 820, y + 320]], C.paperDim, 2);
  p.items.forEach((s, i) => { const ai = fadeIn(t, d * p.itemsAt + i * 0.6, 0.4); ctx.globalAlpha = a * ai; text(`${String(i + 1).padStart(2, "0")}  ${s}`, x + 62, y + 385 + i * 56, { px: 32, f: "mono", weight: 700, color: i === p.hot ? C.red : C.paperInk }); });
  ctx.globalAlpha = 1; src("SEC EDGAR, CIK 1533523. Read here through copies and quotes (CNBC, Axios, Crunchbase News, Fortune); see the description.", 170, 975, fadeIn(t, 1));
};
