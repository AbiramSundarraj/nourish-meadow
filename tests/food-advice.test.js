const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = require('./helpers/source');
function section(start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first);
  assert.ok(first >= 0 && last > first, `Missing ${start} section`);
  return source.slice(first, last);
}
const context = vm.createContext({ findAct: () => null });
vm.runInContext(
  section('const AIRF=', 'const flH=') +
  section('const EST=', 'const RAWRE=') +
  section('const UW=', 'const UNIT1=') +
  section('const QTYRE=', 'async function addEntry') +
  section('function cmpVerdict', 'function vCompare') +
  'const r0=Math.round,r1=n=>Math.round(n*10)/10;' +
  'globalThis.foodAdvice=foodAdvice;globalThis.foodLabel=foodLabel;globalThis.foodLabels=foodLabels;globalThis.estimate=estimate;' +
  'const PLUS=/\\s*(?:\\+|\\bplus\\b)\\s*/i;' +
  'globalThis.splitQty=splitQty;globalThis.entrySegments=entrySegments;globalThis.cmpVerdict=cmpVerdict;',
  context,
);

test('fried seafood advice explains the oil and preserves the benefit of fish', () => {
  assert.match(context.foodAdvice('fish fries'), /fish provides protein/i);
  assert.match(context.foodAdvice('fish fries'), /frying can add oil and calories/i);
  assert.equal(context.foodLabel({ name: 'fish fries' })[1], 'Fried');
});

test('different cooking methods do not trigger a frying warning', () => {
  for (const food of ['air-fried fish', 'air frying fish', 'stir-fried vegetables', 'baked samosa', 'grilled fish']) {
    assert.equal(context.foodAdvice(food), '', food);
    assert.notEqual(context.foodLabel({ name: food })?.[1], 'Fried', food);
  }
});

test('other advice gives qualified, specific reasons without judging dishes', () => {
  assert.match(context.foodAdvice('white bread'), /less fiber/i);
  assert.match(context.foodAdvice('instant noodles'), /can be high in sodium/i);
  assert.match(context.foodAdvice('cola'), /can contain added sugar/i);
  assert.equal(context.foodAdvice('sugar-free cola'), '');
  assert.equal(context.foodAdvice('pizza'), '');
  assert.equal(context.foodLabel({ name: 'pizza' }), null);
});

test('fish fries use a fish estimate, not the potato fries category', () => {
  const fish = context.estimate('fish fries');
  const potato = context.estimate('french fries');
  assert.ok(fish[1] > fish[2], `fish macros: ${fish}`);
  assert.ok(potato[2] > potato[1], `fries macros: ${potato}`);
  assert.ok(context.estimate('air-fried fish fries')[3] < fish[3]);
});

test('a new amount followed by a food starts a separate entry', () => {
  const split = text => [...context.splitQty(text)];
  assert.deepEqual(split('220 gms air fried chicken breast 3 egg whites'), ['220 gms air fried chicken breast', '3 egg whites']);
  assert.deepEqual(split('100g paneer 2 roti 1 cup dal'), ['100g paneer', '2 roti', '1 cup dal']);
  assert.deepEqual(split('chicken breast 150 g 3 egg whites'), ['chicken breast 150 g', '3 egg whites']);
  for (const text of ['2 chicken 65 pieces', 'chicken 65 2 pieces', '150 g chicken breast before frying', 'walk 30 min']) {
    assert.deepEqual(split(text), [text], text);
  }
});

test('plus-separated foods retain their own quantities and become separate entries', () => {
  for (const join of [' plus ', ' + ', ', ', ' and ']) {
    const foods = ['145 gms rice', '60 gms egg burji', '70 ml fish curry'];
    assert.deepEqual([...context.entrySegments(foods.join(join))], foods);
  }
  assert.deepEqual([...context.entrySegments('100 g rice plus 2 eggs 1 cup dal')], ['100 g rice', '2 eggs', '1 cup dal']);
});

test('comparison favours protein and fiber density and explains fried foods', () => {
  const food = (name, cal, p, c, f, fb) => ({ name, cal, p, c, f, fb });
  const chicken = food('Grilled chicken breast', 165, 31, 0, 3.6, 0);
  const fries = food('French fries', 312, 3.4, 41, 15, 3.8);
  const lose = context.cmpVerdict(chicken, fries, 'lose');
  assert.equal(lose.w, 0);
  assert.ok(lose.why[0].some(x => /protein per calorie/.test(x)));
  assert.ok(lose.why[0].some(x => /French fries: Frying can add oil/.test(x)));
  assert.equal(context.cmpVerdict(food('Rice', 200, 4, 44, 0.5, 0.6), food('Rice', 200, 4, 44, 0.5, 0.6), 'maintain').w, -1);
});

test('foods get a cooking label and the most relevant nutrition label', () => {
  const L = (name, cal, p, c, f, fb, g) => [...context.foodLabels({ name, cal, p, c, f, fb, g })].map(x => x[1]);
  assert.deepEqual(L('fish curry', 140, 13, 4, 8, 0.5, 100), ['High protein']);
  assert.deepEqual(L('fish fry', 338, 32, 7, 18, 0, 180), ['Fried', 'High protein']);
  assert.deepEqual(L('grilled chicken breast', 280, 52, 0, 6, 0, 170), ['Grilled', 'High protein']);
  assert.deepEqual(L('boiled egg', 78, 6.3, 0.6, 5.3, 0, 50), ['Boiled']);
  assert.deepEqual(L('gulab jamun', 300, 4, 45, 12, 0.5, 80), ['Sweet']);
  assert.deepEqual(L('sugar-free cola', 1, 0, 0, 0, 0, 330), ['Low calorie']);
  assert.deepEqual(L('filter coffee', 90, 3, 12, 3, 0, 150), ['Caffeine']);
  assert.deepEqual(L('buttermilk', 40, 2, 4, 1.5, 0, 200), ['Hydrating']);
  assert.deepEqual(L('apple', 95, 0.5, 25, 0.3, 4.4, 180), ['Fruit']);
  assert.deepEqual(L('palak sabzi', 120, 4, 8, 8, 3, 150), ['Veggies']);
  assert.deepEqual(L('2 chapati', 240, 6, 36, 7, 3, 80), ['Whole grain']);
  assert.deepEqual(L('rajma', 210, 9, 30, 5, 7, 150), ['High fiber']);
  assert.deepEqual(L('almonds', 174, 6, 6, 15, 3.5, 30), ['Higher fat']);
  assert.deepEqual(L('potato chips', 270, 3, 27, 17, 2, 50), ['Higher fat']);
  assert.deepEqual(L('curd', 60, 3, 4, 3, 0, 100), ['Dairy']);
  assert.deepEqual(L('rice', 200, 4, 44, 0.5, 0.6, 150), ['Carb-rich']);
  assert.deepEqual(L('clear soup', 50, 3, 6, 1.5, 1, 250), ['Low calorie']);
  assert.deepEqual(L('veg pulao with dal', 400, 17, 55, 12, 2, 300), ['Balanced']);
  assert.deepEqual(L('peanut chikki', 230, 6, 25, 12, 2, 50), ['Energy-dense']);
});
