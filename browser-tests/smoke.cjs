const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
for(const width of [1440,768,390,320]){
const context=await browser.newContext({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500});
const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
const base=process.env.BASE_URL||'http://127.0.0.1:8765';
await p.goto(base+'/universal-studio.html?demo=1');await p.locator('[data-action=addSection]').waitFor();
const rows=p.locator('[data-drag=section]');const firstId=await rows.first().locator('[data-action=section]').getAttribute('data-id');
if(width>=500){await rows.first().locator('.drag-handle').dragTo(rows.nth(1));}
else {await rows.first().scrollIntoViewIfNeeded();const start=await rows.first().locator('.drag-handle').boundingBox(),end=await rows.nth(1).boundingBox();const cdp=await context.newCDPSession(p),a={x:start.x+start.width/2,y:start.y+start.height/2},b={x:end.x+end.width/2,y:end.y+end.height/2};await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[a]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[b]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}
assert.equal(await rows.nth(1).locator('[data-action=section]').getAttribute('data-id'),firstId,'drag reorder failed at '+width);
const count=()=>p.locator('[data-drag=section]').count();const n=await count();
await p.locator('[data-field=addSection]').selectOption('slideshow');await p.locator('button[data-action=addSection]').click();assert.equal(await count(),n+1);
await p.locator('[data-field="section.title"]').fill('Test slideshow');await p.locator('[data-field="section.title"]').press('Tab');
await p.locator('[data-field="section.align"]').selectOption('center');
await p.locator('[data-field="section.spacing"]').selectOption('spacious');
await p.locator('button[data-action=duplicate]').click();assert.equal(await count(),n+2);
await p.locator('button[data-action=undo]').click();assert.equal(await count(),n+1);
await p.locator('button[data-action=redo]').click();assert.equal(await count(),n+2);
await p.locator('button[data-action=hide]').click();
await p.locator('button[data-action=device][data-id=Mobile]').click();
await p.locator('#save').click();await p.reload();await p.locator('[data-action=addSection]').waitFor();assert.equal(await count(),n+2);
for(const tab of ['Products','Orders','Customers','Analytics','Suppliers','Channels','Settings','Editor'])await p.locator('button[data-action=tab][data-id="'+tab+'"]').click();
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Studio overflow at '+width);
await p.goto(base+'/business-hub.html?demo=1');await p.locator('#nav button').first().waitFor();
await p.locator('[data-action=recommend][data-id=marketing]').click();
await p.locator('[data-action=recommendDraft][data-id=marketing]').click();
await p.locator('[data-action=campaignDraft]').click();
await p.getByText('New campaign',{exact:true}).waitFor();
const tabs=await p.locator('#nav button').count();for(let i=0;i<tabs;i++)await p.locator('#nav button').nth(i).click();
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Hub overflow at '+width);
assert.deepEqual(errors,[]);console.log('PASS '+width+'px: editor edits, undo/redo, persistence, eight studio tabs, '+tabs+' hub tabs, no overflow or JS errors');
await context.close();
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
