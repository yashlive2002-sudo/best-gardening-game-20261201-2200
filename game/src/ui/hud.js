// The interface around the beds: the top bar (season, day, clock, weather, purse), the side panel
// (the season's calendar, the seed and harvest inventory, the orders board and the market stall)
// and the toolbar (the five tools, the can's water and the end-of-day button).
import { CAN_CAPACITY, COMPOST_PRICE, CROPS, CROP_IDS, LAYOUT, SEASON_DAYS, SEASONS, STAGE_NAMES, TOOLS, VIEW, WEATHER } from '../config.js';
import { dayInfo, dayProgress, formatClock } from '../calendar.js';
import { growthStage, isRipe, plotRect } from '../garden.js';
import { canFill, sellPrice } from '../market.js';
import { basketCount } from '../inventory.js';
import { drawProduce } from '../art/plants.js';
import { drawTool } from '../art/tools.js';
import { drawWeatherIcon } from '../art/scenery.js';
import { GOLD, INK, LEAF, PAPER, PAPER_DARK, addHit, button, card, gauge, roundRect, text } from './widgets.js';

const PX = LAYOUT.panelX;
const PW = VIEW.width - PX;

export function drawTopBar(ctx, game) {
  const info = game.info;
  ctx.fillStyle = '#3f5f34';
  ctx.fillRect(0, 0, PX, LAYOUT.topBar);
  ctx.fillStyle = '#35522b';
  ctx.fillRect(0, LAYOUT.topBar - 6, PX, 6);
  text(ctx, 'Thistledown Allotment', 20, 40, { size: 26, weight: 'bold', colour: '#fff4d2', font: '"Georgia", serif', shadow: 'rgba(0,0,0,0.35)' });
  // season badge and day
  ctx.fillStyle = info.season.accent;
  roundRect(ctx, 330, 14, 112, 36, 18);
  ctx.fill();
  text(ctx, info.season.name, 386, 33, { size: 17, weight: 'bold', colour: INK, align: 'center', baseline: 'middle' });
  text(ctx, `Day ${info.dayOfSeason} of ${SEASON_DAYS}`, 456, 30, { size: 17, weight: 'bold', colour: '#fff4d2' });
  text(ctx, `${info.weekday}${info.isShowDay ? ' · Village Show!' : ''}`, 456, 49, { size: 13, colour: '#d7e8c0' });
  // clock with a sun travelling its arc
  const p = dayProgress(game.minutes);
  ctx.strokeStyle = 'rgba(255, 244, 210, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(640, 56, 40, Math.PI, Math.PI * 2);
  ctx.stroke();
  const a = Math.PI + Math.PI * p;
  ctx.fillStyle = p > 0.85 ? '#f08a5a' : '#ffd84d';
  ctx.beginPath();
  ctx.arc(640 + Math.cos(a) * 40, 56 + Math.sin(a) * 40, 6, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, game.screen === 'night' ? 'Night' : formatClock(game.minutes), 640, 51, { size: 15, weight: 'bold', colour: '#fff4d2', align: 'center' });
  drawWeatherIcon(ctx, game.todayWeather, 722, 32, 30);
  text(ctx, WEATHER[game.todayWeather].name, 742, 37, { size: 15, weight: 'bold', colour: '#fff4d2' });
  // purse
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(842, 32, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6412';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'c', 842, 33, { size: 14, weight: 'bold', colour: '#8a6412', align: 'center', baseline: 'middle' });
  text(ctx, String(game.inventory.coins), 862, 40, { size: 24, weight: 'bold', colour: '#fff4d2' });
}

export function drawPanel(ctx, game) {
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(PX, 0, PW, VIEW.height);
  ctx.fillStyle = 'rgba(255, 230, 190, 0.06)';
  for (let y = 0; y < VIEW.height; y += 28) ctx.fillRect(PX, y, PW, 2);
  drawCalendar(ctx, game, PX + 12, 18, PW - 24, 178);
  drawInventory(ctx, game, PX + 12, 214, PW - 24, 254);
  drawOrders(ctx, game, PX + 12, 486, PW - 24, 168);
  drawStall(ctx, game, PX + 12, 672, PW - 24, 116);
}

function drawCalendar(ctx, game, x, y, w, h) {
  const info = game.info;
  ctx.font = 'bold 14px sans-serif';
  card(ctx, x, y, w, h, `${info.season.name} calendar`);
  const first = info.seasonIndex * SEASON_DAYS;
  const cw = (w - 20) / 5;
  const ch = 58;
  for (let i = 0; i < SEASON_DAYS; i += 1) {
    const day = first + i;
    const cx = x + 10 + (i % 5) * cw;
    const cy = y + 20 + Math.floor(i / 5) * (ch + 4);
    const d = dayInfo(day);
    const past = day < game.day;
    const today = day === game.day;
    ctx.fillStyle = today ? '#fff2a8' : past ? PAPER_DARK : '#fffaf0';
    roundRect(ctx, cx + 2, cy, cw - 4, ch, 6);
    ctx.fill();
    if (today) {
      ctx.strokeStyle = '#d0402b';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    text(ctx, String(d.dayOfSeason), cx + 8, cy + 15, { size: 13, weight: 'bold', colour: past ? '#9a8a70' : INK });
    text(ctx, d.weekday, cx + cw - 8, cy + 14, { size: 10, colour: '#8a7a60', align: 'right' });
    // the forecast is honest for three days ahead; further days show a question mark
    if (day >= game.day && day <= game.day + 3) drawWeatherIcon(ctx, game.weather[day], cx + cw / 2, cy + 36, 22);
    else if (!past) text(ctx, '?', cx + cw / 2, cy + 42, { size: 16, weight: 'bold', colour: '#c0b090', align: 'center' });
    else {
      ctx.strokeStyle = '#7aa05a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + cw / 2 - 8, cy + 36);
      ctx.lineTo(cx + cw / 2 - 2, cy + 42);
      ctx.lineTo(cx + cw / 2 + 9, cy + 29);
      ctx.stroke();
    }
    if (d.isShowDay) {
      ctx.fillStyle = '#2f6fbf';
      ctx.beginPath();
      ctx.arc(cx + cw - 12, cy + ch - 12, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx + cw - 15, cy + ch - 9, 2.5, 7);
      ctx.fillRect(cx + cw - 11, cy + ch - 9, 2.5, 7);
    }
    const due = game.market.orders.filter((o) => !o.done && o.due === day);
    if (due.length > 0) {
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.arc(cx + 11, cy + ch - 11, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // the year's three seasons, the current one lit
  const sy = y + h - 22;
  SEASONS.forEach((season, i) => {
    const sw = (w - 20) / 3;
    ctx.fillStyle = i === info.seasonIndex ? season.accent : 'rgba(120, 100, 70, 0.18)';
    roundRect(ctx, x + 10 + i * sw + 2, sy, sw - 4, 15, 7);
    ctx.fill();
    text(ctx, season.name, x + 10 + i * sw + sw / 2, sy + 8, { size: 10, weight: 'bold', colour: i === info.seasonIndex ? INK : '#8a7a60', align: 'center', baseline: 'middle' });
  });
}

function drawInventory(ctx, game, x, y, w, h) {
  ctx.font = 'bold 14px sans-serif';
  card(ctx, x, y, w, h, 'Seeds & harvest');
  const season = game.info.season.id;
  const cw = (w - 16) / 4;
  text(ctx, 'Seed packets  (Q / E to switch, + to buy)', x + 10, y + 26, { size: 11, colour: '#7a6a50' });
  CROP_IDS.forEach((id, i) => {
    const def = CROPS[id];
    const cx = x + 8 + (i % 4) * cw;
    const cy = y + 32 + Math.floor(i / 4) * 66;
    const inSeason = def.seasons.includes(season);
    const chosen = game.seedChoice === id;
    ctx.fillStyle = chosen ? '#fff2a8' : inSeason ? '#fffaf0' : 'rgba(200, 185, 150, 0.45)';
    roundRect(ctx, cx + 2, cy, cw - 4, 62, 7);
    ctx.fill();
    if (chosen) {
      ctx.strokeStyle = '#d0402b';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.globalAlpha = inSeason ? 1 : 0.4;
    drawProduce(ctx, id, cx + 20, cy + 22, 22);
    text(ctx, `×${game.inventory.seeds[id]}`, cx + 36, cy + 27, { size: 15, weight: 'bold' });
    text(ctx, def.short, cx + cw / 2, cy + 44, { size: 10.5, colour: '#5a4a35', align: 'center' });
    ctx.globalAlpha = 1;
    addHit(cx + 2, cy, cw - 4, 44, () => game.chooseSeed(id), `${def.name}: ${def.days} days${def.regrow ? `, then every ${def.regrow}` : ''}, sells ~${def.sell}c`);
    if (inSeason) button(ctx, cx + 8, cy + 47, cw - 16, 13, `+ ${def.seed}c`, () => game.buySeed(id), { size: 10, colour: '#6f9a4a', disabled: game.inventory.coins < def.seed });
  });
  const by = y + 172;
  text(ctx, `Harvest basket (${basketCount(game.inventory)})`, x + 10, by, { size: 11, colour: '#7a6a50' });
  CROP_IDS.forEach((id, i) => {
    const cx = x + 8 + (i % 4) * cw;
    const cy = by + 6 + Math.floor(i / 4) * 28;
    const count = game.inventory.basket[id];
    ctx.fillStyle = count > 0 ? '#f3e6c0' : 'rgba(200, 185, 150, 0.3)';
    roundRect(ctx, cx + 2, cy, cw - 4, 25, 6);
    ctx.fill();
    ctx.globalAlpha = count > 0 ? 1 : 0.35;
    drawProduce(ctx, id, cx + 16, cy + 13, 16);
    text(ctx, String(count), cx + 32, cy + 18, { size: 13, weight: 'bold' });
    ctx.globalAlpha = 1;
  });
  text(ctx, `Compost ×${game.inventory.compost}`, x + 10, y + h - 9, { size: 12, weight: 'bold', colour: '#5c3f22' });
  button(ctx, x + 112, y + h - 22, 76, 17, `buy ${COMPOST_PRICE}c`, () => game.buyCompost(), { size: 10, colour: '#8a6a44', disabled: game.inventory.coins < COMPOST_PRICE });
}

function drawOrders(ctx, game, x, y, w, h) {
  ctx.font = 'bold 14px sans-serif';
  card(ctx, x, y, w, h, 'Orders board');
  const orders = game.market.orders.filter((o) => !o.done);
  if (orders.length === 0) text(ctx, 'No orders today. Check again tomorrow.', x + 14, y + 40, { size: 12, colour: '#7a6a50' });
  orders.slice(0, 3).forEach((order, i) => {
    const oy = y + 18 + i * 49;
    const ready = canFill(order, game.inventory);
    ctx.fillStyle = ready ? '#e4f4cf' : '#fffaf0';
    roundRect(ctx, x + 8, oy, w - 16, 44, 7);
    ctx.fill();
    drawProduce(ctx, order.cropId, x + 28, oy + 22, 22);
    text(ctx, `${order.count} × ${CROPS[order.cropId].short}`, x + 46, oy + 18, { size: 13, weight: 'bold' });
    const due = dayInfo(order.due);
    const left = order.due - game.day;
    text(ctx, `${order.who} · by day ${due.dayOfSeason}${left === 0 ? ' (today!)' : ''}`, x + 46, oy + 35, { size: 10.5, colour: left <= 1 ? '#b0402b' : '#7a6a50' });
    if (ready) button(ctx, x + w - 92, oy + 9, 78, 26, `Give +${order.reward}`, () => game.fill(order.id), { size: 11.5, colour: '#3f7f3a' });
    else text(ctx, `${order.reward}c`, x + w - 22, oy + 27, { size: 15, weight: 'bold', colour: '#a0781a', align: 'right' });
  });
}

function drawStall(ctx, game, x, y, w, h) {
  ctx.font = 'bold 14px sans-serif';
  card(ctx, x, y, w, h, "Today's market");
  const ids = CROP_IDS.filter((id) => CROPS[id].seasons.includes(game.info.season.id) || game.inventory.basket[id] > 0);
  const cols = 3;
  const cw = (w - 16) / cols;
  ids.slice(0, 6).forEach((id, i) => {
    const px = x + 10 + (i % cols) * cw;
    const py = y + 18 + Math.floor(i / cols) * 24;
    const price = sellPrice(game.market, game.day, id);
    const trend = price - CROPS[id].sell;
    drawProduce(ctx, id, px + 10, py + 10, 15);
    text(ctx, `${price}c`, px + 22, py + 15, { size: 12.5, weight: 'bold' });
    text(ctx, trend > 1 ? '▲' : trend < -1 ? '▼' : '•', px + 56, py + 15, { size: 11, colour: trend > 1 ? '#3f8f3a' : trend < -1 ? '#c0402b' : '#9a8a70' });
  });
  let value = 0;
  for (const id of CROP_IDS) value += game.inventory.basket[id] * sellPrice(game.market, game.day, id);
  button(ctx, x + 10, y + h - 38, w - 20, 28, value > 0 ? `Sell basket (~${value}c)  [X]` : 'Sell basket  [X]', () => game.sell(), { size: 13, colour: '#b5762a', disabled: value === 0 });
}

export function drawToolbar(ctx, game, hoverTool, onHelp) {
  const y = LAYOUT.toolbarY;
  ctx.fillStyle = '#4a3322';
  ctx.fillRect(0, y, PX, VIEW.height - y);
  ctx.fillStyle = '#5c4029';
  ctx.fillRect(0, y, PX, 5);
  TOOLS.forEach((tool, i) => {
    const tx = 14 + i * 84;
    const selected = game.tool === tool.id;
    ctx.fillStyle = selected ? '#f7e7b5' : hoverTool === tool.id ? '#7a5a3c' : '#6a4a30';
    roundRect(ctx, tx, y + 10 - (selected ? 4 : 0), 76, 66, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    drawTool(ctx, tool.id, tx + 38, y + 38 - (selected ? 4 : 0), 38, 0, { level: game.can / CAN_CAPACITY, cropId: game.seedChoice });
    text(ctx, tool.key, tx + 9, y + 26 - (selected ? 4 : 0), { size: 12, weight: 'bold', colour: selected ? INK : '#e8d6b0' });
    text(ctx, tool.name, tx + 38, y + 72 - (selected ? 4 : 0), { size: 10, colour: selected ? INK : '#e8d6b0', align: 'center' });
    addHit(tx, y + 6, 76, 70, () => game.selectTool(tool.id), `${tool.name} [${tool.key}]`);
  });
  // what is in hand
  const hx = 448;
  const toolName = TOOLS.find((t) => t.id === game.tool).name;
  text(ctx, 'In hand', hx, y + 26, { size: 11, colour: '#c8b08a' });
  const detail = game.tool === 'seeds' ? `${CROPS[game.seedChoice].name} ×${game.inventory.seeds[game.seedChoice]}` : game.tool === 'compost' ? `${toolName} ×${game.inventory.compost}` : toolName;
  text(ctx, detail, hx, y + 46, { size: 15, weight: 'bold', colour: '#fff4d2' });
  text(ctx, `Water ${game.can}/${CAN_CAPACITY}`, hx, y + 68, { size: 11, colour: '#9fd8f0' });
  gauge(ctx, hx + 70, y + 60, 110, 10, game.can / CAN_CAPACITY, '#6fc3ea', 'rgba(255,255,255,0.15)');
  button(ctx, 664, y + 18, 96, 24, 'Refill  [R]', () => game.refillCan(), { size: 11.5, colour: '#3f7fa0', disabled: game.can >= CAN_CAPACITY });
  button(ctx, 664, y + 48, 96, 22, 'Help  [H]', onHelp,{ size: 11, colour: '#7a6a50' });
  button(ctx, 774, y + 16, 156, 54, 'End day  ⏎', () => game.endDay(), { size: 17, colour: '#b0402b' });
}

/** The card that follows the pointer over a plot: what grows there and how its soil is. */
export function drawPlotTip(ctx, game, plot) {
  if (!plot) return;
  const r = plotRect(plot);
  const lines = [];
  if (!plot.tilled) lines.push(['Lawn', 'Till with the hoe (1)']);
  else {
    const crop = plot.crop;
    if (crop) {
      const def = CROPS[crop.id];
      if (crop.dead) lines.push([def.name, 'Withered: clear it (sickle or hoe)']);
      else {
        const stage = growthStage(crop);
        lines.push([def.name, isRipe(crop) ? 'Ripe! Harvest with the sickle (4)' : `${STAGE_NAMES[stage]} · ${Math.max(0, Math.ceil(def.days - crop.growth))} more damp nights`]);
      }
    } else lines.push(['Bare soil', 'Plant from the seed bag (2)']);
    lines.push([`Moisture ${Math.round(plot.moisture)}%`, plot.moisture < 25 ? 'Too dry to grow tonight' : 'Damp enough to grow']);
    lines.push([`Soil ${['poor', 'fair', 'rich', 'lush'][plot.fertility]}`, plot.fertility >= 2 ? 'Grows a third faster' : plot.fertility === 0 ? 'Grows slowly: add compost' : '']);
  }
  const w = 214;
  const h = 14 + lines.length * 34;
  let x = r.x + r.w + 8;
  if (x + w > PX - 4) x = r.x - w - 8;
  const y = Math.min(LAYOUT.toolbarY - h - 4, Math.max(LAYOUT.topBar + 4, r.y));
  ctx.fillStyle = 'rgba(40, 28, 16, 0.9)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  lines.forEach(([head, sub], i) => {
    text(ctx, head, x + 10, y + 22 + i * 34, { size: 13, weight: 'bold', colour: i === 0 ? '#ffe9a8' : '#f4ead2' });
    if (sub) text(ctx, sub, x + 10, y + 37 + i * 34, { size: 10.5, colour: '#c8b896' });
  });
}

export function drawToast(ctx, game) {
  const m = game.message;
  if (!m) return;
  const alpha = Math.min(1, (3.2 - m.age) * 2);
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.font = `bold 15px sans-serif`;
  const w = ctx.measureText(m.text).width + 40;
  const x = PX / 2 - w / 2;
  ctx.fillStyle = m.tone === 'warn' ? 'rgba(150, 50, 30, 0.92)' : m.tone === 'good' ? 'rgba(50, 110, 45, 0.92)' : 'rgba(45, 40, 30, 0.88)';
  roundRect(ctx, x, 74, w, 32, 16);
  ctx.fill();
  text(ctx, m.text, PX / 2, 91, { size: 15, weight: 'bold', colour: '#fffbe9', align: 'center', baseline: 'middle' });
  ctx.restore();
}

export { PAPER, LEAF };
