const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = require('./helpers/source');
const section = (start, end) => source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start)));

test('AI foods use realistic upper-end calories while exercise keeps its MET calculation', async () => {
  const c = vm.createContext({
    AI: { k: 'test' }, AIP: '', curW: () => 75, day: '2026-12-10',
    cleanName: text => text, bowlify: text => text || '', nk: text => text.toLowerCase(),
    r0: Math.round,
    aiCall: async () => ({
      foods: [
        { name: 'Curry', calories: 250, calories_max: 350, protein: 20, carbs: 18, fat: 22, sugar: 6.5, g: 200 },
        { name: 'Labelled snack', calories: 150, calories_max: 150, protein: 3, carbs: 21, fat: 6, g: 30 },
        { name: 'Known food', calories: 200, protein: 5, carbs: 36, fat: 4, g: 100 },
      ],
      exercise: [{ name: 'Cycling', minutes: 45, met: 6, calories_max: 999 }],
    }),
  });
  vm.runInContext(section('const FOOD_CAL_RULES=', 'const KVP=') +
    section('const fixCal=', 'const NW='), c);
  const result = await c.aiParse('200 g curry plus a snack and cycling 45 min');
  assert.deepEqual(Array.from(result.fo, food => food.cal), [350, 150, 200]);
  assert.equal(result.fo[0].g, 200);
  assert.equal(result.fo[0].f, 22);
  assert.equal(result.fo[0].su, 6.5);
  assert.equal(result.ac[0].cal, 6 * 75 * 45 / 60);
  assert.equal(result.ac[0].min, 45);
  assert.equal(result.ac[0].met, 6);
});

test('saved food verification persists upper-end nutrition and scales it to logged portions', async () => {
  const log = { kbk: 'curry', g: 200, cal: 260 };
  let persisted;
  const c = vm.createContext({
    AI: { k: 'test' }, recalcBusy: false, navigator: { onLine: true },
    S: { kb: { curry: { n: 'Curry', v: [130, 5, 20, 3, 100], ok: 0 } }, logs: { '2026-12-10': [log] } },
    ed: null, edBusy: false, render() {}, setTimeout() {},
    save: () => { persisted = JSON.parse(JSON.stringify(c.S)); },
    aiCall: async () => ({ foods: [
      { name: 'Curry', calories: 130, calories_max: 200, protein: 5, carbs: 36, fat: 4, fiber: 2, serving_g: 100 },
    ] }),
  });
  vm.runInContext(section('const fixCal=', 'const PORTION_RULES=') +
    section('const FOOD_CAL_RULES=', '/* ---- first-launch setup'), c);
  await c.kbVerify();
  assert.equal(persisted.kb.curry.v[0], 200);
  assert.equal(persisted.logs['2026-12-10'][0].cal, 400);
  assert.equal(persisted.logs['2026-12-10'][0].c, 72);
});

test('cross-check reviews original branded size and corrects a whole tub, not just density', async () => {
  const calls = [];
  const c = vm.createContext({
    aiParse: async text => {
      calls.push(text);
      return { fo: [{ name: 'KFC popcorn chicken', key: 'kfc popcorn chicken', qty: '1 large tub', g: 200,
        cal: 664, p: 40, c: 36, f: 40, fb: 2 }] };
    },
  });
  vm.runInContext(section('async function aiCheck(', '/* "220 g chicken breast'), c);
  const foods = [{ name: 'KFC popcorn chicken', g: 100, cal: 300 }];
  await c.aiCheck(foods, '1 KFC large pop corn tub');
  assert.match(calls[0], /1 KFC large pop corn tub/);
  assert.equal(foods[0].cal, 664);
  assert.equal(foods[0].g, 200);
  assert.equal(foods[0].qty, '1 large tub');
});

test('cross-check runs for every food and rejects incomplete or failed reviews', async () => {
  const c = vm.createContext({ aiParse: async () => ({ fo: [] }) });
  vm.runInContext(section('async function aiCheck(', '/* "220 g chicken breast'), c);
  const foods = [{ name: 'rice', cal: 130, g: 100 }];
  await assert.rejects(c.aiCheck(foods, '100 g rice'), /incomplete nutrition/);
  assert.equal(foods[0].cal, 130);
  c.aiParse = async () => { throw new Error('Network failed'); };
  await assert.rejects(c.aiCheck(foods, '100 g rice'), /Network failed/);
});

test('sports match before broad habit keywords and manual emoji overrides detection', () => {
  const c = vm.createContext({});
  vm.runInContext(section('const HE=', 'const PNI=') + 'globalThis.hEmoji=hEmoji;', c);
  for (const [name, emoji] of [['table tennis practice', '🏓'], ['badminton training', '🏸'],
    ['cricket game', '🏏'], ['basketball', '🏀'], ['chess', '♟️'], ['video games', '🎮'],
    ['american football', '🏈'], ['swimming pool', '🏊']]) {
    assert.equal(c.hEmoji(name), emoji);
  }
  assert.equal(c.hEmoji({ name: 'badminton', emoji: '🌱' }), '🌱');
  assert.equal(c.hEmoji({ name: 'badminton', emoji: '' }), '🏸');
});

test('daily totals add up sugar and the limit is 5% of the calorie goal', () => {
  const c = vm.createContext({
    S: { profile: { sex: 'm', h: 175, a: 30, w: 75, act: 1.2, goal: 'maintain', pace: 0 }, weights: {},
      logs: { '2026-12-10': [{ cal: 200, p: 5, c: 30, f: 6, fb: 2, su: 12 }, { cal: 100, p: 3, c: 10, f: 4 }] }, acts: {} },
    day: '2026-12-10',
  });
  vm.runInContext(section('function curW(', 'function bmi(') + section('function targets(', 'let mode='), c);
  const T = c.targets(), t = c.totals();
  assert.equal(t.su, 12);
  assert.equal(T.su, Math.round(T.cal * 0.05 / 4));
});
