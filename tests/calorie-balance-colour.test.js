const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const html = require('./helpers/source');
const start = html.indexOf('function balCol(');
const source = html.slice(start, html.indexOf('function vToday(', start));
const balCol = vm.runInNewContext(`${source}\nbalCol`);

test('above +400 kcal left keeps the normal colour', () => {
  assert.equal(balCol(401), '#8ee06b');
  assert.equal(balCol(1500), '#8ee06b');
});

test('+400 to -100 is a yellow warning gradient that settles on solid yellow', () => {
  assert.equal(balCol(400), 'color-mix(in srgb,#ffd23f 0%,#8ee06b)');
  assert.equal(balCol(325), 'color-mix(in srgb,#ffd23f 50%,#8ee06b)');
  assert.equal(balCol(250), '#ffd23f');
  assert.equal(balCol(0), '#ffd23f');
  assert.equal(balCol(-100), '#ffd23f');
});

test('below -100 is red', () => {
  assert.equal(balCol(-101), '#ff6b5a');
  assert.equal(balCol(-600), '#ff6b5a');
});
