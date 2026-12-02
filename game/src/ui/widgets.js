// Drawing helpers the interface shares (rounded cards, text, buttons) and the list of clickable
// regions each frame registers, which input.js reads to turn a click into an action.

export const INK = '#3b2a1e';
export const PAPER = '#f7efd8';
export const PAPER_DARK = '#e8dcb9';
export const LEAF = '#4f8a3a';
export const GOLD = '#d9a62a';
export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
export const HAND = '"Comic Sans MS", "Segoe Print", "Trebuchet MS", cursive';

const hits = [];

export function clearHits() {
  hits.length = 0;
}

/** Registers a clickable rectangle for this frame; later registrations win. */
export function addHit(x, y, w, h, action, hint = null) {
  hits.push({ x, y, w, h, action, hint });
}

export function hitAt(px, py) {
  for (let i = hits.length - 1; i >= 0; i -= 1) {
    const h = hits[i];
    if (px >= h.x && px < h.x + h.w && py >= h.y && py < h.y + h.h) return h;
  }
  return null;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A paper card with a soft shadow and an optional ribbon title. */
export function card(ctx, x, y, w, h, title = null, tint = PAPER) {
  ctx.save();
  ctx.fillStyle = 'rgba(40, 25, 10, 0.28)';
  roundRect(ctx, x + 3, y + 4, w, h, 12);
  ctx.fill();
  ctx.fillStyle = tint;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 60, 30, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (title) {
    ctx.font = `bold 14px ${FONT}`;
    ctx.fillStyle = LEAF;
    roundRect(ctx, x + 10, y - 9, Math.min(w - 20, ctx.measureText(title).width + 22), 22, 8);
    ctx.fill();
    text(ctx, title, x + 20, y + 2, { size: 14, weight: 'bold', colour: '#fffbe9', baseline: 'middle' });
  }
  ctx.restore();
}

export function text(ctx, value, x, y, { size = 14, weight = 'normal', colour = INK, align = 'left', baseline = 'alphabetic', font = FONT, shadow = null } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (shadow) {
    ctx.fillStyle = shadow;
    ctx.fillText(value, x + 1, y + 2);
  }
  ctx.fillStyle = colour;
  ctx.fillText(value, x, y);
}

export function button(ctx, x, y, w, h, label, action, { colour = LEAF, ink = '#fffbe9', size = 13, disabled = false, hint = null } = {}) {
  ctx.save();
  ctx.globalAlpha = disabled ? 0.45 : 1;
  ctx.fillStyle = 'rgba(30, 20, 10, 0.3)';
  roundRect(ctx, x, y + 2, w, h, 7);
  ctx.fill();
  ctx.fillStyle = colour;
  roundRect(ctx, x, y, w, h, 7);
  ctx.fill();
  text(ctx, label, x + w / 2, y + h / 2 + 1, { size, weight: 'bold', colour: ink, align: 'center', baseline: 'middle' });
  ctx.restore();
  if (!disabled) addHit(x, y, w, h, action, hint);
}

/** A horizontal gauge filled to `share` (0..1). */
export function gauge(ctx, x, y, w, h, share, colour, back = 'rgba(60, 40, 20, 0.2)') {
  ctx.fillStyle = back;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  if (share > 0) {
    ctx.fillStyle = colour;
    roundRect(ctx, x, y, Math.max(h, w * Math.min(1, share)), h, h / 2);
    ctx.fill();
  }
}
