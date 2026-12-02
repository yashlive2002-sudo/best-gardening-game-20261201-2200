// Mouse and keyboard: a click on a button runs it, a click on a plot uses the tool in hand (hold
// and drag to water or harvest a row), the wheel and Q / E switch seeds, 1-5 pick tools, arrows or
// WASD move a highlight over the plots and Space uses the tool there, Enter ends the day.
import { LAYOUT, TOOLS, VIEW } from './config.js';
import { plotAt } from './garden.js';
import { SCREEN_END, SCREEN_NIGHT, SCREEN_PLAY, SCREEN_TITLE } from './game.js';
import { hitAt } from './ui/widgets.js';

export function makeInput(canvas, game, ui) {
  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return { x: ((event.clientX - rect.left) / rect.width) * VIEW.width, y: ((event.clientY - rect.top) / rect.height) * VIEW.height };
  };
  const inGarden = (p) => p.x < LAYOUT.panelX && p.y > LAYOUT.topBar && p.y < LAYOUT.toolbarY;
  let dragging = false;
  let lastPlot = null;

  const usePlot = (plot) => {
    if (!plot || plot === lastPlot) return;
    lastPlot = plot;
    game.useTool(plot);
  };

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    ui.mouse = { ...p, inGarden: inGarden(p) };
    ui.hoverPlot = ui.mouse.inGarden ? plotAt(game.garden, p.x, p.y) : null;
    if (ui.hoverPlot) ui.keyPlot = null;
    const hit = hitAt(p.x, p.y);
    ui.hoverTool = TOOLS.find((t) => hit?.hint?.startsWith(t.name))?.id ?? null;
    ui.hoverButt = !!hit?.hint?.startsWith('Refill');
    canvas.style.cursor = hit ? 'pointer' : ui.mouse.inGarden && game.screen === SCREEN_PLAY ? 'none' : 'default';
    if (dragging && (game.tool === 'can' || game.tool === 'sickle' || game.tool === 'seeds')) usePlot(ui.hoverPlot);
  });
  canvas.addEventListener('mouseleave', () => {
    ui.mouse = { x: 0, y: 0, inGarden: false };
    ui.hoverPlot = null;
    dragging = false;
  });
  canvas.addEventListener('mousedown', (event) => {
    event.preventDefault();
    const p = toCanvas(event);
    const hit = hitAt(p.x, p.y);
    if (hit) {
      hit.action();
      return;
    }
    if (ui.help) return;
    if (game.screen === SCREEN_NIGHT) game.wake();
    else if (game.screen === SCREEN_PLAY && inGarden(p)) {
      dragging = true;
      lastPlot = null;
      usePlot(plotAt(game.garden, p.x, p.y));
    }
  });
  window.addEventListener('mouseup', () => {
    dragging = false;
    lastPlot = null;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('wheel', (event) => {
    if (game.screen !== SCREEN_PLAY) return;
    event.preventDefault();
    game.cycleSeed(event.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  const moveKeyPlot = (dc, dr) => {
    const plots = game.garden.plots;
    const from = ui.keyPlot ?? ui.hoverPlot ?? plots[0];
    // treat the four beds as one 8 x 6 grid
    const gx = (from.bed % 2) * 4 + from.col + dc;
    const gy = Math.floor(from.bed / 2) * 3 + from.row + dr;
    const cx = Math.max(0, Math.min(7, gx));
    const cy = Math.max(0, Math.min(5, gy));
    const bed = Math.floor(cy / 3) * 2 + Math.floor(cx / 4);
    ui.keyPlot = plots.find((p) => p.bed === bed && p.col === cx % 4 && p.row === cy % 3);
    ui.hoverPlot = null;
    ui.mouse = { ...ui.mouse, inGarden: false };
  };

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'h') {
      ui.toggleHelp();
      return;
    }
    if (key === 'm') {
      ui.toggleMute();
      return;
    }
    if (ui.help) {
      if (key === 'escape' || key === 'enter') ui.toggleHelp();
      return;
    }
    if (game.screen === SCREEN_TITLE || game.screen === SCREEN_END) {
      if (key === 'enter' || key === ' ') ui.start();
      return;
    }
    if (game.screen === SCREEN_NIGHT) {
      if (key === 'enter' || key === ' ') ui.wake();
      return;
    }
    const tool = TOOLS.find((t) => t.key === key);
    if (tool) game.selectTool(tool.id);
    else if (key === 'q') game.cycleSeed(-1);
    else if (key === 'e') game.cycleSeed(1);
    else if (key === 'r') game.refillCan();
    else if (key === 'x') game.sell();
    else if (key === 'enter') game.endDay();
    else if (key === 'arrowleft' || key === 'a') moveKeyPlot(-1, 0);
    else if (key === 'arrowright' || key === 'd') moveKeyPlot(1, 0);
    else if (key === 'arrowup' || key === 'w') moveKeyPlot(0, -1);
    else if (key === 'arrowdown' || key === 's') moveKeyPlot(0, 1);
    else if (key === ' ' && ui.keyPlot) game.useTool(ui.keyPlot);
    else if (key === 'escape') ui.keyPlot = null;
    else return;
    event.preventDefault();
  });
}
