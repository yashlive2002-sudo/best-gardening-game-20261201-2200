// Little moving touches that answer every action: water droplets from the can, soil crumbs from
// the hoe, a harvested crop that pops up and flies to the basket, floating coin numbers, and the
// season's drifting petals or leaves.
import { LAYOUT, VIEW } from './config.js';
import { plotRect } from './garden.js';
import { drawProduce } from './art/plants.js';
import { text } from './ui/widgets.js';

export function makeFx() {
  return { particles: [], pops: [], floaters: [], pour: 0, pourPlot: null };
}

function centre(plot) {
  const r = plotRect(plot);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

/** Turns the game's events into effects, with `random` (Math.random in play, seeded in shots). */
export function react(fx, events, random) {
  for (const e of events) {
    if (e.type === 'water') {
      const c = centre(e.plot);
      fx.pour = 0.5;
      fx.pourPlot = e.plot;
      for (let i = 0; i < 22; i += 1) {
        fx.particles.push({ x: c.x + 24 + random() * 10, y: c.y - 34, vx: -30 - random() * 40, vy: 30 + random() * 50, life: 0.6 + random() * 0.3, colour: '#8fd8ff', size: 2.5 });
      }
    } else if (e.type === 'till' || e.type === 'clear' || e.type === 'plant' || e.type === 'compost') {
      const c = centre(e.plot);
      const colour = e.type === 'compost' ? '#3d2a17' : e.type === 'plant' ? '#e9d6a2' : '#8a5e36';
      for (let i = 0; i < 14; i += 1) {
        fx.particles.push({ x: c.x + (random() - 0.5) * 40, y: c.y + 10, vx: (random() - 0.5) * 90, vy: -60 - random() * 80, life: 0.5 + random() * 0.3, colour, size: 3, gravity: 320 });
      }
    } else if (e.type === 'harvest') {
      const c = centre(e.plot);
      fx.pops.push({ cropId: e.cropId, x: c.x, y: c.y - 10, age: 0 });
      fx.floaters.push({ text: '+1', x: c.x + 16, y: c.y - 30, age: 0, colour: '#fff4a8' });
    } else if (e.type === 'coins') {
      fx.floaters.push({ text: `+${e.amount}c`, x: LAYOUT.panelX - 60, y: 60, age: 0, colour: '#ffd84d' });
    }
  }
}

export function stepFx(fx, dt) {
  fx.pour = Math.max(0, fx.pour - dt);
  for (const p of fx.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.gravity ?? 200) * dt;
    p.life -= dt;
  }
  fx.particles = fx.particles.filter((p) => p.life > 0);
  for (const pop of fx.pops) pop.age += dt;
  fx.pops = fx.pops.filter((pop) => pop.age < 0.9);
  for (const f of fx.floaters) f.age += dt;
  fx.floaters = fx.floaters.filter((f) => f.age < 1.2);
}

export function drawFx(ctx, fx) {
  for (const p of fx.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 3);
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const pop of fx.pops) {
    // up out of the soil, then away toward the basket on the side panel
    const t = pop.age / 0.9;
    const x = pop.x + (LAYOUT.panelX + 60 - pop.x) * Math.max(0, t - 0.45) * 1.8;
    const y = pop.y - Math.sin(Math.min(1, t * 2) * Math.PI * 0.5) * 34 + Math.max(0, t - 0.45) * 220;
    drawProduce(ctx, pop.cropId, x, y, 34 - t * 10);
  }
  for (const f of fx.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1.2);
    text(ctx, f.text, f.x, f.y - f.age * 30, { size: 20, weight: 'bold', colour: f.colour, align: 'center', shadow: 'rgba(0,0,0,0.5)' });
  }
  ctx.globalAlpha = 1;
}

/** Petals in spring, seeds of fluff in summer, falling leaves in autumn. */
export function drawDrift(ctx, season, t) {
  const colours = { spring: '#f7c6d9', summer: '#fffbe0', autumn: '#d9772f' };
  ctx.fillStyle = colours[season.id];
  for (let i = 0; i < 18; i += 1) {
    const x = (i * 131 + t * (18 + (i % 5) * 6)) % LAYOUT.panelX;
    const y = (i * 89 + t * (22 + (i % 3) * 7)) % (VIEW.height - 80);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * (i % 2 ? 1 : -1) + i);
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.ellipse(0, 0, season.id === 'autumn' ? 5 : 3.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
