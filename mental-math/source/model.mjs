// Pure arithmetic models. Each returns the steps a mental calculator holds, left to right.
export const digitsOf = (n) => [Math.floor(n / 1000), Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];
const chain = (start, moves) => { let hold = start; return moves.map((by) => ({ by, from: hold, hold: (hold += by) })); };

export function addModel({ a, b }) {
  const d = digitsOf(b);
  const steps = chain(a, [d[1] * 100, d[2] * 10, d[3]]);
  return { start: a, steps, answer: a + b };
}
export function subModel({ a, b, mode }) {
  const up = Math.ceil(b / 100) * 100, gap = up - b, d = digitsOf(b);
  const steps = chain(a, mode === "split" ? [-(d[0] * 10 + d[1]) * 100, -d[2] * 10, -d[3]] : [-up, gap]);
  return { start: a, steps, answer: a - b, up, gap };
}
export function mulModel({ n, m, mode }) {
  const d = digitsOf(n);
  const up = Math.ceil(n / 10) * 10, gap = up - n;
  const parts = mode === "round" ? [up, -gap] : n > 99 ? [d[1] * 100, d[2] * 10, d[3]] : [d[2] * 10, d[3]];
  return { start: 0, parts, steps: chain(0, parts.map((p) => p * m)), answer: n * m, up, gap };
}
export function squareModel({ n, d }) {
  const lo = n - d, hi = n + d;
  return { start: 0, lo, hi, steps: chain(0, [lo * hi, d * d]), answer: n * n };
}
export const nearestTen = (n) => Math.abs(Math.round(n / 10) * 10 - n);
