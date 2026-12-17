const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = require('./helpers/source');
const tour = source.slice(source.indexOf('function trPlace('), source.indexOf('function trEnd('));

function harness() {
  const classes = new Set();
  const style = () => ({ setProperty(key, value) { this[key] = value; } });
  const text = { scrollTop: 90 };
  const next = { dataset: { tr: 'next' }, focus() {} };
  const card = {
    style: style(), innerHTML: '',
    get offsetHeight() { return Math.min(220, parseFloat(this.style.maxHeight) || 220); },
    get offsetWidth() { return Math.min(300, parseFloat(this.style.maxWidth) || 300); },
    querySelectorAll: () => [next],
    querySelector: selector => selector === '.trt' ? text : next,
  };
  const spot = { style: style() };
  const overlay = { classList: {
    toggle(name, on) { on ? classes.add(name) : classes.delete(name); },
  } };
  const targets = {
    '#first': target(30, 60, 200, 80),
    '#second': target(40, 100, 200, 80),
  };
  const waits = [];
  const context = vm.createContext({
    TR: { o: overlay, c: card, sp: spot, i: 0, step: 0 },
    TOUR: [
      { tab: 'today', sub: 'trends', sel: '#first', t: 'First step', b: 'First explanation' },
      { tab: 'today', sub: 'log', sel: '#second', t: 'Second step', b: 'Second explanation' },
    ],
    tab: 'today', sub: 'log', sec: null, hd: null,
    PD: null, hf: null, calOpen: false, wopen: false, AN: true,
    innerWidth: 390, innerHeight: 700,
    window: {},
    document: { documentElement: {}, querySelector: selector => targets[selector] },
    getComputedStyle: () => ({
      paddingLeft: '0px', paddingRight: '0px', paddingTop: '0px', paddingBottom: '0px',
      borderTopLeftRadius: '10px',
    }),
    scrollTo() {}, render() {}, trEnd() {},
    trWait: () => new Promise(resolve => waits.push(resolve)),
    requestAnimationFrame: callback => callback(),
  });
  vm.runInContext(tour, context);
  return { context, card, spot, text, targets, classes, waits };
}

function target(left, top, width, height, fixed = false) {
  return {
    getClientRects: () => [{}],
    getBoundingClientRect: () => ({
      left, top, width, height, right: left + width, bottom: top + height,
    }),
    closest: () => fixed ? {} : null,
    scrollIntoView() { assert.fail('This target should not need scrolling'); },
  };
}

test('a centered step closes the previous spotlight instead of leaving a stale hole', () => {
  const { context, spot, classes } = harness();
  context.trPlace(target(20, 200, 300, 180));
  assert.notEqual(spot.style.width, '0px');
  context.trPlace(null);
  assert.equal(spot.style.width, '0px');
  assert.equal(spot.style.height, '0px');
  assert.equal(classes.has('nos'), true);
});

test('tour card respects the visible viewport and all safe-area insets', () => {
  const { context, card } = harness();
  context.window.visualViewport = { offsetLeft: 20, offsetTop: 40, width: 350, height: 190 };
  context.getComputedStyle = () => ({
    paddingLeft: '12px', paddingRight: '8px', paddingTop: '5px', paddingBottom: '15px',
  });
  context.trPlace(target(30, 60, 300, 100));
  assert.equal(card.style.maxHeight, '150px');
  assert.ok(parseFloat(card.style.top) >= 55);
  assert.ok(parseFloat(card.style.top) + card.offsetHeight <= 205);
  assert.ok(parseFloat(card.style.left) >= 42);
  assert.ok(parseFloat(card.style.left) + card.offsetWidth <= 352);
});

test('a delayed older step cannot overwrite a newer Back or Next selection', async () => {
  const { context, card, waits, text } = harness();
  const old = context.trGo(0);
  const current = context.trGo(1);
  assert.equal(waits.length, 2);
  waits[1]();
  await current;
  assert.match(card.innerHTML, /Second explanation/);
  assert.equal(text.scrollTop, 0);
  waits[0]();
  await old;
  assert.equal(context.TR.i, 1);
  assert.match(card.innerHTML, /Second explanation/);
});

test('an ended tour cannot write into a newly started tour', async () => {
  const { context, card, waits } = harness();
  const old = context.trGo(0);
  context.TR = { ...context.TR, step: 0 };
  card.innerHTML = 'New tour';
  waits[0]();
  await old;
  assert.equal(card.innerHTML, 'New tour');
});

test('a fixed input target is not scrolled and has its explanation reset', async () => {
  const { context, targets, card, text } = harness();
  targets['#second'] = target(20, 600, 300, 50, true);
  await context.trGo(1);
  assert.match(card.innerHTML, /Second explanation/);
  assert.equal(text.scrollTop, 0);
});

test('Android Back navigates the tour rather than changing the page behind it', () => {
  const { context } = harness();
  let back, previous, ended = false;
  context.cap = () => ({ App: { addListener: (_, listener) => { back = listener; } } });
  context.document.getElementById = id => id === 'tour' ? {} : null;
  context.trGo = index => { previous = index; };
  context.trEnd = () => { ended = true; };
  const start = source.indexOf('function backListen()');
  const end = source.indexOf('/* scroll reveal:', start);
  vm.runInContext(source.slice(start, end) + '\nbackListen();', context);
  context.TR.i = 3;
  back();
  assert.equal(previous, 2);
  context.TR.i = 0;
  back();
  assert.equal(ended, true);
});
