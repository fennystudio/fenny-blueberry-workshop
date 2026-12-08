const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'tracking.json'), 'utf8'));

function run(search = '') {
  const links = manifest.buttons.map(b => ({
    dataset: { trackId: b.id, trackLabel: b.label, trackPosition: b.position }, href: b.url
  }));
  const listeners = {};
  let visibility;
  let loaded;
  const context = {
    URLSearchParams, Date, Set,
    location: { search, href: manifest.page_url + search },
    IntersectionObserver: function (callback) {
      visibility = callback;
      this.observe = () => {};
      this.unobserve = () => {};
    },
    document: {
      createElement: () => ({}),
      head: { appendChild: tag => { loaded = tag.src; } },
      addEventListener: (name, callback) => { listeners[name] = callback; },
      querySelectorAll: () => links
    }
  };
  context.window = context;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'analytics.js'), 'utf8'), context);
  return { context, links, listeners, visibility, loaded,
    events: () => context.dataLayer.filter(x => x[0] === 'event').map(x => x[1]) };
}

test('every outbound link has a unique stable ID and a manifest entry', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const anchors = [...html.matchAll(/<a\b[^>]*>/g)].map(x => x[0]);
  assert.equal(anchors.length, 3);
  assert.equal(manifest.buttons.length, anchors.length);
  assert.equal(new Set(manifest.buttons.map(b => b.id)).size, anchors.length);
  for (const b of manifest.buttons) {
    const anchor = anchors.find(a => a.includes(`data-track-id="${b.id}"`));
    assert.ok(anchor, b.id);
    assert.ok(anchor.includes(`data-track-position="${b.position}"`));
    assert.ok(anchor.includes(`href="${b.url}"`));
  }
  assert.match(html, /<script defer src="analytics\.js\?v=20261207"><\/script>/);
});

test('all 3 real click handlers send distinct events without blocking links', () => {
  const state = run();
  assert.match(state.loaded, /gtag\/js\?id=G-FEYLE5FWZZ$/);
  assert.ok(state.events().includes('blueberry_workshop_view'));
  for (const link of state.links) {
    state.listeners.click({ target: { closest: () => link },
      preventDefault: () => assert.fail('navigation blocked') });
    assert.ok(state.events().includes('blueberry_workshop_click_' + link.dataset.trackId));
  }
  assert.equal(state.events().filter(n => n.startsWith('blueberry_workshop_click_')).length, 3);
});

test('QA visits and clicks never enter the production event namespace', () => {
  const state = run('?fenny_qa=1&qa_run=smoke23');
  state.listeners.click({ target: { closest: () => state.links[0] } });
  assert.ok(state.events().every(n => n.startsWith('blueberry_workshop_qa_smoke23_')));
  const config = state.context.dataLayer.find(x => x[0] === 'config')[2];
  assert.equal(config.send_page_view, false);
});

test('visible impressions deduplicate; right clicks are ignored, middle clicks count', () => {
  const state = run();
  const link = state.links[0];
  const entry = { target: link, isIntersecting: true, intersectionRatio: 0.8 };
  state.visibility([entry, entry]);
  assert.equal(state.events().filter(n => n === 'blueberry_workshop_seen_b01').length, 1);
  state.listeners.auxclick({ type: 'auxclick', button: 2, target: { closest: () => link } });
  assert.equal(state.events().filter(n => n === 'blueberry_workshop_click_b01').length, 0);
  state.listeners.auxclick({ type: 'auxclick', button: 1, target: { closest: () => link } });
  assert.equal(state.events().filter(n => n === 'blueberry_workshop_click_b01').length, 1);
});

test('quick preview first, then 7 steps, each with its own clip and poster on disk', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const steps = html.match(/<section class="step" id="step-\d+">/g) || [];
  assert.equal(steps.length, 7);
  const srcs = [...html.matchAll(/<source src="(steps\/[^"]+\.mp4)"/g)].map(m => m[1]);
  const posters = [...html.matchAll(/poster="(steps\/[^"]+\.jpg)"/g)].map(m => m[1]);
  assert.equal(new Set(srcs).size, 8);
  assert.equal(srcs[0], 'steps/preview.mp4');  // Sally 12/07：速覽片放最前面
  assert.ok(html.indexOf('steps/preview.mp4') < html.indexOf('id="step-prep"'));
  for (const f of [...srcs, ...posters]) assert.ok(fs.existsSync(path.join(root, f)), f);
});

test('QR codes are back (Sally 2026-12-08): page QR on cover + corner, 3 footer QRs', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /class="cover-qr"[^>]*>\s*<img src="images\/qr-page\.svg"/);
  // Sally 12/08：QRcode 放在速覽片右邊（同一排、影片之後）
  const row = html.slice(html.indexOf('<div class="hero-row">'), html.indexOf('</section>'));
  assert.ok(row.indexOf('steps/preview.mp4') > 0 && row.indexOf('class="cover-qr"') > row.indexOf('steps/preview.mp4'));
  assert.match(html, /class="qr-badge"[^>]*>\s*<img src="images\/qr-page\.png"/);
  assert.match(html, /<div class="qr-overlay"[^>]*hidden>/);
  for (const f of ['qr-page.png', 'qr-page.svg', 'qr-ig.jpeg', 'qr-line.jpeg', 'qr-store.png']) {
    assert.ok(html.includes('images/' + f), f);
    assert.ok(fs.existsSync(path.join(root, 'images', f)), f);
  }
});

test('glue is 手工膠 (Sally 2026-12-07), never hot-melt', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /手工膠/);
  assert.doesNotMatch(html, /熱熔|B-?7000|保麗龍膠/);
});
