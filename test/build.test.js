const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { build, FILES, storeManifest } = require('../scripts/build-store');

test('store zip: the repo files as they are, with no "key" (regression)', () => {
  const out = build();
  const listing = execFileSync('unzip', ['-Z1', out], { encoding: 'utf8' }).trim().split('\n');
  assert.deepStrictEqual(listing.sort(), [...FILES].sort());
  const m = JSON.parse(execFileSync('unzip', ['-p', out, 'manifest.json'], { encoding: 'utf8' }));
  const repo = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8'));
  assert.strictEqual('key' in m, false);
  assert.strictEqual(m.version, repo.version);
  assert.deepStrictEqual(m, repo, 'store manifest is identical to the repo');
  execFileSync('unzip', ['-tq', out]);
});

test('store build refuses a manifest with a "key"', () => {
  const file = path.join(__dirname, '..', 'manifest.json');
  const original = fs.readFileSync(file, 'utf8');
  try {
    fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(original), key: 'abc' }));
    assert.throws(() => storeManifest(), /key/);
  } finally {
    fs.writeFileSync(file, original);
  }
});
