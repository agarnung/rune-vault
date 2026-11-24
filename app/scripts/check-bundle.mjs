import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'dist/client';
const forbidden = ['secretForDate', 'mulberry32', 'rune-vault:'];
let failed = false;

for (const file of readdirSync(dir).filter((name) => name.endsWith('.js'))) {
  const text = readFileSync(join(dir, file), 'utf8');
  for (const needle of forbidden) {
    if (text.includes(needle)) {
      console.error(`client bundle leak: "${needle}" found in ${file}`);
      failed = true;
    }
  }
}

if (failed) process.exit(1);
console.log('client bundle audit: no server-only secret code');
