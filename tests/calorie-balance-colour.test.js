const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const html = require('./helpers/source');
const start = html.indexOf('function balCol(');
const source = html.slice(start, html.indexOf('function vToday(', start));
const balCol = vm.runInNewContext(`${source}\nbalCol`);

test('above +400 kcal left keeps the normal colour', () => {
  assert.equal(balCol(401), 'var(--ac)');
  assert.equal(balCol(1500), 'var(--ac)');
});

test('+400 to -100 is a yellow warning gradient that settles on solid yellow', () => {
  assert.equal(balCol(400), 'color-mix(in srgb,var(--wn) 0%,var(--ac))');
  assert.equal(balCol(325), 'color-mix(in srgb,var(--wn) 50%,var(--ac))');
  assert.equal(balCol(250), 'var(--wn)');
  assert.equal(balCol(0), 'var(--wn)');
  assert.equal(balCol(-100), 'var(--wn)');
});

test('below -100 is red', () => {
  assert.equal(balCol(-101), 'var(--rd)');
  assert.equal(balCol(-600), 'var(--rd)');
});
