export const sizes: readonly number[] = [25, 20, 15, 10, 5, 2.5, 1.25];
// Integer quarter-kilo units per side. Minimise plate count, never round the target up.
export function loadPlates(
  target: number,
  bar: number,
  allowed: readonly number[],
) {
  if (
    !Number.isFinite(bar) ||
    !Number.isFinite(target) ||
    target < bar ||
    bar < 0 ||
    target > 600
  )
    return null;
  const limit = Math.floor((target - bar) * 2);
  const count = Array<number>(limit + 1).fill(Infinity);
  const from = Array<number>(limit + 1).fill(0);
  const options = sizes.filter((s) => allowed.includes(s));
  count[0] = 0;
  let best = 0;
  for (let n = 1; n <= limit; n++) {
    for (const kg of options) {
      const prev = n - kg * 4;
      if (prev >= 0 && count[prev] + 1 < count[n]) {
        count[n] = count[prev] + 1;
        from[n] = kg;
        best = n;
      }
    }
  }
  const plates = new Map<number, number>();
  for (let n = best; n > 0;) {
    const kg = from[n];
    plates.set(kg, 1 + (plates.get(kg) ?? 0));
    n -= kg * 4;
  }
  return {
    total: bar + best / 2,
    side: best / 4,
    plates: [...plates].sort(([a], [b]) => b - a),
  };
}
