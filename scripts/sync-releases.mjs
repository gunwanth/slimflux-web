import { writeFile, rename } from 'node:fs/promises';
import { collect } from './releases.mjs';

const releases = await collect();
const target = new URL('../src/lib/releases.json', import.meta.url);
const temp = new URL(target.href + '.tmp');
await writeFile(temp, JSON.stringify(releases, null, 2) + '\n');
await rename(temp, target);
console.log('Verified all three npm packages for SlimFlux ' + releases[0].version);
