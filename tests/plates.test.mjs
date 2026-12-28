import { test } from "node:test";
import assert from "node:assert/strict";
import { loadPlates, sizes } from "../src/plates.ts";

test("Discos simétricos sin exceder el peso, incluidos decimales y juegos incompletos", () => {
  assert.deepEqual(loadPlates(60, 20, sizes), {
    total: 60,
    side: 20,
    plates: [[20, 1]],
  });
  assert.deepEqual(loadPlates(62.5, 20, sizes).plates, [
    [20, 1],
    [1.25, 1],
  ]);
  assert.equal(loadPlates(64.9, 20, sizes).total, 62.5);
  assert.deepEqual(loadPlates(80, 20, [25, 15]).plates, [[15, 2]]);
  assert.equal(loadPlates(19, 20, sizes), null);
  assert.equal(loadPlates(80, 20, []).total, 20);
  assert.equal(loadPlates(NaN, 20, sizes), null);
  assert.equal(loadPlates(601, 20, sizes), null);
  for (const bar of [0, 5, 7.5, 10, 15, 20]) {
    for (let t = bar; t <= 600; t += 1.25) {
      const result = loadPlates(t, bar, sizes);
      const calculated =
        bar +
        2 *
          result.plates.reduce((acc, [plate, count]) => acc + plate * count, 0);
      assert.equal(calculated, result.total);
      assert.ok(calculated <= t && calculated > t - 2.5);
    }
  }
});
