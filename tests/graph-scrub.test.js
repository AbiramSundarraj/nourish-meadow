const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = require('./helpers/source');
const context = vm.createContext({});
vm.runInContext(source.slice(source.indexOf('function graphScrub('), source.indexOf('/* touch or drag across')), context);

test('horizontal scrolling changes selected values in either direction without blocking vertical scrolling', () => {
  const values = [];
  const el = { getBoundingClientRect: () => ({ width: 300 }) };
  let prevented = 0;
  context.graphScrub(el, 7, e => e.index, i => values.push(i));
  const wheel = (deltaX, deltaY = 0) => el.onwheel({
    deltaX, deltaY, deltaMode: 0, preventDefault: () => { prevented++; },
  });
  wheel(0, 100);
  assert.equal(prevented, 0);
  wheel(-24);
  wheel(-48);
  wheel(24);
  assert.deepEqual(values, [5, 3, 4]);
  wheel(1000);
  wheel(-1000);
  assert.deepEqual(values.slice(-2), [6, 0]);
});

test('captured touch drags keep updating through the final position and stop on cancel', () => {
  const values = [], captured = [];
  const el = { setPointerCapture: id => captured.push(id) };
  context.graphScrub(el, 7, e => e.index, i => values.push(i));
  el.onpointerdown({ pointerId: 7, pointerType: 'touch', index: 1 });
  el.onpointermove({ pointerType: 'touch', index: 4 });
  el.onpointerup({ pointerType: 'touch', index: 6 });
  el.onpointermove({ pointerType: 'touch', index: 5 });
  assert.deepEqual(captured, [7]);
  assert.deepEqual(values, [1, 4, 6]);
  el.onpointerdown({ pointerId: 8, index: 4 });
  el.onpointercancel();
  el.onpointermove({ pointerType: 'touch', index: 2 });
  assert.equal(values.at(-1), 4);
});
