"""Draw the wf04 placeholder thumbnail (1280x720) with the channel engine: a generic film canister (no logo, no trade dress)
cracked by a red line, and the two figures from data.json: "$31B -> $60M". The coordinator replaces it with a Gemini image
(prompt: publish/gemini_prompt.txt); this one stays as publish/thumbnail_v1.png too."""
import base64, pathlib, shutil, sys
sys.path.insert(0, "youtube/pipeline")
from playwright.sync_api import sync_playwright
import render
ep = pathlib.Path(__file__).resolve().parent
JS = r"""() => {
  const big = document.createElement('canvas'); big.width = W; big.height = H; const keep = ctx; ctx = big.getContext('2d');
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H); ctx.drawImage(background(), 0, 0);
  const g = ctx.createRadialGradient(420, 560, 60, 420, 560, 720); g.addColorStop(0, 'rgba(226,56,45,0.22)'); g.addColorStop(1, 'rgba(14,15,17,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const hi = Math.round(EP.data.derived.peak_bn), lo = Math.round(EP.data.derived.mv_jun2012_m);
  canister(170, 220, 620, C.ink, 0);
  line([[340, 200], [300, 380], [370, 540], [310, 700], [380, 860], [350, 880]], C.red, 10);
  text(`$${hi}B →`, 1850, 470, { px: 270, f: 'head', color: C.ink, align: 'right' });
  text(`$${lo}M`, 1850, 820, { px: 350, f: 'head', color: C.red, align: 'right' });
  ctx = keep; const c = document.createElement('canvas'); c.width = 1280; c.height = 720; c.getContext('2d').drawImage(big, 0, 0, 1280, 720);
  return c.toDataURL('image/png').split(',')[1]; }"""
with sync_playwright() as pw:
    b, p = render.open_page(pw, render.write_page(ep))
    (ep / "publish").mkdir(exist_ok=True); out = ep / "publish" / "thumbnail.png"; out.write_bytes(base64.b64decode(p.evaluate(JS))); b.close()
shutil.copy(out, ep / "publish" / "thumbnail_v1.png")
print("wrote", out)
