"""Draw the wf02 placeholder thumbnail (1280x720) with the channel engine: a generic web-directory page (no logo, no real
site) split by a red crack, and the two figures from data.json: "$127B -> $4.8B". The coordinator replaces it with a
Gemini image; this one stays as publish/thumbnail_v1.png too."""
import base64, pathlib, shutil, sys
sys.path.insert(0, "youtube/pipeline")
from playwright.sync_api import sync_playwright
import render
ep = pathlib.Path(__file__).resolve().parent
JS = r"""() => {
  const big = document.createElement('canvas'); big.width = W; big.height = H; const keep = ctx; ctx = big.getContext('2d');
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H); ctx.drawImage(background(), 0, 0);
  const g = ctx.createRadialGradient(480, 560, 60, 480, 560, 700); g.addColorStop(0, 'rgba(226,56,45,0.22)'); g.addColorStop(1, 'rgba(14,15,17,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const hi = Math.round(EP.data.derived.peak_bn), lo = EP.data.deal['Verizon at closing'].toFixed(1);
  const px = 150, py = 170, pw = 640, ph = 760;
  [[0, 0, 0], [1, 50, 0.06]].forEach(([k, dy, rot]) => { ctx.save(); ctx.translate(px + pw / 2, py + ph / 2); ctx.rotate(rot); ctx.translate(-(px + pw / 2), -(py + ph / 2) + dy);
    ctx.beginPath(); ctx.rect(k ? px + pw / 2 + 4 : 0, 0, k ? W : px + pw / 2 - 4, H); ctx.clip(); pageFrame(px, py, pw, ph, C.ink);
    rect(px + 40, py + 90, pw - 80, 56, C.bg, 4, C.bone, 3);
    for (let i = 0; i < 10; i++) { const col = i % 2, row = Math.floor(i / 2); rect(px + 50 + col * 290, py + 200 + row * 105, 240, 22, C.bone, 3); rect(px + 50 + col * 290, py + 234 + row * 105, 170, 12, C.steel, 3); }
    ctx.restore(); });
  line([[px + pw / 2, py - 10], [px + pw / 2 - 20, py + 160], [px + pw / 2 + 18, py + 330], [px + pw / 2 - 14, py + 520], [px + pw / 2 + 22, py + 680], [px + pw / 2, py + ph + 40]], C.red, 10);
  text(`$${hi}B →`, 1840, 470, { px: 250, f: 'head', color: C.ink, align: 'right' });
  text(`$${lo}B`, 1840, 810, { px: 330, f: 'head', color: C.red, align: 'right' });
  ctx = keep; const c = document.createElement('canvas'); c.width = 1280; c.height = 720; c.getContext('2d').drawImage(big, 0, 0, 1280, 720);
  return c.toDataURL('image/png').split(',')[1]; }"""
with sync_playwright() as pw:
    b, p = render.open_page(pw, render.write_page(ep))
    (ep / "publish").mkdir(exist_ok=True); out = ep / "publish" / "thumbnail.png"; out.write_bytes(base64.b64decode(p.evaluate(JS))); b.close()
shutil.copy(out, ep / "publish" / "thumbnail_v1.png")
print("wrote", out)
