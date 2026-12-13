import { readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { readAsar } from './asar.mjs';

/** Read shipped packages from an Electron archive or an npm installation prefix. */
export async function hostResources(target) {
 const location = resolve(target);
 if ((await stat(location)).isDirectory()) {
  return (name, entry) => readFile(join(location, 'node_modules', '@deepseek-ai', name, entry), 'utf8');
 }
 return (name, entry) => readAsar(location, name === 'dsh'
  ? 'dsh/' + entry
  : 'dsh/node_modules/@deepseek-ai/' + name + '/' + entry);
}
