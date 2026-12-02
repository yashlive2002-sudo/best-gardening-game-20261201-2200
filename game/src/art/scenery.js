// The allotment itself: the season's lawn and gravel paths, the raised beds' timber frames, each
// plot's soil (darker when wet, flecked when rich, grass when untilled), the water butt and the
// compost bin, and the light of the hour and the weather over it all.
import { FERTILITY_MAX, LAYOUT, VIEW } from '../config.js';
import { makeRandom } from '../random.js';
import { mix } from './plants.js';

const lawnCache = new Map();

/** The season's lawn with paths and border flowers, painted once into an offscreen canvas. */
function lawn(season) {
  if (lawnCache.has(season.id)) return lawnCache.get(season.id);
  const canvas = document.createElement('canvas');
  canvas.width = LAYOUT.panelX;
  canvas.height = VIEW.height;
  const ctx = canvas.getContext('2d');
  const random = makeRandom(7 + season.id.length);
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < 2600; i += 1) {
    ctx.fillStyle = random.next() < 0.5 ? season.grassDark : mix(season.grass.length === 7 ? season.grass : '#86b968', '#ffffff', 0.18);
    const x = random.range(0, canvas.width);
    const y = random.range(0, canvas.height);
    ctx.fillRect(x, y, 2, random.range(3, 6));
  }
  // gravel paths: one down the middle, one across between the rows of beds
  ctx.fillStyle = '#d8c7a3';
  ctx.fillRect(400, 60, 58, 660);
  ctx.fillRect(0, 358, 860, 44);
  for (let i = 0; i < 900; i += 1) {
    ctx.fillStyle = random.next() < 0.5 ? '#bfae88' : '#ece0c2';
    const onVertical = random.next() < 0.5;
    const x = onVertical ? random.range(402, 456) : random.range(0, 860);
    const y = onVertical ? random.range(62, 718) : random.range(360, 400);
    ctx.beginPath();
    ctx.arc(x, y, random.range(1, 2.4), 0, Math.PI * 2);
    ctx.fill();
  }
  // border flowers along the bottom hedge
  ctx.fillStyle = '#5e8f45';
  ctx.fillRect(0, 676, LAYOUT.panelX, 42);
  for (let i = 0; i < 70; i += 1) {
    const x = random.range(6, LAYOUT.panelX - 6);
    const y = random.range(680, 712);
    ctx.fillStyle = random.pick([season.accent, '#fff6e0', '#b88ce0', '#f6e27a']);
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a5a20';
    ctx.beginPath();
    ctx.arc(x, y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  lawnCache.set(season.id, canvas);
  return canvas;
}

export function drawLawn(ctx, season) {
  ctx.drawImage(lawn(season), 0, 0);
}

/** A raised bed's timber frame and its shadow. */
export function drawBedFrame(ctx, bed) {
  const w = LAYOUT.bedCols * LAYOUT.plot + LAYOUT.bedFrame * 2;
  const h = LAYOUT.bedRows * LAYOUT.plot + LAYOUT.bedFrame * 2;
  ctx.fillStyle = 'rgba(40, 30, 10, 0.25)';
  ctx.fillRect(bed.x + 6, bed.y + 8, w, h);
  ctx.fillStyle = '#9a6b3f';
  ctx.fillRect(bed.x, bed.y, w, h);
  ctx.fillStyle = '#b4834f';
  ctx.fillRect(bed.x, bed.y, w, 6);
  ctx.fillRect(bed.x, bed.y, 6, h);
  ctx.strokeStyle = 'rgba(70, 40, 15, 0.5)';
  ctx.lineWidth = 1;
  for (let k = 1; k < 4; k += 1) {
    ctx.beginPath();
    ctx.moveTo(bed.x + (w * k) / 4, bed.y);
    ctx.lineTo(bed.x + (w * k) / 4, bed.y + LAYOUT.bedFrame);
    ctx.moveTo(bed.x + (w * k) / 4, bed.y + h - LAYOUT.bedFrame);
    ctx.lineTo(bed.x + (w * k) / 4, bed.y + h);
    ctx.stroke();
  }
  ctx.fillStyle = '#6e4a28';
  for (const [cx, cy] of [[bed.x + 4, bed.y + 4], [bed.x + w - 8, bed.y + 4], [bed.x + 4, bed.y + h - 8], [bed.x + w - 8, bed.y + h - 8]]) ctx.fillRect(cx, cy, 5, 5);
}

/** One plot's ground: lawn tufts when untilled, else soil shaded by its moisture with furrows. */
export function drawSoil(ctx, plot, rect, season) {
  const { x, y, w, h } = rect;
  if (!plot.tilled) {
    ctx.fillStyle = mix(season.grass, '#6b8f3a', 0.35);
    ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    ctx.strokeStyle = season.grassDark;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 9; i += 1) {
      const gx = x + 8 + ((i * 29 + plot.col * 13) % (w - 16));
      const gy = y + 14 + ((i * 17 + plot.row * 23) % (h - 20));
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 3, gy - 7);
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 3, gy - 7);
      ctx.stroke();
    }
    return;
  }
  const wet = plot.moisture / 100;
  ctx.fillStyle = mix('#b88d5c', '#4f321d', wet * 0.9);
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.strokeStyle = mix('#9c7246', '#3b2414', wet * 0.9);
  ctx.lineWidth = 3;
  for (let r = 0; r < 3; r += 1) {
    const fy = y + 18 + r * 22;
    ctx.beginPath();
    ctx.moveTo(x + 7, fy);
    ctx.lineTo(x + w - 7, fy);
    ctx.stroke();
  }
  // rich soil: pale flecks of worked-in compost
  ctx.fillStyle = 'rgba(240, 220, 160, 0.55)';
  for (let i = 0; i < plot.fertility * 5; i += 1) {
    ctx.fillRect(x + 6 + ((i * 37 + plot.col * 11) % (w - 12)), y + 6 + ((i * 23 + plot.row * 7) % (h - 12)), 2.5, 2.5);
  }
  if (wet > 0.55) {
    ctx.fillStyle = 'rgba(150, 200, 240, 0.22)';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.3, y + h * 0.75, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The small moisture and fertility pips along a plot's lower edge. */
export function drawPlotPips(ctx, plot, rect) {
  if (!plot.tilled) return;
  const { x, y, w, h } = rect;
  ctx.fillStyle = 'rgba(30, 20, 10, 0.45)';
  ctx.fillRect(x + 4, y + h - 9, w - 8, 6);
  ctx.fillStyle = plot.moisture < 25 ? '#f0a35a' : '#7fd0f0';
  ctx.fillRect(x + 5, y + h - 8, ((w - 10) * plot.moisture) / 100, 4);
  for (let i = 0; i < FERTILITY_MAX; i += 1) {
    ctx.fillStyle = i < plot.fertility ? '#c9e36b' : 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.arc(x + w - 9 - i * 8, y + 8, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawWaterButt(ctx, glow) {
  const { x, y, r } = LAYOUT.waterButt;
  ctx.fillStyle = 'rgba(30, 20, 10, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x + 4, y + 52, r + 6, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4f2a';
  ctx.fillRect(x - r, y - 8, r * 2, 58);
  ctx.strokeStyle = '#3e3a36';
  ctx.lineWidth = 4;
  for (const by of [y + 6, y + 36]) {
    ctx.beginPath();
    ctx.moveTo(x - r, by);
    ctx.lineTo(x + r, by);
    ctx.stroke();
  }
  ctx.fillStyle = '#5c3a1e';
  ctx.beginPath();
  ctx.ellipse(x, y - 8, r, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = glow ? '#9fe0ff' : '#5fa8c8';
  ctx.beginPath();
  ctx.ellipse(x, y - 8, r - 6, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.beginPath();
  ctx.ellipse(x - 10, y - 10, 8, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9b48a';
  ctx.fillRect(x + r - 4, y + 28, 12, 5);
}

export function drawCompostBin(ctx, amount) {
  const { x, y, w, h } = LAYOUT.compostBin;
  const left = x - w / 2;
  ctx.fillStyle = 'rgba(30, 20, 10, 0.25)';
  ctx.fillRect(left + 5, y + 6, w, h);
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(left, y, w, h);
  const fill = Math.min(1, amount / 6);
  ctx.fillStyle = '#3d2a17';
  ctx.fillRect(left + 6, y + 6 + (h - 12) * (1 - fill), w - 12, (h - 12) * fill);
  ctx.fillStyle = '#9a6b3f';
  for (let k = 0; k < 4; k += 1) ctx.fillRect(left, y + k * (h / 4), w, h / 8);
  ctx.fillStyle = '#6fae4c';
  for (let k = 0; k < Math.min(6, amount); k += 1) {
    ctx.beginPath();
    ctx.ellipse(left + 14 + k * 12, y - 2, 5, 3, k, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Evening warmth and dusk, then the weather's own light: rain streaks or a summer haze. */
export function drawSkyLight(ctx, progress, weather, t) {
  const w = LAYOUT.panelX;
  if (progress > 0.6) {
    ctx.fillStyle = `rgba(255, 140, 60, ${(progress - 0.6) * 0.35})`;
    ctx.fillRect(0, 0, w, VIEW.height);
  }
  if (progress > 0.85) {
    ctx.fillStyle = `rgba(40, 30, 90, ${(progress - 0.85) * 1.4})`;
    ctx.fillRect(0, 0, w, VIEW.height);
  }
  if (weather === 'rain') {
    ctx.fillStyle = 'rgba(60, 80, 110, 0.18)';
    ctx.fillRect(0, 0, w, VIEW.height);
    ctx.strokeStyle = 'rgba(200, 225, 255, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 90; i += 1) {
      const x = (i * 97 + t * 420) % w;
      const y = (i * 61 + t * 900) % VIEW.height;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 14);
    }
    ctx.stroke();
  } else if (weather === 'heat') {
    ctx.fillStyle = 'rgba(255, 200, 80, 0.12)';
    ctx.fillRect(0, 0, w, VIEW.height);
  } else if (weather === 'cloud') {
    ctx.fillStyle = 'rgba(90, 100, 110, 0.10)';
    ctx.fillRect(0, 0, w, VIEW.height);
  }
}

/** A small weather glyph: sun, cloud, rain or heat. */
export function drawWeatherIcon(ctx, kind, x, y, size) {
  const k = size / 24;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  if (kind === 'sun' || kind === 'heat') {
    ctx.fillStyle = kind === 'heat' ? '#f26b2a' : '#f5c518';
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
      ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    if (kind === 'rain') {
      ctx.strokeStyle = '#4a90d9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (const dx of [-5, 0, 5]) {
        ctx.moveTo(dx, 5);
        ctx.lineTo(dx - 2, 11);
      }
      ctx.stroke();
    }
    ctx.fillStyle = kind === 'rain' ? '#8a9bb0' : '#c4ccd6';
    ctx.beginPath();
    ctx.arc(-5, 0, 5.5, 0, Math.PI * 2);
    ctx.arc(2, -3, 7, 0, Math.PI * 2);
    ctx.arc(8, 1, 4.5, 0, Math.PI * 2);
    ctx.rect(-5, 0, 13, 5.5);
    ctx.fill();
  }
  ctx.restore();
}
