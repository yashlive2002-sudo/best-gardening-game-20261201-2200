// A sensible gardener that plays a day through the same actions a player has: harvest, fill orders,
// sell, buy seed for what can still ripen this season, till, plant, feed and water. The screenshot
// scenes play real days with it, and tools/simulate.mjs uses it to check a whole year's balance.
import { CAN_CAPACITY, CROPS, DAY_END_MINUTES, SEASON_DAYS, THIRSTY_BELOW } from './config.js';
import { isRipe } from './garden.js';
import { cropsInSeason } from './market.js';

function daysLeftInSeason(game) {
  return SEASON_DAYS - game.info.dayOfSeason;
}

export function harvestAll(game) {
  game.selectTool('sickle');
  for (const plot of game.garden.plots) {
    if (game.screen !== 'play') return;
    if (isRipe(plot.crop) || plot.crop?.dead) game.useTool(plot);
  }
}

export function tradeAtStall(game) {
  for (const order of [...game.market.orders]) if (game.inventory.basket[order.cropId] >= order.count && !order.done) game.fill(order.id);
  game.sell();
  game.message = null;
}

/**
 * The crops worth planting now, best first: what open orders want, then the best coins a day,
 * among those that still ripen this season. A gardener mixes them, so each bed row takes its turn.
 */
export function cropChoices(game) {
  const left = daysLeftInSeason(game);
  const options = cropsInSeason(game.info.season.id).filter((id) => CROPS[id].days <= left + 0.5);
  const wanted = game.market.orders.filter((o) => !o.done).map((o) => o.cropId).filter((id) => options.includes(id));
  const ranked = [...options].sort((a, b) => valuePerDay(b) - valuePerDay(a));
  return [...new Set([...wanted, ...ranked])];
}

export function chooseCrop(game, variety = 0) {
  const pool = cropChoices(game);
  return pool.length === 0 ? null : pool[variety % pool.length];
}

function valuePerDay(id) {
  const def = CROPS[id];
  const picks = def.regrow ? 1 + Math.floor((SEASON_DAYS - def.days) / def.regrow) : 1;
  return (def.sell * picks - def.seed) / def.days;
}

export function plantEmpty(game, { maxPlots = 99, reserve = 10 } = {}) {
  let planted = 0;
  for (const plot of game.garden.plots) {
    if (planted >= maxPlots || game.screen !== 'play' || game.minutes > DAY_END_MINUTES - 120) break;
    if (plot.crop) continue;
    const pool = cropChoices(game);
    if (pool.length === 0) break;
    // each bed row gets its own crop, trying the next choice when a packet is out of reach
    const first = plot.bed * 3 + plot.row;
    let id = null;
    for (let k = 0; k < pool.length && !id; k += 1) {
      const option = pool[(first + k) % pool.length];
      if (game.inventory.seeds[option] > 0 || (game.inventory.coins - CROPS[option].seed >= reserve && game.buySeed(option))) id = option;
    }
    if (!id) continue;
    if (!plot.tilled) {
      game.selectTool('hoe');
      game.useTool(plot);
      if (game.screen !== 'play') break;
    }
    game.chooseSeed(id);
    if (game.useTool(plot)) planted += 1;
  }
  game.message = null;
  return planted;
}

export function feedSoil(game) {
  game.selectTool('compost');
  for (const plot of game.garden.plots) {
    if (game.inventory.compost <= 0 || game.screen !== 'play') break;
    if (plot.crop && !plot.crop.dead && plot.fertility < 2) game.useTool(plot);
  }
  game.message = null;
}

export function waterAll(game, { below = THIRSTY_BELOW + 15, limit = 99 } = {}) {
  if (game.weather[game.day + 1] === 'rain' && game.todayWeather !== 'heat') below = THIRSTY_BELOW;
  let poured = 0;
  for (const plot of game.garden.plots) {
    if (poured >= limit || game.screen !== 'play') break;
    if (!plot.crop || plot.crop.dead || plot.moisture >= below) continue;
    if (game.can <= 0) game.refillCan();
    if (game.screen !== 'play') break;
    game.selectTool('can');
    if (game.useTool(plot)) poured += 1;
  }
  game.message = null;
  return poured;
}

/** Plays one whole day and ends it. */
export function playDay(game) {
  harvestAll(game);
  tradeAtStall(game);
  feedSoil(game);
  plantEmpty(game);
  waterAll(game);
  if (game.can < CAN_CAPACITY / 2 && game.screen === 'play') game.refillCan();
  if (game.screen === 'play') game.endDay();
}
