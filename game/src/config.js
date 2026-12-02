// Sunny Acres: tuning and crop catalogue. One place for every number the
// garden runs on, so the difficulty curve is easy to read and to change.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;
export const STEP = 1 / 60;
export const DAY_SECONDS = 24;
export const SEASON_DAYS = 10;
export const START_COINS = 20;
export const START_LIVES = 3;
export const GRID_COLS = 4;
export const GRID_ROWS = 3;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const WEATHERS = ['Sunny', 'Rainy', 'Cloudy', 'Heatwave'];

// A crop's stages count its growth pictures: stage 0 is a seed, the last
// stage is ripe and ready to pick. `days` is how many watered day-ends it
// takes to ripen; `value` is what a harvest pays.
export const CROPS = {
  carrot: { name: 'Carrot', seedCost: 2, value: 5, stages: 3, days: 1, leaf: '#3f9e4d', fruit: '#e8712a', label: 'Carrot' },
  tomato: { name: 'Tomato', seedCost: 5, value: 12, stages: 4, days: 2, leaf: '#2f8f3a', fruit: '#d93a2b', label: 'Tomato' },
  pumpkin: { name: 'Pumpkin', seedCost: 10, value: 25, stages: 5, days: 3, leaf: '#2e7d32', fruit: '#ef8f1f', label: 'Pumpkin' },
};
export const CROP_KEYS = ['carrot', 'tomato', 'pumpkin'];

export const TOOLS = {
  seed: 'seed',
  water: 'water',
  harvest: 'harvest',
  shovel: 'shovel',
};

// Lives are lost only two ways: a ripe crop left to wither, or a pest eating
// a ripe crop. Everything else just costs time or coins.
export const WITHER_DAYS = 2;
export const PEST_SQUASH_SCORE = 2;
export const HARVEST_SCORE_PER_COIN = 1;
export const DAY_END_BONUS = 3;
