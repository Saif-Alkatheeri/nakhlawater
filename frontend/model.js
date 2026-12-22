// Pure calculations (no page, no network), so they can be tested on their own:
//   node --test tests-js/*.test.mjs
// Loaded before app.js in the page; also importable from Node.

// ---------- One-valve trial ----------
// Cutting the water by 40% or more is a big step, so the advice is to try it
// on ONE valve first. The worker card must say the same thing.
const TRIAL_CUT_PCT = 40;

function isBigCut(data) {
  return !!(data && data.schedule && data.current && data.savings &&
    data.current.status === "over" && data.savings.percent >= TRIAL_CUT_PCT);
}

function clockAdd(hhmm, minutes) {
  const [h, m] = hhmm.split(":").map(Number);
  const total = (((h * 60 + m + minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

// The schedule for the trial weeks: valve 1 gets the new minutes, every other
// valve keeps today's minutes. Returns null when no trial is needed, or when
// the farm has a single valve (there is nothing to compare it with).
function trialSchedule(data) {
  if (!isBigCut(data) || data.schedule.slots.length < 2) return null;
  const now = Math.round(data.current.minutes_per_session);
  let start = data.schedule.slots[0].start;
  const slots = data.schedule.slots.map((s, i) => {
    const slot = { valve: s.valve, start, minutes: i === 0 ? s.minutes : now };
    start = clockAdd(start, slot.minutes);
    return slot;
  });
  return { ...data.schedule, slots, ends: start, trial: true };
}

// ---------- "Too little / safe / too much" picture ----------
// Positions in % along the bar. The three zones get a fixed, readable width
// (30 / 35 / 35) and the marker is placed proportionally INSIDE its zone, so
// the marker is always in the zone that the status text names.
const GAUGE = { low: 30, ok: 35, high: 35 };
function gaugePos(current, lo, hi) {
  if (current < lo) return Math.max(3, (GAUGE.low * current) / lo);
  if (current <= hi) return GAUGE.low + (hi > lo ? (GAUGE.ok * (current - lo)) / (hi - lo) : GAUGE.ok / 2);
  // Above the range: 1x..3x the safe maximum fills the last zone.
  const over = Math.min(1, (current / hi - 1) / 2);
  return Math.min(97, GAUGE.low + GAUGE.ok + 2 + (GAUGE.high - 2) * over);
}

if (typeof module !== "undefined") {
  module.exports = { TRIAL_CUT_PCT, isBigCut, clockAdd, trialSchedule, GAUGE, gaugePos };
}
