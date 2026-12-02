// Draws one frame: the season's lawn, the four beds with every plot's soil and crop, the water
// butt and compost bin, the tool in the gardener's hand, the effects, the light of the hour, then
// the interface and whichever full-screen card is up.
import { CAN_CAPACITY, CROPS, LAYOUT, VIEW } from './config.js';
import { dayProgress } from './calendar.js';
import { growthStage, isRipe, isThirsty, plotRect } from './garden.js';
import { SCREEN_END, SCREEN_NIGHT, SCREEN_PLAY, SCREEN_TITLE } from './game.js';
import { drawCrop } from './art/plants.js';
import { drawBedFrame, drawCompostBin, drawLawn, drawPlotPips, drawSkyLight, drawSoil, drawWaterButt } from './art/scenery.js';
import { drawGlove, drawTool } from './art/tools.js';
import { drawDrift, drawFx } from './fx.js';
import { drawPanel, drawPlotTip, drawToast, drawToolbar, drawTopBar } from './ui/hud.js';
import { drawHelp, drawNight, drawTitle, drawYearEnd } from './ui/screens.js';
import { addHit, clearHits, text } from './ui/widgets.js';

/** Three twinkling four-point stars over a ripe crop, so ready plots stand out at a glance. */
function drawSparkles(ctx, r, t) {
  const spots = [[0.2, 0.22], [0.82, 0.3], [0.7, 0.08]];
  spots.forEach(([fx, fy], i) => {
    const s = 3 + 2.5 * (0.5 + 0.5 * Math.sin(t * 3 + i * 2.1));
    const x = r.x + r.w * fx;
    const y = r.y + r.h * fy;
    ctx.fillStyle = 'rgba(255, 248, 190, 0.95)';
    ctx.beginPath();
    ctx.moveTo(x, y - s * 1.6);
    ctx.lineTo(x + s * 0.35, y - s * 0.35);
    ctx.lineTo(x + s * 1.6, y);
    ctx.lineTo(x + s * 0.35, y + s * 0.35);
    ctx.lineTo(x, y + s * 1.6);
    ctx.lineTo(x - s * 0.35, y + s * 0.35);
    ctx.lineTo(x - s * 1.6, y);
    ctx.lineTo(x - s * 0.35, y - s * 0.35);
    ctx.closePath();
    ctx.fill();
  });
}

function drawGarden(ctx, game, view) {
  const season = game.info.season;
  drawLawn(ctx, season);
  LAYOUT.beds.forEach((bed) => drawBedFrame(ctx, bed));
  for (const plot of game.garden.plots) drawSoil(ctx, plot, plotRect(plot), season);
  // crops, back row first so taller plants overlap the row behind them
  const plots = [...game.garden.plots].sort((a, b) => a.row - b.row || a.bed - b.bed);
  for (const plot of plots) {
    const r = plotRect(plot);
    const crop = plot.crop;
    if (crop) {
      const def = CROPS[crop.id];
      const shown = { ...crop, growth: plot.shownGrowth };
      const stage = growthStage(shown);
      const baseX = r.x + r.w / 2;
      const baseY = r.y + r.h * 0.74;
      drawCrop(ctx, crop.id, baseX, baseY, plot.shownGrowth / def.days, stage, view.t, { thirsty: isThirsty(plot), dead: crop.dead });
      if (isRipe(crop) && plot.shownGrowth >= def.days) drawSparkles(ctx, r, view.t + plot.col * 0.7 + plot.row);
      if (isThirsty(plot)) {
        ctx.fillStyle = '#f0a35a';
        ctx.beginPath();
        ctx.moveTo(r.x + 12, r.y + 6);
        ctx.quadraticCurveTo(r.x + 20, r.y + 18, r.x + 12, r.y + 21);
        ctx.quadraticCurveTo(r.x + 4, r.y + 18, r.x + 12, r.y + 6);
        ctx.fill();
      }
    }
    drawPlotPips(ctx, plot, r);
  }
  drawWaterButt(ctx, view.hoverButt);
  text(ctx, 'Water butt', LAYOUT.waterButt.x, LAYOUT.waterButt.y + 72, { size: 11, weight: 'bold', colour: '#3b2a1e', align: 'center' });
  drawCompostBin(ctx, game.inventory.compost);
  text(ctx, `Compost ${game.inventory.compost}`, LAYOUT.compostBin.x, LAYOUT.compostBin.y + 104, { size: 11, weight: 'bold', colour: '#3b2a1e', align: 'center' });
  const target = view.hoverPlot ?? view.keyPlot;
  if (target && game.screen === SCREEN_PLAY) {
    const r = plotRect(target);
    ctx.strokeStyle = 'rgba(255, 255, 240, 0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 5]);
    ctx.strokeRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6);
    ctx.setLineDash([]);
  }
  drawFx(ctx, view.fx);
}

/** The held tool, gripped by a gloved hand, its working end at the pointer. */
function drawHeldTool(ctx, game, view) {
  let x;
  let y;
  if (view.mouse.inGarden) ({ x, y } = view.mouse);
  else if (view.keyPlot) {
    const r = plotRect(view.keyPlot);
    x = r.x + r.w * 0.5;
    y = r.y + r.h * 0.3;
  } else return;
  const pouring = game.tool === 'can' && view.fx.pour > 0;
  const tilt = pouring ? -0.55 : game.tool === 'can' ? -0.15 : game.tool === 'hoe' && view.fx.pour > 0 ? 0.4 : 0;
  const size = 80;
  const k = size / 48;
  // the can's rose sits up and right of its body, so the body is drawn down-left of the pointer
  const bx = game.tool === 'can' ? x - 30 * k : x - 4;
  const by = game.tool === 'can' ? y + 6 * k : y - 6;
  drawGlove(ctx, bx - 10 * k, by - 16 * k, size * 0.8);
  drawTool(ctx, game.tool, bx, by, size, tilt, { level: game.can / CAN_CAPACITY, cropId: game.seedChoice });
  if (pouring) {
    ctx.strokeStyle = 'rgba(150, 215, 255, 0.8)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      const sx = x + 4 + i * 3;
      ctx.beginPath();
      ctx.moveTo(sx, y + 4);
      ctx.lineTo(sx - 6 + i * 2, y + 34 + ((view.t * 300 + i * 17) % 18));
      ctx.stroke();
    }
  }
}

export function drawFrame(ctx, game, view) {
  clearHits();
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawGarden(ctx, game, view);
  drawDrift(ctx, game.info.season, view.t);
  drawSkyLight(ctx, game.screen === SCREEN_NIGHT ? 1 : dayProgress(game.minutes), game.todayWeather, view.t);
  drawTopBar(ctx, game);
  drawPanel(ctx, game);
  drawToolbar(ctx, game, view.hoverTool, view.toggleHelp);
  addHit(LAYOUT.waterButt.x - LAYOUT.waterButt.r, LAYOUT.waterButt.y - 20, LAYOUT.waterButt.r * 2, 80, () => game.refillCan(), 'Refill the can');
  addHit(LAYOUT.compostBin.x - LAYOUT.compostBin.w / 2, LAYOUT.compostBin.y - 10, LAYOUT.compostBin.w, LAYOUT.compostBin.h + 10, () => game.selectTool('compost'), 'Take compost');
  if (game.screen === SCREEN_PLAY && !view.help) {
    drawHeldTool(ctx, game, view);
    if (view.showTip) drawPlotTip(ctx, game, view.hoverPlot ?? view.keyPlot);
    drawToast(ctx, game);
  }
  if (view.help) drawHelp(ctx, view.toggleHelp);
  else if (game.screen === SCREEN_TITLE) drawTitle(ctx, game, view.t, view.start);
  else if (game.screen === SCREEN_NIGHT) drawNight(ctx, game, view.wake);
  else if (game.screen === SCREEN_END) drawYearEnd(ctx, game, view.start);
}
