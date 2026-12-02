// Starts Thistledown Allotment: sets up the canvas, the game and the input, then runs the frame
// loop. With ?shot=<scene> in the address it draws that screenshot scene once instead.
import { VIEW } from './config.js';
import { Game, SCREEN_END, SCREEN_NIGHT, SCREEN_TITLE } from './game.js';
import { easeShownGrowth } from './garden.js';
import { drawFrame } from './render.js';
import { makeInput } from './input.js';
import { makeFx, react, stepFx } from './fx.js';
import { playFor, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? Math.floor(Math.random() * 1e6));
const game = new Game(seed);
const fx = makeFx();

const ui = {
  t: 0,
  mouse: { x: 0, y: 0, inGarden: false },
  hoverPlot: null,
  keyPlot: null,
  hoverTool: null,
  hoverButt: false,
  help: false,
  showTip: true,
  fx,
  toggleHelp: () => { ui.help = !ui.help; },
  toggleMute: () => game.say(toggleMute() ? 'Sound off (M)' : 'Sound on (M)'),
  start: () => {
    if (game.screen === SCREEN_END) {
      game.seed = Math.floor(Math.random() * 1e6);
      game.reset();
    } else if (game.screen === SCREEN_TITLE) game.reset();
    game.say('Spring, day 1. Water the seedlings and sow your first packets!', 'info');
  },
  wake: () => {
    if (game.screen === SCREEN_NIGHT) game.wake();
  },
};

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last ?? now)) / 1000);
  frame.last = now;
  ui.t += dt;
  game.tick(dt);
  const events = game.takeEvents();
  react(fx, events, Math.random);
  playFor(events);
  stepFx(fx, dt);
  easeShownGrowth(game.garden, dt);
  drawFrame(ctx, game, ui);
  requestAnimationFrame(frame);
}

const shot = params.get('shot');
if (shot) {
  const view = stageShot(shot, game, fx);
  Object.assign(ui, view);
  drawFrame(ctx, game, ui);
  document.body.dataset.ready = '1';
} else {
  // the title shows over a garden a few days into spring, then Start begins a fresh year
  stageShot('title', game, fx);
  makeInput(canvas, game, ui);
  requestAnimationFrame(frame);
}
