// Every tunable number and the crop catalogue of Thistledown Allotment, in one place.
// Nothing here touches the page: the rules (garden.js, game.js) and the art read from it.

export const VIEW = { width: 1280, height: 800 };

/** Layout of the screen: the garden on the left, the side panel on the right, the toolbar below. */
export const LAYOUT = {
  topBar: 64,
  panelX: 944,
  toolbarY: 718,
  plot: 80,
  bedCols: 4,
  bedRows: 3,
  bedFrame: 14,
  beds: [
    { x: 40, y: 92 },
    { x: 470, y: 92 },
    { x: 40, y: 410 },
    { x: 470, y: 410 },
  ],
  waterButt: { x: 880, y: 196, r: 38 },
  compostBin: { x: 880, y: 520, w: 92, h: 84 },
};

export const DAY_START_MINUTES = 6 * 60;
export const DAY_END_MINUTES = 20 * 60;

/** Minutes of the day each action takes. */
export const ACTION_MINUTES = { till: 20, plant: 10, water: 5, harvest: 10, compost: 10, refill: 15, clear: 15 };

export const CAN_CAPACITY = 10;
export const POUR_AMOUNT = 60;
export const THIRSTY_BELOW = 25;
export const FERTILITY_MAX = 3;
export const COMPOST_PER_HARVESTS = 3;
export const COMPOST_PRICE = 6;

/** Overnight drying by the weather of the day that is ending. */
export const WEATHER = {
  sun: { name: 'Sunny', dry: 45 },
  cloud: { name: 'Cloudy', dry: 28 },
  rain: { name: 'Rain', dry: 0 },
  heat: { name: 'Heatwave', dry: 70 },
};

export const SEASON_DAYS = 10;
export const SEASONS = [
  { id: 'spring', name: 'Spring', weather: { sun: 4, cloud: 3, rain: 3, heat: 0 }, grass: '#86b968', grassDark: '#6f9f55', accent: '#f2a7c3' },
  { id: 'summer', name: 'Summer', weather: { sun: 5, cloud: 2, rain: 1, heat: 2 }, grass: '#9cbc55', grassDark: '#7e9d40', accent: '#ffd35a' },
  { id: 'autumn', name: 'Autumn', weather: { sun: 3, cloud: 4, rain: 3, heat: 0 }, grass: '#b9a55a', grassDark: '#977f3f', accent: '#e07b39' },
];
export const YEAR_DAYS = SEASON_DAYS * SEASONS.length;
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
/** The last day of every season is the village show: orders that day pay double. */
export const SHOW_DAY = SEASON_DAYS;

/**
 * The crops. `days` is growth to the first harvest, `regrow` (when set) the days to the next pick
 * after one, `seasons` where it grows (outside them it withers at the season's turn), `seed` the
 * packet price and `sell` the market's base price for one item.
 */
export const CROPS = {
  radish: { name: 'Blushroot Radish', short: 'Radish', days: 3, seed: 4, sell: 10, seasons: ['spring', 'autumn'], colour: '#e0496b', leaf: '#5fae4c' },
  lettuce: { name: 'Fernleaf Lettuce', short: 'Lettuce', days: 4, seed: 6, sell: 15, seasons: ['spring', 'autumn'], colour: '#9bd35a', leaf: '#7cc04a' },
  carrot: { name: 'Ember Carrot', short: 'Carrot', days: 6, seed: 8, sell: 25, seasons: ['spring', 'summer', 'autumn'], colour: '#f08a2c', leaf: '#4f9e3c' },
  pea: { name: 'Curlvine Pea', short: 'Pea', days: 5, regrow: 2, seed: 12, sell: 11, seasons: ['spring', 'summer'], colour: '#7fcf5b', leaf: '#4c9a42' },
  tomato: { name: 'Sunberry Tomato', short: 'Tomato', days: 6, regrow: 3, seed: 14, sell: 16, seasons: ['summer'], colour: '#e5412f', leaf: '#3f8f3a' },
  sunflower: { name: 'Halo Sunflower', short: 'Sunflower', days: 7, seed: 10, sell: 38, seasons: ['summer'], colour: '#f5c518', leaf: '#5a9a35' },
  pumpkin: { name: 'Moongourd', short: 'Gourd', days: 9, seed: 20, sell: 85, seasons: ['summer', 'autumn'], colour: '#f39a2d', leaf: '#4b8c33' },
  beet: { name: 'Velvet Beet', short: 'Beet', days: 5, seed: 7, sell: 21, seasons: ['autumn'], colour: '#8e1f4f', leaf: '#6aa84f' },
};
export const CROP_IDS = Object.keys(CROPS);

/** Growth stages a plant shows: seed, sprout, young, budding, ripe. */
export const STAGE_NAMES = ['Seed', 'Sprout', 'Young', 'Budding', 'Ripe'];

export const START = {
  coins: 40,
  seeds: { radish: 6, lettuce: 4, carrot: 2 },
  tilledBeds: [0, 1],
};

/** End-of-year ribbons by final worth (coins plus what is in the basket and the shed). */
export const RIBBONS = [
  { min: 3200, name: 'Golden Trowel' },
  { min: 2200, name: 'Blue Ribbon' },
  { min: 1400, name: 'Red Ribbon' },
  { min: 700, name: 'Green Ribbon' },
  { min: 0, name: 'Seedling Badge' },
];

export const TOOLS = [
  { id: 'hoe', key: '1', name: 'Hoe' },
  { id: 'seeds', key: '2', name: 'Seed bag' },
  { id: 'can', key: '3', name: 'Watering can' },
  { id: 'sickle', key: '4', name: 'Sickle' },
  { id: 'compost', key: '5', name: 'Compost' },
];
