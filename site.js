(function(){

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
  w.innerHTML='<div class="ib" role="dialog" aria-modal="true" aria-label="הוספה למסך הבית"><img src="images/logo-round-128.png" alt="" width="72" height="72"><h2>אנשי השטח במסך הבית</h2>'+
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
  bar.innerHTML='<img src="images/logo-round-128.png" alt="" width="38" height="38"><span><b>אנשי השטח באפליקציה</b><small>הוסיפו למסך הבית ופתחו כמו אפליקציה</small></span><button type="button" class="go">הוספה</button><button type="button" class="x" aria-label="סגירה">✕</button>';
  hd.parentNode.insertBefore(bar,hd);
  bar.querySelector('.go').onclick=doInstall;
  bar.querySelector('.x').onclick=function(){bar.remove();try{localStorage.setItem('instbarHide',Date.now())}catch(e){}};
})();
foot.appendChild(b);

})();
