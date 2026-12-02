// The year's calendar: three seasons of ten days, the weather of every day drawn up front from the
// seed (so the forecast is honest), and the clock within a day.
import { DAY_END_MINUTES, DAY_START_MINUTES, SEASON_DAYS, SEASONS, SHOW_DAY, WEEKDAYS, YEAR_DAYS } from './config.js';

export function drawWeatherYear(random) {
  const year = [];
  for (let day = 0; day < YEAR_DAYS; day += 1) {
    const season = SEASONS[Math.floor(day / SEASON_DAYS)];
    let kind = random.weighted(season.weather);
    // Never three dry heatwave days in a row: the third turns to cloud.
    if (kind === 'heat' && year[day - 1] === 'heat' && year[day - 2] === 'heat') kind = 'cloud';
    year.push(kind);
  }
  year[0] = 'sun';
  return year;
}

/** Facts about a 0-based day of the year. */
export function dayInfo(dayIndex) {
  const seasonIndex = Math.min(SEASONS.length - 1, Math.floor(dayIndex / SEASON_DAYS));
  const dayOfSeason = (dayIndex % SEASON_DAYS) + 1;
  return {
    season: SEASONS[seasonIndex],
    seasonIndex,
    dayOfSeason,
    weekday: WEEKDAYS[dayIndex % WEEKDAYS.length],
    isShowDay: dayOfSeason === SHOW_DAY,
    isLastDayOfYear: dayIndex === YEAR_DAYS - 1,
  };
}

/** True when the night after `dayIndex` turns the season over. */
export function seasonTurnsAfter(dayIndex) {
  return (dayIndex + 1) % SEASON_DAYS === 0 && dayIndex + 1 < YEAR_DAYS;
}

export function formatClock(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const suffix = h >= 12 ? 'pm' : 'am';
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2, '0')}${suffix}`;
}

/** 0 at dawn, 1 at dusk. */
export function dayProgress(minutes) {
  return Math.max(0, Math.min(1, (minutes - DAY_START_MINUTES) / (DAY_END_MINUTES - DAY_START_MINUTES)));
}
