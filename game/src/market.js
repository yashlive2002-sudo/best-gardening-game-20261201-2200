// The village market: seed packets for the season, a price board that moves every day, and the
// orders board, where villagers ask for a number of one crop by a given day for a better price.
import { CROPS, CROP_IDS, SEASON_DAYS, YEAR_DAYS } from './config.js';
import { dayInfo } from './calendar.js';
import { earn, spend } from './inventory.js';

/** Price factors for every day of the year and crop, drawn up front: 0.75 to 1.35 of the base price. */
export function drawPrices(random) {
  const prices = [];
  for (let day = 0; day < YEAR_DAYS; day += 1) {
    const row = {};
    for (const id of CROP_IDS) row[id] = Math.round(random.range(0.75, 1.35) * 100) / 100;
    prices.push(row);
  }
  return prices;
}

export function sellPrice(market, dayIndex, cropId) {
  return Math.max(1, Math.round(CROPS[cropId].sell * market.prices[dayIndex][cropId]));
}

export function cropsInSeason(seasonId) {
  return CROP_IDS.filter((id) => CROPS[id].seasons.includes(seasonId));
}

export function makeMarket(random) {
  return { prices: drawPrices(random), orders: [], nextOrderId: 1, filled: 0 };
}

const VILLAGERS = ['Old Wendle', 'Mira at the mill', 'The Tansy twins', 'Baker Odo', 'Sister Fennick', 'Captain Rook', 'Little Pell', 'Granny Marrow'];

/** Tops the orders board up to three, asking for crops that can still ripen before their due day. */
export function refreshOrders(market, dayIndex, random) {
  market.orders = market.orders.filter((order) => order.due >= dayIndex && !order.done);
  const info = dayInfo(dayIndex);
  const seasonEnd = (info.seasonIndex + 1) * SEASON_DAYS - 1;
  let guard = 0;
  while (market.orders.length < 3 && guard < 20) {
    guard += 1;
    const possible = cropsInSeason(info.season.id).filter((id) => dayIndex + CROPS[id].days + 1 <= seasonEnd);
    if (possible.length === 0) break;
    const cropId = random.pick(possible);
    if (market.orders.some((order) => order.cropId === cropId)) continue;
    const def = CROPS[cropId];
    const count = def.sell >= 60 ? random.int(1, 2) : def.sell >= 30 ? random.int(2, 3) : random.int(3, 6);
    const due = Math.min(seasonEnd, dayIndex + def.days + random.int(2, 4));
    const showDay = dayInfo(due).isShowDay;
    const reward = Math.round(def.sell * count * (showDay ? 3.1 : 1.55));
    market.orders.push({ id: market.nextOrderId++, who: random.pick(VILLAGERS), cropId, count, due, reward, done: false });
  }
}

export function canFill(order, inventory) {
  return !order.done && inventory.basket[order.cropId] >= order.count;
}

export function fillOrder(market, order, inventory) {
  if (!canFill(order, inventory)) return false;
  inventory.basket[order.cropId] -= order.count;
  earn(inventory, order.reward);
  order.done = true;
  market.filled += 1;
  return true;
}

/** Sells the whole basket at today's board prices; returns the coins made. */
export function sellBasket(market, dayIndex, inventory, keep = {}) {
  let made = 0;
  for (const id of CROP_IDS) {
    const count = Math.max(0, inventory.basket[id] - (keep[id] ?? 0));
    if (count === 0) continue;
    made += count * sellPrice(market, dayIndex, id);
    inventory.basket[id] -= count;
  }
  if (made > 0) earn(inventory, made);
  return made;
}

export function buySeed(inventory, cropId) {
  if (!spend(inventory, CROPS[cropId].seed)) return false;
  inventory.seeds[cropId] += 1;
  return true;
}
