// The garden's soil and plants: four raised beds of plots, each with its own moisture and
// fertility that carry from day to day, and the overnight rules that grow, parch or wither crops.
import { CROPS, FERTILITY_MAX, LAYOUT, POUR_AMOUNT, THIRSTY_BELOW, WEATHER } from './config.js';

export function makePlot(bed, col, row) {
  return {
    bed, col, row,
    tilled: false,
    moisture: 0,
    fertility: 1,
    crop: null, // { id, growth, thirst, picks, dead }
    shownGrowth: 0, // the growth the art shows, eased toward crop.growth each morning
  };
}

export function makeGarden(tilledBeds) {
  const plots = [];
  LAYOUT.beds.forEach((_, bed) => {
    for (let row = 0; row < LAYOUT.bedRows; row += 1) {
      for (let col = 0; col < LAYOUT.bedCols; col += 1) {
        const plot = makePlot(bed, col, row);
        if (tilledBeds.includes(bed)) {
          plot.tilled = true;
          plot.moisture = 40;
        }
        plots.push(plot);
      }
    }
  });
  return { plots };
}

/** The plot's screen rectangle. */
export function plotRect(plot) {
  const bed = LAYOUT.beds[plot.bed];
  const s = LAYOUT.plot;
  return { x: bed.x + LAYOUT.bedFrame + plot.col * s, y: bed.y + LAYOUT.bedFrame + plot.row * s, w: s, h: s };
}

export function plotAt(garden, x, y) {
  for (const plot of garden.plots) {
    const r = plotRect(plot);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return plot;
  }
  return null;
}

/** 0..4: seed, sprout, young, budding, ripe. */
export function growthStage(crop) {
  if (!crop) return -1;
  const def = CROPS[crop.id];
  if (crop.growth >= def.days) return 4;
  return Math.min(3, Math.floor((crop.growth / def.days) * 4));
}

export function isRipe(crop) {
  return !!crop && !crop.dead && crop.growth >= CROPS[crop.id].days;
}

export function isThirsty(plot) {
  return !!plot.crop && !plot.crop.dead && plot.moisture < THIRSTY_BELOW;
}

// ---- actions on one plot; each returns true when it changed the plot ----

export function till(plot) {
  if (plot.tilled && !plot.crop) return false;
  if (plot.crop && !plot.crop.dead) return false;
  plot.tilled = true;
  plot.crop = null;
  plot.shownGrowth = 0;
  return true;
}

export function plant(plot, cropId) {
  if (!plot.tilled || plot.crop) return false;
  plot.crop = { id: cropId, growth: 0, thirst: 0, picks: 0, dead: false };
  plot.shownGrowth = 0;
  return true;
}

export function water(plot) {
  if (!plot.tilled || plot.moisture >= 100) return false;
  plot.moisture = Math.min(100, plot.moisture + POUR_AMOUNT);
  return true;
}

export function addCompost(plot) {
  if (!plot.tilled || plot.fertility >= FERTILITY_MAX) return false;
  plot.fertility = Math.min(FERTILITY_MAX, plot.fertility + 2);
  return true;
}

/** Harvests a ripe crop; returns the crop id taken, or null. Regrowing crops stay and set fruit again. */
export function harvest(plot) {
  const crop = plot.crop;
  if (!isRipe(crop)) return null;
  const def = CROPS[crop.id];
  plot.fertility = Math.max(0, plot.fertility - 1);
  if (def.regrow) {
    crop.growth = def.days - def.regrow;
    crop.picks += 1;
    plot.shownGrowth = crop.growth;
  } else {
    plot.crop = null;
    plot.shownGrowth = 0;
  }
  return crop.id;
}

// ---- the night ----

/**
 * Runs one night over the garden: every living crop on damp soil grows (faster on rich soil), a
 * dry one goes thirsty, then withers after its third dry night; the day's weather dries the soil.
 * `nextWeather` rain soaks every tilled plot for the morning. Returns a tally for the day summary.
 */
export function growOvernight(garden, weatherToday, nextWeather) {
  const tally = { grew: 0, ripened: 0, parched: 0, withered: 0 };
  for (const plot of garden.plots) {
    const crop = plot.crop;
    if (crop && !crop.dead) {
      if (plot.moisture >= THIRSTY_BELOW) {
        const wasRipe = isRipe(crop);
        const boost = plot.fertility >= 2 ? 1.34 : plot.fertility === 0 ? 0.75 : 1;
        crop.growth = Math.min(CROPS[crop.id].days, crop.growth + boost);
        crop.thirst = 0;
        tally.grew += 1;
        if (!wasRipe && isRipe(crop)) tally.ripened += 1;
      } else {
        crop.thirst += 1;
        if (crop.thirst >= 3) {
          crop.dead = true;
          tally.withered += 1;
        } else tally.parched += 1;
      }
    }
    if (plot.tilled) {
      plot.moisture = Math.max(0, plot.moisture - WEATHER[weatherToday].dry);
      if (nextWeather === 'rain') plot.moisture = 100;
    }
  }
  return tally;
}

/** At the season's turn every crop that does not grow in the new season withers. Returns how many. */
export function frostOutOfSeason(garden, seasonId) {
  let lost = 0;
  for (const plot of garden.plots) {
    const crop = plot.crop;
    if (crop && !crop.dead && !CROPS[crop.id].seasons.includes(seasonId)) {
      crop.dead = true;
      lost += 1;
    }
  }
  return lost;
}

/** Eases the art's growth toward the real growth (called every frame). */
export function easeShownGrowth(garden, dt) {
  for (const plot of garden.plots) {
    const target = plot.crop ? plot.crop.growth : 0;
    if (plot.shownGrowth < target) plot.shownGrowth = Math.min(target, plot.shownGrowth + dt * 1.2);
    else if (plot.shownGrowth > target) plot.shownGrowth = target;
  }
}
