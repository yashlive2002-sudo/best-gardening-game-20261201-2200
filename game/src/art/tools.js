// The gardener's tools, drawn in code: hoe, seed bag, watering can, sickle and compost sack, for
// the toolbar and for the tool held in hand over the garden (the can tips and pours as it works).
import { CROPS } from '../config.js';

function handle(ctx, x1, y1, x2, y2, width = 5) {
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 220, 170, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x1 - 1, y1 - 1);
  ctx.lineTo(x2 - 1, y2 - 1);
  ctx.stroke();
}

export function drawWateringCan(ctx, level = 1) {
  // Body, spout and rose, in a sage-green enamel with a brass band; origin at the body's centre.
  ctx.fillStyle = '#5f9e8f';
  ctx.strokeStyle = '#2f5a52';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -12);
  ctx.lineTo(14, -12);
  ctx.lineTo(16, 14);
  ctx.lineTo(-16, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // water level window
  ctx.fillStyle = 'rgba(20, 50, 60, 0.5)';
  ctx.fillRect(-9, -6, 6, 16);
  ctx.fillStyle = '#7fd0f0';
  const h = 16 * Math.max(0, Math.min(1, level));
  ctx.fillRect(-9, 10 - h, 6, h);
  ctx.fillStyle = '#d8b04a';
  ctx.fillRect(-15, 4, 30, 4);
  // spout
  ctx.strokeStyle = '#5f9e8f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(13, 6);
  ctx.lineTo(32, -14);
  ctx.stroke();
  ctx.fillStyle = '#d8b04a';
  ctx.beginPath();
  ctx.ellipse(34, -16, 5, 7, -0.8, 0, Math.PI * 2);
  ctx.fill();
  // handle
  ctx.strokeStyle = '#2f5a52';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-6, -12, 12, Math.PI, Math.PI * 1.95);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fillRect(8, -9, 3, 18);
}

function drawHoe(ctx) {
  handle(ctx, -18, 22, 14, -20);
  ctx.fillStyle = '#9aa3a8';
  ctx.strokeStyle = '#4c5458';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(10, -22);
  ctx.lineTo(26, -14);
  ctx.lineTo(22, -6);
  ctx.lineTo(8, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawSeedBag(ctx, cropId) {
  const colour = CROPS[cropId]?.colour ?? '#c9a66b';
  ctx.fillStyle = '#e9d8b0';
  ctx.strokeStyle = '#8a6a44';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -18);
  ctx.lineTo(14, -18);
  ctx.lineTo(16, 18);
  ctx.lineTo(-16, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(0, 2, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.arc(-3, -1, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a44';
  ctx.beginPath();
  ctx.moveTo(-14, -12);
  ctx.lineTo(14, -12);
  ctx.stroke();
}

function drawSickle(ctx) {
  handle(ctx, -14, 22, -6, 2, 6);
  ctx.strokeStyle = '#b8c2c6';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(6, -6, 16, Math.PI * 0.75, Math.PI * 2.05);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(6, -6, 14, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
}

function drawCompostSack(ctx) {
  ctx.fillStyle = '#a07648';
  ctx.strokeStyle = '#5c3f22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -16);
  ctx.quadraticCurveTo(-20, 4, -15, 18);
  ctx.lineTo(15, 18);
  ctx.quadraticCurveTo(20, 4, 12, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4a3020';
  ctx.beginPath();
  ctx.ellipse(0, -16, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6fae4c';
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(8, -4, 2, -10);
  ctx.quadraticCurveTo(-6, -2, 0, 2);
  ctx.fill();
}

/**
 * Draws a tool centred at (x, y), scaled so its body is about `size` across. `tilt` rotates it
 * (the can pours), and `opts` carries the can's water level and the seed bag's crop.
 */
export function drawTool(ctx, id, x, y, size, tilt = 0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  const k = size / 48;
  ctx.scale(k, k);
  switch (id) {
    case 'hoe': drawHoe(ctx); break;
    case 'seeds': drawSeedBag(ctx, opts.cropId); break;
    case 'can': drawWateringCan(ctx, opts.level ?? 1); break;
    case 'sickle': drawSickle(ctx); break;
    case 'compost': drawCompostSack(ctx); break;
    default: break;
  }
  ctx.restore();
}

/** The gardener's gloved hand gripping the held tool, drawn under it at (x, y). */
export function drawGlove(ctx, x, y, size) {
  const k = size / 48;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.fillStyle = '#c8553d';
  ctx.strokeStyle = '#7a2f20';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 9, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e9c46a';
  ctx.fillRect(-14, 5, 14, 8);
  ctx.restore();
}
