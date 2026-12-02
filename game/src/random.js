// A tiny seeded random number generator (mulberry32), so a ?seed=N run is the same every
// time: the same seed shuffles the same rounds, which is what the screenshot scenes need.

/** A generator that yields the next float in [0, 1) from an integer seed. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A shuffled copy of `items` using `random` (Fisher–Yates), so the original list keeps its
 * order and the shuffle is repeatable for a given seed.
 */
export function shuffled(items, random) {
  const copy = items.slice();
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    const held = copy[index];
    copy[index] = copy[other];
    copy[other] = held;
  }
  return copy;
}

/** `count` items picked from the front of a shuffled copy of `items`. */
export function pick(items, count, random) {
  return shuffled(items, random).slice(0, count);
}
