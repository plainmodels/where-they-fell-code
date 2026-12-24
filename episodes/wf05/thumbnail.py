"""Draw the wf05 placeholder thumbnail (1280x720) with the channel engine and wf05's illustrated pieces: a bright classroom with a
glowing tablet and a rising rocket (left) split diagonally from the same classroom dark, empty and cracked (right), and the two
figures from data.json: "$22B → $0" with "WRITTEN DOWN". No logos, no people's likenesses (figures are faceless shapes).
The coordinator may replace it with a Gemini image (prompt: publish/gemini_prompt.txt); this one stays as publish/thumbnail_v1.png too."""
import base64, pathlib, shutil, sys
sys.path.insert(0, "youtube/pipeline")
from playwright.sync_api import sync_playwright
import render
ep = pathlib.Path(__file__).resolve().parent
JS = r"""() => {
  const big = document.createElement('canvas'); big.width = W; big.height = H; const keep = ctx; ctx = big.getContext('2d');
  setPal('rise'); classroom(0, 0, W, H, false, 0.4);
  ctx.save(); ctx.beginPath(); ctx.moveTo(W * 0.56, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(W * 0.40, H); ctx.closePath(); ctx.clip();
  setPal('fall'); classroom(0, 0, W, H, true, 0); ctx.restore();
  line([[W * 0.56, 0], [W * 0.40, H]], '#e2382d', 12);
  setPal('rise'); rocketShape(300, 330, 260, 0.15, '#ffffff', 1, 0.3);
  setPal('fall'); rocketShape(1640, 760, 220, 2.5, '#9aa39e', 0, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(1010, 70, 860, 470);
  text('$22B →', 1840, 270, { px: 230, f: 'head', color: '#ffffff', align: 'right' });
  text('$0', 1840, 500, { px: 260, f: 'head', color: '#ff4a3d', align: 'right' });
  rect(1060, 560, 780, 96, '#e2382d', 6); text('WRITTEN DOWN', 1450, 632, { px: 72, f: 'head', color: '#ffffff', align: 'center' });
  ctx = keep; const c = document.createElement('canvas'); c.width = 1280; c.height = 720; c.getContext('2d').drawImage(big, 0, 0, 1280, 720);
  return c.toDataURL('image/png').split(',')[1]; }"""
with sync_playwright() as pw:
    b, p = render.open_page(pw, render.write_page(ep))
    out = ep / "publish" / "thumbnail.png"; out.write_bytes(base64.b64decode(p.evaluate(JS))); b.close()
shutil.copy(out, ep / "publish" / "thumbnail_v1.png")
print("wrote", out)
