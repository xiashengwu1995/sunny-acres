// The screenshot scenes behind ?shot=start|play|harvest|end. Each one plays
// the real rules forward from a fresh garden for a fixed number of steps,
// steered by a simple autopilot (plant what is affordable, water everything,
// pick what is ripe, squash every pest), so the frame is what a real game
// looks like and the same seed always gives the same frame.
import { CROPS, CROP_KEYS, DAY_SECONDS, STEP, TOOLS } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 4 * DAY_SECONDS + 8;
const HARVEST_SECONDS = 7 * DAY_SECONDS + 10;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** One autopilot move: tend every bed the way a careful player would. */
function tend(world, harvest) {
  const w = world.state;
  const keys = [...CROP_KEYS].sort((a, b) => CROPS[b].value - CROPS[a].value);
  for (let i = 0; i < w.beds.length; i += 1) {
    const bed = w.beds[i];
    if (bed.pest) {
      w.tool = TOOLS.harvest;
      world.applyTool(i);
      continue;
    }
    if (!bed.crop) {
      // Rotate the favourite crop by bed so the garden shows a mix.
      const rotated = [CROP_KEYS[i % CROP_KEYS.length], ...keys.filter((k) => k !== CROP_KEYS[i % CROP_KEYS.length])];
      for (const key of rotated) {
        if (w.seeds[key] > 0) {
          w.tool = TOOLS.seed;
          w.seed = key;
          world.applyTool(i);
          break;
        }
      }
      // Buy more if the bed is still empty, keeping the same rotation.
      if (!bed.crop) {
        const rotated = [CROP_KEYS[i % CROP_KEYS.length], ...keys.filter((k) => k !== CROP_KEYS[i % CROP_KEYS.length])];
        for (const key of rotated) {
          if (w.coins >= CROPS[key].seedCost) {
            world.buySeed(key);
            w.tool = TOOLS.seed;
            w.seed = key;
            world.applyTool(i);
            break;
          }
        }
      }
      continue;
    }
    const crop = CROPS[bed.crop];
    if (harvest && bed.stage >= crop.stages) {
      w.tool = TOOLS.harvest;
      world.applyTool(i);
      continue;
    }
    if (!bed.watered) {
      w.tool = TOOLS.water;
      world.applyTool(i);
    }
  }
  w.tool = TOOLS.water;
}

/**
 * Set `world` to the named scene and return the screen to draw over it and
 * the best score to show. 'start' is the title over a young garden; 'play'
 * is a busy mid-game day; 'harvest' is a later day heavy with ripe crops;
 * 'end' is a neglected garden reaching game over.
 */
export function stageShot(name, world) {
  world.reset();
  const w = world.state;
  if (name !== 'play' && name !== 'harvest' && name !== 'end') {
    // A young garden behind the title: plant and water a few beds.
    w.started = true;
    for (let i = 0; i < w.beds.length; i += 1) {
      if (i % 2 === 0) {
        w.tool = TOOLS.seed;
        w.seed = CROP_KEYS[i % CROP_KEYS.length];
        world.applyTool(i);
        w.tool = TOOLS.water;
        world.applyTool(i);
      }
    }
    for (let i = 0; i < START_SECONDS / SAMPLE; i += 1) world.update(SAMPLE);
    w.started = false;
    return { screen: SCREEN_TITLE, best: 0 };
  }
  w.started = true;
  const limit = name === 'end' ? END_LIMIT_SECONDS : name === 'harvest' ? HARVEST_SECONDS : PLAY_SECONDS;
  const neglect = name === 'end';
  let steps = 0;
  for (let t = 0; t < limit; t += SAMPLE) {
    steps += 1;
    if (steps % 30 === 0 && !neglect) tend(world, name === 'harvest');
    if (world.update(SAMPLE) & EVENT_OVER) break;
    if (neglect && steps % 90 === 0) {
      // The neglectful player plants and waters once, then never picks:
      // ripe crops wither and pests eat, until the lives run out.
      tend(world, false);
      w.tool = TOOLS.seed;
    }
  }
  const over = w.lives <= 0;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: w.score };
}
