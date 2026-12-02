// What the gardener carries: seed packets, the harvest basket, compost and the purse.
import { CROP_IDS, START } from './config.js';

export function makeInventory() {
  const seeds = {};
  const basket = {};
  for (const id of CROP_IDS) {
    seeds[id] = START.seeds[id] ?? 0;
    basket[id] = 0;
  }
  return { coins: START.coins, seeds, basket, compost: 2, harvestsTowardCompost: 0, earned: 0 };
}

export function basketCount(inventory) {
  return CROP_IDS.reduce((sum, id) => sum + inventory.basket[id], 0);
}

export function spend(inventory, amount) {
  if (inventory.coins < amount) return false;
  inventory.coins -= amount;
  return true;
}

export function earn(inventory, amount) {
  inventory.coins += amount;
  inventory.earned += amount;
}
