// Run with:  node tests/seedMatch.test.js   (also part of `npm test`)
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { matchSeeds } = require('../src/core/seedMatch');
const { seedsForMap, slotsForMap } = require('../src/core/mapScan');
const allSeeds = JSON.parse(fs.readFileSync(path.join(__dirname, '../public/assets/data/seed_data.json'), 'utf-8'));
const coords = JSON.parse(fs.readFileSync(path.join(__dirname, '../public/assets/data/coordsXY.json'), 'utf-8'));
// the scan worker only compares seeds of the slot layout it sees: Limveld maps vs the Great Hollow
const seeds = seedsForMap(allSeeds, coords, 'Default');
const ghSeeds = seedsForMap(allSeeds, coords, 'Great Hollow');

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('  ok  -', name); };
function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
const read = seed => Object.fromEntries(Object.entries(seed.slots).map(([id, v]) => [id, { label: v || 'empty' }]));
const FAMILY_VARIANTS = ['ruins', 'ruins_fire', 'ruins_magic', 'church', 'fort', 'fort_magic', 'sorcerers', 'township', 'greatchurch', 'mainencampment', 'spawn'];

test('seed data: 440 Limveld seeds (27 slots) and 80 Great Hollow seeds (13 slots)', () => {
  assert.strictEqual(seeds.length, 440);
  assert.strictEqual(ghSeeds.length, 80);
  assert.strictEqual(seeds.length + ghSeeds.length, allSeeds.length);
  for (const s of seeds) assert.deepStrictEqual(Object.keys(s.slots).sort(), Array.from({ length: 27 }, (_, i) => String(i + 1).padStart(2, '0')));
  for (const s of ghSeeds) assert.deepStrictEqual(Object.keys(s.slots).sort(), Array.from({ length: 13 }, (_, i) => String(i + 28)));
});
test('a perfect reading identifies every one of the 440 Limveld seeds', () => {
  for (const s of seeds) {
    const m = matchSeeds(read(s), seeds);
    assert.strictEqual(m.seedId, s.seed_id); assert.strictEqual(m.ok, true);
    assert.strictEqual(m.mapType, s.map_type); assert.strictEqual(m.nightlord, s.nightlord);
  }
});
test('still correct when 5 random slots are read as the WRONG icon (all 440 seeds, 3 noise draws each)', () => {
  const r = rng(1);
  for (let round = 0; round < 3; round++) for (const s of seeds) {
    const d = read(s), ids = Object.keys(d);
    for (let i = 0; i < 5; i++) d[ids[Math.floor(r() * ids.length)]] = { label: FAMILY_VARIANTS[Math.floor(r() * FAMILY_VARIANTS.length)] };
    assert.strictEqual(matchSeeds(d, seeds).seedId, s.seed_id, `seed ${s.seed_id}`);
  }
});
test('still correct when 8 slots are read as empty', () => {
  const r = rng(2);
  for (const s of seeds) {
    const d = read(s), ids = Object.keys(d);
    for (let i = 0; i < 8; i++) d[ids[Math.floor(r() * ids.length)]] = { label: 'empty' };
    const m = matchSeeds(d, seeds);
    assert.strictEqual(m.seedId, s.seed_id); assert.strictEqual(m.ok, true, `seed ${s.seed_id} exact ${m.exact} margin ${m.margin}`);
  }
});
test('works when only 17 of the 27 slots could be read', () => {
  for (const s of seeds) {
    const d = read(s); Object.keys(d).slice(0, 10).forEach(id => delete d[id]);
    const m = matchSeeds(d, seeds);
    assert.strictEqual(m.seedId, s.seed_id); assert.strictEqual(m.ok, true);
  }
});
test('badge misreads inside the right family still count (partial credit)', () => {
  const s = seeds.find(x => Object.values(x.slots).filter(v => v.startsWith('ruins')).length >= 3);
  const d = read(s);
  for (const [id, v] of Object.entries(s.slots)) if (v.startsWith('ruins')) d[id] = { label: 'ruins' };
  const m = matchSeeds(d, seeds);
  assert.strictEqual(m.seedId, s.seed_id); assert.ok(m.score > m.exact, 'partial credit expected');
});
test('an all-empty or random reading is NOT accepted as a seed', () => {
  assert.strictEqual(matchSeeds(Object.fromEntries(Array.from({ length: 27 }, (_, i) => [String(i + 1).padStart(2, '0'), { label: 'empty' }])), seeds).ok, false);
  const r = rng(3);
  for (let n = 0; n < 50; n++) {
    const d = {}; for (let i = 1; i <= 27; i++) d[String(i).padStart(2, '0')] = { label: FAMILY_VARIANTS[Math.floor(r() * FAMILY_VARIANTS.length)] };
    assert.strictEqual(matchSeeds(d, seeds).ok, false, `random reading #${n} was accepted`);
  }
});
test('reports the three best candidates and the margin', () => {
  const m = matchSeeds(read(seeds[7]), seeds);
  assert.strictEqual(m.top.length, 3); assert.ok(m.margin >= 11); assert.strictEqual(m.top[0].seedId, seeds[7].seed_id);
});

// Great Hollow: the scan reads the 10 slots on the map's top layer (forts, west ruins, north great church,
// three minor bases, three spawn points); the 3 lower-layer slots are left to the user.
const ghScanIds = slotsForMap(coords, 'Great Hollow', { scanOnly: true }).map(c => c.id).filter(id => id !== 'nightlord');
const readTop = seed => Object.fromEntries(ghScanIds.map(id => [id, { label: seed.slots[id] || 'empty' }]));
const topKey = seed => ghScanIds.map(id => seed.slots[id]).join('|');

test('Great Hollow: the scan reads 10 slots, the 3 lower-layer slots are skipped', () => {
  assert.deepStrictEqual(ghScanIds, ['28', '29', '30', '32', '34', '35', '36', '38', '39', '40']);
  assert.deepStrictEqual(slotsForMap(coords, 'Default').filter(c => c.id !== 'nightlord').length, 27);
});
test('Great Hollow: a perfect top-layer reading finds the seed, or stays "not sure" when a twin differs only below', () => {
  let sure = 0;
  for (const s of ghSeeds) {
    const m = matchSeeds(readTop(s), ghSeeds);
    const twins = ghSeeds.filter(o => topKey(o) === topKey(s)).length;
    if (twins === 1) {
      assert.strictEqual(m.ok, true, `seed ${s.seed_id}`); assert.strictEqual(m.seedId, s.seed_id); sure++;
    } else {
      assert.strictEqual(m.ok, false, `seed ${s.seed_id} has a top-layer twin, must not be accepted`);
      assert.ok(ghSeeds.some(o => o.seed_id === m.seedId && topKey(o) === topKey(s)), 'best guess is one of the twins');
    }
  }
  assert.strictEqual(sure, 66);
});
test('Great Hollow: a real run (Straghess, West Kaiden spawn) is seed 1194 once the lower layer is added', () => {
  const top = {
    28: { label: 'fort_magic' }, 29: { label: 'fort_holy' }, 30: { label: 'ruins_poison' }, 32: { label: 'greatchurch_electric' },
    34: { label: 'church' }, 35: { label: 'sorcerers' }, 36: { label: 'empty' }, 38: { label: 'spawn' }, 39: { label: 'empty' }, 40: { label: 'empty' },
  };
  // the top layer alone fits 1194 and its twin 1026 (Gnoster) equally: not sure, both offered
  const m = matchSeeds(top, ghSeeds);
  assert.strictEqual(m.ok, false);
  assert.deepStrictEqual(m.top.slice(0, 2).map(t => t.seedId).sort(), ['1026', '1194']);
  // 1194 and 1026 are the one Great Hollow pair with identical sites on BOTH layers: only the Nightlord tells them apart
  const lower = { 31: { label: 'ruins_magic' }, 33: { label: 'greatchurch_holy' }, 37: { label: 'church' } };
  const full = matchSeeds({ ...top, ...lower }, ghSeeds);
  assert.strictEqual(full.ok, false);
  assert.deepStrictEqual(full.top.slice(0, 2).map(t => `${t.seedId} ${t.nightlord}`).sort(), ['1026 Gnoster', '1194 Straghess']);
  const straghess = matchSeeds({ ...top, ...lower }, ghSeeds.filter(s => s.nightlord === 'Straghess'));
  assert.strictEqual(straghess.ok, true); assert.strictEqual(straghess.seedId, '1194');
});
test('Great Hollow: every other layout is unique once the lower layer is known', () => {
  const groups = new Map();
  for (const s of ghSeeds) { const k = JSON.stringify(s.slots); groups.set(k, [...(groups.get(k) || []), s.seed_id]); }
  const shared = [...groups.values()].filter(g => g.length > 1);
  assert.deepStrictEqual(shared, [['1026', '1194']]);
});
test('Great Hollow: an all-empty or random reading is NOT accepted', () => {
  assert.strictEqual(matchSeeds(Object.fromEntries(ghScanIds.map(id => [id, { label: 'empty' }])), ghSeeds).ok, false);
  const labels = ['fort_magic', 'fort_fire', 'fort_holy', 'fort_blight', 'ruins_poison', 'ruins_bleed', 'greatchurch_sleep', 'greatchurch_electric', 'church', 'sorcerers', 'spawn', 'empty'];
  const r = rng(4);
  let accepted = 0;
  for (let n = 0; n < 200; n++) {
    const d = Object.fromEntries(ghScanIds.map(id => [id, { label: labels[Math.floor(r() * labels.length)] }]));
    if (matchSeeds(d, ghSeeds).ok) accepted++;
  }
  assert.strictEqual(accepted, 0, `${accepted} random readings were accepted`);
});
console.log(`\n${passed} tests passed`);
