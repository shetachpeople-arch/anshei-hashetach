(function(){
var wa=document.createElement('a');
wa.href='https://wa.me/972555707434?text='+encodeURIComponent('שלום, אני מגיע/ה מאתר אנשי השטח');
wa.target='_blank'; wa.rel='noopener'; wa.className='wafloat'; wa.setAttribute('aria-label','שליחת הודעה בוואטסאפ');
wa.innerHTML='<svg viewBox="0 0 24 24" width="30" height="30" fill="#fff" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24s8.24 3.7 8.24 8.24-3.7 8.24-8.24 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.57c.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.16-.48-.29z"/></svg>';
document.body.appendChild(wa);

var foot=document.querySelector('footer>div'); if(!foot) return;
var sh=document.createElement('a'); sh.className='sharebtn'; sh.textContent='שתפו את הדף בוואטסאפ'; sh.target='_blank'; sh.rel='noopener';
sh.href='https://wa.me/?text='+encodeURIComponent(document.title+'\n'+location.href.split('#')[0]);
sh.onclick=function(e){if(navigator.share){e.preventDefault();navigator.share({title:document.title,url:location.href.split('#')[0]}).catch(function(){})}};
foot.appendChild(sh);
if(window.matchMedia&&matchMedia('(display-mode: standalone)').matches) return;
var deferred=null; window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e});
var b=document.createElement('button'); b.type='button'; b.className='installbtn'; b.textContent='הוספת האתר למסך הבית';
var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function howTo(){
  var w=document.createElement('div'); w.className='instdlg';
  w.innerHTML='<div class="ib" role="dialog" aria-modal="true" aria-label="הוספה למסך הבית"><img src="images/icon-192.png" alt="" width="64" height="64"><h2>אנשי השטח במסך הבית</h2>'+
    (ios?'<ol><li>לוחצים על כפתור השיתוף <b>⬆️</b> בתחתית הדפדפן</li><li>גוללים ובוחרים <b>"הוספה למסך הבית"</b></li><li>לוחצים <b>"הוסף"</b></li></ol>'
        :'<ol><li>לוחצים על <b>⋮</b> (שלוש הנקודות) בפינת הדפדפן</li><li>בוחרים <b>"הוספה למסך הבית"</b> או <b>"התקנת אפליקציה"</b></li><li>מאשרים</li></ol>')+
    '<button type="button">הבנתי</button></div>';
  document.body.appendChild(w); w.onclick=function(e){if(e.target===w||e.target.tagName==='BUTTON')w.remove()};
}
function doInstall(){
  if(window.track) track('install_click');
  if(deferred){deferred.prompt();deferred.userChoice.then(function(c){if(c.outcome==='accepted'){var t=document.getElementById('instbar');if(t)t.remove()}}).catch(function(){});return}
  howTo();
}
b.onclick=doInstall;
// פס עליון: הוספה למסך הבית (בטלפון, עד שסוגרים אותו)
(function(){
  var hidden=0; try{hidden=+localStorage.getItem('instbarHide')||0}catch(e){}
  if(Date.now()-hidden<14*864e5) return;
  if(!(window.matchMedia&&matchMedia('(max-width: 900px)').matches)) return;
  var hd=document.querySelector('header'); if(!hd) return;
  var bar=document.createElement('div'); bar.id='instbar';
  bar.innerHTML='<img src="images/icon-192.png" alt="" width="36" height="36"><span><b>אנשי השטח באפליקציה</b><small>הוסיפו למסך הבית ופתחו כמו אפליקציה</small></span><button type="button" class="go">הוספה</button><button type="button" class="x" aria-label="סגירה">✕</button>';
  hd.parentNode.insertBefore(bar,hd);
  bar.querySelector('.go').onclick=doInstall;
  bar.querySelector('.x').onclick=function(){bar.remove();try{localStorage.setItem('instbarHide',Date.now())}catch(e){}};
})();
foot.appendChild(b);
var hero=document.querySelector('#top>div>div');
if(hero){var hb=document.createElement('button'); hb.type='button'; hb.className='homeinstall'; hb.onclick=b.onclick;
  hb.innerHTML='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>הוספה למסך הבית';
  hero.appendChild(hb);}
})();
