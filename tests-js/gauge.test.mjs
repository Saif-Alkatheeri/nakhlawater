import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { gaugePos, GAUGE } = createRequire(import.meta.url)("../frontend/model.js");
const zone = (p) => (p < GAUGE.low ? "under" : p <= GAUGE.low + GAUGE.ok ? "within" : "over");

test("the marker is always inside the zone that the status names", () => {
  const lo = 520, hi = 950;
  for (const [cur, want] of [[1, "under"], [519, "under"], [520, "within"], [700, "within"], [950, "within"], [951, "over"], [2240, "over"], [99999, "over"]]) {
    assert.equal(zone(gaugePos(cur, lo, hi)), want, `${cur} L`);
  }
});

test("more water never moves the marker backwards, and it stays on the bar", () => {
  let last = 0;
  for (let c = 0; c < 5000; c += 10) {
    const p = gaugePos(c, 520, 950);
    assert.ok(p >= last && p >= 3 && p <= 97);
    last = p;
  }
});
