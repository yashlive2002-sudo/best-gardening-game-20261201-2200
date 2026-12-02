// The crops, drawn in code at every stage: a seed mound, a sprout, a young plant, a budding one and
// a ripe one with its produce showing. Each crop has its own shape so it reads at a glance.
import { CROPS } from '../config.js';

/** Mixes two #rrggbb colours; `t` 0 gives a, 1 gives b. */
export function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift) => Math.round(((pa >> shift) & 255) * (1 - t) + ((pb >> shift) & 255) * t);
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}

const DRY_LEAF = '#b59a4a';
const DEAD = '#7a5a36';

function leaf(ctx, x, y, length, width, angle, colour, vein = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(width, -length * 0.45, 0, -length);
  ctx.quadraticCurveTo(-width, -length * 0.45, 0, 0);
  ctx.fill();
  if (vein) {
    ctx.strokeStyle = 'rgba(255, 255, 230, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, -length * 0.85);
    ctx.stroke();
  }
  ctx.restore();
}

function stem(ctx, x, y, height, colour, width = 3, bend = 0) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + bend, y - height / 2, x + bend * 0.4, y - height);
  ctx.stroke();
}

function ball(ctx, x, y, r, colour, shine = true) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (shine && r > 2.5) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function seedMound(ctx, x, y, colour) {
  ctx.fillStyle = 'rgba(70, 45, 25, 0.55)';
  ctx.beginPath();
  ctx.ellipse(x, y, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ball(ctx, x - 4, y - 2, 2.4, colour, false);
  ball(ctx, x + 4, y - 1, 2.4, colour, false);
}

function sprout(ctx, x, y, colour, sway) {
  stem(ctx, x, y, 12, colour, 2.5, sway * 20);
  leaf(ctx, x + sway * 8, y - 11, 10, 6, -1.0, colour);
  leaf(ctx, x + sway * 8, y - 11, 10, 6, 1.0, colour);
}

/** A little signpost stake naming the crop, pushed into the soil beside a seed. */
function stake(ctx, x, y, colour) {
  ctx.fillStyle = '#d8c39a';
  ctx.fillRect(x - 1.5, y - 18, 3, 18);
  ctx.fillStyle = colour;
  ctx.fillRect(x - 6, y - 22, 12, 8);
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.6)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 6, y - 22, 12, 8);
}

const DRAWERS = {
  radish(ctx, x, y, s, stage, g, sway) {
    const n = stage >= 3 ? 6 : 4;
    for (let i = 0; i < n; i += 1) leaf(ctx, x, y - 4, 16 + 10 * s, 7 + 3 * s, -1.1 + (2.2 * i) / (n - 1) + sway, g.leaf);
    if (stage >= 3) {
      const r = stage === 4 ? 9 : 5;
      ball(ctx, x, y - 1, r, g.fruit);
      if (stage === 4) {
        ctx.strokeStyle = '#f4f0e6';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y + r - 1);
        ctx.lineTo(x + 1, y + r + 5);
        ctx.stroke();
      }
    }
  },
  lettuce(ctx, x, y, s, stage, g, sway) {
    const rings = stage >= 3 ? 3 : 2;
    for (let ring = 0; ring < rings; ring += 1) {
      const count = 7 - ring * 2;
      const length = (14 + 12 * s) * (1 - ring * 0.25);
      const colour = ring === rings - 1 && stage === 4 ? g.fruit : mix(g.leafHex, '#d9f0a0', ring * 0.3);
      for (let i = 0; i < count; i += 1) leaf(ctx, x, y - 2 - ring * 3, length, 9 + 4 * s, -1.35 + (2.7 * i) / (count - 1) + sway * 0.5, colour, false);
    }
    if (stage === 4) ball(ctx, x, y - 12, 9, mix(g.leafHex, '#eaffb8', 0.5), false);
  },
  carrot(ctx, x, y, s, stage, g, sway) {
    const fronds = stage >= 3 ? 5 : 3;
    for (let i = 0; i < fronds; i += 1) {
      const a = -0.7 + (1.4 * i) / (fronds - 1) + sway;
      const len = 18 + 18 * s;
      ctx.save();
      ctx.translate(x, y - 3);
      ctx.rotate(a);
      stem(ctx, 0, 0, len, g.leaf, 2);
      for (let k = 1; k <= 4; k += 1) {
        leaf(ctx, 0, -len * (k / 5), 6 + 2 * s, 3, -0.9, g.leaf, false);
        leaf(ctx, 0, -len * (k / 5), 6 + 2 * s, 3, 0.9, g.leaf, false);
      }
      ctx.restore();
    }
    if (stage >= 3) {
      ctx.fillStyle = g.fruit;
      ctx.beginPath();
      const w = stage === 4 ? 9 : 5;
      ctx.moveTo(x - w, y - 4);
      ctx.lineTo(x + w, y - 4);
      ctx.lineTo(x, y + (stage === 4 ? 12 : 5));
      ctx.fill();
    }
  },
  pea(ctx, x, y, s, stage, g, sway) {
    // A twig trellis the vine climbs.
    ctx.strokeStyle = '#8a6a44';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 10, y);
    ctx.lineTo(x - 6, y - 50 * Math.max(0.5, s));
    ctx.moveTo(x + 10, y);
    ctx.lineTo(x + 6, y - 50 * Math.max(0.5, s));
    ctx.stroke();
    const h = 20 + 34 * s;
    ctx.strokeStyle = g.leaf;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k <= 12; k += 1) {
      const t = k / 12;
      const px = x + Math.sin(t * 9 + sway * 10) * 8;
      const py = y - t * h;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    for (let k = 1; k <= 5; k += 1) {
      const t = k / 6;
      leaf(ctx, x + Math.sin(t * 9) * 8, y - t * h, 9 + 3 * s, 5, k % 2 ? 1.1 : -1.1, g.leaf, false);
    }
    if (stage === 3) for (let k = 0; k < 3; k += 1) ball(ctx, x - 8 + k * 8, y - h * (0.45 + k * 0.15), 3, '#fdfdf4', false);
    if (stage === 4) {
      for (let k = 0; k < 4; k += 1) {
        ctx.save();
        ctx.translate(x - 12 + k * 8, y - h * (0.3 + k * 0.15));
        ctx.rotate(0.4 - k * 0.25);
        ctx.fillStyle = g.fruit;
        ctx.beginPath();
        ctx.ellipse(0, 0, 4, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.fillRect(-1, -7, 1.5, 12);
        ctx.restore();
      }
    }
  },
  tomato(ctx, x, y, s, stage, g, sway) {
    ctx.fillStyle = '#9b7a50';
    ctx.fillRect(x + 9, y - 56 * Math.max(0.55, s), 3, 56 * Math.max(0.55, s));
    const h = 18 + 34 * s;
    stem(ctx, x, y, h, g.leaf, 3, sway * 30);
    for (let k = 0; k < 5; k += 1) {
      const t = 0.25 + k * 0.17;
      leaf(ctx, x + sway * 10, y - h * t, 12 + 5 * s, 7, k % 2 ? 1.2 : -1.2, g.leaf);
    }
    if (stage >= 3) {
      const colour = stage === 4 ? g.fruit : '#8fc95a';
      ball(ctx, x - 9, y - h * 0.45, stage === 4 ? 7 : 5, colour);
      ball(ctx, x + 4, y - h * 0.62, stage === 4 ? 6.5 : 4.5, colour);
      ball(ctx, x - 3, y - h * 0.3, stage === 4 ? 6 : 4, colour);
      if (stage === 4) ball(ctx, x + 6, y - h * 0.35, 5.5, mix('#e5412f', '#f39a2d', 0.4));
    }
  },
  sunflower(ctx, x, y, s, stage, g, sway) {
    const h = 20 + 52 * s;
    stem(ctx, x, y, h, g.leaf, 4, sway * 40);
    for (let k = 0; k < 4; k += 1) leaf(ctx, x + sway * 15, y - h * (0.25 + k * 0.17), 14 + 6 * s, 9, k % 2 ? 1.15 : -1.15, g.leaf);
    const hx = x + sway * 16;
    const hy = y - h;
    if (stage === 3) ball(ctx, hx, hy, 7, '#7fae4a', false);
    if (stage === 4) {
      ctx.fillStyle = g.fruit;
      for (let i = 0; i < 14; i += 1) {
        const a = (i / 14) * Math.PI * 2;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, -13, 4, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ball(ctx, hx, hy, 9, '#6b3f1d', false);
      ctx.fillStyle = 'rgba(255, 220, 120, 0.5)';
      for (let i = 0; i < 6; i += 1) ctx.fillRect(hx - 5 + (i % 3) * 4, hy - 3 + Math.floor(i / 3) * 4, 1.6, 1.6);
    }
  },
  pumpkin(ctx, x, y, s, stage, g, sway) {
    ctx.strokeStyle = g.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 24 * s, y - 4);
    ctx.quadraticCurveTo(x, y - 14 - sway * 20, x + 26 * s, y - 2);
    ctx.stroke();
    for (let k = 0; k < 4; k += 1) {
      const px = x - 22 * s + k * 15 * s;
      ctx.fillStyle = g.leaf;
      ctx.beginPath();
      ctx.arc(px, y - 14 - (k % 2) * 6, 7 + 6 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 220, 0.18)';
      ctx.beginPath();
      ctx.arc(px - 2, y - 17 - (k % 2) * 6, 3 + 2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage >= 3) {
      const r = stage === 4 ? 17 : 8;
      const colour = stage === 4 ? g.fruit : '#a8c86a';
      for (let k = -1; k <= 1; k += 1) {
        ctx.fillStyle = k === 0 ? colour : mix(stage === 4 ? '#f39a2d' : '#a8c86a', '#7a3d10', 0.18);
        ctx.beginPath();
        ctx.ellipse(x + 6 + k * r * 0.45, y - r * 0.55, r * 0.6, r * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#5b7a2a';
      ctx.fillRect(x + 5, y - r * 1.35, 3, 6);
    } else if (stage === 2) ball(ctx, x + 8, y - 22, 3.5, '#ffd84d', false);
  },
  beet(ctx, x, y, s, stage, g, sway) {
    const n = stage >= 3 ? 6 : 4;
    for (let i = 0; i < n; i += 1) {
      const a = -1.0 + (2.0 * i) / (n - 1) + sway;
      ctx.save();
      ctx.translate(x, y - 4);
      ctx.rotate(a);
      stem(ctx, 0, 0, 8 + 8 * s, '#b3245e', 2.5);
      leaf(ctx, 0, -6 - 6 * s, 14 + 8 * s, 8 + 2 * s, 0, g.leaf);
      ctx.restore();
    }
    if (stage >= 3) ball(ctx, x, y, stage === 4 ? 10 : 6, g.fruit);
  },
};

/**
 * Draws one crop standing on soil at (x, y). `progress` 0..1 is its growth toward ripe (the art
 * scales smoothly with it), `stage` the stage shown, `t` the time for the breeze, and the flags say
 * whether it is parched or dead.
 */
export function drawCrop(ctx, cropId, x, y, progress, stage, t, { thirsty = false, dead = false } = {}) {
  const def = CROPS[cropId];
  if (dead) {
    ctx.strokeStyle = DEAD;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 4, y - 14, x + 14, y - 10);
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 6, y - 10, x - 12, y - 4);
    ctx.stroke();
    leaf(ctx, x + 14, y - 10, 9, 5, 2.2, DEAD, false);
    leaf(ctx, x - 12, y - 4, 8, 5, -2.0, DEAD, false);
    return;
  }
  const droop = thirsty ? 0.35 : 0;
  const sway = Math.sin(t * 1.7 + x * 0.07 + y * 0.03) * 0.06 + droop * (x % 2 ? 1 : -1) * 0.4;
  const leafHex = thirsty ? DRY_LEAF : def.leaf;
  const g = { leaf: thirsty ? mix(def.leaf, DRY_LEAF, 0.65) : def.leaf, leafHex, fruit: thirsty ? mix(def.colour, DRY_LEAF, 0.3) : def.colour };
  if (stage <= 0) {
    seedMound(ctx, x, y, '#e9d6a2');
    stake(ctx, x + 18, y + 4, def.colour);
    return;
  }
  if (stage === 1) {
    sprout(ctx, x, y, g.leaf, sway);
    return;
  }
  const s = Math.max(0.2, Math.min(1, progress));
  DRAWERS[cropId](ctx, x, y, s, stage, g, sway);
}

/** The produce on its own, for the basket, the orders and the floating harvest pop. */
export function drawProduce(ctx, cropId, x, y, size) {
  const def = CROPS[cropId];
  const k = size / 24;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  const green = def.leaf;
  switch (cropId) {
    case 'radish':
      leaf(ctx, 0, -6, 10, 5, -0.4, green, false);
      leaf(ctx, 0, -6, 10, 5, 0.4, green, false);
      ball(ctx, 0, 2, 8, def.colour);
      break;
    case 'lettuce':
      for (let i = 0; i < 5; i += 1) leaf(ctx, 0, 8, 16, 9, -1.2 + i * 0.6, mix(green, '#d9f0a0', i * 0.12), false);
      ball(ctx, 0, -1, 7, '#c6ea86', false);
      break;
    case 'carrot':
      leaf(ctx, 0, -6, 9, 3, -0.4, green, false);
      leaf(ctx, 0, -6, 9, 3, 0.4, green, false);
      ctx.fillStyle = def.colour;
      ctx.beginPath();
      ctx.moveTo(-6, -6);
      ctx.lineTo(6, -6);
      ctx.lineTo(0, 13);
      ctx.fill();
      break;
    case 'pea':
      ctx.rotate(0.5);
      ctx.fillStyle = def.colour;
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let i = -1; i <= 1; i += 1) ball(ctx, 0, i * 6, 3, '#b9ec8a', false);
      break;
    case 'tomato':
      ball(ctx, 0, 1, 10, def.colour);
      ctx.fillStyle = green;
      for (let i = 0; i < 5; i += 1) leaf(ctx, 0, -8, 6, 2.5, -1.4 + i * 0.7, green, false);
      break;
    case 'sunflower':
      ctx.fillStyle = def.colour;
      for (let i = 0; i < 12; i += 1) {
        ctx.save();
        ctx.rotate((i / 12) * Math.PI * 2);
        ctx.beginPath();
        ctx.ellipse(0, -8, 3, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ball(ctx, 0, 0, 6, '#6b3f1d', false);
      break;
    case 'pumpkin':
      for (let i = -1; i <= 1; i += 1) {
        ctx.fillStyle = i === 0 ? def.colour : '#dc8124';
        ctx.beginPath();
        ctx.ellipse(i * 5, 2, 7, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#5b7a2a';
      ctx.fillRect(-1.5, -11, 3, 5);
      break;
    case 'beet':
      leaf(ctx, 0, -6, 11, 5, -0.4, green, false);
      leaf(ctx, 0, -6, 11, 5, 0.4, green, false);
      ball(ctx, 0, 3, 8, def.colour);
      break;
    default:
      ball(ctx, 0, 0, 8, def.colour);
  }
  ctx.restore();
}
