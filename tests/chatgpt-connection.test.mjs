import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('connected account controls expose sign-in, consent and revocation',()=>{const html=read('chatgpt-connect.html'),js=read('chatgpt-connect.mjs');for(const id of ['signin','consent','agree','approve','manage','revoke','identity'])assert.ok(html.includes('id="'+id+'"'));assert.ok(js.includes("location.origin!=='https://sitecommand.net'"));assert.ok(js.includes("consent:true"));assert.ok(js.includes("action:'revoke'"));assert.ok(html.includes('no-referrer'));});
test('dashboard links to connector and privacy discloses data sharing',()=>{assert.ok(read('platform.html').includes('href="chatgpt-connect.html"'));assert.ok(read('privacy.html').includes('encrypted Firebase session credential'));});
test('business hub uses transaction and stale-write conflict protection',()=>{const js=read('business-hub.mjs');assert.ok(js.includes('runTransaction(db'));assert.ok(js.includes('canonical(latest)!==expected'));});
