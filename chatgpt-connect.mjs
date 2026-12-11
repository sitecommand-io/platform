import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
const $=id=>document.getElementById(id),status=s=>$('status').textContent=s;
const params=new URLSearchParams(location.search),oauth=params.has('client_id');
let user=null;
const auth=getAuth(initializeApp({apiKey:'AIzaSyBZbHlYkqVrpkB4U0tPWcg60maRWCmOg-8',authDomain:'sitecommand-saas.firebaseapp.com',projectId:'sitecommand-saas'}));
async function api(payload){
 if(!user||auth.currentUser?.uid!==user.uid)throw Error('Sign in again.');
 if(location.origin!=='https://sitecommand.net')throw Error('Open this page at https://sitecommand.net/chatgpt-connect.html to connect.');
 const headers={Authorization:'Bearer '+await user.getIdToken(true),'Content-Type':'application/json'};
 const r=await fetch('/api/chatgpt-connections',{method:payload?'POST':'GET',headers,...(payload?{body:JSON.stringify(payload)}:{})});
 if(!r.ok)throw Error(r.status===503?'Connector activation is pending. No account has been connected.':r.status===403?'Access denied. Verify that your SiteCommand subscription is active and your email is verified.':'Unable to complete the connection. Check your verified account and try again.');
 return r.json();
}
async function load(){try{const r=await api();$('connections').textContent=r.connections.length?r.connections.length+' active connection(s).':'No active ChatGPT connections.';$('revoke').disabled=!r.connections.length;status('Signed in.');}catch(e){$('connections').textContent='Connection status unavailable.';$('revoke').disabled=true;status(e.message);}}
onAuthStateChanged(auth,u=>{user=u;$('signin').hidden=!!u;$('account').hidden=!u;$('manage').hidden=!u||oauth;$('consent').hidden=!u||!oauth;$('agree').checked=false;$('approve').disabled=true;if(!u){status('Sign in with your existing SiteCommand account.');return;}$('identity').textContent='Signed in as '+(u.email||'SiteCommand user');if(!u.emailVerified){status('Verify your account email first, then sign in again.');return;}if(oauth){$('write-scope').hidden=!(params.get('scope')||'').split(' ').includes('business.draft');status('Review the requested permissions.');}else load();});
$('signin').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target);const button=e.target.querySelector('button');button.disabled=true;try{await signInWithEmailAndPassword(auth,f.get('email'),f.get('password'));e.target.reset();}catch{status('Sign-in failed. Check your email and password.');}finally{button.disabled=false;}});
$('switch').addEventListener('click',()=>signOut(auth));
$('agree').addEventListener('change',()=>{$('approve').disabled=!$('agree').checked||!user?.emailVerified;});
$('approve').addEventListener('click',async()=>{if(!$('agree').checked||!user?.emailVerified)return;$('approve').disabled=true;try{await user.getIdToken(true);const r=await api({action:'authorize',consent:true,request:params.toString(),firebaseRefresh:user.refreshToken});const url=new URL(r.redirect);if(url.protocol!=='https:')throw Error('Invalid return location.');location.replace(url.href);}catch(e){status(e.message);$('approve').disabled=false;}});
$('revoke').addEventListener('click',async()=>{if(!confirm('Disconnect all ChatGPT connections for this account?'))return;$('revoke').disabled=true;try{await api({action:'revoke'});await load();status('Disconnected.');}catch(e){status(e.message);$('revoke').disabled=false;}});

$('deny').addEventListener('click',async()=>{try{const r=await api({action:'deny',request:params.toString()});location.replace(r.redirect);}catch(e){status(e.message);}});
