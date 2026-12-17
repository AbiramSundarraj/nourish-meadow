const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const html = require('./helpers/source');
const source = html.slice(html.indexOf('function widgetPlugin()'), html.indexOf('async function notify()'));

function app({ status, profile = {}, store = {}, pin } = {}) {
  const calls = [];
  const plugin = {
    status: async () => status,
    update: async () => { calls.push('update'); },
    pin: pin || (async () => { calls.push('pin'); return { asked: true }; }),
  };
  const dialogs = [];
  const ls = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; },
  };
  const button = { isConnected: true, closest: () => row };
  const row = { classList: { on: false, toggle(c, v) { this.on = v; } } };
  const note = {};
  const added = { hidden: true };
  const context = vm.createContext({
    window: { Capacitor: { Plugins: { NourishWidget: plugin } } },
    localStorage: ls, console: { warn() {} }, setTimeout, cap: () => ({}),
    todayS: '2026-12-09', targets: () => ({ cal: 2000 }), totals: () => ({ cal: 0, b: 0 }), r0: Math.round,
    S: { profile: profile === null ? null : { name: 'A' }, logs: {} },
    weightAvg: () => 0, curW: () => 0, bmi: () => 0,
    widgetDlg: (accept, decline) => { dialogs.push({ accept, decline }); return true; },
    button, note, added,
  });
  vm.runInContext(source, context);
  return { context, calls, dialogs, store, button, note, added, row, run: code => vm.runInContext(code, context) };
}

const ok = { providers: 1, placed: 0, canPin: true };

test('the popup is offered once, and a reminder is armed straight away', async () => {
  const a = app({ status: ok });
  assert.equal(await a.run('widgetPromptMaybe()'), true);
  assert.equal(a.dialogs.length, 1);
  assert.equal(a.store.ct1wgp, '1');
  assert.equal(a.store.ct1wgr, '1');
  assert.equal(await a.run('widgetPromptMaybe()'), false, 'not asked a second time');
  assert.equal(a.dialogs.length, 1);
});

test('accepting hands over the figures and asks Android to place the widget', async () => {
  const a = app({ status: ok });
  await a.run('widgetPromptMaybe()');
  assert.equal(await a.dialogs[0].accept(), true);
  assert.deepEqual(a.calls, ['update', 'pin']);
});

test('accepting reports false when the launcher refuses the request', async () => {
  const a = app({ status: ok, pin: async () => ({ asked: false }) });
  await a.run('widgetPromptMaybe()');
  assert.equal(await a.dialogs[0].accept(), false);
});

test('no popup without a profile, on web, without a provider, if already placed, or if pinning is unsupported', async () => {
  for (const o of [
    { profile: null, status: ok },
    { status: null },
    { status: { providers: 0, placed: 0, canPin: true } },
    { status: { providers: 1, placed: 1, canPin: true } },
    { status: { providers: 1, placed: 0, canPin: false } },
    { status: ok, store: { ct1wgp: '1' } },
  ]) {
    const a = app(o);
    assert.equal(await a.run('widgetPromptMaybe()'), false, JSON.stringify(o));
    assert.equal(a.dialogs.length, 0);
  }
});

test('an already-placed widget is never offered again', async () => {
  const a = app({ status: { providers: 1, placed: 1, canPin: true } });
  await a.run('widgetPromptMaybe()');
  assert.equal(a.store.ct1wgp, '1');
  assert.equal(a.store.ct1wgr, undefined);
});

test('after Not now, Settings shows the reminder until the widget is placed', async () => {
  const a = app({ status: ok });
  await a.run('widgetPromptMaybe()');
  a.dialogs[0].decline();
  a.run('widgetSettings(button,note,added)');
  await new Promise(setImmediate);
  assert.match(a.note.textContent, /^Add the calorie widget/);
  assert.equal(a.row.classList.on, true);
  assert.equal(a.button.hidden, false);

  a.context.window.Capacitor.Plugins.NourishWidget.status = async () => ({ providers: 1, placed: 1, canPin: true });
  await a.run('refreshWidgetSettings()');
  assert.equal(a.note.textContent, '');
  assert.equal(a.row.classList.on, false);
  assert.equal(a.added.hidden, false);
  assert.equal(a.store.ct1wgr, undefined, 'the reminder is cleared once the widget exists');
});

test('without the reminder flag Settings stays quiet', async () => {
  const a = app({ status: ok });
  a.run('widgetSettings(button,note,added)');
  await new Promise(setImmediate);
  assert.equal(a.note.textContent, '');
  assert.equal(a.row.classList.on, false);
});
