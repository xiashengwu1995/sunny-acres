// Sunny Acres: mouse and keyboard. The renderer owns the layout, so input
// asks it where things are: bedAt(x, y) for the garden grid, and the
// toolbar's buttons report their own rectangles.
import { CROP_KEYS, TOOLS } from './config.js';

export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';
export const ACTION_RESTART = 'restart';

export function createInput(canvas, world, layout) {
  const state = { hoverBed: -1, mouseX: 0, mouseY: 0, downBed: -1 };

  function toGame(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 800,
    };
  }

  function pickToolAt(x, y) {
    for (const button of layout.toolButtons) {
      if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) return button;
    }
    return null;
  }

  function pickSeedAt(x, y) {
    for (const card of layout.seedCards) {
      if (x >= card.x && x <= card.x + card.w && y >= card.y && y <= card.y + card.h) return card;
    }
    return null;
  }

  function click(x, y) {
    const w = world.state;
    if (!w.started) {
      if (layout.startButton && x >= layout.startButton.x && x <= layout.startButton.x + layout.startButton.w
        && y >= layout.startButton.y && y <= layout.startButton.y + layout.startButton.h) {
        w.started = true;
        return ACTION_CONFIRM;
      }
      return null;
    }
    if (w.over) {
      if (layout.restartButton && x >= layout.restartButton.x && x <= layout.restartButton.x + layout.restartButton.w
        && y >= layout.restartButton.y && y <= layout.restartButton.y + layout.restartButton.h) {
        world.reset();
        w.started = true;
        return ACTION_RESTART;
      }
      return null;
    }
    const muteButton = layout.muteButton;
    if (muteButton && x >= muteButton.x && x <= muteButton.x + muteButton.w && y >= muteButton.y && y <= muteButton.y + muteButton.h) {
      if (layout.onMute) layout.onMute();
      return ACTION_MUTE;
    }
    const pauseButton = layout.pauseButton;
    if (pauseButton && x >= pauseButton.x && x <= pauseButton.x + pauseButton.w && y >= pauseButton.y && y <= pauseButton.y + pauseButton.h) {
      w.paused = !w.paused;
      return ACTION_PAUSE;
    }
    if (w.paused) {
      if (layout.resumeButton && x >= layout.resumeButton.x && x <= layout.resumeButton.x + layout.resumeButton.w
        && y >= layout.resumeButton.y && y <= layout.resumeButton.y + layout.resumeButton.h) {
        w.paused = false;
        return ACTION_PAUSE;
      }
      if (layout.restartButton && x >= layout.restartButton.x && x <= layout.restartButton.x + layout.restartButton.w
        && y >= layout.restartButton.y && y <= layout.restartButton.y + layout.restartButton.h) {
        world.reset();
        w.started = true;
        return ACTION_RESTART;
      }
      return null;
    }
    const seedCard = pickSeedAt(x, y);
    if (seedCard) {
      if (seedCard.buy && x >= seedCard.buy.x && x <= seedCard.buy.x + seedCard.buy.w
        && y >= seedCard.buy.y && y <= seedCard.buy.y + seedCard.buy.h) {
        world.buySeed(seedCard.key);
        return null;
      }
      w.tool = TOOLS.seed;
      w.seed = seedCard.key;
      return null;
    }
    const tool = pickToolAt(x, y);
    if (tool) {
      w.tool = tool.tool;
      return null;
    }
    const bed = layout.bedAt ? layout.bedAt(x, y) : -1;
    if (bed >= 0) world.applyTool(bed);
    return null;
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = toGame(event);
    state.mouseX = point.x;
    state.mouseY = point.y;
    state.hoverBed = layout.bedAt ? layout.bedAt(point.x, point.y) : -1;
  });
  canvas.addEventListener('mouseleave', () => { state.hoverBed = -1; });
  canvas.addEventListener('click', (event) => {
    const point = toGame(event);
    click(point.x, point.y);
  });
  window.addEventListener('keydown', (event) => {
    const w = world.state;
    if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') {
      if (w.started && !w.over) w.paused = !w.paused;
      return;
    }
    if (event.key === 'm' || event.key === 'M') return;
    if (!w.started && event.key === 'Enter') {
      w.started = true;
      return;
    }
    if (w.over && (event.key === 'r' || event.key === 'R' || event.key === 'Enter')) {
      world.reset();
      w.started = true;
      return;
    }
    if (!w.started || w.paused || w.over) return;
    if (event.key === '1' || event.key === '2' || event.key === '3') {
      w.tool = TOOLS.seed;
      w.seed = CROP_KEYS[Number(event.key) - 1];
    } else if (event.key === 'w' || event.key === 'W') w.tool = TOOLS.water;
    else if (event.key === 'h' || event.key === 'H') w.tool = TOOLS.harvest;
    else if (event.key === 'x' || event.key === 'X') w.tool = TOOLS.shovel;
  });

  return { state, click };
}
