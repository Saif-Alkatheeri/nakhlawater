import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const M = createRequire(import.meta.url)("../frontend/model.js");

const data = (over = {}) => ({
  schedule: {
    sessions_per_week: 7, minutes_per_valve: 7, min_safe_minutes: 5,
    slots: [1, 2, 3, 4].map((valve, i) => ({ valve, start: `06:${String(i * 7).padStart(2, "0")}`, minutes: 7 })),
  },
  current: { status: "over", minutes_per_session: 20 },
  savings: { percent: 65 },
  ...over,
});

test("a big cut changes valve 1 only, and the start times follow", () => {
  const s = M.trialSchedule(data());
  assert.deepEqual(s.slots.map((x) => x.minutes), [7, 20, 20, 20]);
  assert.deepEqual(s.slots.map((x) => x.start), ["06:00", "06:07", "06:27", "06:47"]);
  assert.equal(s.ends, "07:07");
  assert.equal(s.min_safe_minutes, 5);
});

test("the full schedule is left untouched", () => {
  const d = data();
  M.trialSchedule(d);
  assert.deepEqual(d.schedule.slots.map((x) => x.minutes), [7, 7, 7, 7]);
});

test("no trial for a small cut, a safe farm, an under-watered farm or no routine", () => {
  assert.equal(M.trialSchedule(data({ savings: { percent: 39.9 } })), null);
  assert.equal(M.trialSchedule(data({ current: { status: "within", minutes_per_session: 8 } })), null);
  assert.equal(M.trialSchedule(data({ current: { status: "under", minutes_per_session: 2 } })), null);
  assert.equal(M.trialSchedule(data({ current: null, savings: null })), null);
  assert.equal(M.trialSchedule(data({ schedule: null })), null);
});

test("a one-valve farm has a big cut but no other valve to compare with", () => {
  const d = data();
  d.schedule.slots = d.schedule.slots.slice(0, 1);
  assert.equal(M.isBigCut(d), true);
  assert.equal(M.trialSchedule(d), null);
});

test("clock times wrap past midnight", () => {
  assert.equal(M.clockAdd("23:50", 20), "00:10");
});
