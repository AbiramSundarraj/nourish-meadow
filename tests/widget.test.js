const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = require('./helpers/source');
const source = html.slice(html.indexOf('function widgetPlugin()'), html.indexOf('async function notify()'));
const date = '2026-12-09';

async function settings(plugin, legacy) {
  const button = { isConnected: true };
  const note = {};
  const added = { hidden: true };
  const warnings = [];
  const window = plugin ? { Capacitor: { Plugins: { NourishWidget: plugin } } } : {};
  window.NourishWidget = legacy;
  const context = vm.createContext({
    window, button, note, added,
    cap: () => window.Capacitor?.Plugins,
    console: { warn: (...args) => warnings.push(args) },
    setTimeout() {},
    todayS: date,
    targets: () => ({ cal: 2000 }),
    totals: () => ({ cal: 300, b: 50 }),
    r0: Math.round,
    S: { logs: { [date]: [{}] } },
  });
  vm.runInContext(`${source}\nwidgetSettings(button,note,added);`, context);
  await new Promise(setImmediate);
  return { button, note, added, warnings, refresh: () => vm.runInContext('refreshWidgetSettings()', context) };
}

test('unsupported launcher offers manual steps without attempting to pin', async () => {
  const { button, note } = await settings({
    status: async () => ({ providers: 1, placed: 0, canPin: false }),
    pin: async () => assert.fail('launcher does not support pinning'),
  });
  assert.equal(button.textContent, 'How to add');
  await button.onclick();
  assert.match(note.textContent, /choose Widgets.*Nourish calories/);
});

test('a rejected plugin call uses the legacy bridge and waits for actual placement', async () => {
  let placed = 0;
  let pins = 0;
  const fail = async () => { throw Error('Plugin unavailable'); };
  const { button, note, added, refresh, warnings } = await settings({
    status: fail, update: fail, pin: fail,
  }, {
    count: () => placed,
    providers: () => 1,
    canPin: () => true,
    update: data => assert.deepEqual(JSON.parse(data), { d: date, cal: 300, burn: 50, goal: 2000, n: 1 }),
    pin: () => { pins++; return true; },
  });
  assert.equal(button.textContent, 'Add');
  assert.equal(button.hidden, false);
  assert.equal(added.hidden, true);
  await button.onclick();
  assert.equal(pins, 1);
  assert.match(note.textContent, /Confirm the request/);
  assert.equal(button.textContent, 'Add');
  assert.equal(warnings.length, 3);

  placed = 1;
  await refresh();
  /* placed: the Add button is gone and "Widget Added" shows instead */
  assert.equal(button.hidden, true);
  assert.equal(added.hidden, false);
  assert.equal(note.textContent, '');

  placed = 0;
  await refresh();
  assert.equal(button.hidden, false, 'the button returns if the widget is removed');
  assert.equal(added.hidden, true);
  assert.equal(button.textContent, 'Add');
});

test('a launcher declining a request does not trigger a second request', async () => {
  let fallbackPins = 0;
  const { button, note } = await settings({
    status: async () => ({ providers: 1, placed: 0, canPin: true }),
    update: async () => {},
    pin: async () => ({ asked: false }),
  }, { pin: () => { fallbackPins++; } });
  await button.onclick();
  assert.equal(fallbackPins, 0);
  assert.match(note.textContent, /did not accept.*choose Widgets/);
});

test('web settings do not offer an Android-only action', async () => {
  const { button, note } = await settings();
  assert.equal(button.disabled, true);
  assert.match(note.textContent, /part of the Android app/);
});
