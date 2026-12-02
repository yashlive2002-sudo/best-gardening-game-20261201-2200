// Plays a whole year of Thistledown Allotment headless in Node with the autopilot gardener, to
// check the rules hold up: no exceptions, crops ripen, orders get filled, coins grow.
//   node tools/simulate.mjs [seed] [--verbose]
import { Game } from '../game/src/game.js';
import { playDay } from '../game/src/autopilot.js';
import { CROP_IDS } from '../game/src/config.js';

const seed = Number(process.argv[2] ?? 1);
const verbose = process.argv.includes('--verbose');
const game = new Game(seed);
game.reset();

while (game.screen !== 'end') {
  playDay(game);
  const s = game.summary;
  if (verbose) {
    const growing = game.garden.plots.filter((p) => p.crop && !p.crop.dead).length;
    console.log(
      `day ${String(s.day + 1).padStart(2)} ${game.weather[s.day].padEnd(5)} coins ${String(game.inventory.coins).padStart(5)} earned ${String(s.earned).padStart(4)}`
        + ` growing ${String(growing).padStart(2)} ripened ${s.tally.ripened} parched ${s.tally.parched} withered ${s.tally.withered} frost ${s.frost} orders ${game.stats.ordersFilled}`,
    );
  }
  if (game.screen === 'night') game.wake();
}
const seeds = CROP_IDS.filter((id) => game.inventory.seeds[id]).map((id) => `${id}:${game.inventory.seeds[id]}`).join(' ');
console.log(`seed ${seed}: worth ${game.worth()} (${game.ribbon()}), coins ${game.inventory.coins}, harvested ${game.stats.harvested}, orders ${game.stats.ordersFilled}, withered ${game.stats.withered}, seeds left ${seeds || 'none'}`);
