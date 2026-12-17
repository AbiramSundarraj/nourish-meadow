const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = require('./helpers/source');
const start = source.indexOf('function dockSync()');
const end = source.indexOf("document.getElementById('lku').onclick=unlock;", start);
assert.ok(start >= 0 && end > start);
const dockSync = source.slice(start, end);

function harness(hasJournal = true, docHeight = 1200) {
  const classes = () => {
    const values = new Set();
    return {
      add: (...names) => names.forEach(name => values.add(name)),
      remove: (...names) => names.forEach(name => values.delete(name)),
      contains: name => values.has(name),
      toggle: (name, on) => on ? values.add(name) : values.delete(name),
    };
  };
  const style = () => ({ setProperty() {}, removeProperty() {} });
  const listeners = {};
  let resizeCard;
  const context = {
    scrollY: 0,
    innerHeight: 844,
    innerWidth: 390,
    isF: () => false,
    tab: 'today',
    sub: 'log',
    window: {},
    addEventListener: (name, fn) => { listeners[name] = fn; },
    removeEventListener() {},
    scrollTo() {},
    ResizeObserver: class {
      constructor(callback) { resizeCard = callback; }
      observe() {}
      disconnect() {}
    },
  };
  let popup = false;
  let tour = false;
  let journalShift = 0;
  let cardHeight;
  const journalStyle = {};
  const rootStyle = {};
  const rootClasses = classes();
  const journal = hasJournal ? {
    getBoundingClientRect: () => ({ top: 300 - context.scrollY + journalShift }),
    style: { setProperty: (key, value) => { journalStyle[key] = value; } },
  } : null;
  const parent = { querySelector: () => journal };
  const card = { get offsetHeight() { return container.classList.contains('fold') ? 100 : 200; } };
  const spacer = { classList: classes(), style: style(), getBoundingClientRect: () => ({ bottom: 300 - context.scrollY }) };
  const top = { offsetHeight: 120 };
  const compact = { offsetHeight: 20 };
  const container = {
    classList: classes(), style: style(), parentElement: parent,
    querySelector: selector => ({ '.gcd': card, '.gti': top, '.gci': compact })[selector],
    getBoundingClientRect: () => ({ bottom: 70 + (cardHeight ?? card.offsetHeight) }),
  };
  context.document = {
    documentElement: { classList: rootClasses, get scrollHeight() { return docHeight - (container.classList.contains('fold') ? 100 : 0); },
      style: { setProperty: (key, value) => { rootStyle[key] = value; } } },
    getElementById: id => ({ gsk: container, gsn: spacer, tour: tour ? {} : null })[id],
    querySelector: selector => selector === '.dlg' ? (popup ? {} : null)
      : { getBoundingClientRect: () => ({ bottom: 58 }) },
  };
  context.getComputedStyle = (element, pseudo) => element === parent ? { paddingTop: '12px' }
    : element === journal ? { paddingTop: pseudo ? '10px' : '4px' } : { marginBottom: '12px' };
  vm.createContext(context);
  vm.runInContext(`${dockSync}\ndockSync();`, context);
  return {
    folded: () => container.classList.contains('fold'),
    scroll: y => { context.scrollY = y; listeners.scroll(); },
    viewport: () => rootStyle['--card-vh'],
    popup: value => { popup = value; },
    tour: value => { tour = value; },
    resize: height => { context.innerHeight = height; listeners.resize(); },
    shiftJournal: amount => { journalShift = amount; },
    pageFloor: () => rootClasses.contains('cfold') && rootStyle['--doc-h'],
    journalClip: () => journalStyle['--journal-clip'],
    animateCard: (height, shift) => { cardHeight = height; journalShift = shift; resizeCard(); },
  };
}

test('folds only when the journal heading reaches the open card midpoint', () => {
  const app = harness();
  app.scroll(64);
  assert.equal(app.folded(), false);
  app.scroll(143);
  assert.equal(app.folded(), false);
  app.scroll(144);
  assert.equal(app.folded(), true);
});

test('retains the existing scroll threshold when there is no journal', () => {
  const app = harness(false);
  app.scroll(64);
  assert.equal(app.folded(), false);
  app.scroll(65);
  assert.equal(app.folded(), true);
});

test('the guided tour keeps the calorie card expanded while moving between targets', () => {
  const app = harness();
  app.scroll(180);
  assert.equal(app.folded(), true);
  app.tour(true);
  app.scroll(200);
  assert.equal(app.folded(), false);
  app.scroll(250);
  assert.equal(app.folded(), false);
  app.tour(false);
  app.scroll(260);
  assert.equal(app.folded(), true);
});

test('unfolding uses the same class transition rather than following scroll speed', () => {
  const app = harness();
  app.scroll(180);
  assert.equal(app.folded(), true);
  app.scroll(143);
  assert.equal(app.folded(), false);
  app.scroll(144);
  assert.equal(app.folded(), true);
  app.scroll(0);
  assert.equal(app.folded(), false);
});

test('journal movement during folding cannot move the unfold threshold', () => {
  const app = harness();
  app.scroll(180);
  assert.equal(app.folded(), true);
  app.shiftJournal(-100);
  app.scroll(143);
  assert.equal(app.folded(), false);
  app.shiftJournal(0);
  app.scroll(144);
  assert.equal(app.folded(), true);
});

test('keeps calorie card dimensions stable during popup keyboard resizes', () => {
  const app = harness();
  assert.equal(app.viewport(), '8.44px');
  app.popup(true);
  app.resize(500);
  assert.equal(app.viewport(), '8.44px');
  assert.equal(app.folded(), false);
  app.popup(false);
  app.resize(844);
  assert.equal(app.viewport(), '8.44px');
  app.resize(700);
  assert.equal(app.viewport(), '7px');
});

test('folding adds no empty space below the journal, only enough height to stay folded', () => {
  const app = harness();
  // fold trigger at 144px of scroll + 844px viewport + 4px margin, below the folded page's own 1100px
  assert.equal(app.pageFloor(), '992px');
  app.scroll(180);
  assert.equal(app.folded(), true);
  app.resize(700);
  assert.equal(app.folded(), true);
  assert.equal(app.pageFloor(), '848px');
});

test('a page too short to stay folded keeps the card open instead of padding the page', () => {
  const app = harness(true, 1050);
  assert.equal(app.pageFloor(), '0px');
  app.scroll(206);
  assert.equal(app.folded(), false);
});

test('clips journal entries below the pinned card through bottom-to-top scrolling', () => {
  const app = harness();
  assert.equal(app.journalClip(), '0px');
  app.scroll(1000);
  assert.equal(app.journalClip(), '882px');
  app.scroll(500);
  assert.equal(app.journalClip(), '382px');
  app.scroll(0);
  assert.equal(app.journalClip(), '0px');
});

test('updates the journal clipping edge throughout the card height transition', () => {
  const app = harness();
  app.scroll(200);
  app.animateCard(150, -50);
  assert.equal(app.journalClip(), '182px');
  app.animateCard(100, -100);
  assert.equal(app.journalClip(), '182px');
  app.scroll(0);
  app.animateCard(200, 0);
  assert.equal(app.journalClip(), '0px');
});
