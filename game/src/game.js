// The whole game's state and rules, with no drawing: the screens (title, play, night, year end),
// the day's clock, the tool in hand, and every action a click or key can make. The page (main.js),
// the screenshot scenes (shots.js) and the balance check (tools/simulate.mjs) all drive this.
import {
  ACTION_MINUTES, CAN_CAPACITY, COMPOST_PER_HARVESTS, COMPOST_PRICE, CROPS, CROP_IDS, DAY_END_MINUTES,
  DAY_START_MINUTES, RIBBONS, SEASONS, START, TOOLS, YEAR_DAYS,
} from './config.js';
import { dayInfo, drawWeatherYear, seasonTurnsAfter } from './calendar.js';
import { addCompost, frostOutOfSeason, growOvernight, harvest, isRipe, makeGarden, plant, till, water } from './garden.js';
import { basketCount, makeInventory, spend } from './inventory.js';
import { buySeed, canFill, fillOrder, makeMarket, refreshOrders, sellBasket, sellPrice } from './market.js';
import { makeRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_NIGHT = 'night';
export const SCREEN_END = 'end';

export class Game {
  constructor(seed = 1) {
    this.seed = seed;
    this.reset();
    this.screen = SCREEN_TITLE;
  }

  reset() {
    const random = makeRandom(this.seed);
    this.random = random;
    this.weather = drawWeatherYear(random);
    this.market = makeMarket(random);
    this.garden = makeGarden(START.tilledBeds);
    this.inventory = makeInventory();
    this.day = 0;
    this.minutes = DAY_START_MINUTES;
    this.tool = 'can';
    this.seedChoice = 'radish';
    this.can = CAN_CAPACITY;
    this.events = [];
    this.message = null;
    this.summary = null;
    this.stats = { harvested: 0, ordersFilled: 0, withered: 0, best: null };
    this.screen = SCREEN_PLAY;
    refreshOrders(this.market, this.day, random);
  }

  get info() {
    return dayInfo(this.day);
  }

  get todayWeather() {
    return this.weather[this.day];
  }

  emit(type, data = {}) {
    this.events.push({ type, ...data });
  }

  say(text, tone = 'info') {
    this.message = { text, tone, age: 0 };
  }

  selectTool(id) {
    if (TOOLS.some((tool) => tool.id === id)) this.tool = id;
  }

  /** Steps the seed bag through the seeds in hand (then the rest), by `direction` +1 or -1. */
  cycleSeed(direction) {
    const order = [...CROP_IDS.filter((id) => this.inventory.seeds[id] > 0), ...CROP_IDS.filter((id) => this.inventory.seeds[id] === 0)];
    const at = order.indexOf(this.seedChoice);
    this.seedChoice = order[(at + direction + order.length) % order.length];
    this.tool = 'seeds';
  }

  chooseSeed(cropId) {
    if (CROPS[cropId]) {
      this.seedChoice = cropId;
      this.tool = 'seeds';
    }
  }

  /** Spends the minutes an action takes; dusk ends the day. */
  spendTime(kind) {
    this.minutes += ACTION_MINUTES[kind];
  }

  afterAction() {
    if (this.minutes >= DAY_END_MINUTES && this.screen === SCREEN_PLAY) {
      this.minutes = DAY_END_MINUTES;
      this.say('Dusk falls over the allotment.', 'info');
      this.endDay();
    }
  }

  /** Uses the tool in hand on a plot. Returns true when something happened. */
  useTool(plot) {
    if (this.screen !== SCREEN_PLAY || !plot) return false;
    const done = this.applyTool(plot);
    this.afterAction();
    return done;
  }

  applyTool(plot) {
    const crop = plot.crop;
    switch (this.tool) {
      case 'hoe':
        if (crop && !crop.dead) return this.refuse(`The hoe would uproot that ${CROPS[crop.id].short.toLowerCase()}.`);
        if (plot.tilled && !crop) return this.refuse('Already tilled and ready for seed.');
        till(plot);
        this.spendTime(crop ? 'clear' : 'till');
        this.emit('till', { plot });
        return true;
      case 'seeds': {
        const id = this.seedChoice;
        if (!plot.tilled) return this.refuse('Till the ground with the hoe first (1).');
        if (crop) return this.refuse(crop.dead ? 'Clear the withered plant first.' : 'Something is already growing there.');
        if (this.inventory.seeds[id] <= 0) return this.refuse(`No ${CROPS[id].short.toLowerCase()} seeds left: buy more at the stall.`);
        if (!CROPS[id].seasons.includes(this.info.season.id)) return this.refuse(`${CROPS[id].name} will not grow in ${this.info.season.name}.`);
        plant(plot, id);
        this.inventory.seeds[id] -= 1;
        this.spendTime('plant');
        this.emit('plant', { plot, cropId: id });
        return true;
      }
      case 'can':
        if (!plot.tilled) return this.refuse('Water soaks away into the grass.');
        if (this.can <= 0) return this.refuse('The can is empty: refill it at the water butt (R).');
        if (!water(plot)) return this.refuse('That soil is already soaked.');
        this.can -= 1;
        this.spendTime('water');
        this.emit('water', { plot });
        return true;
      case 'sickle': {
        if (crop && crop.dead) {
          plot.crop = null;
          this.spendTime('clear');
          this.emit('clear', { plot });
          return true;
        }
        if (!isRipe(crop)) return this.refuse(crop ? `${CROPS[crop.id].short} is not ripe yet.` : 'Nothing to harvest here.');
        const id = harvest(plot);
        this.inventory.basket[id] += 1;
        this.stats.harvested += 1;
        this.inventory.harvestsTowardCompost += 1;
        if (this.inventory.harvestsTowardCompost >= COMPOST_PER_HARVESTS) {
          this.inventory.harvestsTowardCompost = 0;
          this.inventory.compost += 1;
          this.emit('compostMade');
        }
        this.spendTime('harvest');
        this.emit('harvest', { plot, cropId: id });
        return true;
      }
      case 'compost':
        if (this.inventory.compost <= 0) return this.refuse(`No compost: it builds up as you harvest, or buy a sack for ${COMPOST_PRICE}c.`);
        if (!addCompost(plot)) return this.refuse(plot.tilled ? 'That soil is as rich as it gets.' : 'Till the ground before feeding it.');
        this.inventory.compost -= 1;
        this.spendTime('compost');
        this.emit('compost', { plot });
        return true;
      default:
        return false;
    }
  }

  refuse(text) {
    this.say(text, 'warn');
    this.emit('refuse');
    return false;
  }

  refillCan() {
    if (this.screen !== SCREEN_PLAY) return false;
    if (this.can >= CAN_CAPACITY) return this.refuse('The can is already full.');
    this.can = CAN_CAPACITY;
    this.tool = 'can';
    this.spendTime('refill');
    this.emit('refill');
    this.afterAction();
    return true;
  }

  buySeed(cropId) {
    if (this.screen !== SCREEN_PLAY) return false;
    if (!CROPS[cropId].seasons.includes(this.info.season.id)) return this.refuse(`The stall has no ${CROPS[cropId].short.toLowerCase()} seed in ${this.info.season.name}.`);
    if (!buySeed(this.inventory, cropId)) return this.refuse('Not enough coins for that packet.');
    this.seedChoice = cropId;
    this.emit('buy');
    return true;
  }

  buyCompost() {
    if (this.screen !== SCREEN_PLAY) return false;
    if (!spend(this.inventory, COMPOST_PRICE)) return this.refuse('Not enough coins for compost.');
    this.inventory.compost += 1;
    this.emit('buy');
    return true;
  }

  /** Sells the basket, keeping back what open orders still need. */
  sell() {
    if (this.screen !== SCREEN_PLAY) return 0;
    const keep = {};
    for (const order of this.market.orders) if (!order.done) keep[order.cropId] = (keep[order.cropId] ?? 0) + order.count;
    const made = sellBasket(this.market, this.day, this.inventory, keep);
    if (made > 0) {
      this.say(`Sold at the stall for ${made} coins.`, 'good');
      this.emit('coins', { amount: made });
    } else this.refuse(basketCount(this.inventory) > 0 ? 'The basket holds only what your orders need.' : 'The basket is empty.');
    return made;
  }

  fill(orderId) {
    const order = this.market.orders.find((o) => o.id === orderId);
    if (!order || this.screen !== SCREEN_PLAY) return false;
    if (!canFill(order, this.inventory)) return this.refuse(`${order.who} needs ${order.count} ${CROPS[order.cropId].short.toLowerCase()}.`);
    fillOrder(this.market, order, this.inventory);
    this.stats.ordersFilled += 1;
    this.say(`${order.who} pays ${order.reward} coins. Thank you!`, 'good');
    this.emit('coins', { amount: order.reward });
    return true;
  }

  /** Ends the day: the night grows the garden and the summary screen shows what happened. */
  endDay() {
    if (this.screen !== SCREEN_PLAY) return;
    const today = this.day;
    const next = today + 1 < YEAR_DAYS ? this.weather[today + 1] : 'sun';
    const tally = growOvernight(this.garden, this.weather[today], next);
    let frost = 0;
    let newSeason = null;
    if (seasonTurnsAfter(today)) {
      newSeason = SEASONS[dayInfo(today + 1).seasonIndex];
      frost = frostOutOfSeason(this.garden, newSeason.id);
    }
    const expired = this.market.orders.filter((o) => !o.done && o.due <= today).length;
    this.stats.withered += tally.withered + frost;
    this.summary = { day: today, tally, frost, newSeason, expired, nextWeather: next, earned: this.inventory.earned };
    this.inventory.earned = 0;
    this.screen = today + 1 >= YEAR_DAYS ? SCREEN_END : SCREEN_NIGHT;
    this.emit('night');
  }

  /** From the night screen into the next morning. */
  wake() {
    if (this.screen !== SCREEN_NIGHT) return;
    this.day += 1;
    this.minutes = DAY_START_MINUTES;
    this.can = CAN_CAPACITY;
    refreshOrders(this.market, this.day, this.random);
    if (!CROPS[this.seedChoice].seasons.includes(this.info.season.id)) {
      this.seedChoice = CROP_IDS.find((id) => CROPS[id].seasons.includes(this.info.season.id));
    }
    this.screen = SCREEN_PLAY;
    this.say(this.summary?.newSeason ? `${this.info.season.name} arrives. New seeds at the stall.` : `Good morning! ${this.info.weekday}, day ${this.info.dayOfSeason}.`, 'info');
    this.emit('morning');
  }

  /** Coins plus the basket at today's prices plus seed packets at cost. */
  worth() {
    const day = Math.min(this.day, YEAR_DAYS - 1);
    let total = this.inventory.coins;
    for (const id of CROP_IDS) total += this.inventory.basket[id] * sellPrice(this.market, day, id) + this.inventory.seeds[id] * CROPS[id].seed;
    return total;
  }

  ribbon() {
    const worth = this.worth();
    return RIBBONS.find((r) => worth >= r.min).name;
  }

  /** Ages the toast and drains the events the page has not drawn yet. */
  tick(dt) {
    if (this.message) {
      this.message.age += dt;
      if (this.message.age > 3.2) this.message = null;
    }
  }

  takeEvents() {
    const events = this.events;
    this.events = [];
    return events;
  }
}
