// Sunny Acres: the garden itself. The world owns the beds, the clock, the
// weather, the pests and the score, and knows nothing about drawing or input.
// Every frame the loop calls update(dt); every click calls applyTool(bed).
import {
  CROPS, CROP_KEYS, DAY_SECONDS, SEASON_DAYS, SEASONS, START_COINS,
  START_LIVES, TOOLS, WEATHERS, WITHER_DAYS, PEST_SQUASH_SCORE,
  DAY_END_BONUS,
} from './config.js';

export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_PEST = 8;
export const EVENT_SQUASH = 16;
export const EVENT_LOSE_LIFE = 32;
export const EVENT_DAY = 64;
export const EVENT_OVER = 128;
export const EVENT_DENIED = 256;

const BED_COUNT = 12;

function emptyBed() {
  return { crop: null, stage: 0, watered: false, ripeDays: 0, pest: false, wobble: 0 };
}

export function createWorld(random) {
  const state = {
    day: 1,
    seasonIndex: 0,
    dayTime: 0,
    weather: 'Sunny',
    coins: START_COINS,
    score: 0,
    lives: START_LIVES,
    seeds: { carrot: 4, tomato: 2, pumpkin: 1 },
    harvested: { carrot: 0, tomato: 0, pumpkin: 0 },
    beds: Array.from({ length: BED_COUNT }, emptyBed),
    tool: TOOLS.seed,
    seed: 'carrot',
    messages: [],
    events: 0,
    started: false,
    paused: false,
    over: false,
    dayCount: 0,
  };

  function seasonName() {
    return SEASONS[state.seasonIndex % SEASONS.length];
  }

  function seasonDay() {
    return ((state.day - 1) % SEASON_DAYS) + 1;
  }

  function pestBudget() {
    // No pests on day 1; then one more every two days, up to four a day.
    if (state.day < 2) return 0;
    return Math.min(4, 1 + Math.floor((state.day - 2) / 2));
  }

  function rollWeather() {
    const roll = random.next();
    if (roll < 0.55) return 'Sunny';
    if (roll < 0.75) return 'Rainy';
    if (roll < 0.9) return 'Cloudy';
    return 'Heatwave';
  }

  function say(text) {
    state.messages.push({ text, age: 0 });
    if (state.messages.length > 4) state.messages.shift();
  }

  function loseLife(reason) {
    state.lives -= 1;
    state.events |= EVENT_LOSE_LIFE;
    say(reason);
    if (state.lives <= 0) {
      state.over = true;
      state.events |= EVENT_OVER;
    }
  }

  function endDay() {
    state.day += 1;
    state.dayTime = 0;
    state.dayCount += 1;
    state.weather = rollWeather();
    state.events |= EVENT_DAY;
    let grew = 0;
    let withered = 0;
    for (const bed of state.beds) {
      if (!bed.crop) continue;
      const crop = CROPS[bed.crop];
      if (bed.pest) {
        // A pest left overnight eats the crop. A ripe one costs a life.
        const wasRipe = bed.stage >= crop.stages;
        bed.crop = null;
        bed.stage = 0;
        bed.watered = false;
        bed.ripeDays = 0;
        bed.pest = false;
        if (wasRipe) loseLife('A pest ate a ripe crop! -1 life');
        else say('A pest ate a crop overnight');
        continue;
      }
      if (bed.watered) {
        if (bed.stage < crop.stages) {
          bed.stage += 1;
          grew += 1;
        }
        bed.watered = false;
      }
      if (bed.stage >= crop.stages) {
        bed.ripeDays += 1;
        if (bed.ripeDays > WITHER_DAYS) {
          bed.crop = null;
          bed.stage = 0;
          bed.ripeDays = 0;
          withered += 1;
          loseLife('A ripe crop withered unpicked! -1 life');
        }
      }
    }
    if (state.weather === 'Rainy') {
      for (const bed of state.beds) if (bed.crop) bed.watered = true;
      say('Rain watered every bed!');
    }
    if (state.weather === 'Heatwave') say('Heatwave! Soil dries fast today');
    // Fresh pests arrive with the morning, on beds that hold a crop.
    const planted = state.beds.map((bed, i) => (bed.crop && !bed.pest ? i : -1)).filter((i) => i >= 0);
    let budget = pestBudget();
    while (budget > 0 && planted.length > 0) {
      const pick = planted.splice(random.int(planted.length), 1)[0];
      state.beds[pick].pest = true;
      budget -= 1;
      state.events |= EVENT_PEST;
    }
    if (grew > 0) say(`${grew} crop${grew > 1 ? 's' : ''} grew overnight`);
    if (withered === 0 && grew === 0) say(`Day ${state.day} — ${state.weather}`);
    if ((state.day - 1) % SEASON_DAYS === 0 && state.day > 1) {
      state.seasonIndex += 1;
      state.coins += DAY_END_BONUS * 2;
      say(`New season: ${seasonName()}! +${DAY_END_BONUS * 2} coins`);
    }
  }

  function applyTool(index) {
    state.events = 0;
    if (!state.started || state.paused || state.over || index < 0 || index >= BED_COUNT) return 0;
    const bed = state.beds[index];
    if (state.tool === TOOLS.seed) {
      if (bed.crop) { state.events |= EVENT_DENIED; return state.events; }
      if (state.seeds[state.seed] <= 0) {
        say(`No ${CROPS[state.seed].name} seeds left — buy more below`);
        state.events |= EVENT_DENIED;
        return state.events;
      }
      state.seeds[state.seed] -= 1;
      bed.crop = state.seed;
      bed.stage = 0;
      bed.watered = false;
      bed.ripeDays = 0;
      state.events |= EVENT_PLANT;
      return state.events;
    }
    if (state.tool === TOOLS.water) {
      if (!bed.crop) { state.events |= EVENT_DENIED; return state.events; }
      if (bed.watered) { state.events |= EVENT_DENIED; return state.events; }
      bed.watered = true;
      state.events |= EVENT_WATER;
      return state.events;
    }
    if (state.tool === TOOLS.harvest) {
      if (bed.pest) {
        bed.pest = false;
        state.score += PEST_SQUASH_SCORE;
        state.events |= EVENT_SQUASH;
        say(`Squashed a pest! +${PEST_SQUASH_SCORE}`);
        return state.events;
      }
      if (!bed.crop) { state.events |= EVENT_DENIED; return state.events; }
      const crop = CROPS[bed.crop];
      if (bed.stage < crop.stages) {
        say(`${crop.name} is not ripe yet — ${crop.stages - bed.stage} stage${crop.stages - bed.stage > 1 ? 's' : ''} to go`);
        state.events |= EVENT_DENIED;
        return state.events;
      }
      state.coins += crop.value;
      state.score += crop.value;
      state.harvested[bed.crop] += 1;
      bed.crop = null;
      bed.stage = 0;
      bed.watered = false;
      bed.ripeDays = 0;
      state.events |= EVENT_HARVEST;
      return state.events;
    }
    if (state.tool === TOOLS.shovel) {
      if (!bed.crop && !bed.pest) { state.events |= EVENT_DENIED; return state.events; }
      if (bed.pest) {
        bed.pest = false;
        state.score += PEST_SQUASH_SCORE;
        state.events |= EVENT_SQUASH;
        return state.events;
      }
      bed.crop = null;
      bed.stage = 0;
      bed.watered = false;
      bed.ripeDays = 0;
      say('Cleared the bed');
      return state.events;
    }
    return state.events;
  }

  function buySeed(key) {
    state.events = 0;
    const crop = CROPS[key];
    if (state.coins < crop.seedCost) {
      say(`Not enough coins for ${crop.name} seeds (${crop.seedCost})`);
      state.events |= EVENT_DENIED;
      return state.events;
    }
    state.coins -= crop.seedCost;
    state.seeds[key] += 1;
    state.events |= EVENT_PLANT;
    return state.events;
  }

  function update(dt) {
    state.events = 0;
    if (!state.started || state.paused || state.over) return 0;
    state.dayTime += dt;
    for (const message of state.messages) message.age += dt;
    state.messages = state.messages.filter((m) => m.age < 4);
    for (const bed of state.beds) if (bed.pest) bed.wobble += dt;
    if (state.dayTime >= DAY_SECONDS) endDay();
    return state.events;
  }

  function reset() {
    const freshState = createWorld(random).state;
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, freshState);
  }

  return {
    state,
    applyTool,
    buySeed,
    update,
    reset,
    seasonName,
    seasonDay,
    pestBudget,
    say,
  };
}
