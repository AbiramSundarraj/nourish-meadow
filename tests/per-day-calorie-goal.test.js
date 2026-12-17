const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = require('./helpers/source');
function section(start, end) {
  const first = source.indexOf(start), last = source.indexOf(end, first);
  assert.ok(first >= 0 && last > first, `Missing ${start} section`);
  return source.slice(first, last);
}

function harness(profile) {
  const c = vm.createContext({
    S: {
      profile: profile || { sex: 'm', a: 34, h: 175, w: 78, act: 1.375, goal: 'lose', pace: 0.5 },
      weights: {}, logs: {}, acts: {},
    },
    todayS: '2026-12-09', day: '2026-12-09',
    iso: d => d.toISOString().slice(0, 10),
    r0: Math.round,
    shift: (d, n) => {
      const x = new Date(d + 'T12:00:00Z');
      x.setUTCDate(x.getUTCDate() + n);
      return x.toISOString().slice(0, 10);
    },
  });
  vm.runInContext(
    section('function curW(', 'function totals(') +
    section('function totals(', 'let mode=') +
    section('function dayGoal(', 'function goalPills('),
    c,
  );
  return c;
}

test('body weight is read as it stood on the day being asked about', () => {
  const c = harness();
  c.S.weights = { '2026-12-01': 80, '2026-12-05': 78, '2026-12-09': 76 };
  assert.equal(c.curW('2026-12-01'), 80);
  assert.equal(c.curW('2026-12-03'), 80, 'carries forward until the next weigh-in');
  assert.equal(c.curW('2026-12-05'), 78, 'the next weigh-in applies from its own day');
  assert.equal(c.curW('2026-12-08'), 78);
  assert.equal(c.curW('2026-12-09'), 76);
  assert.equal(c.curW(), 76, 'with no date it is still your latest weight');
  assert.equal(c.curW('2026-11-20'), 80, 'before the first weigh-in, the first one is used');
  // blank or zeroed entries are not real weigh-ins
  c.S.weights['2026-12-10'] = 0;
  assert.equal(c.curW('2026-12-10'), 76);
  assert.equal(c.curW(), 76);
});

test('with no weigh-ins at all the profile weight is used, as before', () => {
  const c = harness();
  assert.equal(c.curW(), 78);
  assert.equal(c.curW('2020-01-01'), 78);
});

test('a new weigh-in changes that day forward, never the days before it', () => {
  const c = harness();
  c.S.weights = { '2026-12-01': 80, '2026-12-05': 78, '2026-12-09': 76 };
  const goal = d => Math.round(c.targets(d).cal);
  const before = ['2026-12-01', '2026-12-05', '2026-12-08'].map(goal);
  const todayBefore = goal('2026-12-09');
  assert.ok(before[0] > before[1], 'a heavier day carries a higher goal');

  c.S.weights['2026-12-09'] = 74.5;
  assert.deepEqual(['2026-12-01', '2026-12-05', '2026-12-08'].map(goal), before);
  assert.ok(goal('2026-12-09') < todayBefore, 'but the day you weighed in does change');

  // a back-dated weigh-in moves its own day onward, and nothing earlier
  c.S.weights['2026-12-03'] = 79;
  assert.equal(goal('2026-12-01'), before[0]);
  assert.equal(c.curW('2026-12-03'), 79);
  assert.equal(c.curW('2026-12-04'), 79);
});

test('each day is judged against the goal it had', () => {
  const c = harness();
  c.S.weights = { '2026-12-01': 80, '2026-12-09': 60 };
  c.S.logs['2026-12-01'] = [{ cal: Math.round(c.targets('2026-12-01').cal) - 50, p: 0, c: 0, f: 0 }];
  assert.equal(c.dayGoal('2026-12-01'), 'ok', 'still a good day after losing weight since');
  c.S.logs['2026-12-02'] = [{ cal: Math.round(c.targets('2026-12-02').cal) + 50, p: 0, c: 0, f: 0 }];
  assert.equal(c.dayGoal('2026-12-02'), 'ov');
  assert.equal(c.dayGoal('2026-12-20'), 'fu', 'future days are not judged');
  assert.equal(c.dayGoal('2026-12-03'), '', 'days with no food logged are not judged');
});

test('BMI follows the same rule', () => {
  const c = harness();
  c.S.weights = { '2026-12-01': 80, '2026-12-09': 70 };
  const h = 1.75;
  assert.equal(Math.round(c.bmi('2026-12-01') * 10) / 10, Math.round(80 / (h * h) * 10) / 10);
  assert.equal(Math.round(c.bmi() * 10) / 10, Math.round(70 / (h * h) * 10) / 10);
});
