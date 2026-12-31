const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { build, FILES } = require('../scripts/build-store');

test('store zip: has every file, no dev "key", same version as the repo (regression)', () => {
  const out = build();
  const listing = execFileSync('unzip', ['-Z1', out], { encoding: 'utf8' }).trim().split('\n');
  assert.deepStrictEqual(listing.sort(), [...FILES].sort());
  const m = JSON.parse(execFileSync('unzip', ['-p', out, 'manifest.json'], { encoding: 'utf8' }));
  const repo = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8'));
  assert.strictEqual('key' in m, false);
  assert.strictEqual(m.version, repo.version);
  assert.ok(repo.key, 'the repo keeps its dev key for Load unpacked');
  execFileSync('unzip', ['-tq', out]);
});
