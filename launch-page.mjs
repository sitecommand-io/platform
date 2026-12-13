import {launchTasks,statusText} from './launch-guide.mjs';
import {businessType,BUSINESS_TYPES,isBusinessType} from './business-types.mjs';
const root=document.getElementById('launch-root'),params=new URLSearchParams(location.search),demo=params.has('demo');
const make=(tag,txt,cls)=>{const x=document.createElement(tag);if(txt)x.textContent=txt;if(cls)x.className=cls;return x};
function render(profile,workspace){
 const tasks=launchTasks(profile,workspace),done=tasks.filter(x=>x.state==='done').length,t=businessType(profile.businessType);
 root.replaceChildren();const intro=make('section','','intro');intro.append(make('div',demo?'Interactive demo · no account needed':t.label),make('h1','Let’s get '+(profile.companyName||'your business')+' ready'),make('p','Start with the basics, then build your website and review the tools for your business. You can return here anytime.'));
 const progress=make('div','','progress'),bar=make('span');bar.style.width=100*done/tasks.length+'%';progress.append(bar);intro.append(progress,make('div',done+' of '+tasks.length+' setup items verified. Review and connection steps are not counted as complete.'));root.append(intro);
 if(demo){const select=make('select','','demo-picker');select.setAttribute('aria-label','Try a business type');for(const b of BUSINESS_TYPES){const o=make('option',b.label);o.value=b.id;o.selected=b.id===t.id;select.append(o)}select.onchange=()=>render({businessType:select.value,companyName:'Your business'},null);root.append(select)}
 root.append(make('h2','Your setup checklist'));
 tasks.forEach((x,i)=>{const row=make('article','','task'),content=make('div');content.append(make('h3',x.title),make('p',x.description),make('span',statusText[x.state],'state '+x.state));const a=make('a',x.state==='done'?'Review':'Open step','action');a.href=demo?(x.href.startsWith('universal-studio.html')?'universal-studio.html?demo=1&type='+encodeURIComponent(t.id)+'&tab='+encodeURIComponent(new URL(x.href,location.href).searchParams.get('tab')||'Editor'):x.href):x.href;row.append(make('span',x.state==='done'?'✓':String(i+1),'number'),content,a);root.append(row)});
 root.append(make('p','This guide does not publish your website or activate paid integrations. Review pending connections before going live.','note'));
}
async function init(){if(demo){render({businessType:isBusinessType(params.get('type'))?params.get('type'):'online-store',companyName:'Your business'},null);return}try{
 const {initializeApp}=await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js'),{getAuth,onAuthStateChanged}=await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js'),{getFirestore,doc,getDoc}=await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
 const app=initializeApp({apiKey:'AIzaSyBZbHlYkqVrpkB4U0tPWcg60maRWCmOg-8',authDomain:'sitecommand-saas.firebaseapp.com',projectId:'sitecommand-saas'}),auth=getAuth(app),db=getFirestore(app),user=await new Promise(resolve=>{const off=onAuthStateChanged(auth,u=>{off();resolve(u)})});
 if(!user)throw Error('Sign in to open your actual checklist.');
 const profile=(await getDoc(doc(db,'contractors',user.uid))).data()||{};let workspace=null;
 try{const response=await fetch('https://sitecommand.net/api/commerce?action=read',{headers:{Authorization:'Bearer '+await user.getIdToken()}});if(response.ok)workspace=(await response.json()).workspace}catch{}
 if(!workspace)try{workspace=(await getDoc(doc(db,'contractors',user.uid,'universalStudio','workspace'))).data()?.workspace}catch{}
 render(profile,workspace);
 }catch(err){root.replaceChildren(make('h1','Setup guide unavailable'),make('p',err.message));const a=make('a','Return to dashboard');a.href='platform.html';root.append(a)}}
 init();
