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
function harness() {
  const c = vm.createContext({
    S: { logs: {}, weights: {}, profile: { goal: 'lose' } },
    todayS: '2026-12-04', day: '2026-12-04',
    save() { c.stored = JSON.stringify(c.S); },
    iso: d => d.toISOString().slice(0, 10),
    shift: (d, n) => {
      const date = new Date(d + 'T12:00:00Z');
      date.setUTCDate(date.getUTCDate() + n);
      return date.toISOString().slice(0, 10);
    },
    r0: Math.round, r1: n => Math.round(n * 10) / 10,
    esc: s => String(s), foodAdvice: () => '',
    targets: () => ({ cal: 1000, pr: 100, carb: 150, fat: 50, fb: 25 }),
    totals: () => ({ cal: c.eaten || 0, b: 0 }),
  });
  vm.runInContext(
    section('function planStore()', 'function vDayPlan()') +
    section('function weightAvg(', 'function vToday()') +
    section('function foodTip(', 'const cardH=') +
    'globalThis.weightText=weightText;',
    c,
  );
  return c;
}

test('applying a saved plan snapshots it for any date without changing food logs', () => {
  const c = harness(), p = { id: 'a', name: 'Workday', foods: '100 g rice', note: 'Cook ahead' };
  c.planStore().saved.push(p);
  c.applyPlan('a', '2026-12-07');
  p.foods = '200 g rice';
  c.applyPlan('a', '2026-12-09');
  const stored = JSON.parse(c.stored);
  assert.equal(stored.plans.days['2026-12-07'].foods, '100 g rice');
  assert.equal(stored.plans.days['2026-12-09'].foods, '200 g rice');
  assert.deepEqual(stored.logs, {});
  assert.equal(Object.keys(stored.plans.days).length, 2);
  assert.throws(() => c.applyPlan('a', '2026-12-07'), /already has a plan/);
  c.applyPlan('a', '2026-12-07', true);
  assert.equal(c.planStore().days['2026-12-07'].foods, '200 g rice');
  assert.throws(() => c.applyPlan('a', '2026-02-30'), /valid date/);
  assert.throws(() => c.applyPlan('missing', '2026-12-10'), /saved plan/);
});

test('whole-day follow-up persists and cannot be answered for a future date', () => {
  const c = harness();
  c.planStore().saved.push({ id: 'a', name: 'Simple', foods: '2 eggs' });
  c.applyPlan('a', c.todayS);
  c.planStatus(c.todayS, true);
  assert.equal(JSON.parse(c.stored).plans.days[c.todayS].followed, true);
  c.planStatus(c.todayS, false);
  assert.equal(JSON.parse(c.stored).plans.days[c.todayS].followed, false);
  c.applyPlan('a', '2026-12-05');
  assert.throws(() => c.planStatus('2026-12-05', true), /has started/);
  assert.throws(() => c.planStatus(c.todayS, 'yes'), /Yes or No/);
});

test('Google backup and restore retain templates, applied dates and follow-up answers', async () => {
  const c = harness();
  c.planStore().saved.push({ id: 'a', name: 'Simple', foods: '2 eggs' });
  c.applyPlan('a', c.todayS);
  c.planStatus(c.todayS, true);
  vm.runInContext(section('const payload=', 'async function push()') +
    'globalThis.backupPayload=payload;' +
    section('async function pull(', 'async function gSignIn()'), c);
  const backup = JSON.parse(c.backupPayload());
  c.S.plans = null;
  Object.assign(c, {
    GS: { ready: true }, syncT: null, clearTimeout() {}, notify() {}, resumeAI() {},
    DR: 'test-drive/', findFile: async () => 'backup-id',
    dfetch: async () => ({ json: async () => backup }),
    persist: () => { c.stored = JSON.stringify(c.S); },
  });
  assert.equal(await c.pull(true), true);
  const restored = JSON.parse(c.stored).plans;
  assert.equal(restored.saved[0].foods, '2 eggs');
  assert.equal(restored.days[c.todayS].followed, true);
});

test('weight average uses exactly today plus four calendar days, excludes gaps and zeros, and zeros future dates', () => {
  const c = harness();
  c.S.weights = { '2026-11-29': 200, '2026-11-30': 75, '2026-12-01': 74, '2026-12-02': 0, '2026-12-04': 73.25 };
  assert.equal(c.weightAvg(c.todayS), (75 + 74 + 73.25) / 3);
  assert.equal(c.weightAvg('2026-12-05'), 0);
  assert.equal(c.weightAvg('2026-11-28'), 0);
  assert.equal(c.weightText(73), '73.00');
});

test('food guidance changes with the day but stays qualitative and food-specific', () => {
  const c = harness(), a = { name: 'rice', cal: 850, p: 0, c: 0, f: 0 };
  c.S.logs[c.day] = [a];
  c.eaten = 850;
  assert.match(c.foodTip(a), /vegetable soup/);
  c.S.logs[c.day].push({ name: 'dal', cal: 260 });
  c.eaten = 1110;
  assert.match(c.foodTip(a), /lentils or beans/);
  assert.doesNotMatch(c.foodTip(a), /\d|kcal|budget|balanced meal/i);
  a.ai = 1;
  a.tip = 'Mix in peas and mint for a fresh twist.';
  assert.match(c.foodTip(a), /peas and mint/);
  a.tip = '110 kcal over budget';
  assert.doesNotMatch(c.foodTip(a), /kcal|budget/);
});

test('every meal heading carries its total, including grouped foods and multiple cards', () => {
  const c = harness();
  Object.assign(c, {
    gn: (L, i) => L[i].gid ? 2 : 1,
    cardH: () => '<article>food</article>',
    chipsH: () => '', kcalH: () => '', foodTip: () => '',
    mealFor: i => i.meal, tmS: () => '',
  });
  vm.runInContext(section('const MEALS=', 'function foodCards()') +
    section('function foodCards()', 'const GT0='), c);
  c.S.logs[c.day] = [
    { name: 'rice', qty: '', meal: 'Breakfast', cal: 100 },
    { name: 'dal', qty: '', meal: 'Lunch', cal: 200, gid: 'g' },
    { name: 'rice', qty: '', meal: 'Lunch', cal: 150, gid: 'g' },
    { name: 'curd', qty: '', meal: 'Lunch', cal: 50 },
    { name: 'eggs', qty: '', meal: 'Dinner', cal: 300 },
  ];
  const html = c.foodCards();
  for (const [meal, sum] of [['Breakfast', 100], ['Lunch', 400], ['Dinner', 300]]) {
    assert.match(html, new RegExp(`${meal}[\\s\\S]*?</span><span class="mlk">${sum} kcal</span></div>`));
  }
});

test('a saved plan can be applied to several dates, keeping days that already have a plan unless replacing', () => {
  const c = harness();
  c.S.plans = { saved: [{ id: 'a', name: 'Workday', foods: '100 g rice' }], days: {} };
  c.applyPlan('a', '2026-12-08');
  const r = c.applyPlanDates('a', ['2026-12-09', '2026-12-08', '2026-12-09', '2026-12-10']);
  assert.deepEqual([...r.done], ['2026-12-09', '2026-12-10']);
  assert.deepEqual([...r.skip], ['2026-12-08']);
  const r2 = c.applyPlanDates('a', ['2026-12-08'], true);
  assert.deepEqual([...r2.done], ['2026-12-08']);
  assert.throws(() => c.applyPlanDates('a', []), /at least one/);
  assert.throws(() => c.applyPlanDates('missing', ['2026-12-11']), /saved plan/);
});

test('days of the week expand to dates from today for the chosen number of weeks', () => {
  const c = harness();                       // todayS is Friday 2026-12-04
  assert.deepEqual([...c.planDaysDates([1, 3], 2)], ['2026-12-07', '2026-12-09', '2026-12-14', '2026-12-16']);
  assert.deepEqual([...c.planDaysDates([5], 1)], ['2026-12-04'], 'today counts when it matches');
  assert.deepEqual([...c.planDaysDates([], 4)], []);
});
