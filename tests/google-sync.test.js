const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = require('./helpers/source');
const sync = source.slice(source.indexOf('const DEF_CID='), source.indexOf('const QUOTES='));

function harness({ backup = null, state, session = { rt: 'refresh', ready: false }, fail = false } = {}) {
  const storage = new Map([['ct1g', JSON.stringify(session)]]);
  const writes = [], timers = [], net = { fail };
  const c = vm.createContext({
    S: state || { profile: null, logs: {}, weights: {}, user: { email: 'test@example.com' } },
    OB: { s: -1 }, localStorage: {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key),
    },
    Date, URLSearchParams, clearTimeout() {}, render() {}, obRender() {},
    setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
    navigator: { onLine: true },
    persist() { storage.set('ct1', JSON.stringify(c.S)); },
    notify() {}, resumeAI() {},
    document: { getElementById: () => null },
    fetch: async (url, options = {}) => {
      if (net.fail) throw new Error('Offline');
      if (options.method === 'PATCH' || options.method === 'POST' && !url.includes('oauth2')) {
        writes.push({ url, body: options.method === 'PATCH' ? JSON.parse(options.body) : options.body });
      }
      const data = url.includes('oauth2') ? { access_token: 'token' }
        : url.includes('alt=media') ? backup
          : url.includes('spaces=') ? { files: backup ? [{ id: 'cloud-file' }] : [] }
            : { id: 'cloud-file' };
      return { ok: true, status: 200, json: async () => data };
    },
  });
  vm.runInContext(sync + "\ntok='token';", c);
  return { c, writes, storage, timers, net, run: code => vm.runInContext(code, c) };
}

const backup = {
  profile: { name: 'Returning user', w: 70, h: 170, a: 30, sex: 'f', goal: 'maintain', act: 1.375 },
  logs: { '2026-12-01': [{ name: 'Rice', cal: 200 }] },
  weights: { '2026-12-01': 70 }, habits: [{ id: 'walk' }],
  acts: { '2026-12-01': [{ name: 'Walk' }] }, hlog: { walk: {} },
  kb: { rice: { n: 'Rice' } }, health: { items: [] }, plans: { templates: [] }, updated: 100,
};

test('signing in restores an existing backup automatically, with no prompt', async () => {
  const h = harness({ backup, state: {
    profile: { name: 'New setup' }, logs: {}, weights: {}, updated: 999,
    user: { email: 'test@example.com' },
  } });
  await h.c.gConnect();
  assert.equal(h.run('cloudChoice'), null);
  assert.equal(h.c.S.profile.name, 'Returning user');
  for (const key of ['profile', 'logs', 'weights', 'habits', 'acts', 'hlog', 'kb', 'health', 'plans']) {
    assert.deepEqual(JSON.parse(h.storage.get('ct1'))[key], backup[key]);
  }
  assert.equal(h.c.S.tourSeen, true);
  assert.equal(JSON.parse(h.storage.get('ct1g')).ready, true);
  await h.c.push();
  assert.equal(h.writes.length, 0);
});

test('no backup starts fresh without uploading an incomplete profile or skipping the tour', async () => {
  const h = harness();
  await h.c.gConnect();
  await h.c.push();
  assert.equal(h.c.OB.s, 0);
  assert.equal(JSON.parse(h.storage.get('ct1g')).ready, true);
  assert.equal(h.c.S.tourSeen, undefined);
  assert.equal(h.writes.length, 0);
});

test('signing in with an existing offline profile creates a backup only after the cloud check', async () => {
  const h = harness();
  h.c.S.profile = { name: 'Offline user' };
  await h.c.push();
  assert.equal(h.writes.length, 0);
  await h.c.gConnect();
  assert.equal(h.writes.length, 1);
  assert.match(h.writes[0].body, /"name":"Offline user"/);
});

test('failed or invalid backup reads never enable uploads or replace local data', async () => {
  for (const options of [{ fail: true }, { backup: { error: 'bad data' } }]) {
    const h = harness(options);
    await h.c.gConnect();
    await h.c.push();
    assert.equal(JSON.parse(h.storage.get('ct1g')).ready, false);
    assert.equal(h.writes.length, 0);
    assert.equal(h.c.S.profile, null);
    assert.match(h.run('syncMsg'), /Could not check Google backup/);
  }
});

test('manual restore replaces newer local data and reports missing backups without creating one', async () => {
  const h = harness({ backup, session: { rt: 'refresh', ready: true } });
  h.c.S.updated = 999;
  assert.equal(await h.c.pull(true), true);
  assert.equal(h.c.S.profile.name, 'Returning user');
  assert.equal(h.writes.length, 0);
  const missing = harness({ session: { rt: 'refresh', ready: true } });
  assert.equal(await missing.c.pull(true), false);
  assert.equal(missing.run('syncMsg'), 'No Google backup found');
  assert.equal(missing.writes.length, 0);
});

test('every saved change backs up automatically and a failed upload retries until it succeeds', async () => {
  const h = harness({ session: { rt: 'refresh', ready: true }, state: {
    profile: { name: 'Me' }, logs: {}, weights: {}, user: { email: 'test@example.com' }, updated: 5,
  } });
  h.net.fail = true;
  h.c.bkFlush();
  await new Promise(r => setImmediate(r));
  assert.equal(h.writes.length, 0);
  assert.match(h.run('syncMsg'), /will retry/);
  const retry = h.timers.at(-1);
  assert.equal(retry.ms, 60000);

  h.net.fail = false;
  retry.fn();
  await new Promise(r => setImmediate(r));
  assert.equal(h.writes.length, 1);
  assert.equal(h.c.S.bk, 5);

  h.c.bkFlush();
  await new Promise(r => setImmediate(r));
  assert.equal(h.writes.length, 1, 'nothing new to back up');

  h.c.S.updated = 6;
  h.run('tok=null');
  h.c.bkFlush();
  await new Promise(r => setImmediate(r));
  await new Promise(r => setImmediate(r));
  assert.equal(h.writes.length, 2, 'refreshes the token after a restart, then uploads');
  assert.equal(h.c.S.bk, 6);
});

test('restored data is not uploaded again as a new change', async () => {
  const h = harness({ backup, session: { rt: 'refresh', ready: true } });
  assert.equal(await h.c.pull(true), true);
  h.c.bkFlush();
  await new Promise(r => setImmediate(r));
  assert.equal(h.writes.length, 0);
});
