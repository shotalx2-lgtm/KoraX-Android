# KORAX package test inspection

## KoraX/capacitor-app/tests/sources.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(new URL('../www/sources.js', `file://${__filename}`), 'utf8');
function loadSources(fetchImpl, storage = new Map()) {
  const localStorage = {
    getItem: key => storage.has(key) ? storage.get(key) : null,
    setItem: (key, value) => storage.set(key, value)
  };
  const window = {};
  const context = { window, fetch: fetchImpl, localStorage, URL, AbortController, setTimeout, clearTimeout, Date, Promise, encodeURIComponent, Map, Math, Number, String, Array, Object, RegExp };
  vm.runInNewContext(source, context);
  return { api: window.KORAX_SOURCES, helpers: window.KORAX_SOURCES_TEST, storage };
}
const ok = body => ({ ok: true, json: async () => body });
const apiUrl = '/functions/v1/korax-api';
const hubUrl = '/functions/v1/korax-web-hub';

test('production source adapter never enables demo content', () => {
  const { api } = loadSources(async () => ok([]));
  assert.equal(api.demo, false);
  assert.equal(typeof api.matchDetail, 'function');
  assert.equal(typeof api.standings, 'function');
});

test('news normalization removes duplicates, keeps Arabic publisher fields and rejects unsafe images', () => {
  const { helpers } = loadSources(async () => ok([]));
  const rows = helpers.normalizeNews({ data: [
    { id: 'a', title: 'خبر كرة القدم', date: new Date().toISOString(), image: 'https://img.example/a.jpg', url: 'https://news.example/a' },
    { id: 'b', title: 'خبر كرة القدم', date: new Date().toISOString(), image: 'javascript:alert(1)', url: 'https://news.example/a' },
    { id: 'c', title: 'عنوان جديد', image: 'javascript:alert(2)' }
  ] });
  assert.equal(rows.length, 2);
  assert.equal(rows.find(row => row.t === 'خبر كرة القدم').image, 'https://img.example/a.jpg');
  assert.equal(rows.find(row => row.t === 'عنوان جديد').image, '');
});

test('match normalization accepts the existing KORAX API match schema', () => {
  const { helpers } = loadSources(async () => ok([]));
  const kickoff = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const rows = helpers.normalizeMatches({ data: [{
    id: 'match-slug-1', startTime: kickoff, status: 'STATUS_SCHEDULED', competitionName: 'English Premier League',
    home: 'Liverpool', away: 'Manchester City', homeTeam: { crest: 'https://img.example/h.png' },
    awayTeam: { logoUrl: 'https://img.example/a.png' }, homeScore: 0, awayScore: 0, detailAvailable: true
  }] });
  assert.equal(rows.length, 1);
  assert.ok(rows[0].s > 50 && rows[0].s < 70);
  assert.equal(rows[0].homeLogo, 'https://img.example/h.png');
  assert.equal(rows[0].awayLogo, 'https://img.example/a.png');
  assert.equal(rows[0].homeScore, '0');
  assert.equal(rows[0].matchSlug, 'match-slug-1');
});

test('news retries a temporary API failure and then returns real source data', async () => {
  let apiCalls = 0;
  const { api } = loadSources(async url => {
    if (url.includes(hubUrl) && url.endsWith('/v1/config')) return ok({ providers: [] });
    if (url.includes(apiUrl + '/api/news')) {
      apiCalls += 1;
      if (apiCalls === 1) throw new Error('temporary network failure');
      return ok({ data: [{ id: 'n1', title: 'هدف جديد', description: 'وصف الخبر', date: new Date().toISOString() }] });
    }
    throw new Error('unexpected endpoint ' + url);
  });
  const rows = await api.news();
  assert.equal(apiCalls, 2);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].t, 'هدف جديد');
});

test('news falls back to the web hub when the primary API is unavailable', async () => {
  const { api } = loadSources(async url => {
    if (url.includes(hubUrl) && url.endsWith('/v1/config')) return ok({ providers: [] });
    if (url.includes(apiUrl)) throw new Error('primary offline');
    if (url.includes(hubUrl + '/v1/news')) return ok([{ id: 'fallback', t: 'خبر احتياطي', url: 'https://news.example/fallback' }]);
    throw new Error('unexpected endpoint ' + url);
  });
  const rows = await api.news();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].t, 'خبر احتياطي');
});

test('provider health records failures without disabling other sources', async () => {
  const { api } = loadSources(async url => {
    if (url.includes(hubUrl) && url.endsWith('/v1/config')) return ok({ providers: [] });
    if (url.includes(apiUrl)) throw new Error('offline');
    if (url.includes(hubUrl + '/v1/news')) return ok([]);
    throw new Error('unexpected endpoint ' + url);
  });
  await api.news();
  const health = api.health();
  assert.equal(health.discovered, true);
  assert.ok(health.providers.some(provider => provider.failures > 0));
});

test('all providers down returns an empty list and never inserts demo news', async () => {
  const { api } = loadSources(async url => {
    if (url.includes(hubUrl) && url.endsWith('/v1/config')) return ok({ providers: [] });
    throw new Error('offline');
  });
  assert.equal((await api.news()).length, 0);
});

test('news text is stripped of markup and cross-publisher title duplicates are removed', () => {
  const { helpers } = loadSources(async () => ok([]));
  const rows = helpers.normalizeNews([
    { title: '<b>هدف مهم</b>', url: 'https://publisher.example/a', description: '<script>alert(1)</script>وصف آمن' },
    { title: 'هدف مهم', url: 'https://publisher.example/republished', description: 'نسخة مكررة' }
  ]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].t, 'هدف مهم');
  assert.equal(rows[0].b, 'وصف آمن');
});

test('entity profile and catalogue methods use the existing KORAX API routes', async () => {
  const calls = [];
  const { api } = loadSources(async url => {
    calls.push(url);
    if (url.includes('/api/players/player-123')) return ok({ data: { id: 'player-123', name: 'Test Player' } });
    if (url.includes('/api/entities/catalogue')) return ok({ data: [{ id: 'team-1', name: 'Test Club' }] });
    if (url.includes('/api/standings')) return ok({ data: { tables: [] }, meta: { complete: false } });
    throw new Error('unexpected endpoint ' + url);
  });
  const player = await api.entityDetail('player-123', 'player');
  const catalogue = await api.entityCatalogue(['club']);
  const standings = await api.standings('english-premier-league', 'Premier League');
  assert.equal(player.name, 'Test Player');
  assert.equal(catalogue.length, 1);
  assert.equal(standings.meta.complete, false);
  assert.ok(calls.some(url => url.includes('/api/players/player-123')));
  assert.ok(calls.some(url => url.includes('/api/entities/catalogue')));
});

test('unknown teams and null entity ids are not silently mapped to Real Madrid', () => {
  const { helpers } = loadSources(async () => ok([]));
  assert.equal(helpers.entityId('Unknown FC', null), -1);
  assert.equal(helpers.entityId('Unknown FC', undefined), -1);
});

test('top scorers use the selected competition and goals ranking', async () => {
  let called = '';
  const { api } = loadSources(async url => {
    called = url;
    return ok({ data: [{ id: 'player-1', player_name: 'Player One', goals: 12 }] });
  });
  const result = await api.topScorers('english-premier-league', 'goals');
  assert.equal(result.data[0].goals, 12);
  assert.ok(called.includes('/api/topscorers?slug=english-premier-league&stat=goals'));
});

## KoraX/capacitor-app/scripts/check-inline.cjs
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('www/index.html', 'utf8');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
if (!scripts.length) throw new Error('No script blocks found in www/index.html');
for (let i = 0; i < scripts.length; i += 1) new vm.Script(scripts[i][1], { filename: `www/index.html#script-${i + 1}` });
console.log(`Parsed ${scripts.length} script blocks from www/index.html`);

## KoraX/capacitor-app/package.json
{
  "name": "kora-x-android",
  "version": "1.1.0",
  "private": true,
  "description": "Kora X Arabic-first football app (original uploaded UI + live data adapter)",
  "scripts": {
    "test": "node --test tests/*.test.cjs",
    "check": "node --check www/sources.js && node --check tests/sources.test.cjs && node scripts/check-inline.cjs"
  },
  "dependencies": {
    "@capacitor/android": "^7.4.3",
    "@capacitor/core": "^7.4.3"
  },
  "devDependencies": {
    "@capacitor/cli": "^7.4.3"
  }
}
