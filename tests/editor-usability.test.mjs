import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const editor=readFileSync(new URL('../siteeditor.html',import.meta.url),'utf8');
const templates=readFileSync(new URL('../sitecommand-templates.js',import.meta.url),'utf8');
test('public image link loads before adding to gallery and does not replace existing upload',()=>{
 const field={value:'https://example.com/photo.jpg'},status={textContent:''},images=[],photos=['https://example.com/upload.jpg'];
 const context={window:{},document:{getElementById:id=>id==='photoUrl0'?field:status},projectPhotos:photos,Image:class{constructor(){images.push(this)}},setTimeout:fn=>fn(),clearTimeout(){},isValidMediaUrl:u=>u.startsWith('https://'),rememberMedia(){},renderPhotoGrid(){},updatePreview(){},scheduleSave(){}};
 vm.runInNewContext(editor.slice(editor.indexOf('const photoUrlTimers'),editor.indexOf('function isValidMediaUrl')),context);
 context.window.updatePhotoUrl(0);assert.equal(photos.length,1);images[0].onload();assert.equal(photos[1],field.value);
 field.value='https://example.com/page';context.window.updatePhotoUrl(0);images[1].onerror();assert.equal(photos.length,2);assert.match(status.textContent,/Could not load image/);
});
test('service cards address the corresponding editable service row and have a close action',()=>{
 assert.match(templates,/serviceIndex:i/);assert.match(editor,/sc-service-name-.*event\.detail\.serviceIndex/);assert.match(editor,/Done \/ Close/);
});
test('preview supplies an explicit return action even without a published site',()=>{
 assert.match(editor,/id="sc-back-to-edit"/);assert.match(templates,/window\.scReturnToEdit=\(\)=>setPreviewMode\(true\)/);assert.match(templates,/editing\|\|!liveSiteUrl/);
});
