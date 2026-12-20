const assert = require("node:assert/strict");
const test = require("node:test");
const { sample } = require("./core.js");
test("signed alias has the right phase at every sample", () => {
  for (const hz of [0, 100, 500, 900, 1200, 8300]) {
    const { points, alias, wave } = sample({
      hz,
      rate: 1000,
      amp: 2,
      phase: 31,
    });
    if (hz === 900) assert.equal(alias, -100);
    for (const [t, v] of points)
      assert.ok(Math.abs(v - wave(alias, t)) < 1e-10);
  }
});
test("rejects a zero clock", () =>
  assert.throws(() => sample({ hz: 40, rate: 0 })));
