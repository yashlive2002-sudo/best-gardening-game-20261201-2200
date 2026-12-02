# best-gardening-game-20261201-2200

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/yashlive2002-sudo/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/yashlive2002-sudo/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Thistledown Allotment** is a gardening game for the desktop browser, played with mouse and keyboard. You get one year of three ten-day seasons and four raised beds. Till the lawn, sow seed packets, water with a can you refill at the water butt, feed the soil with compost and harvest with the sickle. Fill villagers' orders before their due day and sell the rest at a market whose prices change every day.

![Summer, watering among ripe tomatoes and carrots](screenshots/1-summer-watering.jpg)

## How it plays

- **Soil that remembers.** Every plot keeps its own moisture and fertility from one day to the next. A crop grows one step each night its soil is damp. A dry night stalls it, and three dry nights in a row wither it. The day's weather dries the soil overnight (a heatwave dries it fast), and rain soaks every bed.
- **Crops on different clocks.** There are eight crops: Blushroot Radish (3 days), Fernleaf Lettuce, Ember Carrot, Velvet Beet, Halo Sunflower, Moongourd (9 days, worth the most) and two that regrow after picking, Curlvine Pea and Sunberry Tomato. Each grows only in its own seasons. When the season turns, crops planted out of season are lost.
- **A real choice every morning.** The calendar shows an honest forecast three days ahead and the Village Show on day 10, when orders pay double. The orders board asks for crops by a set day. Choose between a quick radish now and a gourd that may not ripen before autumn.
- **A working day.** Every action takes time on the clock, from 6am to 8pm. End the day yourself or let dusk end it. The night summary counts what grew, what ripened, what went thirsty and what you earned.
- **Ribbons.** At the year's end the village show judges your allotment's worth, from a Seedling Badge up to the Golden Trowel.

Controls: click a plot to use the tool in hand, or hold the button and drag to water or harvest a row. Keys **1-5** pick the hoe, seed bag, watering can, sickle and compost. **Q/E** or the mouse wheel switch seeds, **R** refills the can, **X** sells the basket and **Enter** ends the day. **Arrows/WASD** with **Space** play on the keyboard alone. **H** opens help and **M** turns sound on or off. All art is drawn in code on a canvas, and every sound is made with the Web Audio API. Nothing is loaded from the network.

## Run it

```sh
node serve.ts            # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies game/ and screenshots/, writes dossier.json
node tools/simulate.mjs 3 --verbose                   # plays a whole year headless with the autopilot gardener
node tools/capture.mjs --port 8080                    # re-takes the screenshots in headless Edge/Chrome
```

## Layout

- `game/src/config.js` holds the crops, seasons, weather and every tunable number.
- `game/src/calendar.js`, `garden.js`, `inventory.js`, `market.js` and `game.js` hold the rules, with no drawing.
- `game/src/art/` draws the plants, tools and scenery. `game/src/ui/` draws the HUD, the full-screen cards and the shared widgets.
- `game/src/render.js` composes a frame, `input.js` maps mouse and keys, `fx.js` and `audio.js` add effects and sound, and `main.js` boots the game.
- `game/src/autopilot.js` is a gardener that plays a day by the same rules. `game/src/shots.js` uses it to stage the screenshot scenes from a fixed seed.

---

<sub>Entered on [make.fun](https://make.fun/?ref=7vgp79bp&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
