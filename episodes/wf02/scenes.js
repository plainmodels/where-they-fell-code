/* Where They Fell, wf02 (Yahoo): episode scenes, loaded after the channel engine (wherefell/engine/engine.js) by render.py.
   Uses the engine's primitives (text, rect, line, card, paperCard, stamp, src, fadeIn, ease, prog, lerp, C) and adds scenes to S.
   Everything is drawn: no logos, no product photos, no portraits. Every number comes from EP.data (data.json <- data.csv). */
"use strict";
const YD = () => EP.data;
const bn1 = (v) => `$${v.toFixed(1)}bn`;
const money = (v) => v >= 1 ? `$${v >= 10 ? v.toFixed(0) : v.toFixed(1)}bn` : `$${(v * 1000).toFixed(0)}m`;
function hatch(x, y, w, h, col, step = 12) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.strokeStyle = col; ctx.lineWidth = 2;
  for (let k = -h; k < w; k += step) { ctx.beginPath(); ctx.moveTo(x + k, y + h); ctx.lineTo(x + k + h, y); ctx.stroke(); } ctx.restore(); }
function pageFrame(x, y, w, h, col) {                 // a generic browser window: no logo, no real site
  rect(x, y, w, h, C.bg2, 8, col || C.bone, 2.5); rect(x, y, w, 46, "#202126", 8, null); line([[x, y + 46], [x + w, y + 46]], col || C.bone, 2);
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x + 26 + k * 24, y + 23, 7, 0, 7); ctx.strokeStyle = C.steel; ctx.lineWidth = 2; ctx.stroke(); }
  rect(x + 110, y + 11, w - 140, 24, C.bg, 12, C.faint, 1.5);
}
function person(x, y, s, col) { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - s * 0.55, s * 0.28, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y + s * 0.35, s * 0.5, Math.PI, 0); ctx.stroke(); }

/* market value bars, generic: p.bars = [{v, txt, label, sub, hot}], p.max */
S.valuebars = (t, d, p) => {
  const rows = p.bars, n = rows.length, max = p.max || 130, base = 820, top = 270, x0 = 380, x1 = W - 380, bw = Math.min(260, (x1 - x0) / n * 0.55);
  ctx.globalAlpha = fadeIn(t, 0.1); text((p.head || "What the stock market said it was worth").toUpperCase(), 170, 170, { px: 42, f: "head" }); line([[x0 - 80, base], [x1 + 80, base]], C.faint, 3);
  rows.forEach((r, i) => { const at = p.ats ? d * p.ats[i] : 0.4 + i * d * 0.2, g = ease(prog(t, at, at + 1.0)); if (g <= 0) return;
    const cx = x0 + (x1 - x0) * (i + 0.5) / n, h = Math.max(5, (base - top) * r.v / max * g);
    ctx.globalAlpha = 1; rect(cx - bw / 2, base - h, bw, h, r.hot ? C.red : C.bone, 2); ctx.globalAlpha = prog(g, 0.6, 1);
    text(r.txt, cx, base - h - 22, { px: 64, f: "head", align: "center", color: r.hot ? C.red : C.ink });
    text(r.label, cx, base + 50, { px: 32, f: "head", align: "center" }); text(r.sub || "", cx, base + 88, { px: 22, f: "mono", align: "center", color: C.dim, maxW: (x1 - x0) / n + 60 }); });
  ctx.globalAlpha = 1; if (p.foot) src(p.foot, 170, 975, fadeIn(t, 1));
};

/* cold open: a generic web directory page builds; $127bn, then $4.8bn; the company's name plate is struck and retyped */
S.coldopen = (t, d, p) => {
  const a = fadeIn(t, 0.05, 0.6), px = 1010, py = 190, pw = 760, ph = 620; ctx.globalAlpha = a; pageFrame(px, py, pw, ph);
  rect(px + 40, py + 80, pw - 200, 48, C.bg, 4, C.bone, 2); rect(px + pw - 150, py + 80, 110, 48, C.bone, 4); text("search", px + pw - 95, py + 113, { px: 22, f: "mono", weight: 700, color: C.bg, align: "center" });
  const cats = ["Arts and Humanities", "Business and Economy", "Computers and Internet", "Education", "Entertainment", "Government", "Health",
                "News and Media", "Recreation and Sports", "Reference", "Regional", "Science", "Social Science", "Society and Culture"];
  cats.forEach((c, i) => { const ai = fadeIn(t, 0.2 + i * 0.12, 0.3); if (ai <= 0) return; ctx.globalAlpha = a * ai * (1 - 0.6 * ease(prog(t, d * 0.55, d * 0.8)));
    const col = i % 2, row = Math.floor(i / 2); text(c, px + 50 + col * 350, py + 190 + row * 58, { px: 28, f: "body", weight: 700, color: C.bone, maxW: 320 });
    line([[px + 50 + col * 350, py + 198 + row * 58], [px + 50 + col * 350 + measure(c, 28, "body", 700), py + 198 + row * 58]], C.faint, 2); });
  ctx.globalAlpha = fadeIn(t, d * 0.18, 0.5); text("JANUARY 2000", 170, 300, { px: 30, f: "mono", weight: 700, color: C.dim });
  text(`${p.hi}`, 166, 430, { px: 150, f: "head", color: C.ink }); text("stock-market value, our estimate", 172, 478, { px: 26, f: "mono", color: C.dim });
  ctx.globalAlpha = fadeIn(t, d * 0.45, 0.5); text("JUNE 2017", 170, 590, { px: 30, f: "mono", weight: 700, color: C.dim });
  text(`${p.lo}`, 166, 720, { px: 150, f: "head", color: C.red }); text("the web business, sold to Verizon", 172, 768, { px: 26, f: "mono", color: C.dim });
  const s = ease(prog(t, d * 0.66, d * 0.76)), r = ease(prog(t, d * 0.76, d * 0.86)); ctx.globalAlpha = a;
  rect(px, py + ph + 40, pw, 84, C.paper, 2); const nm = r > 0.5 ? "ALTABA INC." : "YAHOO! INC.";
  ctx.globalAlpha = a * (r > 0 ? Math.abs(r - 0.5) * 2 : 1); text(nm, px + pw / 2, py + ph + 98, { px: 46, f: "mono", weight: 700, color: C.paperInk, align: "center" });
  ctx.globalAlpha = a; if (s > 0 && r < 0.5) line([[px + 150, py + ph + 84], [px + 150 + (pw - 300) * s, py + ph + 84]], C.red, 6);
  ctx.globalAlpha = 1;
};

/* teaser: the payoff first (stakes vs the whole company, end 2015), then the headline bars */
S.teaser = (t, d, p) => {
  const DD = YD(), q = DD.q4_2015, st = DD.derived.stakes2015_bn, sw = d * p.barsAt, A = 1 - ease(prog(t, sw - 0.4, sw + 0.2)), B = ease(prog(t, sw, sw + 0.6));
  if (A > 0) { ctx.globalAlpha = A * fadeIn(t, 0.05, 0.5); text("END OF 2015", 170, 170, { px: 34, f: "mono", weight: 700, color: C.red });
    const base = 820, top = 300, max = 45, Hh = (v) => (base - top) * v / max; line([[300, base], [1620, base]], C.faint, 3);
    const g1 = ease(prog(t, 0.3, 1.3)), g2 = ease(prog(t, 0.9, 1.9));
    rect(560, base - Hh(st) * g1, 280, Hh(st) * g1, C.red, 2); text(`$${st.toFixed(1)}bn`, 700, base - Hh(st) * g1 - 24, { px: 60, f: "head", align: "center", color: C.red });
    text("Yahoo's stakes in two Asian companies", 700, base + 50, { px: 30, f: "head", align: "center" }); text("Alibaba + Yahoo Japan, on paper", 700, base + 86, { px: 22, f: "mono", align: "center", color: C.dim });
    ctx.globalAlpha = A * prog(g2, 0, 0.3); const yh = base - Hh(q.high) * g2, yl = base - Hh(q.low) * g2;
    rect(1080, yh, 280, yl - yh, null, 2, C.bone, 3); hatch(1080, yh, 280, yl - yh, "rgba(207,200,184,0.35)"); rect(1080, yl, 280, base - yl, "rgba(207,200,184,0.12)", 0);
    text(`$${q.low.toFixed(0)}-${q.high.toFixed(0)}bn`, 1220, yh - 24, { px: 60, f: "head", align: "center" });
    text("all of Yahoo, at market prices", 1220, base + 50, { px: 30, f: "head", align: "center" }); text("Oct-Dec 2015, our estimate", 1220, base + 86, { px: 22, f: "mono", align: "center", color: C.dim }); }
  if (B > 0) { ctx.globalAlpha = B; const base = 820, top = 270, max = 130, x = [700, 1220], vals = [[DD.derived.peak_bn, "Jan 2000: peak market value", "our estimate", C.bone], [DD.deal["Verizon at closing"], "Jun 2017: the web business", "paid by Verizon", C.red]];
    text("WHAT IT WAS WORTH, AND WHAT IT SOLD FOR", 170, 170, { px: 42, f: "head" }); line([[300, base], [1620, base]], C.faint, 3);
    vals.forEach(([v, l, s2, col], i) => { const g = ease(prog(t, sw + 0.2 + i * 1.2, sw + 1.2 + i * 1.2)); if (g <= 0) return; const h = Math.max(5, (base - top) * v / max * g);
      ctx.globalAlpha = B; rect(x[i] - 140, base - h, 280, h, col, 2); ctx.globalAlpha = B * prog(g, 0.6, 1);
      text(money(v), x[i], base - h - 24, { px: 64, f: "head", align: "center", color: i ? C.red : C.ink }); text(l, x[i], base + 50, { px: 30, f: "head", align: "center" });
      text(s2, x[i], base + 86, { px: 22, f: "mono", align: "center", color: C.dim }); });
    ctx.globalAlpha = B; src("Market value: highest closing price x shares (10-K). Sale: total consideration recorded by Verizon (10-Q, 2017).", 170, 975, B); }
  ctx.globalAlpha = 1;
};

/* the hand-built directory: a subject tree; a reviewer files a new site into a branch */
S.directory = (t, d, p) => {
  const a = fadeIn(t, 0.1, 0.6); ctx.globalAlpha = a; card(150, 200, 520, 680, "the directory, 1996");
  const cats = ["Arts and Humanities", "Business and Economy", "Computers and Internet", "Education", "Entertainment", "Government", "Health",
                "News and Media", "Recreation and Sports", "Reference", "Regional", "Science", "Social Science", "Society and Culture"];
  cats.forEach((c, i) => { const ai = fadeIn(t, 0.3 + i * 0.1, 0.3); ctx.globalAlpha = a * ai; text(c, 190, 268 + i * 43, { px: 28, f: "body", weight: i === 2 ? 700 : 400, color: i === 2 ? C.red : C.ink }); });
  // the tree, branching from the highlighted category
  const tx = 760, ty = 361, b = ease(prog(t, d * 0.15, d * 0.4)); ctx.globalAlpha = a;
  line([[680, ty], [680 + (tx - 680) * b, ty]], C.red, 3);
  const subs = [[930, 280], [930, 470], [930, 660]];
  if (b > 0.9) { rect(tx, ty - 40, 140, 80, C.bg2, 3, C.red, 2); text("category", tx + 70, ty + 8, { px: 22, f: "mono", align: "center", color: C.red });
    subs.forEach(([sx, sy], i) => { const si = fadeIn(t, d * 0.3 + i * 0.25, 0.4); if (si <= 0) return; ctx.globalAlpha = a * si; line([[tx + 140, ty], [sx, sy]], C.faint, 2);
      rect(sx, sy - 34, 200, 68, C.bg2, 3, C.bone, 2); text("subcategory", sx + 100, sy + 8, { px: 22, f: "mono", align: "center" });
      for (let k = 0; k < 3; k++) { line([[sx + 200, sy], [sx + 300, sy - 50 + k * 50]], C.faint, 2); rect(sx + 300, sy - 66 + k * 50, 190, 32, null, 2, C.steel, 1.5);
        line([[sx + 312, sy - 50 + k * 50], [sx + 470, sy - 50 + k * 50]], C.steel, 2); } }); }
  // a new site, filed by a person
  const m = ease(prog(t, d * 0.45, d * 0.7)), fx = lerp(1640, 1230, m), fy = lerp(220, 494, m);
  ctx.globalAlpha = a * fadeIn(t, d * 0.4, 0.4); rect(fx, fy, 190, 32, m >= 1 ? C.red : C.paper, 2); text("new site", fx + 95, fy + 23, { px: 20, f: "mono", weight: 700, align: "center", color: m >= 1 ? C.bg : C.paperInk });
  person(1730, 260, 70, C.bone); text("each site reviewed and filed by staff", 1500, 180, { px: 24, f: "mono", color: C.dim, align: "center" });
  const c = fadeIn(t, d * p.listAt, 0.6); ctx.globalAlpha = c; const v = p.n * ease(prog(t, d * p.listAt, d * p.listAt + 1.6));
  counter(v, 760, 905, 84, C.ink, "+", "left"); text(`listings under ${p.cats} main categories`, 1170, 885, { px: 28, f: "mono", color: C.dim }); text("December 1996", 1170, 920, { px: 28, f: "mono", color: C.dim });
  ctx.globalAlpha = 1; src("Yahoo annual report (10-K), 1996", 150, 975, fadeIn(t, 1));
};

/* free to use, paid for by banners: user -> page -> advertiser; page views grow */
S.adflow = (t, d, p) => {
  const a = fadeIn(t, 0.1, 0.6); ctx.globalAlpha = a;
  person(250, 420, 120, C.ink); text("you", 250, 540, { px: 30, f: "head", align: "center" }); text("pay nothing", 250, 578, { px: 24, f: "mono", align: "center", color: C.dim });
  arrow(340, 400, 520, 400, C.bone, 4); pageFrame(540, 230, 520, 400);
  const bn = fadeIn(t, d * 0.15, 0.5); ctx.globalAlpha = a * bn; rect(570, 300, 460, 70, C.red, 2); text("banner advertisement", 800, 345, { px: 28, f: "mono", weight: 700, color: C.bg, align: "center" });
  ctx.globalAlpha = a; for (let k = 0; k < 5; k++) line([[575, 410 + k * 40], [575 + [420, 380, 440, 300, 400][k], 410 + k * 40]], C.faint, 4);
  const ad = fadeIn(t, d * 0.25, 0.5); ctx.globalAlpha = a * ad; rect(1170, 300, 280, 140, C.bg2, 3, C.bone, 2); text("advertiser", 1310, 365, { px: 34, f: "head", align: "center" });
  text("pays to be seen", 1310, 405, { px: 24, f: "mono", align: "center", color: C.dim }); arrow(1170, 335, 1040, 335, C.red, 4);
  // page views a day, to scale
  const pv = p.pv, mx = pv["Dec 1999"], wmax = 900, y0 = 760;
  [["Dec 1996", p.pvAt], ["Dec 1999", p.pv2At]].forEach(([k, at], i) => { const g = ease(prog(t, d * at, d * at + 1.0)); if (g <= 0) return; ctx.globalAlpha = 1;
    const y = y0 + i * 90, w = Math.max(6, wmax * pv[k] / mx * g); text(k, 170, y + 42, { px: 28, f: "mono", color: C.dim }); rect(370, y, w, 56, i ? C.red : C.bone, 2);
    ctx.globalAlpha = prog(g, 0.6, 1); text(`~${pv[k]} million pages a day`, 370 + w + 20, y + 42, { px: 36, f: "head", color: i ? C.red : C.ink }); });
  ctx.globalAlpha = 1; src("Yahoo annual reports (10-K), 1996 and 1999 (December daily averages, page views)", 170, 975, fadeIn(t, 1));
};

/* the main chart: market value range (top), revenue and net income (bottom), 1996-2016, from data.csv */
S.ychart = (t, d, p) => {
  const R = YD().years, y0 = 1996, y1 = 2016, n = y1 - y0 + 1, x0 = 300, x1 = 1700, slot = (x1 - x0) / n, X = (y) => x0 + slot * (y - y0 + 0.5);
  const tT = 250, tB = 500, mvMax = 130, MY = (v) => tB - v / mvMax * (tB - tT), bT = 575, bB = 860, lo = -5, hi = 8, BY = (v) => bT + (hi - v) / (hi - lo) * (bB - bT);
  ctx.globalAlpha = fadeIn(t, 0.1); text("YAHOO, YEAR BY YEAR: MARKET VALUE, REVENUE AND NET INCOME", 170, 170, { px: 40, f: "head", maxW: 1580 });
  for (const g of [0, 50, 100]) { line([[x0, MY(g)], [x1, MY(g)]], g ? C.line : C.faint, g ? 1.5 : 3); text(`$${g}bn`, x0 - 14, MY(g) + 8, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  for (const g of [-4, 0, 4, 8]) { line([[x0, BY(g)], [x1, BY(g)]], g ? C.line : C.faint, g ? 1.5 : 3); text(`${g < 0 ? "−" : ""}$${Math.abs(g)}bn`, x0 - 14, BY(g) + 8, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  text("MARKET VALUE: RANGE IN THE YEAR (OUR ESTIMATE)", x1, tT - 14, { px: 22, f: "mono", weight: 700, color: C.dim, align: "right" });
  rect(x0 + 10, bT - 4, 22, 18, C.bone, 1); text("revenue", x0 + 40, bT + 12, { px: 22, f: "mono", color: C.dim });
  rect(x0 + 170, bT - 4, 10, 18, C.ink, 1); rect(x0 + 184, bT - 4, 10, 18, C.red, 1); text("net income (red: a loss)", x0 + 204, bT + 12, { px: 22, f: "mono", color: C.dim });
  ctx.globalAlpha = 1;
  const show = R.filter((r) => r.y <= p.to), nNew = show.filter((r) => r.y > (p.from || 0)).length, step = (d * (p.gspan || 0.3)) / Math.max(1, nNew);
  let k = 0; const G = {};
  show.forEach((r) => { const old = r.y <= (p.from || 0), at = old ? -1 : d * (p.gat || 0.05) + (k++) * step, g = old ? 1 : ease(prog(t, at, at + 0.7)); G[r.y] = g; if (g <= 0) return;
    const cx = X(r.y), hot = (p.hl || []).includes(r.y);
    rect(cx - slot * 0.36, BY(r.rev * g), slot * 0.4, BY(0) - BY(r.rev * g), C.bone, 1);
    const nv = r.ni * g, ny = Math.min(BY(0), BY(nv)), nh = Math.max(2, Math.abs(BY(nv) - BY(0))); rect(cx + 0.08 * slot, ny, slot * 0.22, nh, r.ni < 0 ? C.red : C.ink, 1);
    if (r.mvh != null) { const ga = p.mvAt != null && !old ? ease(prog(t, d * p.mvAt + (r.y - 1999) * 0.4, d * p.mvAt + (r.y - 1999) * 0.4 + 0.8)) : g; if (ga > 0) {
      const yh = MY(lerp(r.mvl, r.mvh, ga)), yl = MY(r.mvl); rect(cx - slot * 0.22, yh, slot * 0.44, Math.max(3, yl - yh), hot ? C.red : "rgba(207,200,184,0.55)", 1, hot ? C.red : C.bone, 2); } }
    ctx.globalAlpha = 1; text(`'${String(r.y).slice(2)}`, cx, bB + 34, { px: 22, f: "mono", color: hot ? C.red : C.dim, align: "center" }); });
  (p.labels || []).forEach(([y, kind]) => { const r = R.find((z) => z.y === y), g = G[y] || 0; if (g < 0.7) return; ctx.globalAlpha = prog(g, 0.7, 1); const cx = X(y);
    if (kind === "rev") text(money(r.rev), cx - slot * 0.16, BY(r.rev) - 12, { px: 26, f: "head", align: "center" });
    if (kind === "ni") text((r.ni < 0 ? "−" : "") + money(Math.abs(r.ni)), cx + slot * 0.2, r.ni < 0 ? BY(r.ni) + 30 : BY(r.ni) - 12, { px: 26, f: "head", align: "center", color: r.ni < 0 ? C.red : C.ink });
    if (kind === "mvh") text(money(r.mvh), cx, MY(r.mvh) - 12, { px: 26, f: "head", align: "center" });
    if (kind === "mvl") text(money(r.mvl), cx + slot * 0.3, MY(r.mvl) + 8, { px: 26, f: "head", color: C.red }); });
  ctx.globalAlpha = 1;
  if (p.peak) { const a = fadeIn(t, d * p.peakAt, 0.5); if (a > 0) { ctx.globalAlpha = a; const r = R.find((z) => z.y === 2000);
    text(`~${money(r.mvh)}`, X(2000) + 26, MY(r.mvh) + 22, { px: 44, f: "head", color: C.red }); text("highest close, early Jan 2000", X(2000) + 28, MY(r.mvh) + 52, { px: 22, f: "mono", color: C.red });
    ctx.globalAlpha = 1; } }
  if (p.line) { const a = fadeIn(t, d * (p.lineAt || 0), 0.5); ctx.globalAlpha = a; line([[x0, MY(p.line.v)], [x1, MY(p.line.v)]], C.red, 3, [12, 8]);
    text(p.line.lab, x1 - 6, MY(p.line.v) - 12, { px: 24, f: "mono", weight: 700, color: C.red, align: "right" }); ctx.globalAlpha = 1; }
  if (p.bracket) { const [ya, yb, lab] = p.bracket, a = fadeIn(t, d * (p.bracketAt || 0.5), 0.5); ctx.globalAlpha = a; const xa = X(ya) - slot * 0.45, xb = X(yb) + slot * 0.45, yy = BY(-1.2);
    line([[xa, yy - 14], [xa, yy], [xb, yy], [xb, yy - 14]], C.red, 3); text(lab, (xa + xb) / 2 - 20, yy + 34, { px: 24, f: "mono", weight: 700, color: C.red, align: "right" }); ctx.globalAlpha = 1; }
  if (p.card) { const a = fadeIn(t, d * p.cardAt, 0.6); ctx.globalAlpha = a; card(x1 - 560, 300, 520, 160, p.card[0]); text(p.card[1], x1 - 530, 390, { px: 56, f: "head", color: C.red }); text(p.card[2], x1 - 530, 430, { px: 24, f: "mono", color: C.dim }); ctx.globalAlpha = 1; }
  src("Revenue and net income: Yahoo 10-K filings, SEC EDGAR (before 2002 as restated for poolings; from 2010 search revenue net).", 170, 940, fadeIn(t, 0.8));
  src("Market value: highest and lowest share price in the 10-K x shares at the start of the year. Our estimate.", 170, 975, fadeIn(t, 0.8));
};

/* search: rented (Google results under the directory), built (Inktomi + Overture), handed over (Microsoft) */
S.search = (t, d, p) => {
  const m = p.mode, a = fadeIn(t, 0.1, 0.6), px = 150, py = 200, pw = 900, ph = 680; ctx.globalAlpha = a; pageFrame(px, py, pw, ph);
  rect(px + 40, py + 80, pw - 220, 52, C.bg, 4, C.bone, 2); text("your query", px + 64, py + 115, { px: 26, f: "mono", color: C.dim }); rect(px + pw - 170, py + 80, 130, 52, C.bone, 4);
  text("search", px + pw - 105, py + 114, { px: 24, f: "mono", weight: 700, color: C.bg, align: "center" });
  text("DIRECTORY MATCHES", px + 40, py + 200, { px: 24, f: "mono", weight: 700, color: C.dim }); for (let k = 0; k < 2; k++) line([[px + 40, py + 240 + k * 40], [px + 40 + [520, 380][k], py + 240 + k * 40]], C.faint, 5);
  const wy = py + 330, wh = 300; let lab = "WEB RESULTS: GOOGLE'S SEARCH ENGINE", col = C.steel, sw = 0;
  if (m === "build") { sw = ease(prog(t, d * p.ownAt, d * p.ownAt + 0.8)); if (sw > 0.5) { lab = "WEB RESULTS: YAHOO'S OWN SEARCH, FEB 2004"; col = C.bone; } }
  if (m === "handover") { lab = "WEB RESULTS AND SEARCH ADS: MICROSOFT'S BING"; col = C.red; }
  const ba = m === "rent" ? fadeIn(t, d * p.boxAt, 0.6) : 1; ctx.globalAlpha = a * ba * (m === "build" && sw > 0 ? Math.abs(sw - 0.5) * 2 : 1);
  rect(px + 30, wy, pw - 60, wh, "rgba(109,113,121,0.10)", 4, col, 3); text(lab, px + 60, wy + 46, { px: 26, f: "mono", weight: 700, color: col, maxW: pw - 120 });
  for (let k = 0; k < 4; k++) { line([[px + 60, wy + 100 + k * 50], [px + 60 + [640, 560, 700, 480][k], wy + 100 + k * 50]], C.faint, 5); }
  ctx.globalAlpha = 1;
  if (m === "rent") { const w = fadeIn(t, d * p.warAt, 0.6); ctx.globalAlpha = w; card(1160, 330, 600, 300, "june 2000 deal");
    text("Google's results shown", 1190, 420, { px: 40, f: "head" }); text("when the directory had no match", 1190, 462, { px: 26, f: "mono", color: C.dim });
    text("+ a warrant:", 1190, 540, { px: 40, f: "head", color: C.red }); text("a right to buy Google shares", 1190, 582, { px: 26, f: "mono", color: C.dim }); ctx.globalAlpha = 1;
    src("Yahoo annual reports (10-K), 2000 and 2004", 150, 975, fadeIn(t, 1)); }
  if (m === "build") { [[p.inkAt, "Inktomi", "search engine · March 2003", `~$${p.ink} million`], [p.ovAt, "Overture", "paid search · October 2003", `~$${p.ov} billion`]].forEach(([at, nm, sub, pr], i) => {
      const g = ease(prog(t, d * at, d * at + 0.8)); if (g <= 0) return; ctx.globalAlpha = g; const x = lerp(1900, 1160, g), y = 300 + i * 250; card(x, y, 600, 200, "bought");
      text(nm, x + 30, y + 90, { px: 56, f: "head" }); text(sub, x + 30, y + 134, { px: 26, f: "mono", color: C.dim }); text(pr, x + 570, y + 90, { px: 44, f: "head", color: C.red, align: "right" }); });
    ctx.globalAlpha = 1; src("Yahoo annual reports (10-K), 2003 and 2004 (aggregate purchase prices)", 150, 975, fadeIn(t, 1)); }
  if (m === "handover") { const b0 = fadeIn(t, d * p.bartzAt, 0.5); ctx.globalAlpha = b0; text("JANUARY 2009: CAROL BARTZ, CHIEF EXECUTIVE", 1160, 250, { px: 28, f: "mono", weight: 700, color: C.dim });
    const b1 = fadeIn(t, d * p.bingAt, 0.5); ctx.globalAlpha = b1; card(1160, 300, 600, 170, "july 2009 · 10-year deal"); text("Microsoft powers Yahoo search", 1190, 390, { px: 40, f: "head" });
    text("and licenses Yahoo's search technology", 1190, 432, { px: 24, f: "mono", color: C.dim });
    const b2 = ease(prog(t, d * p.splitAt, d * p.splitAt + 1)); if (b2 > 0) { ctx.globalAlpha = 1; const sx = 1160, sy = 540, sw2 = 600; rect(sx, sy, sw2 * p.pct / 100 * b2, 70, C.bone, 0);
      rect(sx + sw2 * p.pct / 100, sy, sw2 * (1 - p.pct / 100) * b2, 70, C.steel, 0); ctx.globalAlpha = prog(b2, 0.6, 1);
      text(`Yahoo ${p.pct}%`, sx + 20, sy + 47, { px: 34, f: "head", color: C.bg }); text("search revenue on Yahoo's sites, first five years", sx, sy + 110, { px: 24, f: "mono", color: C.dim }); }
    const b3 = fadeIn(t, d * p.spentAt, 0.5); ctx.globalAlpha = b3; text(`Inktomi + Overture: about $${p.spent} billion`, 1160, 760, { px: 40, f: "head", color: C.red });
    text("the search business Yahoo had assembled", 1160, 800, { px: 24, f: "mono", color: C.dim }); ctx.globalAlpha = 1;
    src("Yahoo annual reports (10-K), 2009 and 2010 (Search Agreement with Microsoft)", 150, 975, fadeIn(t, 1)); }
};

/* paid search, in one picture: a query, three bids, the winning ad, paid on a click (example values) */
S.auction = (t, d, p) => {
  const a = fadeIn(t, 0.1, 0.6); ctx.globalAlpha = a; pageFrame(150, 200, 820, 640);
  const q = "running shoes", typed = q.slice(0, Math.floor(clamp((t - 0.4) / 1.4) * q.length));
  rect(190, 280, 740, 56, C.bg, 4, C.bone, 2); text(typed + (Math.floor(t * 2) % 2 ? "|" : ""), 214, 318, { px: 30, f: "mono", weight: 700 });
  const bids = [["Advertiser A", 0.6], ["Advertiser B", 0.45], ["Advertiser C", 0.3]];
  bids.forEach(([nm, b], i) => { const g = fadeIn(t, d * p.bidAt + i * 0.4, 0.4); if (g <= 0) return; ctx.globalAlpha = g; const y = 300 + i * 150;
    rect(1100, y, 640, 110, i === 0 ? C.redDim : C.bg2, 3, i === 0 ? C.red : C.line, 2); text(nm, 1130, y + 48, { px: 34, f: "head" });
    text(`bids $${b.toFixed(2)} a click`, 1130, y + 88, { px: 26, f: "mono", color: i === 0 ? C.red : C.dim }); });
  ctx.globalAlpha = a * fadeIn(t, d * p.bidAt + 1.4, 0.5); rect(190, 380, 740, 120, C.redDim, 3, C.red, 2); text("SPONSORED RESULT", 214, 416, { px: 22, f: "mono", weight: 700, color: C.red });
  text("Advertiser A: running shoes", 214, 462, { px: 32, f: "head" }); ctx.globalAlpha = a; for (let k = 0; k < 4; k++) line([[214, 560 + k * 52], [214 + [600, 520, 640, 420][k], 560 + k * 52]], C.faint, 5);
  const c = fadeIn(t, d * p.clickAt, 0.4); if (c > 0) { ctx.globalAlpha = c; const cx = 760, cy = 470; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + 40); ctx.lineTo(cx + 11, cy + 30); ctx.lineTo(cx + 24, cy + 52);
    ctx.lineTo(cx + 31, cy + 48); ctx.lineTo(cx + 19, cy + 27); ctx.lineTo(cx + 33, cy + 26); ctx.closePath(); ctx.fill();
    text("paid only when someone clicks", 1100, 820, { px: 40, f: "head", color: C.red }); }
  ctx.globalAlpha = 1; src("Bids are made-up examples. Overture's model: Yahoo 10-K, 2003 ('pay-for-performance search services').", 150, 975, fadeIn(t, 1));
};

/* Microsoft's offer */
S.offer = (t, d, p) => {
  const a = fadeIn(t, 0.1, 0.6); ctx.globalAlpha = a; text("1 FEBRUARY 2008 · MICROSOFT'S OFFER", 170, 200, { px: 34, f: "mono", weight: 700, color: C.red });
  text(`$${p.per}`, 166, 470, { px: 240, f: "head" }); text("a share", 176, 530, { px: 34, f: "mono", color: C.dim });
  ctx.globalAlpha = fadeIn(t, 0.8, 0.6); text("half cash · half Microsoft stock", 580, 340, { px: 44, f: "head" });
  text(`${p.prem}% above Yahoo's closing price on 31 January 2008`, 580, 400, { px: 32, f: "mono", color: C.dim });
  const g = fadeIn(t, d * p.totAt, 0.6); ctx.globalAlpha = g; text(`$${p.tot} billion`, 580, 500, { px: 92, f: "head", color: C.red }); text("total equity value", 584, 540, { px: 28, f: "mono", color: C.dim });
  ctx.globalAlpha = 1; quoteBox(t, d, { lines: ["Today this market is increasingly", "dominated by one player."], who: "Microsoft", where: "press release, 1 February 2008", px: 40 }, [170, 640, 1100, 290], d * p.oneAt);
  src("Microsoft press release, 1 February 2008 (filed with the SEC as a 425)", 170, 975, fadeIn(t, 1));
};

/* the equity method: two outside companies feed one line of Yahoo's income statement */
S.equity = (t, d, p) => {
  const a = fadeIn(t, 0.1, 0.6); ctx.globalAlpha = a;
  [["Yahoo Japan", "listed in Tokyo", 250], ["Alibaba", "listed in New York from 2014", 560]].forEach(([nm, sub, y]) => { rect(170, y, 520, 200, C.bg2, 3, C.bone, 2);
    text(nm, 200, y + 90, { px: 56, f: "head" }); text(sub, 200, y + 140, { px: 26, f: "mono", color: C.dim }); });
  card(1000, 230, 760, 560, "yahoo's income statement"); const rowsI = ["revenue", "costs and expenses", "income from operations", "other income", "taxes"];
  rowsI.forEach((r, i) => { line([[1040, 330 + i * 70], [1720, 330 + i * 70]], C.line, 1.5); text(r, 1040, 318 + i * 70, { px: 30, f: "body", color: C.dim }); });
  const g = ease(prog(t, d * p.lineAt, d * p.lineAt + 1.2)); if (g > 0) { for (const y of [350, 660]) line([[690, y], [lerp(690, 1000, g), lerp(y, 690, g)]], C.red, 3, [10, 8]);
    ctx.globalAlpha = prog(g, 0.7, 1); rect(1030, 648, 700, 70, C.redDim, 2, C.red, 2); text("earnings in equity interests", 1050, 693, { px: 32, f: "head", color: C.red });
    text(`$${p.v.toFixed(2)}bn · 2014`, 1710, 693, { px: 32, f: "head", color: C.red, align: "right" }); }
  ctx.globalAlpha = fadeIn(t, d * 0.75, 0.6); text("the rest of their value: only in their own share prices", W / 2, 880, { px: 36, f: "head", align: "center" });
  ctx.globalAlpha = 1; src("Yahoo annual report (10-K), 2016 (earnings in equity interests, 2014)", 170, 975, fadeIn(t, 1));
};

/* end of 2015: what Yahoo owned against what the market paid for all of it; the tax slice */
S.stakes = (t, d, p) => {
  const DD = YD(), s = DD.stakes2015, q = DD.q4_2015, base = 860, top = 260, max = 50, Hh = (v) => (base - top) * v / max, tax = p.mode === "tax";
  const at = (i) => tax ? -1 : d * p.ats[i], g = (i) => tax ? 1 : ease(prog(t, at(i), at(i) + 0.8));
  ctx.globalAlpha = fadeIn(t, 0.1); text("END OF 2015: WHAT YAHOO OWNED, AND WHAT THE MARKET PAID FOR ALL OF IT", 170, 170, { px: 38, f: "head", maxW: 1580 }); line([[300, base], [1620, base]], C.faint, 3);
  const bx = 560, bw = 300, parts = [["Alibaba shares", s.alibaba, C.red], ["Yahoo Japan stake", s.yahoo_japan, C.bone], ["cash and securities", s.cash, C.steel]];
  let acc = 0; parts.forEach(([lab, v, col], i) => { const gi = g(i); if (gi <= 0) { acc += v; return; } ctx.globalAlpha = 1; const y = base - Hh(acc + v * gi);
    rect(bx, y, bw, Hh(v * gi), col, 0); ctx.globalAlpha = prog(gi, 0.6, 1); text(lab, bx - 24, base - Hh(acc + v / 2) + 6, { px: 30, f: "head", align: "right" });
    text(bn1(v), bx - 24, base - Hh(acc + v / 2) + 40, { px: 26, f: "mono", color: C.dim, align: "right" }); acc += v; });
  const tot = s.alibaba + s.yahoo_japan + s.cash, gt = g(3); ctx.globalAlpha = gt; text(`≈ ${bn1(tot)}`, bx + bw / 2, base - Hh(tot) - 24, { px: 56, f: "head", align: "center" });
  const gq = g(4); if (gq > 0) { ctx.globalAlpha = gq; const qx = 1320, yh = base - Hh(q.high), yl = base - Hh(q.low); rect(qx, yh, bw, yl - yh, null, 2, C.ink, 3); hatch(qx, yh, bw, yl - yh, "rgba(236,233,225,0.35)");
    rect(qx, yl, bw, base - yl, "rgba(236,233,225,0.10)", 0); text(`$${q.low.toFixed(0)}-${q.high.toFixed(0)}bn`, qx + bw / 2, yh - 24, { px: 56, f: "head", align: "center" });
    text("all of Yahoo, at market prices", qx + bw / 2, base + 46, { px: 28, f: "head", align: "center" }); text("Oct-Dec 2015 range, our estimate", qx + bw / 2, base + 80, { px: 22, f: "mono", color: C.dim, align: "center" }); }
  ctx.globalAlpha = 1; text("what Yahoo owned", bx + bw / 2, base + 46, { px: 28, f: "head", align: "center" }); text("values in its 10-K", bx + bw / 2, base + 80, { px: 22, f: "mono", color: C.dim, align: "center" });
  if (tax) { const k = ease(prog(t, d * p.taxAt, d * p.taxAt + 1)), yT = base - Hh(tot), yC = base - Hh(tot - s.tax);
    if (k > 0) { ctx.globalAlpha = 0.75 * k; rect(bx, yT, bw, yC - yT, C.bg, 0); ctx.globalAlpha = k; ctx.setLineDash([10, 8]); rect(bx, yT, bw, yC - yT, null, 0, C.red, 3); ctx.setLineDash([]);
      text(`− ${bn1(s.tax)} deferred tax`, bx + bw + 24, (yT + yC) / 2 - 4, { px: 30, f: "head", color: C.red }); text("booked on the Alibaba stake", bx + bw + 24, (yT + yC) / 2 + 28, { px: 22, f: "mono", color: C.red }); }
    const al = ease(prog(t, d * p.alignAt, d * p.alignAt + 1)); if (al > 0) { ctx.globalAlpha = al; line([[bx, yC], [bx + (1320 + bw - bx) * al, yC]], C.ink, 3, [12, 8]);
      text(`≈ ${bn1(tot - s.tax)} after that tax`, bx + bw / 2, yC + 44, { px: 30, f: "head", align: "center", color: C.bg }); }
    const bxA = fadeIn(t, d * p.boxAt, 0.6); if (bxA > 0) { ctx.globalAlpha = bxA; const yh = base - Hh(q.high); ctx.setLineDash([8, 8]); rect(1320 - 50, yh - 190, bw + 100, 90, null, 3, C.red, 2); ctx.setLineDash([]);
      text("the web business?", 1320 + bw / 2, yh - 148, { px: 32, f: "head", align: "center", color: C.red }); text("little or nothing left over", 1320 + bw / 2, yh - 116, { px: 22, f: "mono", align: "center", color: C.red }); } }
  ctx.globalAlpha = 1; src("Yahoo 10-K, 2015 and 2016: Alibaba stake at fair value; Yahoo Japan at its quoted price; cash and marketable securities; deferred tax.", 170, 975, fadeIn(t, 1));
};

/* chief executives, 1996-2017: a bar per term; stand-ins hollow */
S.ceos = (t, d, p) => {
  const x0 = 560, x1 = 1760, a0 = 1996, a1 = 2018, X = (y) => x0 + (y - a0) / (a1 - a0) * (x1 - x0);
  const rows = [["Tim Koogle", 1996, 2001.33, "to May 2001", 0], ["Terry Semel", 2001.33, 2007.46, "May 2001 - Jun 2007", 0], ["Jerry Yang", 2007.46, 2009.04, "Jun 2007 - Jan 2009", 0],
                ["Carol Bartz", 2009.04, 2011.68, "removed Sep 2011", 0], ["Tim Morse", 2011.68, 2012.02, "stand-in", 1], ["Scott Thompson", 2012.02, 2012.37, "Jan - May 2012", 0],
                ["Ross Levinsohn", 2012.37, 2012.54, "stand-in", 1], ["Marissa Mayer", 2012.54, 2017.45, "Jul 2012 - Jun 2017", 0]];
  ctx.globalAlpha = fadeIn(t, 0.1); text("WHO RAN YAHOO", 170, 170, { px: 44, f: "head" });
  for (let y = 1996; y <= 2018; y += 2) { line([[X(y), 220], [X(y), 880]], C.line, 1); text(String(y), X(y), 912, { px: 22, f: "mono", color: C.dim, align: "center" }); }
  rect(X(2001.33), 215, X(2012.54) - X(2001.33), 670, "rgba(226,56,45,0.06)", 0);
  rows.forEach(([nm, s, e, sub, interim], i) => { const at = d * p.ats[i], g = ease(prog(t, at, at + 0.6)); if (g <= 0) return; const y = 250 + i * 80; ctx.globalAlpha = prog(g, 0, 0.4);
    text(nm, 170, y + 34, { px: 36, f: "head", color: interim ? C.dim : C.ink }); const w = Math.max(10, (X(e) - X(s)) * g);
    if (i === 0) { ctx.globalAlpha *= 0.5; line([[X(s) - 60, y + 22], [X(s), y + 22]], C.bone, 3, [6, 6]); ctx.globalAlpha = prog(g, 0, 0.4); }
    rect(X(s), y + 4, w, 36, interim ? null : (i === 7 ? C.red : C.bone), 2, interim ? C.bone : null, 2);
    text(sub, X(s) + w + 14, y + 32, { px: 22, f: "mono", color: C.dim }); });
  const c = fadeIn(t, d * p.countAt, 0.6); ctx.globalAlpha = c; text("2001-2012: seven people in the top job, counting two stand-ins", 1760, 175, { px: 30, f: "head", color: C.red, align: "right" });
  ctx.globalAlpha = 1; src("Yahoo 10-K (1996) and press releases / 8-Ks: Apr 2001, Jun 2007, Jan 2009, Sep 2011, Jan, May and Jul 2012", 1760, 1000 - 25, fadeIn(t, 1), "right");
};

/* accounts: each dot is 10 million; the count grows from 500 million to all ~3 billion */
S.breach = (t, d, p) => {
  const F = YD().facts.breach, cols = 30, rowsN = 10, gx = 170, gy = 250, sp = 30;
  const lit = p.step === 1 ? F.y2014_m / 10 * ease(prog(t, d * p.ats[0], d * p.ats[0] + 1.5)) :
    lerp(F.y2014_m / 10, F.y2013_bn * 100, ease(prog(t, d * p.ats[0], d * p.ats[0] + 1.2))) + (F.all_bn * 100 - F.y2013_bn * 100) * ease(prog(t, d * p.ats[1], d * p.ats[1] + 1.6));
  ctx.globalAlpha = fadeIn(t, 0.1); text("YAHOO USER ACCOUNTS AFFECTED", 170, 170, { px: 44, f: "head" }); text("each dot: 10 million accounts", 170, 210, { px: 22, f: "mono", color: C.dim });
  for (let i = 0; i < cols * rowsN; i++) { const on = i < lit; ctx.beginPath(); ctx.arc(gx + (i % cols) * sp + 12, gy + Math.floor(i / cols) * sp + 12, 10, 0, 7);
    ctx.fillStyle = on ? C.red : C.bg2; ctx.fill(); if (!on) { ctx.strokeStyle = C.faint; ctx.lineWidth = 1.5; ctx.stroke(); } }
  const items = [[0, "late 2014 theft", `at least ${F.y2014_m} million`, "disclosed 22 Sep 2016"], [p.step === 3 ? d * p.ats[0] : 1e9, "August 2013 theft", `more than ${F.y2013_bn} billion`, "disclosed 14 Dec 2016"],
                 [p.step === 3 ? d * p.ats[1] : 1e9, "same 2013 theft", `all, about ${F.all_bn} billion`, "Oct 2017, after the sale"]];
  items.forEach(([at, a1, a2, a3], i) => { const g = p.step === 1 && i === 0 ? fadeIn(t, d * p.ats[0], 0.5) : (p.step === 3 && i === 0 ? 1 : fadeIn(t, at, 0.5)); if (g <= 0) return; ctx.globalAlpha = g;
    const y = 300 + i * 190; text(a1.toUpperCase(), 1130, y, { px: 24, f: "mono", weight: 700, color: C.dim }); text(a2, 1130, y + 60, { px: 56, f: "head", color: i === 2 ? C.red : C.ink });
    text(a3, 1130, y + 100, { px: 26, f: "mono", color: C.dim }); });
  if (p.step === 1) { const b = fadeIn(t, d * p.bracketAt, 0.6); ctx.globalAlpha = b; const xa = 170, xb = 1060, yy = 650;
    text("names, emails, phone numbers, dates of birth, hashed passwords", 170, 620, { px: 26, f: "mono", color: C.ink });
    line([[xa, yy + 50], [xa, yy + 70], [xb, yy + 70], [xb, yy + 50]], C.red, 3); text("stolen: late 2014", xa, yy + 40, { px: 28, f: "head", color: C.red });
    text("told the public: 22 Sep 2016", xb, yy + 40, { px: 28, f: "head", color: C.red, align: "right" }); text("about two years", (xa + xb) / 2, yy + 110, { px: 34, f: "head", color: C.red, align: "center" }); }
  ctx.globalAlpha = 1; src("Yahoo press releases (8-K), 22 Sep and 14 Dec 2016; Yahoo / Oath release (Verizon 8-K), 3 Oct 2017", 170, 975, fadeIn(t, 1));
};

/* the sale splits the company in two */
S.split = (t, d, p) => {
  const after = p.mode === "after", a = fadeIn(t, 0.1, 0.6), s = after ? 1 : ease(prog(t, d * p.at, d * p.at + 1.0)), o = after ? 1 : fadeIn(t, d * p.outAt, 0.6);
  ctx.globalAlpha = a * (1 - s * 0.6); rect(760, 200, 400, 110, C.paper, 3); text("YAHOO! INC., 2016", 960, 268, { px: 36, f: "mono", weight: 700, color: C.paperInk, align: "center" });
  ctx.globalAlpha = a * (after ? 0.25 : 1); if (s > 0) { arrow(900, 320, lerp(900, 560, s), lerp(320, 400, s), C.red, 4); }
  if (s > 0.3) { ctx.globalAlpha = a * (after ? 0.25 : prog(s, 0.3, 1)); card(170, 410, 760, 470, "to verizon", true);
    text(`$${p.price}bn agreed`, 200, 500, { px: 56, f: "head", color: C.red }); ["websites and apps", "email", "search", "advertising technology", "the people"].forEach((x, i) => text("· " + x, 210, 580 + i * 56, { px: 36, f: "body" })); }
  if (o > 0) { ctx.globalAlpha = a * o; arrow(1020, 320, 1260, 400, C.bone, 4); card(990, 410, 760, 470, after ? "what yahoo's shareholders kept" : "stays");
    ["Yahoo's cash", "the Alibaba stake", "the Yahoo Japan stake", "some patents"].forEach((x, i) => text("· " + x, 1030, 510 + i * 70, { px: 40, f: after ? "head" : "body" }));
    text(after ? "a company with no web business at all" : "for Yahoo's shareholders", 1030, 820, { px: 30, f: "mono", color: after ? C.red : C.dim }); }
  ctx.globalAlpha = 1; src("Yahoo 8-K, 25 July 2016; Verizon 10-Q, quarter to 30 June 2017 (what the purchase did not include)", 170, 975, fadeIn(t, 1));
};

/* the price: agreed, cut, amended, adjusted at closing */
S.deal = (t, d, p) => {
  const DL = YD().deal, cut = DL["Verizon announced"] - DL["Verizon amended"], adj = DL["Verizon at closing"] - DL["Verizon amended"], base = 800, top = 280, max = 5.2, Hh = (v) => (base - top) * v / max;
  const steps = [["agreed", "July 2016", 0, DL["Verizon announced"], C.bone], ["cut", "February 2017", DL["Verizon amended"], cut, C.red], ["amended price", "February 2017", 0, DL["Verizon amended"], C.bone],
                 ["closing adjustments", "June 2017", DL["Verizon amended"], adj, C.steel], ["recorded by Verizon", "at closing, 13 June 2017", 0, DL["Verizon at closing"], C.red]];
  ctx.globalAlpha = fadeIn(t, 0.1); text("THE PRICE OF YAHOO'S WEB BUSINESS", 170, 170, { px: 44, f: "head" }); line([[200, base], [1720, base]], C.faint, 3);
  steps.forEach(([lab, when, from, v, col], i) => { const g = ease(prog(t, d * p.ats[i], d * p.ats[i] + 0.8)); if (g <= 0) return; const cx = 330 + i * 320, bw = 200;
    ctx.globalAlpha = 1; const y2 = base - Hh(from + v), h = Hh(v) * g; rect(cx - bw / 2, i === 1 ? base - Hh(DL["Verizon announced"]) : y2 + (Hh(v) - h), bw, h, col, 2);
    if (i > 0) line([[cx - 160 - bw / 2 + bw, base - Hh(i === 1 ? DL["Verizon announced"] : i === 2 ? DL["Verizon amended"] : i === 3 ? DL["Verizon amended"] : DL["Verizon at closing"])], [cx - bw / 2, base - Hh(i === 1 ? DL["Verizon announced"] : i === 2 ? DL["Verizon amended"] : i === 3 ? DL["Verizon amended"] : DL["Verizon at closing"])]], C.faint, 2, [6, 6]);
    ctx.globalAlpha = prog(g, 0.6, 1); const val = i === 1 ? `−$${(v * 1000).toFixed(0)}m` : i === 3 ? `+$${(v * 1000).toFixed(0)}m` : `$${v.toFixed(2)}bn`;
    text(val, cx, (i === 1 ? base - Hh(DL["Verizon announced"]) : y2) - 22, { px: 48, f: "head", align: "center", color: col === C.bone ? C.ink : col === C.steel ? C.dim : C.red });
    text(lab, cx, base + 46, { px: 28, f: "head", align: "center" }); text(when, cx, base + 80, { px: 21, f: "mono", align: "center", color: C.dim }); });
  stamp("≈ $4.8 BILLION", 1500, 178, fadeIn(t, d * p.ats[4], 0.4), -0.05, 38);
  ctx.globalAlpha = 1; src("Yahoo 8-Ks, 25 Jul 2016 and 21 Feb 2017; Verizon 10-Q, quarter to 30 June 2017 (total consideration $4,761m)", 170, 975, fadeIn(t, 1));
};

/* Altaba: what the investments paid out per share, and what is still held */
S.altaba = (t, d, p) => {
  const A = YD().altaba, nav = YD().facts.altaba_nav, base = 860, top = 280, max = 80, Hh = (v) => (base - top) * v / max, bx = 520, bw = 300;
  ctx.globalAlpha = fadeIn(t, 0.1); text("ALTABA: PAID OUT PER SHARE, 2019-2025", 170, 170, { px: 44, f: "head" }); line([[300, base], [1000, base]], C.faint, 3);
  const g1 = ease(prog(t, d * p.preAt, d * p.preAt + 0.8)), g2 = ease(prog(t, d * p.postAt, d * p.postAt + 0.8));
  if (g1 > 0) { ctx.globalAlpha = 1; rect(bx, base - Hh(A.pre * g1), bw, Hh(A.pre * g1), C.bone, 0); ctx.globalAlpha = prog(g1, 0.6, 1);
    text(`$${A.pre.toFixed(2)}`, bx - 24, base - Hh(A.pre / 2), { px: 44, f: "head", align: "right" }); text("Sep 2019, before dissolving", bx - 24, base - Hh(A.pre / 2) + 34, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  if (g2 > 0) { ctx.globalAlpha = 1; rect(bx, base - Hh(A.pre + A.post * g2), bw, Hh(A.post * g2), C.steel, 0); ctx.globalAlpha = prog(g2, 0.6, 1);
    text(`$${A.post.toFixed(2)}`, bx - 24, base - Hh(A.pre + A.post / 2), { px: 44, f: "head", align: "right" }); text("11 payments, Nov 2020 - May 2025", bx - 24, base - Hh(A.pre + A.post / 2) + 34, { px: 22, f: "mono", color: C.dim, align: "right" }); }
  const g3 = fadeIn(t, d * p.totAt, 0.6); if (g3 > 0) { ctx.globalAlpha = g3; text(`$${A.per_share.toFixed(2)} a share`, bx + bw / 2, base - Hh(A.per_share) - 24, { px: 52, f: "head", align: "center" });
    card(1120, 300, 640, 230, "in all"); text(`× ${A.shares_m.toFixed(1)} million shares`, 1150, 390, { px: 34, f: "mono", color: C.dim });
    text(`≈ $${A.total_bn.toFixed(1)} billion`, 1150, 470, { px: 72, f: "head", color: C.red }); }
  const g4 = fadeIn(t, d * p.leftAt, 0.6); if (g4 > 0) { ctx.globalAlpha = g4; ctx.setLineDash([8, 8]); rect(bx, base - Hh(A.per_share + nav) - 2, bw, Hh(nav) + 2, null, 0, C.red, 2); ctx.setLineDash([]);
    card(1120, 600, 640, 230, "end of 2025"); text(`$${A.left_m.toFixed(0)} million still held`, 1150, 690, { px: 44, f: "head" });
    text(`net asset value $${nav.toFixed(2)} a share`, 1150, 735, { px: 26, f: "mono", color: C.dim }); text("much of it a tax refund it expects; winding up", 1150, 775, { px: 26, f: "mono", color: C.dim }); }
  ctx.globalAlpha = 1; src("Altaba N-CSR for 2025 (filed 25 Feb 2026): distributions and statement of assets. Total: per-share sum x shares, our arithmetic.", 170, 975, fadeIn(t, 1));
};
