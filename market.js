// לוח מכירות – אנשי השטח
// המודעות נשמרות בגיליון גוגל דרך אותו סקריפט של ההרשמה לטיולים.
// מודעה מוצגת רק אחרי שמנהל משנה את הסטטוס שלה ל"מאושר".
(function(){
var API='https://script.google.com/macros/s/AKfycbzNcqeK4F5dBzrlxob9coQaGiE4Ac9bsMq9M2d0bl1pTDBPDb-iSyz6UNFonVtOekpqHQ/exec';
var GOOGLE_CLIENT_ID=true; // הכניסה מנוהלת ב-auth.js
var BRANDS=window.MKT_BRANDS||{}, BLABEL=window.MKT_BLABEL||{};
var CAT={utv:{n:'רכב שטח',b:'SBS'},atv:{n:'טרקטורון',b:'טרקטורון'},moto:{n:'אופנוע שטח',b:'אופנוע'},trl:{n:'נגררים'},acc:{n:'אביזרים'}};
var AREAS=['צפון','חיפה והעמקים','מרכז','שפלה','ירושלים והסביבה','דרום','ערבה ואילת'];
var NOW=new Date().getFullYear()+1;
var DATA=[], LOADED=false, FAILED=false;
var S={c:'',q:'',brand:'',area:'',pMin:'',pMax:'',yMin:'',sort:'new',view:'list'};
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function nis(n){return Number(n).toLocaleString('he-IL')+' ₪'}
function ago(d){return d===0?'היום':d===1?'אתמול':d<7?'לפני '+d+' ימים':d<14?'לפני שבוע':'לפני '+Math.floor(d/7)+' שבועות'}
function mil(x){if(!x.mil||!x.mil.v)return '';return Number(x.mil.v).toLocaleString('he-IL')+(x.mil.u==='h'?' שעות מנוע':' ק"מ')}
function title(x){return (x.brand?x.brand+' ':'')+x.title}
function toast(t){var e=$('toast'),host=document.querySelector('#mkt dialog[open]')||$('mkt');if(e.parentNode!==host)host.appendChild(e);e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on')},3000)}
function opt(sel,list,first,labels){sel.textContent='';if(first!=null){var o=document.createElement('option');o.value='';o.textContent=first;sel.appendChild(o)}
  list.forEach(function(v){var e=document.createElement('option');e.value=v;e.textContent=(labels&&labels[v])||v;sel.appendChild(e)})}
function press(group,btn){[].forEach.call(group.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(b===btn))})}
var NOIMG='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#E4E8DE"/></svg>');

/* ---------- load ---------- */
function load(){
  fetch(API+'?action=listings&_='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
    if(!j||!j.ok) throw new Error(j&&j.error||'bad');
    DATA=(j.items||[]).map(function(x){x.img=(x.imgs&&x.imgs[0])||NOIMG;return x}); LOADED=true; render();
    var sh=location.hash.match(/^#ad=([\w-]+)$/); if(sh){history.replaceState(null,'',location.pathname);var ad=DATA.filter(function(o){return o.id===sh[1]})[0];if(ad)showItem(ad);else toast('המודעה כבר לא זמינה')}
  }).catch(function(){FAILED=true; render()});
}

/* ---------- board ---------- */
function filtered(){
  var q=S.q.trim().toLowerCase();
  var L=DATA.filter(function(x){
    if(S.c&&x.c!==S.c)return false;
    if(S.brand&&x.brand!==S.brand)return false;
    if(S.area&&x.area!==S.area)return false;
    if(S.pMin&&x.price<+S.pMin)return false;
    if(S.pMax&&x.price>+S.pMax)return false;
    if(S.yMin&&(!x.year||x.year<+S.yMin))return false;
    if(q&&(title(x)+' '+(BLABEL[x.brand]||'')+' '+x.d+' '+(CAT[x.c]||{}).n).toLowerCase().indexOf(q)<0)return false;
    return true});
  L.sort(function(a,b){return S.sort==='low'?a.price-b.price:S.sort==='high'?b.price-a.price:S.sort==='year'?(b.year||0)-(a.year||0):a.days-b.days});
  return L;
}
function render(){
  var box=$('list'); box.className='list'+(S.view==='grid'?' grid':''); box.textContent='';
  if(!LOADED){
    $('count').textContent='';
    box.innerHTML=FAILED?'<div class="state"><b>לא הצלחנו לטעון את המודעות</b>נסו לרענן את הדף בעוד רגע.</div>':'<div class="state">טוען מודעות…</div>';
    renderPills(); return;
  }
  var L=filtered();
  $('count').textContent=L.length+(L.length===1?' מודעה':' מודעות');
  if(!DATA.length){box.innerHTML='<div class="state"><b>עדיין אין מודעות</b>רוצים למכור כלי שטח, נגרר או אביזר? היו הראשונים לפרסם.</div>';}
  else if(!L.length){box.innerHTML='<div class="empty">לא נמצאו מודעות שמתאימות לחיפוש<br><button type="button" id="clr">ניקוי הסינון</button></div>';$('clr').onclick=clearAll;}
  L.forEach(function(x){
    var specs=x.c==='acc'?[x.cond,x.area]:x.c==='trl'?[x.year,x.area]:[x.year,mil(x),x.area];
    var b=document.createElement('button'); b.type='button'; b.className='ad'; b.setAttribute('aria-label',(CAT[x.c]||{}).n+', '+title(x)+', '+nis(x.price));
    b.innerHTML='<div class="ph"><img alt="" loading="lazy" referrerpolicy="no-referrer" src="'+esc(x.img)+'">'+(x.imgs&&x.imgs.length>1?'<span class="np">'+x.imgs.length+' תמונות</span>':'')+'</div>'+
      '<div class="bd"><span class="badge '+esc(x.c)+'">'+esc((CAT[x.c]||{}).n)+'</span><span class="tt">'+esc(title(x))+'</span>'+
      '<span class="specs">'+specs.filter(Boolean).map(function(s){return '<span>'+esc(s)+'</span>'}).join('')+'</span>'+
      '<span class="ft"><span class="price">'+nis(x.price)+'</span><span class="when">'+ago(x.days)+'</span></span></div>';
    b.onclick=function(){showItem(x)}; box.appendChild(b);
  });
  renderPills();
}
function renderPills(){
  var P=$('pills'); P.textContent=''; var n=0;
  function add(lbl,val,clear){n++;var p=document.createElement('button');p.type='button';p.className='pill';p.innerHTML='<b>'+esc(lbl)+':</b> '+esc(val)+' ✕';p.setAttribute('aria-label','הסרת סינון '+lbl);p.onclick=function(){clear();syncF();render()};P.appendChild(p)}
  if(S.brand)add('יצרן',S.brand,function(){S.brand=''});
  if(S.area)add('אזור',S.area,function(){S.area=''});
  if(S.pMin||S.pMax)add('מחיר',(S.pMin?nis(S.pMin):'0')+' – '+(S.pMax?nis(S.pMax):'ללא'),function(){S.pMin=S.pMax=''});
  if(S.yMin)add('שנה','מ-'+S.yMin,function(){S.yMin=''});
  var f=$('fn'); f.textContent=n; f.classList.toggle('on',n>0);
}
function clearAll(){S.c='';S.q='';S.brand=S.area=S.pMin=S.pMax=S.yMin='';$('q').value='';press($('cats'),$('cats').querySelector('[data-c=""]'));syncF();render()}
[].forEach.call($('cats').querySelectorAll('.cat'),function(b){b.onclick=function(){press($('cats'),b);S.c=b.dataset.c;if(S.brand&&!DATA.some(function(x){return x.brand===S.brand&&(!S.c||x.c===S.c)}))S.brand='';render()}});
$('q').oninput=function(){S.q=this.value;render()};
$('sort').onchange=function(){S.sort=this.value;render()};
[].forEach.call(document.querySelectorAll('.views button'),function(b){b.onclick=function(){press(b.parentNode,b);S.view=b.dataset.v;try{localStorage.setItem('mview',S.view)}catch(e){}render()}});
try{var mv=localStorage.getItem('mview');if(mv==='grid'||mv==='list'){S.view=mv;press(document.querySelector('.views'),document.querySelector('.views [data-v="'+mv+'"]'))}}catch(e){}

/* ---------- filters ---------- */
var ys=[];for(var y=NOW;y>=1995;y--)ys.push(String(y));
function syncF(){
  var brands={};DATA.forEach(function(x){if(x.brand&&(!S.c||x.c===S.c))brands[x.brand]=1});
  opt($('fBrandF'),Object.keys(brands).sort(),'כל היצרנים',BLABEL); $('fBrandF').value=S.brand;
  $('fAreaF').value=S.area; $('pMin').value=S.pMin; $('pMax').value=S.pMax; $('yMin').value=S.yMin;
}
opt($('fAreaF'),AREAS,'כל הארץ'); opt($('yMin'),ys,'כל השנים');
$('openF').onclick=function(){syncF();$('fDlg').showModal()};
$('fReset').onclick=function(){S.brand=S.area=S.pMin=S.pMax=S.yMin='';syncF();render()};
$('fApply').onclick=function(){S.brand=$('fBrandF').value;S.area=$('fAreaF').value;S.pMin=$('pMin').value.replace(/\D/g,'');S.pMax=$('pMax').value.replace(/\D/g,'');S.yMin=$('yMin').value;$('fDlg').close();render()};

/* ---------- detail ---------- */
function wa(x){var p=String(x.phone||'').replace(/\D/g,''); if(p.charAt(0)==='0')p='972'+p.slice(1);
  return 'https://wa.me/'+p+'?text='+encodeURIComponent('היי, ראיתי את המודעה שלך באתר אנשי השטח: '+title(x)+' ('+nis(x.price)+')')}
/* ---------- share card: תמונה ממותגת של המודעה לשיתוף בוואטסאפ ---------- */
var CARD={};
function loadImg(src){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=src})}
function fitTxt(ctx,s,w){s=String(s||'');if(ctx.measureText(s).width<=w)return s;while(s.length>1&&ctx.measureText(s+'…').width>w)s=s.slice(0,-1);return s+'…'}
function rrect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function cardFor(x){
  if(CARD[x.id])return CARD[x.id];
  var photo=fetch(API+'?action=adImg&id='+encodeURIComponent(x.id)).then(function(r){return r.json()})
    .then(function(j){return j&&j.ok&&j.b64?loadImg('data:'+(j.mime||'image/jpeg')+';base64,'+j.b64):null}).catch(function(){return null});
  var logo=loadImg('images/logo-round-128.png').catch(function(){return null});
  var fonts=(document.fonts&&document.fonts.load)?Promise.all([document.fonts.load('800 62px Heebo'),document.fonts.load('500 34px Heebo'),document.fonts.load('700 26px Heebo')]).catch(function(){}):null;
  return CARD[x.id]=Promise.all([photo,logo,fonts]).then(function(r){
    var W=1200,H=630,cv=document.createElement('canvas');cv.width=W;cv.height=H;var g=cv.getContext('2d');
    g.fillStyle='#16241A';g.fillRect(0,0,W,H);
    var p=r[0];
    if(p){var s=Math.max(W/p.width,H/p.height),dw=p.width*s,dh=p.height*s;g.drawImage(p,(W-dw)/2,(H-dh)*0.45,dw,dh)}
    var gr=g.createLinearGradient(0,H*0.4,0,H);gr.addColorStop(0,'rgba(10,18,12,0)');gr.addColorStop(0.55,'rgba(10,18,12,.72)');gr.addColorStop(1,'rgba(10,18,12,.93)');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    g.direction='rtl';g.textAlign='right';g.textBaseline='middle';
    // תגית מחיר
    g.font='800 60px Heebo, Arial, sans-serif';var pr=nis(x.price),pw=g.measureText(pr).width;
    g.fillStyle='#9F5724';rrect(g,W-48-pw-60,40,pw+60,96,48);g.fill();
    g.fillStyle='#fff';g.fillText(pr,W-78,90);
    // כותרת ופרטים
    g.font='800 62px Heebo, Arial, sans-serif';g.fillStyle='#fff';g.fillText(fitTxt(g,title(x),W-112),W-56,H-160);
    var bits=[(CAT[x.c]||{}).n,x.c==='acc'?x.cond:x.year,x.c==='acc'||x.c==='trl'?'':mil(x),x.area].filter(Boolean).join(' · ');
    g.font='500 34px Heebo, Arial, sans-serif';g.fillStyle='#E8ECE4';g.fillText(fitTxt(g,bits,W-112),W-56,H-88);
    // לוגו וכתובת
    // לוגו וכתובת בפינה העליונה, כדי לא להסתיר את הפרטים למטה
    var tg=g.createLinearGradient(0,0,0,190);tg.addColorStop(0,'rgba(10,18,12,.7)');tg.addColorStop(1,'rgba(10,18,12,0)');g.fillStyle=tg;g.fillRect(0,0,W*0.6,190);
    if(r[1])g.drawImage(r[1],40,36,104,104);
    g.textAlign='left';g.direction='ltr';
    g.font='800 30px Heebo, Arial, sans-serif';g.fillStyle='#fff';g.fillText('אנשי השטח',158,76);
    g.font='700 22px Heebo, Arial, sans-serif';g.fillStyle='#E8B574';g.fillText('anshei-hashetach.onrender.com',158,114);
    return new Promise(function(ok){cv.toBlob(function(b){ok(b?new File([b],'ad-'+x.id+'.jpg',{type:'image/jpeg'}):null)},'image/jpeg',0.88)});
  }).catch(function(){delete CARD[x.id];return null});
}
function canFiles(){try{return !!(navigator.canShare&&navigator.canShare({files:[new File([''],'a.jpg',{type:'image/jpeg'})]}))}catch(e){return false}}
function showItem(x){
  if(window.track)track('ad_view',{item_name:title(x),category:x.c});
  var cardP=canFiles()?cardFor(x):null;
  var c=x.c;
  var rows=c==='acc'?[['קטגוריה',CAT[c].n],['מצב',x.cond||'לא צוין'],['אזור',x.area],['פורסם',ago(x.days)]]
    :c==='trl'?[['קטגוריה',CAT[c].n],['שנת ייצור',x.year||'לא צוין'],['אזור',x.area],['פורסם',ago(x.days)]]
    :[['קטגוריה',(CAT[c]||{}).n],['יצרן',BLABEL[x.brand]||x.brand||'—'],['דגם',x.title],['שנת ייצור',x.year||'לא צוין'],[x.mil&&x.mil.u==='h'?'שעות מנוע':'קילומטראז\'',mil(x)||'לא צוין'],['אזור',x.area]];
  var imgs=(x.imgs&&x.imgs.length)?x.imgs:[x.img];
  var tip=c==='acc'?'לא מעבירים כסף לפני שראיתם את המוצר ובדקתם שהוא תקין.':c==='trl'?'לא מעבירים כסף לפני שראיתם את הנגרר ובדקתם את הרישוי שלו.':'לא מעבירים כסף לפני שראיתם את הכלי ובדקתם מסמכים.';
  $('dB').innerHTML=(imgs.length>1?'<div class="gal2">'+imgs.map(function(u){return '<img alt="" referrerpolicy="no-referrer" src="'+esc(u)+'">'}).join('')+'</div><div class="gnote">החליקו לעוד תמונות</div>'
      :'<img class="dimg" alt="'+esc(title(x))+'" referrerpolicy="no-referrer" src="'+esc(imgs[0])+'">')+
    '<div class="dtop"><span class="dprice">'+nis(x.price)+'</span><span class="badge '+esc(c)+'">'+esc((CAT[c]||{}).n)+'</span></div>'+
    '<h2 class="dt" id="dT">'+esc(title(x))+'</h2>'+
    '<div class="sg">'+rows.map(function(r){return '<div><small>'+esc(r[0])+'</small><strong>'+esc(r[1])+'</strong></div>'}).join('')+'</div>'+
    (x.d?'<p class="desc">'+esc(x.d)+'</p>':'')+
    '<p class="tip">טיפ: '+tip+'</p>';
  $('dWa').onclick=function(){window.open(wa(x),'_blank','noopener')};
  $('dShare').onclick=function(){
    var url=location.origin+location.pathname+'#ad='+x.id, txt=title(x)+' · '+nis(x.price)+' – בלוח המכירות של אנשי השטח';
    function linkShare(){
      if(navigator.share){navigator.share({title:title(x),text:txt,url:url}).catch(function(){});return}
      window.open('https://wa.me/?text='+encodeURIComponent(txt+'\n'+url),'_blank','noopener');
    }
    if(!cardP){linkShare();return}
    var btn=this; btn.disabled=true; toast('מכינים תמונה לשיתוף…');
    // מחכים לתמונה עד 3 שניות (אחרת הדפדפן כבר לא מאשר לפתוח שיתוף)
    Promise.race([cardP,new Promise(function(ok){setTimeout(function(){ok(null)},3000)})]).then(function(f){
      btn.disabled=false; $('toast').classList.remove('on');
      if(!f||!navigator.canShare({files:[f]})){linkShare();return}
      navigator.share({files:[f],text:txt+'\n'+url}).catch(function(e){if(e&&e.name!=='AbortError')linkShare()});
    });
  };
  var my=myGet(x.id); $('dManage').hidden=!my; $('dManage').onclick=function(){$('detail').close();openMine(x.id)};
  $('detail').showModal(); $('detail').querySelector('.mb').scrollTop=0;
}
[].forEach.call(document.querySelectorAll('#mkt [data-close]'),function(b){b.onclick=function(){b.closest('dialog').close()}});
[].forEach.call(document.querySelectorAll('#mkt dialog'),function(d){d.addEventListener('click',function(e){if(e.target===d)d.close()})});


/* ---------- Google sign-in ---------- */
function syncMine(open){
  var a=gAuth(); if(!a)return Promise.resolve();
  return post({action:'mine',idToken:a.t}).then(function(j){
    (j.items||[]).forEach(function(o){if(!myGet(o.id))myAdd(o.id,o.token,o.t)});
    $('openMine').hidden=false; if(open||$('myDlg').open)openMine();
  }).catch(function(e){if(/להתחבר/.test(e.message)){gSet(null);if($('myDlg').open)openMine()}});
}
function authBar(){
  if(!GOOGLE_CLIENT_ID)return null;
  var a=gAuth(), bar=document.createElement('div'); bar.className='gbar';
  if(a){bar.innerHTML='<span>מחוברים כ-<b></b></span><button type="button">התנתקות</button>';bar.querySelector('b').textContent=a.email;
    bar.querySelector('button').onclick=function(){AUTH.signOut();openMine()}}
  else{bar.innerHTML='<p>התחברו עם Google כדי לראות ולנהל את המודעות שלכם מכל מכשיר.</p><div class="gbtn"></div>';gButton(bar.querySelector('.gbtn'))}
  return bar;
}

/* ---------- my ads (stored on this device) ---------- */
function myList(){try{return JSON.parse(localStorage.getItem('myAds')||'[]')}catch(e){return []}}
function mySave(L){try{localStorage.setItem('myAds',JSON.stringify(L))}catch(e){} $('openMine').hidden=!L.length&&!GOOGLE_CLIENT_ID}
function myAdd(id,token,t){if(!id||!token)return;var L=myList().filter(function(o){return o.id!==id});L.unshift({id:id,token:token,t:t||''});mySave(L)}
function myGet(id){return myList().filter(function(o){return o.id===id})[0]}
function manageLink(o){return location.origin+location.pathname+'#m='+o.id+'.'+o.token}
function post(d){return fetch(API,{method:'POST',body:JSON.stringify(d)}).then(function(r){return r.json()}).then(function(j){if(!j.ok)throw new Error(j.error||'server');return j})}
var STATUS={'ממתין':['ממתינה לאישור המנהל','wait'],'מאושר':['באוויר','live'],'נדחה':['לא אושרה','no'],'נמכר':['סומנה כנמכרה','']};
function openMine(focusId){
  var L=myList(), B=$('myB'); B.innerHTML=L.length?'':'<div class="state">'+(gAuth()?'אין מודעות שמשויכות לחשבון הזה.':'אין מודעות שפורסמו מהמכשיר הזה.')+'</div>';
  var ab=authBar(); if(ab)B.insertBefore(ab,B.firstChild);
  L.forEach(function(o){
    var card=document.createElement('div'); card.className='my'; card.innerHTML='<img alt=""><div><div class="t">'+esc(o.t||'המודעה שלי')+'</div><span class="s">טוען…</span></div><div class="acts"></div>';
    B.appendChild(card);
    post({action:'get',id:o.id,token:o.token}).then(function(j){
      var it=j.item, st=STATUS[it.status]||[it.status,''], exp=false; // אין כרגע הגבלת זמן למודעות
      if(exp)st=['פג תוקף (30 יום)',''];
      card.querySelector('img').src=(it.imgs&&it.imgs[0])||NOIMG; card.querySelector('.t').textContent=title(it)+' · '+nis(it.price);
      var s=card.querySelector('.s'); s.textContent=st[0]; s.className='s '+st[1];
      var A=card.querySelector('.acts');
      function b(lbl,cls,fn){var x=document.createElement('button');x.type='button';x.textContent=lbl;if(cls)x.className=cls;x.onclick=fn;A.appendChild(x);return x}
      if(it.status!=='נמכר') b('עריכה','',function(){$('myDlg').close();openForm(it,o)});
      if(it.status==='מאושר') b('נמכר!','',function(){var me=this;me.disabled=true;post({action:'sold',id:o.id,token:o.token}).then(function(){DATA=DATA.filter(function(z){return z.id!==o.id});render();toast('סומנה כנמכרה. בהצלחה!');openMine()}).catch(function(e){me.disabled=false;toast('לא הצלחנו לעדכן ('+e.message+')')})});
      var del=b('מחיקה','del',function(){
        if(!del.classList.contains('sure')){del.classList.add('sure');del.textContent='בטוחים? לחצו שוב';setTimeout(function(){del.classList.remove('sure');del.textContent='מחיקה'},4000);return}
        del.disabled=true; post({action:'delete',id:o.id,token:o.token}).then(function(){mySave(myList().filter(function(z){return z.id!==o.id}));DATA=DATA.filter(function(z){return z.id!==o.id});render();toast('המודעה נמחקה');openMine()}).catch(function(e){del.disabled=false;toast('לא הצלחנו למחוק ('+e.message+')')});
      });
    }).catch(function(e){
      var m=String(e&&e.message||e), s=card.querySelector('.s'), A=card.querySelector('.acts');
      var legacy=!o.token||/missing/.test(m);
      s.textContent=legacy?'פורסמה לפני העדכון, אי אפשר לנהל אותה מכאן':/נמחקה/.test(m)?'המודעה נמחקה':/לא נמצאה/.test(m)?'המודעה לא נמצאה':/הרשאה/.test(m)?'קישור הניהול לא תקין':'שגיאה בטעינה: '+m.slice(0,60);
      s.className='s no';
      var x=document.createElement('button');x.type='button';x.textContent='הסרה מהרשימה';x.onclick=function(){mySave(myList().filter(function(z){return z.id!==o.id}));openMine()};A.appendChild(x);
      if(legacy){var h=document.createElement('p');h.className='hint';h.style.gridColumn='1/-1';h.textContent='כדי להוריד אותה, בקשו ממנהל הקבוצה. מודעות חדשות אפשר לנהל מכאן.';card.appendChild(h)}
    });
  });
  if(!$('myDlg').open)$('myDlg').showModal();
}
function copyText(t){
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('הקישור הועתק')}).catch(function(){
    var i=document.createElement('input');i.value=t;document.body.appendChild(i);i.select();try{document.execCommand('copy');toast('הקישור הועתק')}catch(e){toast(t)}i.remove()});
}
$('openMine').onclick=function(){openMine()};

/* ---------- post / edit form ---------- */
var F={c:'',u:'km',cond:'כמו חדש',pics:[],keep:[],edit:null};
var FORM_HTML=$('pf').innerHTML;
function initForm(){
  F={c:'',u:'km',cond:'כמו חדש',pics:[],keep:[],edit:null};
  $('pH').textContent='פרסום מודעה';
  opt($('fArea'),AREAS,null); opt($('fYear'),ys,'בחרו שנה'); opt($('fTYear'),ys,'לא חובה');
  [].forEach.call($('sCat').querySelectorAll('button'),function(b){b.onclick=function(){pickCat(b.dataset.c)}});
  $('fBrand').onchange=brandChanged;
  $('fModel').onchange=function(){$('vOther').hidden=this.value!=='אחר'};
  [].forEach.call($('sUnit').querySelectorAll('button'),function(b){b.onclick=function(){press($('sUnit'),b);F.u=b.dataset.u}});
  [].forEach.call($('sCond').querySelectorAll('button'),function(b){b.onclick=function(){press($('sCond'),b);F.cond=b.dataset.v}});
  $('fPrice').oninput=function(){var v=this.value.replace(/\D/g,'').slice(0,7);this.value=v?Number(v).toLocaleString('he-IL'):''};
  $('fMil').oninput=function(){var v=this.value.replace(/\D/g,'').slice(0,7);this.value=v?Number(v).toLocaleString('he-IL'):''};
  $('fPics').onchange=function(){var room=4-F.keep.length,all=F.pics.concat([].slice.call(this.files));if(all.length>room)toast('אפשר עד 4 תמונות');F.pics=all.slice(0,room);this.value='';drawPics()};
  var EMAP={fPrice:'ePrice',fPhone:'ePhone',fAgree:'eAgree',fBrand:'eBrand',fModel:'eBrand',fVOther:'eBrand',fName:'eName',fTrl:'eTrl'};
  function clr(e){var id=EMAP[e.target.id];if(id)$(id).classList.remove('on')}
  $('pf').oninput=clr; $('pf').onchange=clr; $('pf').onsubmit=submit;
  if(gAuth()){var mf=$('pf').querySelector('.mf'),h=document.createElement('div');h.className='ghint';
    h.textContent='המודעה תשויך לחשבון '+gAuth().email+' ותוכלו לנהל אותה מכל מכשיר דרך האזור האישי.';
    mf.parentNode.insertBefore(h,mf);}
}
function pickCat(c){
  F.c=c; press($('sCat'),$('sCat').querySelector('[data-c="'+c+'"]')); $('eCat').classList.remove('on');
  var veh=c!=='acc'&&c!=='trl'; $('veh').hidden=!veh; $('accs').hidden=c!=='acc'; $('trls').hidden=c!=='trl';
  if(veh){var br=BRANDS[CAT[c].b]||{}; opt($('fBrand'),Object.keys(br).concat(['אחר']),'בחרו יצרן',BLABEL); opt($('fModel'),[],'בחרו יצרן קודם'); $('fModel').disabled=true; $('vOther').hidden=true;
    F.u=c==='moto'?'h':'km'; press($('sUnit'),$('sUnit').querySelector('[data-u="'+F.u+'"]'));}
}
function brandChanged(){
  var br=(BRANDS[CAT[F.c].b]||{})[$('fBrand').value]||[];
  if($('fBrand').value==='אחר'){opt($('fModel'),[],'—');$('fModel').disabled=true;$('vOther').hidden=false;}
  else{opt($('fModel'),br.concat(['אחר']),br.length?'בחרו דגם':'בחרו "אחר" וכתבו');$('fModel').disabled=!$('fBrand').value;$('vOther').hidden=true;}
}
function drawPics(){
  var P=$('pics'), add=$('addpic'); [].slice.call(P.querySelectorAll('.p')).forEach(function(e){e.remove()});
  function tile(src,cls,onx){var d=document.createElement('div');d.className='p'+(cls?' '+cls:'');d.innerHTML='<img alt="" referrerpolicy="no-referrer">';d.querySelector('img').src=src;
    var x=document.createElement('button');x.type='button';x.textContent='✕';x.setAttribute('aria-label','הסרת תמונה');x.onclick=onx;d.appendChild(x);P.insertBefore(d,add)}
  F.keep.forEach(function(k,i){tile(k.url,'old',function(){F.keep.splice(i,1);drawPics()})});
  F.pics.forEach(function(f,i){tile(URL.createObjectURL(f),'',function(){F.pics.splice(i,1);drawPics()})});
  add.hidden=F.keep.length+F.pics.length>=4;
}
// עריכת מודעה קיימת: ממלאים את הטופס בפרטים שלה
function openForm(it,o){
  $('pf').innerHTML=FORM_HTML; initForm();
  if(it){
    F.edit=o; $('pH').textContent='עריכת מודעה';
    pickCat(it.c);
    if(it.c==='acc'){$('fName').value=it.title; press($('sCond'),$('sCond').querySelector('[data-v="'+(it.cond||'כמו חדש')+'"]')); F.cond=it.cond||'כמו חדש';}
    else if(it.c==='trl'){$('fTrl').value=it.title; $('fTYear').value=it.year?String(it.year):'';}
    else{
      var br=BRANDS[CAT[it.c].b]||{};
      if(it.brand&&br[it.brand]){$('fBrand').value=it.brand;brandChanged();
        if(br[it.brand].indexOf(it.title)>=0)$('fModel').value=it.title;else{$('fModel').value='אחר';$('vOther').hidden=false;$('fVOther').value=it.title}}
      else{$('fBrand').value='אחר';brandChanged();$('fVOther').value=(it.brand?it.brand+' ':'')+it.title}
      $('fYear').value=it.year?String(it.year):'';
      if(it.mil){$('fMil').value=Number(it.mil.v).toLocaleString('he-IL');F.u=it.mil.u;press($('sUnit'),$('sUnit').querySelector('[data-u="'+F.u+'"]'))}
    }
    $('fPrice').value=Number(it.price).toLocaleString('he-IL'); $('fArea').value=it.area; $('fDesc').value=it.d||''; $('fPhone').value=it.phone?('0'+String(it.phone).replace(/^972/,'').replace(/^0/,'')):'';
    F.keep=(it.picIds||[]).map(function(id,i){return {id:id,url:it.imgs[i]}}); drawPics();
    $('fAgree').checked=true;
    $('pf').querySelector('[type=submit]').textContent='שמירת השינויים';
  }
  $('postDlg').showModal(); $('postDlg').querySelector('.mb').scrollTop=0;
}
// מקטינים כל תמונה ל-1200 פיקסלים לפני השליחה
function shrink(file){return new Promise(function(res,rej){var img=new Image();img.onload=function(){
  var s=Math.min(1,1200/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
  var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(img.src);res(c.toDataURL('image/jpeg',0.82).split(',')[1])};
  img.onerror=function(){rej(new Error('תמונה'))};img.src=URL.createObjectURL(file)})}
function submit(e){
  e.preventDefault(); var form=this, ok=true; function bad(id,cond){$(id).classList.toggle('on',cond);if(cond)ok=false}
  var veh=F.c&&F.c!=='acc'&&F.c!=='trl', b=$('fBrand').value, m=$('fModel').value, o=$('fVOther').value.trim();
  bad('eCat',!F.c);
  if(veh) bad('eBrand',!b||((b==='אחר'||m==='אחר')?!o:!m));
  if(F.c==='acc') bad('eName',!$('fName').value.trim());
  if(F.c==='trl') bad('eTrl',!$('fTrl').value.trim());
  bad('ePrice',!$('fPrice').value.replace(/\D/g,''));
  bad('ePhone',$('fPhone').value.replace(/\D/g,'').length<9);
  bad('eAgree',!$('fAgree').checked);
  if(!ok){var first=form.querySelector('.err.on');if(first)first.scrollIntoView({block:'center',behavior:'smooth'});return}
  var other=veh&&(b==='אחר'||m==='אחר'), edit=F.edit;
  var d={action:edit?'update':'listing',c:F.c,
    brand:veh&&b!=='אחר'?b:'',
    title:F.c==='acc'?$('fName').value.trim():F.c==='trl'?$('fTrl').value.trim():(other?o:m),
    year:veh?$('fYear').value:F.c==='trl'?$('fTYear').value:'',
    mil:veh?$('fMil').value.replace(/\D/g,''):'', unit:veh?F.u:'',
    cond:F.c==='acc'?F.cond:'', price:$('fPrice').value.replace(/\D/g,''), area:$('fArea').value,
    desc:$('fDesc').value.trim().slice(0,1500), phone:$('fPhone').value.replace(/\D/g,''), pics:[]};
  if(edit){d.id=edit.id;d.token=edit.token;d.keep=F.keep.map(function(k){return k.id})}
  var ga=gAuth(); if(!ga&&!edit){AUTH.require('ההתחברות פגה. התחברו שוב כדי לשלוח את המודעה.');return} if(ga)d.idToken=ga.t;
  var t=(d.brand?d.brand+' ':'')+d.title;
  var btn=form.querySelector('[type=submit]'), lbl=btn.textContent; btn.textContent='שולח…'; form.classList.add('sending');
  Promise.all(F.pics.map(shrink)).then(function(p){d.pics=p; return post(d)}).then(function(j){
    form.classList.remove('sending');
    if(edit){ if(window.track)track('ad_edited'); myAdd(edit.id,edit.token,t); $('postDlg').close(); toast('השינויים נשמרו'); load(); openMine(); return }
    if(!j.token){form.innerHTML='<div class="mb"><div class="ok"><b>✓ המודעה נשלחה לאישור</b><p>נעדכן כשהמודעה תעלה ללוח. אפשר לראות אותה גם ב<a href="account.html">אזור האישי</a>.</p></div></div>';return}
    myAdd(j.id,j.token,t); if(window.track)track('ad_posted',{category:F.c});
    form.innerHTML='<div class="mb"><div class="ok"><b>✓ המודעה נשלחה לאישור</b>אחרי שמנהל הקבוצה יאשר אותה, היא תופיע בלוח.<br>את כל המודעות שלכם אפשר לראות ולנהל באזור האישי.'+
      '<div class="okbtns"><a class="d" href="account.html">לאזור האישי</a><button type="button" class="g2" id="okClose">חזרה ללוח</button></div></div></div>';
    $('okClose').onclick=function(){$('postDlg').close()};
  }).catch(function(err){
    form.classList.remove('sending'); btn.textContent=lbl;
    var m=String(err&&err.message||err).slice(0,160), fe=form.querySelector('.formerr');
    if(!fe){fe=document.createElement('p');fe.className='formerr';fe.setAttribute('role','alert');btn.parentNode.insertBefore(fe,btn)}
    fe.textContent='השליחה נכשלה: '+m+'. נסו שוב, או שלחו צילום של ההודעה הזו למנהל הקבוצה.';
  });
}
function startPost(){
  AUTH.require('כדי לפרסם מודעה צריך להתחבר עם חשבון Google. כך תוכלו לנהל אותה מכל מכשיר.').then(function(){
    if(!$('pf').querySelector('#sCat')||F.edit||!$('pf').querySelector('.ghint')){openForm(null);return}
    $('postDlg').showModal();
  });
}
$('openPost').onclick=startPost;
AUTH.on(function(a){if(a)syncMine(false)});
initForm();
// כפתור אישור/דחייה מהמייל של המנהל: #admin=approve.מזהה.מפתח
(function(){var m=location.hash.match(/^#admin=(approve|reject)\.([\w-]+)\.([0-9a-f]+)$/i); if(!m)return;
  history.replaceState(null,'',location.pathname);
  $('myH').textContent=m[1]==='approve'?'אישור מודעה':'דחיית מודעה'; $('myB').innerHTML='<div class="state">מעדכן…</div>'; $('myDlg').showModal();
  post({action:m[1],id:m[2],k:m[3]}).then(function(j){
    var good=j.status==='מאושר';
    $('myB').innerHTML='<div class="ok"><b style="color:'+(good?'#2E5A2A':'#8C1D18')+'">'+(good?'✓ ':'')+esc(j.msg||'עודכן')+'</b></div>'; load();
  }).catch(function(e){$('myB').innerHTML='<div class="ok"><b style="color:#8C1D18">לא הצלחנו לעדכן</b>'+esc(e.message)+'</div>'});
  $('myDlg').addEventListener('close',function(){$('myH').textContent='המודעות שלי'},{once:true});
})();
// קישור ניהול אישי: #m=מזהה.מפתח
(function(){var m=location.hash.match(/^#m=([\w-]+)\.([0-9a-f]+)$/i);
  if(m){myAdd(m[1],m[2],'');history.replaceState(null,'',location.pathname);setTimeout(function(){openMine()},50)}
  $('openMine').hidden=false; syncMine(false);
  if(location.hash==='#post'){history.replaceState(null,'',location.pathname);setTimeout(startPost,100)}
  if(location.hash==='#mine'){history.replaceState(null,'',location.pathname);setTimeout(function(){openMine()},100)}})();
render(); load();
})();
