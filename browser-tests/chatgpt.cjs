const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 try{for(const width of [1440,768,390,320]){
  const context=await browser.newContext({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500});let active=true,approved=false;
  const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await context.route('https://www.gstatic.com/firebasejs/**',async route=>{
   const app=route.request().url().endsWith('firebase-app.js');
   await route.fulfill({contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'},body:app?'export const initializeApp=x=>x;':`
   const user={uid:'tenantA',email:'demo@example.com',emailVerified:true,refreshToken:'fake-firebase-refresh',getIdToken:async()=>'fake-id-token'};
   const auth={currentUser:location.search?null:user};let notify;
   export const getAuth=()=>auth;
   export const onAuthStateChanged=(a,fn)=>{notify=fn;queueMicrotask(()=>fn(a.currentUser));return ()=>{}};
   export const signInWithEmailAndPassword=async a=>{a.currentUser=user;notify(user)};
   export const signOut=async a=>{a.currentUser=null;notify(null)};
   `});
  });
  await context.route('https://sitecommand.net/**',async route=>{
   const u=new URL(route.request().url());
   if(u.pathname==='/api/chatgpt-connections'){
    assert.equal(route.request().headers().authorization,'Bearer fake-id-token');
    if(route.request().method()==='GET')return route.fulfill({json:{connections:active?[{id:'active'}]:[]}});
    const b=route.request().postDataJSON();if(b.action==='authorize'){assert.equal(b.consent,true);assert.equal(b.firebaseRefresh,'fake-firebase-refresh');approved=true;return route.fulfill({json:{redirect:'https://sitecommand.net/mock-callback'}})}
    if(b.action==='revoke'){active=false;return route.fulfill({json:{revoked:true}})}
    return route.fulfill({status:400,json:{error:'invalid'}});
   }
   if(u.pathname==='/mock-callback')return route.fulfill({contentType:'text/html',body:'<h1>Connected</h1>'});
   if(!['/chatgpt-connect.html','/chatgpt-connect.mjs'].includes(u.pathname))return route.fulfill({status:404,body:'Not found'});
   return route.fulfill({contentType:u.pathname.endsWith('.mjs')?'application/javascript':'text/html',body:fs.readFileSync(path.resolve(__dirname,'..',u.pathname.slice(1)))});
  });
  await p.goto('https://sitecommand.net/chatgpt-connect.html?client_id=test&scope=business.read+business.draft');
  await p.locator('#signin').waitFor();await p.locator('[name=email]').fill('demo@example.com');await p.locator('[name=password]').fill('synthetic-password');await p.locator('#signin button').click();
  await p.locator('#consent').waitFor();assert.ok(await p.locator('#approve').isDisabled());assert.ok(await p.locator('#write-scope').isVisible());assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Consent overflow');
  await p.locator('#agree').check();await p.locator('#approve').click();await p.waitForURL('**/mock-callback');assert.ok(approved);
  await p.goto('https://sitecommand.net/chatgpt-connect.html');await p.getByText('1 active connection(s).',{exact:true}).waitFor();p.once('dialog',d=>d.accept());await p.locator('#revoke').click();await p.getByText('No active ChatGPT connections.',{exact:true}).waitFor();assert.ok(await p.locator('#revoke').isDisabled());assert.deepEqual(errors,[]);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Manage overflow');
  console.log('PASS '+width+'px: simulated sign-in, consent, connection and revocation, no overflow or JS errors');await context.close();
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
