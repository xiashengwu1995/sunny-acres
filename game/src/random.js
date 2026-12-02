// A small seeded random source, so a screenshot seed always grows the same
// garden. The game itself runs on Math.random; only staged scenes and the
// daily weather roll take a seed.
export function createRandom(seed) {
  let value = (seed >>> 0) || 1;
  return {
    next() {
      value = (value * 1664525 + 1013904223) >>> 0;
      return value / 4294967296;
    },
    int(max) {
      return Math.floor(this.next() * max);
    },
    pick(list) {
      return list[this.int(list.length)];
    },
  };
}
