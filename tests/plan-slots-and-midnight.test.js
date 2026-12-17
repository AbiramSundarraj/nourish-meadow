const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = require('./helpers/source');
function section(start, end) {
  const first = source.indexOf(start), last = source.indexOf(end, first);
  assert.ok(first >= 0 && last > first, `Missing ${start} section`);
  return source.slice(first, last);
}

function plans() {
  const c = vm.createContext({
    S: { logs: {}, weights: {}, profile: {} },
    todayS: '2026-12-09', day: '2026-12-09',
    save() { c.stored = JSON.stringify(c.S); },
    iso: d => d.toISOString().slice(0, 10),
  });
  vm.runInContext(section('function planStore()', 'function vDayPlan()') + ';Object.assign(globalThis,{planFoodsText,planOrder});', c);
  return c;
}

function meals() {
  const c = vm.createContext({});
  vm.runInContext(section('const MEALS=', 'function foodCards()') + ';globalThis.mealOf=mealOf;globalThis.MORD=MORD;globalThis.MEALS=MEALS;globalThis.mealFor=mealFor;', c);
  return c;
}

test('a plan written as one block of text is read back as parts of the day', () => {
  const c = plans();
  const items = c.planItems({
    foods: 'Pre-workout: 1 banana\nBreakfast: 2 idli, 1 filter coffee\nLate night: 2 biscuits',
  });
  assert.deepEqual(items.map(i => i.slot), ['Pre-workout', 'Breakfast', 'Midnight']);
  assert.equal(items[1].text, '2 idli, 1 filter coffee');
  // a line with no part of the day attaches to the one above it
  assert.equal(
    c.planItems({ foods: 'Lunch: 100 g rice\n60 g dal' })[0].text,
    '100 g rice, 60 g dal',
  );
  // text with no parts of the day at all is kept, not dropped
  assert.deepEqual(c.planItems({ foods: '2 eggs' }), [{ slot: 'Other', text: '2 eggs', cal: null }]);
  assert.deepEqual(c.planItems(null), []);
  assert.deepEqual(c.planItems({ foods: '' }), []);
});

test('an itemised plan round-trips through its plain-text form', () => {
  const c = plans();
  const items = [
    { slot: 'Breakfast', text: '2 idli', cal: 118 },
    { slot: 'Midnight', text: '2 biscuits', cal: 106 },
  ];
  const text = c.planFoodsText(items);
  assert.equal(text, 'Breakfast: 2 idli\nMidnight: 2 biscuits');
  assert.deepEqual(c.planItems({ foods: text }).map(i => i.slot), ['Breakfast', 'Midnight']);
  // empty boxes never reach the saved text
  assert.equal(c.planFoodsText(items.concat([{ slot: 'Lunch', text: '  ' }])), text);
});

test('plan totals add up only what has been worked out, and flag the rest', () => {
  const c = plans();
  const p = {
    items: [
      { slot: 'Breakfast', text: '2 idli', cal: 118, p: 3.4, c: 24, f: 0.6, fb: 1.2 },
      { slot: 'Lunch', text: '100 g rice', cal: 130, p: 2.7, c: 28, f: 0.3, fb: 0.6 },
      { slot: 'Dinner', text: 'something odd', cal: null },
    ],
  };
  const t = c.planCal(p);
  assert.equal(t.cal, 248);
  assert.equal(t.n, 3);
  assert.equal(t.miss, 1);
  assert.equal(t.known, false);
  assert.equal(Math.round(t.p * 10) / 10, 6.1);
  p.items[2].cal = 200;
  assert.equal(c.planCal(p).known, true);
  assert.equal(c.planCal(p).cal, 448);
  assert.equal(c.planCal({ items: [] }).known, false);
});

test('parts of the day sort into the order they are eaten in', () => {
  const c = plans();
  const order = c.planOrder([
    { slot: 'Dinner', text: 'd' }, { slot: 'Pre-workout', text: 'p' },
    { slot: 'Midnight', text: 'm' }, { slot: 'Breakfast', text: 'b' },
  ]).map(i => i.slot);
  assert.deepEqual(order, ['Pre-workout', 'Breakfast', 'Dinner', 'Midnight']);
});

test('applying a plan snapshots its parts of the day and its calories', () => {
  const c = plans();
  const p = {
    id: 'a', name: 'Workday', foods: 'Breakfast: 2 idli', note: '',
    items: [{ slot: 'Breakfast', text: '2 idli', cal: 118 }],
  };
  c.planStore().saved.push(p);
  c.applyPlan('a', '2026-12-10');
  const stored = JSON.parse(c.stored).plans.days['2026-12-10'];
  assert.equal(stored.cal, 118);
  assert.deepEqual(stored.items, [{ slot: 'Breakfast', text: '2 idli', cal: 118 }]);
  // editing the template afterwards does not change the applied day
  p.items[0].cal = 999;
  assert.equal(c.planStore().days['2026-12-10'].items[0].cal, 118);
});

test('food eaten in the small hours lands in Midnight and nothing else moves', () => {
  const c = meals();
  const at = h => new Date(2026, 11, 9, h, 30).getTime();
  assert.equal(c.mealOf(at(1)), 'Midnight');
  assert.equal(c.mealOf(at(3)), 'Midnight');
  assert.equal(c.mealOf(at(23)), 'Midnight');
  assert.equal(c.mealOf(at(4)), 'Breakfast');
  assert.equal(c.mealOf(at(13)), 'Lunch');
  assert.equal(c.mealOf(at(17)), 'Snacks');
  assert.equal(c.mealOf(at(20)), 'Dinner');
  assert.equal(c.mealOf(null), 'Earlier');
  // Midnight sorts last, and a hand-filed meal still wins over the clock
  assert.equal(c.MORD.Midnight, 7);
  assert.ok(c.MEALS.some(m => m[0] === 'Midnight'));
  assert.equal(c.mealFor({ name: 'biscuits', ts: at(1), meal: 'Snacks' }), 'Snacks');
  assert.equal(c.mealFor({ name: 'biscuits', ts: at(1) }), 'Midnight');
});

test('the Midnight group heading carries its own total and is flagged as unhealthy hours', () => {
  const c = vm.createContext({
    S: { logs: { d: [] } }, day: 'd',
    gn: (L, i) => L[i].gid ? 2 : 1,
    cardH: () => '<article>food</article>',
    chipsH: () => '', kcalH: () => '', foodTip: () => '', tmS: () => '',
    esc: s => String(s), r0: Math.round, r1: n => Math.round(n * 10) / 10,
  });
  vm.runInContext(section('const MEALS=', 'function foodCards()') +
    section('function foodCards()', 'const GT0='), c);
  c.S.logs.d = [
    { name: 'rice', qty: '', meal: 'Breakfast', cal: 100 },
    { name: 'eggs', qty: '', meal: 'Dinner', cal: 300 },
    { name: 'biscuits', qty: '', meal: 'Midnight', cal: 212 },
  ];
  const html = c.foodCards();
  for (const [meal, sum] of [['Breakfast', 100], ['Dinner', 300], ['Midnight', 212]]) {
    assert.match(html, new RegExp(`${meal}[\\s\\S]*?</span><span class="mlk">${sum} kcal</span></div>`));
  }
  assert.match(html, /class="mlh mlu"/);
  assert.match(html, /unhealthy hours/);
  assert.ok(html.indexOf('Midnight') > html.indexOf('Dinner'));
  // only the late-night group carries the flag
  assert.doesNotMatch(html.slice(0, html.indexOf('Midnight')), /unhealthy/);
});
