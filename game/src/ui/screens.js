// The full-screen cards over the garden: the title, the night's summary between days, the
// year-end results with its ribbon, and the how-to-play sheet.
import { CROPS, CROP_IDS, LAYOUT, SEASON_DAYS, VIEW, WEATHER } from '../config.js';
import { dayInfo } from '../calendar.js';
import { isRipe } from '../garden.js';
import { drawProduce, drawCrop } from '../art/plants.js';
import { drawWeatherIcon } from '../art/scenery.js';
import { drawTool } from '../art/tools.js';
import { GOLD, INK, LEAF, button, card, roundRect, text } from './widgets.js';

const CX = LAYOUT.panelX / 2;

function dim(ctx, alpha) {
  ctx.fillStyle = `rgba(25, 20, 40, ${alpha})`;
  ctx.fillRect(0, 0, LAYOUT.panelX, VIEW.height);
}

export function drawTitle(ctx, game, t, onStart) {
  dim(ctx, 0.35);
  const w = 600;
  const x = CX - w / 2;
  card(ctx, x, 150, w, 440);
  text(ctx, 'Thistledown', CX, 232, { size: 56, weight: 'bold', colour: LEAF, align: 'center', font: '"Georgia", serif', shadow: 'rgba(0,0,0,0.15)' });
  text(ctx, 'Allotment', CX, 286, { size: 44, weight: 'bold', colour: '#b0602b', align: 'center', font: '"Georgia", serif' });
  text(ctx, 'One year, three seasons, four raised beds.', CX, 322, { size: 17, colour: INK, align: 'center' });
  // a row of ripe crops bobbing in the breeze
  CROP_IDS.forEach((id, i) => {
    drawCrop(ctx, id, x + 70 + i * 66, 420, 1, 4, t);
  });
  ctx.fillStyle = 'rgba(90, 60, 30, 0.25)';
  ctx.fillRect(x + 40, 422, w - 80, 4);
  const lines = [
    'Till, sow, water and harvest. Damp soil grows; dry soil wilts.',
    'Fill villagers\' orders before their day, sell the rest at the stall.',
  ];
  lines.forEach((line, i) => text(ctx, line, CX, 462 + i * 22, { size: 14, colour: '#5a4a35', align: 'center' }));
  button(ctx, CX - 110, 516, 220, 48, 'Start the year  ⏎', onStart, { size: 19, colour: '#3f7f3a' });
}

export function drawNight(ctx, game, onWake) {
  const s = game.summary;
  dim(ctx, 0.62);
  const w = 520;
  const x = CX - w / 2;
  const y = 150;
  card(ctx, x, y, w, 420, null, '#f3ead2');
  const d = dayInfo(s.day);
  text(ctx, `Night falls on ${d.season.name} day ${d.dayOfSeason}`, CX, y + 46, { size: 26, weight: 'bold', colour: '#2f3a6a', align: 'center', font: '"Georgia", serif' });
  // a moon
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(x + w - 56, y + 40, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3ead2';
  ctx.beginPath();
  ctx.arc(x + w - 48, y + 34, 16, 0, Math.PI * 2);
  ctx.fill();
  const rows = [
    ['Plants that grew overnight', s.tally.grew, LEAF],
    ['Crops now ripe', s.tally.ripened, '#b0602b'],
    ['Thirsty plants (no growth)', s.tally.parched, '#c08a2a'],
    ['Withered from thirst', s.tally.withered, '#a03a2a'],
    ['Coins earned today', s.earned, '#8a6412'],
  ];
  if (s.expired > 0) rows.push(['Orders that ran out', s.expired, '#a03a2a']);
  if (s.newSeason) rows.push([`Out-of-season crops lost to ${s.newSeason.name}`, s.frost, '#a03a2a']);
  rows.forEach(([label, value, colour], i) => {
    const ry = y + 96 + i * 34;
    text(ctx, label, x + 50, ry, { size: 16, colour: INK });
    text(ctx, String(value), x + w - 50, ry, { size: 20, weight: 'bold', colour, align: 'right' });
    ctx.fillStyle = 'rgba(90, 60, 30, 0.12)';
    ctx.fillRect(x + 50, ry + 10, w - 100, 1);
  });
  // what will be waiting, ripe, in the morning
  const ripe = {};
  for (const plot of game.garden.plots) if (isRipe(plot.crop)) ripe[plot.crop.id] = (ripe[plot.crop.id] ?? 0) + 1;
  const ry = y + 104 + rows.length * 34;
  if (ry < y + 300 && Object.keys(ripe).length > 0) {
    text(ctx, 'Ripe at dawn:', x + 50, ry + 8, { size: 14, weight: 'bold', colour: '#7a6a50' });
    Object.entries(ripe).forEach(([id, count], i) => {
      drawProduce(ctx, id, x + 170 + i * 66, ry + 2, 24);
      text(ctx, `×${count}`, x + 186 + i * 66, ry + 10, { size: 13, weight: 'bold' });
    });
  }
  const fy = y + 330;
  drawWeatherIcon(ctx, s.nextWeather, x + 66, fy, 30);
  const next = dayInfo(s.day + 1);
  text(ctx, `Tomorrow: ${WEATHER[s.nextWeather].name}${s.nextWeather === 'rain' ? ' (the rain waters every bed)' : s.nextWeather === 'heat' ? ' (soil dries fast)' : ''}`, x + 92, fy + 6, { size: 15, weight: 'bold', colour: INK });
  if (s.newSeason) text(ctx, `${next.season.name} begins: new seeds at the stall.`, x + 92, fy + 28, { size: 13, colour: '#b0602b' });
  button(ctx, CX - 100, y + 376, 200, 34, 'Sleep till dawn  ⏎', onWake, { size: 16, colour: '#2f3a6a' });
}

export function drawYearEnd(ctx, game, onRestart) {
  dim(ctx, 0.55);
  const w = 600;
  const x = CX - w / 2;
  const y = 120;
  card(ctx, x, y, w, 500, null, '#f7efd8');
  text(ctx, 'The year is done', CX, y + 54, { size: 34, weight: 'bold', colour: '#b0602b', align: 'center', font: '"Georgia", serif' });
  text(ctx, 'The Thistledown village show judges your allotment.', CX, y + 82, { size: 15, colour: '#5a4a35', align: 'center' });
  // the rosette
  const rx = CX;
  const ry = y + 170;
  const ribbon = game.ribbon();
  const colour = ribbon.startsWith('Golden') ? GOLD : ribbon.startsWith('Blue') ? '#2f6fbf' : ribbon.startsWith('Red') ? '#c0402b' : ribbon.startsWith('Green') ? '#3f8f3a' : '#9a8a70';
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(rx - 16, ry + 20);
  ctx.lineTo(rx - 30, ry + 76);
  ctx.lineTo(rx - 14, ry + 66);
  ctx.lineTo(rx - 4, ry + 80);
  ctx.lineTo(rx + 4, ry + 24);
  ctx.moveTo(rx + 16, ry + 20);
  ctx.lineTo(rx + 30, ry + 76);
  ctx.lineTo(rx + 14, ry + 66);
  ctx.lineTo(rx + 4, ry + 80);
  ctx.lineTo(rx - 4, ry + 24);
  ctx.fill();
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(rx + Math.cos(a) * 36, ry + Math.sin(a) * 36, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fffbe9';
  ctx.beginPath();
  ctx.arc(rx, ry, 30, 0, Math.PI * 2);
  ctx.fill();
  drawProduce(ctx, 'sunflower', rx, ry, 34);
  text(ctx, ribbon, CX, y + 296, { size: 28, weight: 'bold', colour, align: 'center', font: '"Georgia", serif' });
  const rows = [
    ['Final worth', `${game.worth()} coins`],
    ['Crops harvested', String(game.stats.harvested)],
    ['Orders filled', String(game.stats.ordersFilled)],
    ['Plants lost', String(game.stats.withered)],
  ];
  rows.forEach(([label, value], i) => {
    const cx = x + 60 + (i % 2) * 250;
    const cy = y + 340 + Math.floor(i / 2) * 44;
    text(ctx, label, cx, cy, { size: 14, colour: '#7a6a50' });
    text(ctx, value, cx, cy + 22, { size: 20, weight: 'bold', colour: INK });
  });
  button(ctx, CX - 110, y + 440, 220, 42, 'Plant a new year  ⏎', onRestart, { size: 17, colour: '#3f7f3a' });
}

export function drawHelp(ctx, onClose) {
  dim(ctx, 0.5);
  const w = 640;
  const x = CX - w / 2;
  const y = 110;
  card(ctx, x, y, w, 540);
  text(ctx, 'How to garden', CX, y + 46, { size: 28, weight: 'bold', colour: LEAF, align: 'center', font: '"Georgia", serif' });
  const tools = [
    ['hoe', '1  Hoe', 'Till lawn into soil; clear withered plants.'],
    ['seeds', '2  Seed bag', 'Sow the chosen packet (Q / E or click a packet).'],
    ['can', '3  Watering can', 'Pour on a plot (+60% moisture). R refills.'],
    ['sickle', '4  Sickle', 'Harvest ripe crops. Peas and tomatoes regrow.'],
    ['compost', '5  Compost', 'Enrich soil: rich soil grows a third faster.'],
  ];
  tools.forEach(([id, name, help], i) => {
    const ty = y + 84 + i * 56;
    ctx.fillStyle = '#efe2bf';
    roundRect(ctx, x + 30, ty, 56, 48, 8);
    ctx.fill();
    drawTool(ctx, id, x + 58, ty + 24, 34, 0, { cropId: 'carrot' });
    text(ctx, name, x + 100, ty + 20, { size: 16, weight: 'bold' });
    text(ctx, help, x + 100, ty + 40, { size: 13.5, colour: '#5a4a35' });
  });
  const rules = [
    'A crop grows one step each night its soil is damp (25%+). Dry nights stall it; three in a row wither it.',
    'Soil dries overnight by the day\'s weather; rain soaks every bed. Water and soil carry between days.',
    `Each season lasts ${SEASON_DAYS} days. At the turn, crops out of season are lost. Day ${SEASON_DAYS} is the Village Show:`,
    'orders due that day pay double. Mouse: click plots. Keys: arrows/WASD + Space act on the highlighted plot.',
  ];
  rules.forEach((line, i) => text(ctx, line, x + 30, y + 382 + i * 22, { size: 13, colour: INK }));
  CROP_IDS.slice(0, 8).forEach((id, i) => {
    drawProduce(ctx, id, x + 60 + i * 74, y + 482, 22);
    text(ctx, `${CROPS[id].days}d`, x + 60 + i * 74, y + 510, { size: 11, colour: '#7a6a50', align: 'center' });
  });
  button(ctx, x + w - 120, y + 12, 100, 28, 'Close  [H]', onClose, { size: 12, colour: '#7a6a50' });
}
