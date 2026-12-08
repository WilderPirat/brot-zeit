// Kopiert die Web-App aus dem Hauptordner nach native/www, damit Capacitor sie einpacken kann.
import { cpSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const out = join(here, 'www');
const files = [
  'index.html', 'style.css', 'style2.css', 'style3.css', 'privacy.html', 'manifest.webmanifest', 'icon.svg',
  'maskable.svg',
  'app1.js', 'app2.js', 'app3.js', 'app4.js', 'app5.js', 'app6.js', 'app7.js', 'app8.js'
];

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const f of files) {
  const src = join(root, f);
  if (!existsSync(src)) { console.error('Fehlt: ' + f); process.exit(1); }
  cpSync(src, join(out, f));
}
console.log(files.length + ' Dateien nach native/www kopiert.');
