// Builds the Chrome Web Store upload: dist/spaced-review-for-neetcode-<version>.zip
// It's the repo's extension files as they are. The store gives the item its own ID
// and rejects a manifest "key" that doesn't match it, so the build refuses one.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const root = path.join(__dirname, '..');
const FILES = ['manifest.json', 'shared.js', 'content.js', 'content.css', 'background.js',
  'popup.html', 'popup.css', 'popup.js', 'LICENSE', 'icons/16.png', 'icons/48.png', 'icons/128.png'];

function storeManifest() {
  const m = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  if ('key' in m) throw new Error('manifest.json has a "key"; the Chrome Web Store would reject this package');
  return m;
}

// Minimal zip writer (deflate), enough for the store.
function zip(entries) {
  const local = [], central = [];
  let offset = 0;
  for (const [name, data] of entries) {
    const body = zlib.deflateRawSync(data);
    const crc = zlib.crc32(data);
    const n = Buffer.from(name);
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(8, 8);
    head.writeUInt32LE(crc, 14); head.writeUInt32LE(body.length, 18); head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(n.length, 26);
    local.push(head, n, body);
    const dir = Buffer.alloc(46);
    dir.writeUInt32LE(0x02014b50, 0); dir.writeUInt16LE(20, 4); dir.writeUInt16LE(20, 6); dir.writeUInt16LE(8, 10);
    dir.writeUInt32LE(crc, 16); dir.writeUInt32LE(body.length, 20); dir.writeUInt32LE(data.length, 24);
    dir.writeUInt16LE(n.length, 28); dir.writeUInt32LE(offset, 42);
    central.push(dir, n);
    offset += head.length + n.length + body.length;
  }
  const size = central.reduce((s, b) => s + b.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(size, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, ...central, end]);
}

function build() {
  const m = storeManifest();
  const entries = FILES.map(f => [f, fs.readFileSync(path.join(root, f))]);
  const out = path.join(root, 'dist', `spaced-review-for-neetcode-${m.version}.zip`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, zip(entries));
  return out;
}

module.exports = { build, storeManifest, FILES };
if (require.main === module) console.log(build());
