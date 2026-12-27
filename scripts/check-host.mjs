/** Opt-in contract audit against an installed host; never reads its profile. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile,readdir} from 'node:fs/promises';
import {hostResources} from './lib/host-resources.mjs';
const require=createRequire(import.meta.url),{SLOTS}=require('../src/client/adapter/host.cjs');
const target=process.argv[2];if(!target)throw Error('Usage: node scripts/check-host.mjs <app.asar or npm installation prefix>');
const readHost=await hostResources(target);
const info=JSON.parse(await readHost('dsh','package.json'));
const verifiedHosts=['0.2.1-rc.5','0.2.2-rc.1','0.2.2-rc.2','0.3.0-rc.1','0.3.0-rc.2','0.4.0-rc.1'];
assert.ok(verifiedHosts.includes(info.version)||/^0\.4\./.test(info.version),'host '+info.version+' is not a verified target; update this list and engines.dsh after testing');
const names=['dsh-client-ui-conversation','dsh-client-ui-session','dsh-client-ui-workspace','dsh-client-ui-sidebar','dsh-client-ui-settings-shell','dsh-client-ui-settings-general','dsh-client-ui-settings-account','dsh-client-ui-settings','dsh-client-ui-layout','dsh-client-ui-renderer','dsh-client-shortcuts','dsh-client-ui-theme'];
const code=Object.fromEntries(await Promise.all(names.map(async name=>[name,await readHost(name,'lib/client.js')])));
const joined=Object.values(code).join('\n');for(const [slot]of SLOTS)assert.ok(joined.includes('"'+slot+'"')||joined.includes('`'+slot+'`'),'missing slot '+slot);
for(const [name,patterns]of Object.entries({
 'dsh-client-ui-conversation':[/useInput\(\s*\(?s\)?\s*=>\s*s\s*\)/,/draftRev/,/captureInsertion/,/insertAsyncText/,/data-composer-input/,/data-conversation-region/,/data-conversation-content/,/--dsh-chat-content-width/,/--dsh-composer-side-clearance/],
 'dsh-client-ui-workspace':[/hooks:\s*\{\s*workspaces:\s*workspaces\.list\s*\}/,/\.items/,/sessionIds\.includes\(sessionId\)/],
 'dsh-client-ui-session':[/hooks:\s*\[["`]session["`]\]/,/props:\s*\[["`]sessionId["`]\]/],
 'dsh-client-ui-renderer':[/"data-slot":\s*slotKey/],
 'dsh-client-shortcuts':[/register\(command\)/,/command\.resolve\(context\)/],
 'dsh-client-ui-theme':[/overrideTokens/]
}))for(const pattern of patterns)assert.ok(pattern.test(code[name]),name+' contract missing: '+pattern);
const css=await readFile(new URL('../src/client/styles/host-adapter.css',import.meta.url),'utf8');
const fragments=[...css.matchAll(/\[class\*="([^"]+)"\]/g)].map(x=>x[1]);for(const fragment of new Set(fragments))assert.ok(joined.includes(fragment),'host class fragment absent: '+fragment);
for(const file of await readdir(new URL('../src/client/styles/',import.meta.url))){if(!file.endsWith('.css')||file==='host-adapter.css')continue;assert.ok(!(await readFile(new URL('../src/client/styles/'+file,import.meta.url),'utf8')).includes('[class*='),'host class adaptation escaped its owner: '+file)}
console.log('ok — installed DSH '+info.version+': '+SLOTS.length+' slots, slot outlet, workspace membership, input revision, shortcuts, theme tokens, composer layout variables and '+new Set(fragments).size+' host class fragments');
