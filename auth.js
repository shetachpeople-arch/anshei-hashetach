// כניסה עם Google לכל האתר: כפתור "כניסה" בראש הדף, אזור אישי, ושמירת הכניסה בדפדפן.
// האסימון נבדק בצד השרת (בסקריפט של גוגל) בכל פעולה שדורשת כניסה.
(function(){
var CLIENT_ID='120010681947-64m25tubblcmr7kc3g5kbtbmiq8r2spl.apps.googleusercontent.com';
window.API_URL='https://script.google.com/macros/s/AKfycbzNcqeK4F5dBzrlxob9coQaGiE4Ac9bsMq9M2d0bl1pTDBPDb-iSyz6UNFonVtOekpqHQ/exec';
var KEY='gAuth', listeners=[], waiting=[], ready=false;

function read(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}}
function gAuth(){var a=read();return a&&a.exp*1000>Date.now()+60000?a:null}
function gSet(a){try{a?localStorage.setItem(KEY,JSON.stringify(a)):localStorage.removeItem(KEY)}catch(e){} paint(); membersGate(); listeners.forEach(function(f){try{f(gAuth())}catch(e){}})}
function payload(t){try{var p=t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(decodeURIComponent(escape(atob(p))))}catch(e){return {}}}
function onCredential(r){var p=payload(r.credential);
  gSet({t:r.credential,email:String(p.email||'').toLowerCase(),name:p.name||'',first:p.given_name||p.name||'',pic:p.picture||'',exp:p.exp});
  var d=document.getElementById('authDlg'); if(d&&d.open)d.close();
  hello(false); if(window.track)track('login');
  upgrade(true);
}
// כניסה ארוכה: מחליף את כניסת Google (תקפה שעה) בכניסה של האתר ל-90 יום, ומחדש אותה כשנשאר פחות מחודש
var upgrading=false;
function upgrade(force){
  var a=gAuth(); if(!a||upgrading||!window.API_URL)return;
  var isLong=String(a.t).indexOf('s1.')===0;
  if(isLong&&!force&&a.exp*1000-Date.now()>30*864e5)return;
  if(isLong&&!force){var day=new Date().toISOString().slice(0,10);try{if(localStorage.getItem('gRenew')===day)return;localStorage.setItem('gRenew',day)}catch(e){}}
  upgrading=true;
  fetch(window.API_URL,{method:'POST',body:JSON.stringify({action:'session',idToken:a.t})}).then(function(r){return r.json()}).then(function(j){
    upgrading=false; if(!j||!j.ok||!j.t)return;
    var cur=read(); if(!cur||cur.email!==a.email)return;
    try{localStorage.setItem(KEY,JSON.stringify(Object.assign({},cur,{t:j.t,exp:j.exp})))}catch(e){}
  }).catch(function(){upgrading=false});
}
function load(cb){
  if(ready){cb();return} waiting.push(cb); if(waiting.length>1)return;
  var s=document.createElement('script'); s.src='https://accounts.google.com/gsi/client'; s.async=true;
  s.onload=function(){google.accounts.id.initialize({client_id:CLIENT_ID,callback:onCredential,auto_select:true,cancel_on_tap_outside:true,use_fedcm_for_prompt:true});
    ready=true; var w=waiting; waiting=[]; w.forEach(function(f){f()})};
  document.head.appendChild(s);
}
function button(el,opts){load(function(){el.textContent='';google.accounts.id.renderButton(el,Object.assign({theme:'outline',size:'large',text:'signin_with',shape:'pill',locale:'he'},opts||{}))})}
function signOut(){gSet(null);try{localStorage.setItem('gWas','0')}catch(e){} try{google.accounts.id.disableAutoSelect()}catch(e){}}
// מבקש כניסה: חלון קטן עם כפתור גוגל. reason מוסבר למשתמש
function require(reason){
  if(gAuth())return Promise.resolve(gAuth());
  return new Promise(function(res){
    var d=dlg(); d.querySelector('.ar').textContent=reason||'התחברו עם חשבון Google כדי להמשיך.';
    var once=function(a){if(a){off(once);res(a)}}; on(once);
    d.showModal(); button(d.querySelector('.ab'));
  });
}
function on(f){listeners.push(f)}
function off(f){listeners=listeners.filter(function(x){return x!==f})}
function dlg(){
  var d=document.getElementById('authDlg'); if(d)return d;
  d=document.createElement('dialog'); d.id='authDlg'; d.className='authdlg'; d.setAttribute('aria-labelledby','authH');
  d.innerHTML='<div class="ah"><b id="authH">כניסה לאנשי השטח</b><button type="button" class="ax" aria-label="סגירה">✕</button></div>'+
    '<div class="abody"><p class="ar"></p><div class="ab"></div><p class="an">אנחנו מקבלים מגוגל רק את השם והמייל שלכם, ולא שומרים סיסמאות.</p></div>';
  document.body.appendChild(d);
  d.querySelector('.ax').onclick=function(){d.close()};
  d.addEventListener('click',function(e){if(e.target===d)d.close()});
  return d;
}
// כפתור בראש הדף
var chip;
function paint(){
  if(!chip)return; var a=gAuth();
  if(a){chip.innerHTML='';var i=document.createElement('span');i.className='av';
    if(a.pic){var im=document.createElement('img');im.src=a.pic;im.alt='';im.referrerPolicy='no-referrer';i.appendChild(im)}else i.textContent=(a.first||a.email||'?').charAt(0);
    chip.appendChild(i); var t=document.createElement('span');t.className='at';t.textContent=a.first||'האזור שלי';chip.appendChild(t);
    chip.setAttribute('aria-label','האזור האישי של '+(a.name||a.email));}
  else{chip.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg><span class="at">כניסה</span>';
    chip.setAttribute('aria-label','כניסה עם Google');}
}
function mountChip(){
  var row=document.querySelector('header>div'); if(!row||document.getElementById('acctChip'))return;
  chip=document.createElement('button'); chip.type='button'; chip.id='acctChip'; chip.className='acct';
  chip.onclick=function(){ if(gAuth()) location.href='account.html'; else require('התחברו כדי לפרסם מודעות, להירשם לטיולים ולראות את האזור האישי שלכם.'); };
  var tg=row.querySelector('.searchtg'); if(tg)tg.insertAdjacentElement('afterend',chip); else row.appendChild(chip);
  paint();
}

// תוכן לחברים בלבד: אלמנט עם data-members מוסתר עד הכניסה, ובמקומו כרטיס כניסה
function membersGate(){
  [].forEach.call(document.querySelectorAll('[data-members]'),function(el){
    var g=el.previousElementSibling&&el.previousElementSibling.classList.contains('mgate')?el.previousElementSibling:null;
    if(!g){g=document.createElement('div');g.className='reggate locked mgate';el.parentNode.insertBefore(g,el)}
    if(gAuth()){el.hidden=false;g.hidden=true;return}
    el.hidden=true;g.hidden=false;
    if(!g.firstChild){g.innerHTML='<div class="lk" aria-hidden="true"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div><h2>התחברו כדי להמשיך</h2><p></p><div class="gb"></div><p class="sm">אין לכם חשבון Google? אפשר ליצור חשבון חינם גם עם המייל הקיים שלכם, גם באייפון.</p>';
      g.querySelector('p').textContent=el.getAttribute('data-members')||'התוכן הזה פתוח לחברים שמתחברים עם חשבון Google.';button(g.querySelector('.gb'),{text:'continue_with'})}
  });
}
// רישום משתמש וביקור (פעם ביום לכל דפדפן), בשביל הסטטיסטיקות של המנהל
function hello(force){
  var a=gAuth(); if(!a)return;
  var day=new Date().toISOString().slice(0,10), k='hello:'+a.email;
  try{if(!force&&localStorage.getItem(k)===day)return;localStorage.setItem(k,day)}catch(e){}
  fetch(window.API_URL,{method:'POST',body:JSON.stringify({action:'hello',idToken:a.t,name:a.name||'',page:location.pathname.split('/').pop()||'index.html'})}).catch(function(){});
}
window.AUTH={get:gAuth,require:require,button:button,signOut:signOut,on:on,off:off,load:load};
window.gAuth=gAuth; window.gSet=gSet; window.gButton=button;
function start(){
  mountChip(); setTimeout(mountChip,300); // אחרי שכפתור החיפוש נוסף
  membersGate(); hello(false); upgrade(false);
  // מי שכבר נכנס בעבר: חידוש שקט של הכניסה כשהיא פגה
  var a=read(); if(a&&!gAuth()) load(function(){try{google.accounts.id.prompt()}catch(e){}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start); else start();
})();
