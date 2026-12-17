const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = require('./helpers/source');
const queue = source.slice(source.indexOf('let recalcBusy='), source.indexOf('const HE='));
function harness(logs) {
  const cached = [];
  let stored;
  const context = vm.createContext({
    S: { logs }, AI: { k: 'test' }, navigator: { onLine: false }, CALV: 2,
    day: '2026-12-02', ed: null, edBusy: false,
    document: { getElementById: () => null, querySelectorAll: () => [] },
    console: { warn() {} },
    setTimeout: () => 1, clearTimeout() {}, render() {},
    foodEditText: it => [it.qty, it.name].filter(Boolean).join(' '),
    calcFood: async () => ({ src: 'ai', cal: 260, p: 6, c: 56, f: 1, fb: 2, g: 200, calv: 2 }),
    kbVerify: async () => {},
    save: () => { stored = JSON.stringify(context.S); },
    persist: () => { stored = JSON.stringify(context.S); },
    aiCheck: async () => {},
    autoSave: (foods, refresh) => cached.push({ foods, refresh }),
    aiParse: async () => ({ fo: [{ cal: 300, p: 10, c: 50, f: 6, g: 200, calv: 2 }] }),
    sumFoods: foods => ({ ...foods[0], src: 'ai' }),
  });
  vm.runInContext(queue, context);
  return { context, cached, stored: () => JSON.parse(stored) };
}

test('offline changes persist and all pending days recalculate once online', async () => {
  const a = { name: 'rice', qty: '200 g', cal: 130 };
  const b = { name: 'dal', qty: '100 g', cal: 116 };
  const { context: c, stored } = harness({ '2026-12-01': [a], '2026-12-02': [b] });
  let calls = 0;
  const calc = c.calcFood;
  c.calcFood = async text => { calls++; return calc(text); };
  await c.resumeAI();
  assert.equal(calls, 0);
  assert.equal(stored().logs['2026-12-01'][0].pendingAI, 1);
  const persisted = stored();
  const restarted = harness(persisted.logs);
  restarted.context.navigator.onLine = true;
  await restarted.context.resumeAI();
  for (const L of Object.values(restarted.stored().logs)) {
    assert.equal(L[0].cal, 260);
    assert.equal(L[0].ai, 1);
    assert.equal(L[0].pendingAI, undefined);
  }
  assert.equal(vm.runInContext('aiMessage', restarted.context), '');
});

test('manual recalculation queues already checked foods offline and refreshes the cache', async () => {
  const it = { name: 'rice', qty: '200 g', cal: 260, ai: 1, tip: 'Pair with dal' };
  const { context: c, cached, stored } = harness({ '2026-12-02': [it] });
  c.recalcDay();
  assert.equal(stored().logs['2026-12-02'][0].forceAI, 1);
  assert.equal(cached.length, 0);
  c.navigator.onLine = true;
  await c.flushAI();
  assert.equal(it.cal, 300);
  assert.equal(it.pendingAI, undefined);
  assert.equal(cached[0].refresh, true);
});

test('a food recalculation queues only the selected journal entry', async () => {
  const a = { name: 'rice', cal: 130, ai: 1 }, b = { name: 'dal', cal: 116, ai: 1 };
  const { context: c } = harness({ '2026-12-02': [a, b] });
  c.recalcDay(1);
  assert.equal(a.pendingAI, undefined);
  assert.equal(b.forceAI, 1);
  c.navigator.onLine = true;
  await c.flushAI();
  assert.equal(a.cal, 130);
  assert.equal(b.cal, 300);
});

test('only the active food shows progress and another food can be queued', async () => {
  const a = { name: 'rice', cal: 130, ai: 1 }, b = { name: 'dal', cal: 116, ai: 1 };
  const { context: c } = harness({ '2026-12-02': [a, b] });
  const buttons = [0, 1].map(i => ({ dataset: { rcf: String(i) } }));
  c.document.querySelectorAll = () => buttons;
  c.navigator.onLine = true;
  let complete;
  c.aiParse = () => new Promise(resolve => { complete = resolve; });
  c.recalcDay(0);
  assert.equal(buttons[0].disabled, true);
  assert.equal(buttons[0].textContent, 'Analyzing…');
  assert.equal(buttons[1].disabled, false);
  assert.equal(buttons[1].textContent, '↻ Reanalyze');
  c.recalcDay(1);
  assert.equal(b.forceAI, 1);
  c.navigator.onLine = false;
  complete({ fo: [{ cal: 300, g: 100 }] });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(buttons[0].disabled, false);
  assert.equal(a.pendingAI, undefined);
  assert.equal(b.pendingAI, 1);
});

test('refreshing a food cache never changes other journal entries using it', () => {
  const a = { name: 'rice', kbk: 'rice', g: 100, cal: 130 };
  const b = { name: 'rice', kbk: 'rice', g: 200, cal: 260 };
  const { context: c } = harness({ '2026-12-02': [a, b] });
  Object.assign(c, {
    EGW: /\begg whites?\b/, EGG: /\beggs?\b/,
    kbPick: () => 'rice', known: () => true,
    S: { logs: { '2026-12-02': [a, b] }, kb: { rice: { n: 'Rice', ok: 1 } } },
  });
  const start = source.indexOf('function autoSave(');
  vm.runInContext(source.slice(start, source.indexOf('/* Review the original portion', start)), c);
  c.autoSave([{ name: 'Rice', key: 'rice', ai: 1, g: 100, cal: 150, p: 3, c: 33, f: 1 }], true);
  assert.equal(a.cal, 130);
  assert.equal(b.cal, 260);
  assert.equal(c.S.kb.rice.v[0], 150);
});

test('failed recalculation retains saved estimates and retries without a cooldown on reconnect', async () => {
  const it = { name: 'rice', qty: '200 g', cal: 260 };
  const { context: c, stored } = harness({ '2026-12-02': [it] });
  c.navigator.onLine = true;
  const calc = c.calcFood;
  c.calcFood = async () => { throw new Error('Network failed'); };
  await c.resumeAI();
  assert.equal(it.cal, 260);
  assert.equal(it.pendingAI, 1);
  assert.match(vm.runInContext('aiMessage', c), /AI recalculation failed \(Network failed\); will retry/);
  assert.equal(stored().logs['2026-12-02'][0].pendingAI, 1);
  c.calcFood = calc;
  await c.resumeAI();
  assert.equal(it.pendingAI, undefined);
});

test('one failed food does not block other queued foods', async () => {
  const a = { name: 'unrecognised dish', cal: 100 }, b = { name: 'rice', cal: 130 };
  const { context: c } = harness({ '2026-12-02': [a, b] });
  c.navigator.onLine = true;
  const calc = c.calcFood;
  c.calcFood = text => text === a.name ? Promise.reject(new Error('No nutrition returned')) : calc(text);
  await c.resumeAI();
  assert.equal(a.pendingAI, 1);
  assert.equal(a.cal, 100);
  assert.equal(b.pendingAI, undefined);
  assert.equal(b.ai, 1);
});

test('an in-flight result cannot overwrite a newer edit or run a duplicate worker', async () => {
  const it = { name: 'rice', qty: '100 g', cal: 130 };
  const { context: c } = harness({ '2026-12-02': [it] });
  let complete;
  let calls = 0;
  c.navigator.onLine = true;
  c.queueFood(it);
  c.calcFood = () => {
    calls++;
    return new Promise(resolve => { complete = resolve; });
  };
  const pending = c.flushAI();
  await c.flushAI();
  assert.equal(calls, 1);
  it.qty = '200 g';
  it.cal = 260;
  c.queueFood(it);
  c.ed = {};
  complete({ src: 'ai', cal: 130, p: 3, c: 28, f: 1, g: 100 });
  await pending;
  assert.equal(it.cal, 260);
  assert.equal(it.pendingAI, 1);
});

test('foods saved before the upper-end calorie rule are reanalyzed automatically; exercise is untouched', async () => {
  const old = { name: 'rice', qty: '200 g', cal: 260, ai: 1 };
  const current = { name: 'dal', qty: '100 g', cal: 120, ai: 1, calv: 2 };
  const { context: c } = harness({ '2026-12-02': [old, current] });
  const walk = { name: 'walk', min: 30, cal: 140 };
  c.S.acts = { '2026-12-02': [walk] };
  const parsed = [];
  c.aiParse = async text => { parsed.push(text); return { fo: [{ cal: 330, p: 10, c: 60, f: 5, g: 200, calv: 2 }] }; };
  c.navigator.onLine = true;
  await c.resumeAI();
  assert.deepEqual(parsed, ['200 g rice']);
  assert.equal(old.cal, 330);
  assert.equal(old.calv, 2);
  assert.equal(old.pendingAI, undefined);
  assert.equal(current.cal, 120);
  assert.deepEqual(walk, { name: 'walk', min: 30, cal: 140 });
  await c.resumeAI();
  assert.equal(parsed.length, 1);
});
