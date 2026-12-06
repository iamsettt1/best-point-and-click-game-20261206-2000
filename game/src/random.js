// random.js — a tiny seeded RNG (mulberry32) so the rain, the steam and the
// cat's idle drift are the same on every load with the same seed. The game
// always runs with seed 1, which is what makes every ?shot= render identical.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick `count` values from a seeded stream without touching Math.random.
export function seededValues(seed, count) {
  const next = mulberry32(seed);
  const out = [];
  for (let i = 0; i < count; i++) out.push(next());
  return out;
}
