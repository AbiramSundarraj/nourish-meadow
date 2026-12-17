const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const source = require('./helpers/source');
function section(start, end) {
  const first = source.indexOf(start), last = source.indexOf(end, first);
  assert.ok(first >= 0 && last > first, `Missing ${start} section`);
  return source.slice(first, last);
}
const FOODS = { egg: { name: 'Egg', cal: 140 }, coffee: { name: 'Black coffee', cal: 5 }, banana: { name: 'Banana', cal: 105 } };
function harness(store = {}) {
  const c = vm.createContext({
    S: { logs: {}, plans: { saved: [], days: {} } },
    NEWW: new WeakSet(), day: '2026-12-04', todayS: '2026-12-04',
    queued: [], flushed: 0, segs: [],
    navigator: { onLine: true },
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v } },
    save() {}, autoSave() {}, flushAI() { c.flushed++; },
    queueFood(e, pending) { c.queued.push([e, pending]); },
    esc: s => String(s), r0: Math.round, fmtL: d => d,
    /* the journal's own splitter and lookup, replaced by simple stand-ins */
    entrySegments: t => t.split(/\s*,\s*/),
    async doSeg(seg) {
      c.segs.push(seg);
      const k = Object.keys(FOODS).find(x => seg.includes(x));
      return k ? { fo: [{ ...FOODS[k] }], raw: [{ ...FOODS[k] }], miss: [] } : { fo: [], raw: [], miss: [seg] };
    },
  });
  vm.runInContext(
    section('function planStore()', 'function vDayPlan()') +
    section('const MEALS=', 'function foodCards()') +
    'Object.assign(globalThis,{planLog,planAdded,planMin,mealFor,vDayPlan:undefined});',
    c,
  );
  return c;
}

test('every food of a planned meal is worked out on its own and filed under that meal', async () => {
  const c = harness(), item = { slot: 'Breakfast', text: '' };
  item.text = '2 egg, coffee';
  const r = await c.planLog('2026-12-04', item);
  assert.deepEqual(Array.from(c.segs), ['2 egg', 'coffee']);
  const L = c.S.logs['2026-12-04'];
  assert.equal(L.length, 2);
  assert.ok(L.every(e => e.meal === 'Breakfast' && e.plk && e.ts));
  assert.equal(r.fo.length, 2);
  assert.equal(c.flushed, 1);
  assert.equal(c.planAdded('2026-12-04', item), true);
  assert.equal(c.planAdded('2026-12-05', item), false);
});

test('a planned pre-workout food stays in Pre-workout whatever the time is', async () => {
  const c = harness();
  await c.planLog('2026-12-04', { slot: 'Pre-workout', text: '1 banana' });
  const e = c.S.logs['2026-12-04'][0];
  e.ts = new Date('2026-12-04T20:00:00').getTime();
  assert.equal(c.mealFor(e), 'Pre-workout');
});

test('a row with no set time takes the usual meal for the current time', async () => {
  const c = harness();
  await c.planLog('2026-12-04', { slot: 'Other', text: 'banana' });
  assert.equal('meal' in c.S.logs['2026-12-04'][0], false);
});

test('foods that are not recognised are reported and the rest is still added', async () => {
  const c = harness(), r = await c.planLog('2026-12-04', { slot: 'Lunch', text: 'egg, mystery dish' });
  assert.equal(c.S.logs['2026-12-04'].length, 1);
  assert.deepEqual(Array.from(r.miss), ['mystery dish']);
  await assert.rejects(() => c.planLog('2026-12-04', { slot: 'Lunch', text: 'mystery dish' }), /Could not recognise/);
});

test('the plan card starts minimised, shows meal calories and the old sentence is gone', () => {
  assert.equal(harness().planMin(), true);
  assert.equal(harness({ ct1pmin: '0' }).planMin(), true);
  assert.equal(source.includes('Plans stay separate from your food log'), false);
  const card = section('function vDayPlan()', 'const planQuery=');
  assert.equal(card.includes('plrc'), false);
  assert.equal(card.includes('plan-kcal'), false);
  assert.ok(card.includes('planAddBtn('));
  assert.ok(card.includes('plmk'));
  assert.ok(card.includes('data-plan-replace'));
});
