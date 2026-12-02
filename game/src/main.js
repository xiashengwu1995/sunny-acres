// Sunny Acres: boot and the one loop. Input is read every frame, the world
// advances in fixed 1/60 s steps (several in a slow frame, none in a fast
// one), and the renderer paints what is there. The game moves between four
// screens: title, play, paused and game over.
//
// ?seed=N fixes the weather and pest rolls. ?shot=start|play|harvest|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_DAY, EVENT_DENIED, EVENT_HARVEST, EVENT_LOSE_LIFE, EVENT_OVER, EVENT_PLANT, EVENT_SQUASH, EVENT_WATER } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
canvas.width = 1280;
canvas.height = 800;
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
renderer.layout.onMute = () => audio.toggleMute();
const input = createInput(canvas, world, renderer.layout);
let best = 0;

window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') audio.toggleMute();
});

function playEvents(events) {
  if (events & EVENT_PLANT) audio.plant();
  if (events & EVENT_WATER) audio.water();
  if (events & EVENT_HARVEST) audio.harvest();
  if (events & EVENT_SQUASH) audio.squash();
  if (events & EVENT_DENIED) audio.denied();
  if (events & EVENT_DAY) audio.day();
  if (events & EVENT_OVER) audio.over();
  if (events & EVENT_LOSE_LIFE) audio.denied();
}

function currentScreen() {
  const w = world.state;
  if (!w.started) return SCREEN_TITLE;
  if (w.over) return SCREEN_OVER;
  if (w.paused) return SCREEN_PAUSED;
  return SCREEN_PLAY;
}

function frame(now) {
  const w = world.state;
  const dt = Math.min(MAX_FRAME, (now - frame.last) / 1000 || 0);
  frame.last = now;
  if (w.started && !w.paused && !w.over) {
    let remaining = dt;
    while (remaining > 0) {
      const step = Math.min(STEP, remaining);
      playEvents(world.update(step));
      remaining -= step;
    }
    if (w.score > best) best = w.score;
  }
  renderer.draw(w, currentScreen(), best, input.state, now / 1000, {
    seasonName: world.seasonName(),
    seasonDay: world.seasonDay(),
    muted: audio.isMuted(),
  });
  const screen = currentScreen();
  status.textContent = screen === SCREEN_TITLE
    ? 'Sunny Acres: a gardening game. Press Enter or click Start gardening.'
    : `Day ${w.day}, ${world.seasonName()}, score ${w.score}, ${w.lives} lives.`;
  requestAnimationFrame(frame);
}
frame.last = 0;

function runShot(name) {
  const scene = stageShot(name, world);
  if (world.state.score > best) best = world.state.score;
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, Math.max(best, scene.best), input.state, 0, {
      seasonName: world.seasonName(),
      seasonDay: world.seasonDay(),
      muted: false,
    });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

if (shot) runShot(shot);
else requestAnimationFrame(frame);
