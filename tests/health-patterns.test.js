const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = require('./helpers/source');

test('Health keeps check-ins and 30-day history without food comparisons', () => {
  const day = '2026-12-10';
  const context = vm.createContext({
    S: {
      health: {
        items: [{ id: 'bloat', name: 'Bloating', e: '', bad: 1 }],
        log: {
          '2026-12-10': { bloat: 1 },
          '2026-12-09': { bloat: 1 },
          '2026-12-08': { bloat: 0 },
          '2026-12-07': { bloat: 0 },
        },
      },
      logs: Object.fromEntries([10, 9, 8, 7].map(d =>
        [`2026-12-${String(d).padStart(2, '0')}`, [{ fb: d > 8 ? 26 : 17 }]])),
    },
    day, todayS: day, DOTI: '', esc: s => s, fmtL: d => d,
    shift: (d, n) => {
      const date = new Date(d + 'T12:00:00Z');
      date.setUTCDate(date.getUTCDate() + n);
      return date.toISOString().slice(0, 10);
    },
    totals: () => { throw new Error('Health must not compute food comparisons'); },
  });
  vm.runInContext(source.slice(source.indexOf('const HDEF='), source.indexOf('const wchip=')), context);
  const html = vm.runInContext('vHealth()', context);
  assert.match(html, /Bloating/);
  assert.match(html, /data-hk="bloat:1"/);
  assert.match(html, /data-hk="bloat:0"/);
  assert.match(html, /Yes on <b>2<\/b> of 4 days/);
  const history = html.match(/data-hp0="bloat">([\s\S]*?)<\/div>/);
  assert.ok(history);
  assert.equal((history[1].match(/<i class="/g) || []).length, 30);
  assert.doesNotMatch(html, /Fiber averaged|class="hpi"/);
});
