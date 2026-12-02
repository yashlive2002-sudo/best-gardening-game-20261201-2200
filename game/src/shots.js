// The screenshot scenes behind ?shot=<name>. Each plays real days of the game forward with the
// autopilot gardener from a fresh year, then stops at a moment worth showing, so every frame is a
// true render of the rules and the same seed always gives the same picture.
import { CROPS } from './config.js';
import { isRipe, isThirsty, plotRect } from './garden.js';
import { harvestAll, playDay, plantEmpty, tradeAtStall, waterAll } from './autopilot.js';
import { makeRandom } from './random.js';
import { react, stepFx } from './fx.js';

function playDays(game, days) {
  for (let i = 0; i < days && game.screen !== 'end'; i += 1) {
    playDay(game);
    if (game.screen === 'night') game.wake();
  }
}

function settle(game) {
  for (const plot of game.garden.plots) plot.shownGrowth = plot.crop ? plot.crop.growth : 0;
}

function pointAt(plot, dx, dy) {
  const r = plotRect(plot);
  return { x: r.x + r.w * dx, y: r.y + r.h * dy, inGarden: true };
}

/** Runs the effects of the events so far for `seconds`, with seeded randomness. */
function runFx(game, fx, seed, seconds) {
  const random = makeRandom(seed);
  react(fx, game.takeEvents(), random.next);
  for (let t = 0; t < seconds; t += 1 / 60) stepFx(fx, 1 / 60);
}

/** Sets up the named scene on `game`; returns what the view should show (pointer, tip, time). */
export function stageShot(name, game, fx) {
  game.reset();
  const view = { t: 2.4, mouse: { x: 0, y: 0, inGarden: false }, hoverPlot: null, showTip: false };
  if (name === 'title') {
    playDays(game, 6);
    settle(game);
    game.screen = 'title';
    game.takeEvents();
    return view;
  }
  if (name === 'cover' || name === 'water') {
    // Summer, day 8: crops at every stage, some ripe on the vine, the can pouring on a thirsty plot.
    playDays(game, 17);
    // the morning's rounds so far: a few picks and sold, fresh seed bought, the first plots watered
    game.selectTool('sickle');
    game.garden.plots.filter((p) => isRipe(p.crop) && p.bed === 0).forEach((p) => game.useTool(p));
    tradeAtStall(game);
    const sold = game.inventory.earned;
    plantEmpty(game);
    for (const id of ['tomato', 'sunflower', 'carrot', 'pumpkin', 'tomato']) game.buySeed(id);
    game.buyCompost();
    game.takeEvents();
    const thirsty = game.garden.plots.filter((p) => p.crop && !p.crop.dead && p.moisture < 60);
    thirsty.slice(0, 5).forEach((p) => {
      game.selectTool('can');
      game.useTool(p);
    });
    game.takeEvents();
    const target = thirsty.slice(5).find((p) => p.bed === 3) ?? thirsty[5] ?? game.garden.plots[40];
    game.selectTool('can');
    game.useTool(target);
    settle(game);
    runFx(game, fx, 5, 0.18);
    fx.pour = 0.4;
    view.mouse = pointAt(target, 0.78, 0.02);
    view.hoverPlot = target;
    game.say(sold > 0 ? `Sold at the stall for ${sold} coins.` : 'The tomatoes are blushing red.', 'good');
    return view;
  }
  if (name === 'harvest') {
    // Summer, day 9: the day after the cover, picking ripe crops with the sickle.
    playDays(game, 18);
    game.takeEvents();
    game.selectTool('sickle');
    const ripe = game.garden.plots.filter((p) => isRipe(p.crop));
    // pick a few, the last one a moment ago so its crop is still in the air
    ripe.slice(0, 3).forEach((p) => {
      game.useTool(p);
      if (p !== ripe[2]) game.takeEvents();
    });
    const next = ripe.slice(3).find((p) => CROPS[p.crop.id].sell >= 30) ?? ripe[3];
    settle(game);
    runFx(game, fx, 9, 0.22);
    if (next) {
      view.mouse = pointAt(next, 0.55, 0.45);
      view.hoverPlot = next;
      view.showTip = true;
    }
    game.message = null;
    return view;
  }
  if (name === 'night') {
    // Autumn, day 5: the day's work done and the night's summary up.
    playDays(game, 24);
    harvestAll(game);
    tradeAtStall(game);
    plantEmpty(game);
    waterAll(game);
    game.endDay();
    game.takeEvents();
    settle(game);
    return view;
  }
  if (name === 'end') {
    playDays(game, 30);
    game.takeEvents();
    settle(game);
    return view;
  }
  return stageShot('cover', game, fx);
}
