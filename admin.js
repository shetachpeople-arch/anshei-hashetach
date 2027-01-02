// לוח ניהול: אישור מודעות, הרשמות, משתמשים וסטטיסטיקות. כל פעולה נבדקת בשרת מול חשבון המנהל.
(function(){
var ADMIN='shetachpeople@gmail.com', app=document.getElementById('app'), tabs=document.getElementById('tabs');
var D=null, TAB='home', tripF=null, NEXT=null, LATER=[], TRIPOBJ=[], PASTOBJ=[], ALLTRIPS=[], Q='', UQ='';
// מה כבר ראיתי: נשמר בטלפון, כדי לסמן "חדש" על הרשמות ומשתמשים שנוספו מאז
var SEEN=(function(){try{return JSON.parse(localStorage.getItem('admSeen'))||null}catch(e){return null}})()||{regs:Date.now()-3*864e5,users:Date.now()-3*864e5};
var PREV={regs:SEEN.regs,users:SEEN.users};
function saveSeen(){try{localStorage.setItem('admSeen',JSON.stringify(SEEN))}catch(e){}}
function markSeen(k){SEEN[k]=Date.now();saveSeen()}
function paxOf(r){if(r.pax)return r.pax;var m=String(r.vehicle||'').match(/(\d+) מגיעים/);return m?+m[1]:0}
function vehOf(r){return String(r.vehicle||'').replace(/ · \d+ מגיעים/,'')}
function newRegs(){return (D.regList||[]).filter(function(r){return r.t>SEEN.regs&&!isOff(r)})}
function newUsers(){return (D.userList||[]).filter(function(u){return u.ft&&u.ft>SEEN.users})}
var CAT={utv:'רכב שטח',atv:'טרקטורון',moto:'אופנוע שטח',trl:'נגררים',acc:'אביזרים'};
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function nis(n){return Number(n).toLocaleString('he-IL')+' ₪'}
function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on')},2500)}
function post(d){return fetch(API_URL,{method:'POST',body:JSON.stringify(d)}).then(function(r){return r.json()}).then(function(j){if(!j.ok)throw new Error(j.error||'server');return j})}
function intl(p){p=String(p||'').replace(/\D/g,'');return p.charAt(0)==='0'?'972'+p.slice(1):p}
var NOIMG='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#E4E8DE"/></svg>');

function gate(msg){
  tabs.hidden=true;
  app.innerHTML='<div class="card gate"><h2>לוח הניהול</h2><p>'+esc(msg)+'</p><div class="gb"></div></div>';
  AUTH.button(app.querySelector('.gb'),{text:'continue_with'});
}
function load(){
  var a=AUTH.get();
  if(!a){gate('התחברו עם חשבון המנהל כדי להמשיך.');return}
  if(a.email!==ADMIN){gate('הלוח פתוח רק לחשבון המנהל ('+ADMIN+'). אתם מחוברים כ-'+a.email+'.');return}
  $('refresh').classList.add('spin');
  post({action:'adminData',idToken:a.t}).then(function(j){D=j;D.at=new Date();tabs.hidden=false;draw()})
  .catch(function(e){ if(/להתחבר|מנהל/.test(e.message)){gate('החיבור לא אומת הפעם. לחצו על רענון ↻ למעלה, ואם זה חוזר התחברו שוב.');return} app.innerHTML='<div class="card"><p class="empty">לא הצלחנו לטעון ('+esc(e.message)+'). נסו לרענן.</p></div>'})
  .then(function(){$('refresh').classList.remove('spin')});
}
function setStatus(id,status,btn){
  var a=AUTH.get(); if(!a)return; if(btn)btn.disabled=true;
  post({action:'adminSet',idToken:a.t,id:id,status:status}).then(function(){
    toast(status==='מאושר'?'✓ המודעה אושרה ועלתה ללוח':status==='נדחה'?'המודעה נדחתה':'עודכן');
    D.pending=D.pending.filter(function(x){return x.id!==id});
    if(status==='מאושר'){load()}else{D.live=D.live.filter(function(x){return x.id!==id});draw()}
  }).catch(function(e){if(btn)btn.disabled=false;toast('לא הצלחנו לעדכן ('+e.message+')')});
}
function install(){
  if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone)return '';
  try{if(localStorage.getItem('adminInstallHide'))return ''}catch(e){}
  return '<div class="inst" id="inst"><p>הוסיפו את לוח הניהול למסך הבית, ותפתחו אותו כמו אפליקציה.</p><button type="button" id="instBtn">הוספה</button><button type="button" class="x" id="instX" aria-label="סגירה">✕</button></div>';
}
var deferred=null; window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e});
function wireInstall(){
  if(!$('instBtn'))return;
  $('instX').onclick=function(){try{localStorage.setItem('adminInstallHide','1')}catch(e){}$('inst').remove()};
  $('instBtn').onclick=function(){
    if(deferred){deferred.prompt();deferred=null;return}
    var ios=/iphone|ipad/i.test(navigator.userAgent);
    alertBox(ios?'באייפון: לחצו על כפתור השיתוף (ריבוע עם חץ) בספארי ← "הוספה למסך הבית".':'בכרום: לחצו על שלוש הנקודות למעלה ← "הוספה למסך הבית" (או "התקנת אפליקציה").');
  };
}
function alertBox(t){var i=$('inst');if(i)i.querySelector('p').textContent=t}

function draw(){
  [].forEach.call(tabs.querySelectorAll('button'),function(b){b.setAttribute('aria-selected',String(b.dataset.t===TAB))});
  if(TAB==='regs'){if(!PREV.regsHold){PREV.regs=SEEN.regs;PREV.regsHold=1}markSeen('regs')}else PREV.regsHold=0;
  if(TAB==='users'){if(!PREV.usersHold){PREV.users=SEEN.users;PREV.usersHold=1}markSeen('users')}else PREV.usersHold=0;
  badge('pn',D.pending.length); badge('rn',newRegs().length); badge('un',newUsers().length);
  var h='<p class="upd">עודכן '+D.at.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'})+'</p>';
  migrate();
  if(TAB==='home') h+=install()+inbox()+lockCard()+laterCard()+'<div class="card tsteps"><h2>🚙 ניהול טיול <small class="mcnt">לפי הסדר</small></h2>'+
    '<button type="button" class="tstep" data-go="tcard"><i>1</i><span><b>כרטיס טיול לקבוצה</b><small>לפני ההרשמה: אזור, שעות וקישור להרשמה</small></span></button>'+
    '<button type="button" class="tstep" data-go="meal"><i>2</i><span><b>תכנון טיול ורשימת אוכל</b><small>לנרשמים: סדר נסיעה, נקודת מפגש, מסלול ומי מביא מה</small></span></button>'+
    '<button type="button" class="tstep" data-go="settle"><i>3</i><span><b>סגירת חשבון</b><small>אחרי הטיול: כמה כל אחד הוציא ומי מעביר למי</small></span></button>'+
    '<p class="m mhint">בכל שלב אפשר לבחור גם טיולים קודמים, וכל מה ששמרת נשאר.</p></div>'+
    '<button type="button" class="tstep pbtn" data-go="people"><i>👥</i><span><b>הנרשמים שלי</b><small>כל מי שנרשם לטיולים: פרטים, עריכה וסימון מי שהבריז</small></span></button>'+home();
  if(TAB==='pending') h+=pending();
  if(TAB==='ads') h+=ads();
  if(TAB==='regs') h+=lockCard()+laterCard()+regs();
  if(TAB==='users') h+=users();
  if(TAB==='prices') h+=pricesTab();
  if(TAB==='people') h+=peopleTab();
  if(TAB==='meal') h+='<div id="mealRoot"></div>';
  if(TAB==='tcard') h+='<div id="tcRoot"></div>';
  if(TAB==='settle') h+='<div id="stRoot"></div>';
  var y=window.scrollY; app.innerHTML=h; wire(); window.scrollTo(0,y); // המיקום בדף נשמר ברענון (מעבר לשונית גולל למעלה בנפרד)
}
function badge(id,n){var e=$(id);if(!e)return;e.textContent=n;e.hidden=!n}
// "לטיפול": כל מה שחדש או מחכה, במקום אחד
function inbox(){
  var it=[], nr=newRegs(), nu=newUsers(), G=regGroups(), dups=0, flagged=0, exp=D.live.filter(function(x){return x.expired}).length;
  G.forEach(function(g){if(g.past)return;g.list.forEach(function(r){if(r.dup)dups++;if(!isOff(r)&&!r.dup&&flagOf(r.email,r.phone))flagged++})});
  function add(ic,txt,sub,t,hot){it.push('<button type="button" class="ibx'+(hot?' hot':'')+'" data-go="'+t+'"><span class="ic">'+ic+'</span><span><b>'+txt+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><span class="ch">‹</span></button>')}
  if(D.pending.length)add('📝',D.pending.length===1?'מודעה אחת ממתינה לאישור':D.pending.length+' מודעות ממתינות לאישור',esc(D.pending.slice(0,3).map(function(x){return (x.brand?x.brand+' ':'')+x.title}).join(' · ')),'pending',1);
  if(nr.length)add('🆕',nr.length===1?'הרשמה חדשה לטיול':nr.length+' הרשמות חדשות לטיולים',esc(nr.slice(0,4).map(function(r){return r.name}).join(' · ')+(nr.length>4?' ועוד':'')),'regs',1);
  if(dups)add('⧉',dups===1?'הרשמה כפולה למחיקה':dups+' הרשמות כפולות למחיקה','אותו אדם נרשם פעמיים לאותו טיול','regs');
  if(flagged)add('⚠️',flagged===1?'נרשם אחד מסומן כבעייתי':flagged+' נרשמים מסומנים כבעייתיים','בטיולים הקרובים','regs');
  if(nu.length)add('👋',nu.length===1?'משתמש חדש באתר':nu.length+' משתמשים חדשים באתר',esc(nu.slice(0,4).map(function(u){return u.name||u.email}).join(' · ')),'users');
  loadProducts(); var sc=staleCount();
  if(sc)add('🟠',sc===1?'מחיר אחד לא עודכן מעל שבועיים':sc+' מחירים לא עודכנו מעל שבועיים','כדאי לבדוק ולעדכן','prices');
  if(exp)add('⏳',exp===1?'מודעה אחת עברה 30 יום':exp+' מודעות עברו 30 יום','אפשר להוריד או להשאיר','ads');
  return '<div class="card"><h2>לטיפול</h2>'+(it.length?it.join('')+((nr.length||nu.length)?'<button type="button" class="seenall" id="seenAll">סימון הכל כנקרא</button>':''):'<p class="empty" style="padding:8px 0">✓ אין שום דבר חדש. הכל מטופל</p>')+'</div>';
}
function nextSummary(){
  if(!NEXT)return '';var L=D.regList.filter(function(r){return r.trip===NEXT&&!isOff(r)}),seen={},v=0,p=0,unk=0;
  L.forEach(function(r){var k=(r.email||r.phone||r.orig||r.name).toLowerCase();if(seen[k])return;seen[k]=1;v++;var x=paxOf(r);if(x)p+=x;else unk++});
  return {v:v,p:p,unk:unk};
}
function kpi(n,l,t,hot){return '<button type="button" class="kpi'+(hot?' hot':'')+'" data-go="'+(t||'')+'"><b>'+n+'</b><span>'+l+'</span></button>'}
// הודעה מוכנה לוואטסאפ: תבנית לפי הטיול הקרוב, עריכה חופשית, שליחה בלחיצה
function waText(kind){
  var trip=NEXT||'הטיול הקרוב', info={}, ti=tripInfo();
  Object.keys(ti).forEach(function(d){if(trip.indexOf(d.slice(8,10)+'.'+d.slice(5,7))>=0)info=ti[d]});
  if(kind==='reg')return '🚙 אנשי השטח, ההרשמה נפתחה!\n'+trip+'\n'+(info.area?'אזור: '+info.area+'\n':'')+(info.gather?'מפגש: '+info.gather+'\n':'')+'להרשמה: https://anshei-hashetach.onrender.com/register.html\nיוצאים יחד, חוזרים יחד 💪';
  if(kind==='settle')return '💰 אנשי השטח, סגירת חשבון מהטיול\nההתחשבנות מוכנה. מי שצריך להעביר, בבקשה להעביר בהקדם למי שהוציא.\nתודה לכולם, היה טיול מעולה! 🚙';
  return '🚙 תזכורת טיול — אנשי השטח\n'+trip+'\n'+(info.meet?'📍 נקודת מפגש: '+info.meet+'\n':'')+(info.gather?'🕐 התכנסות: '+info.gather+'\n':'')+(info.depart?'🏁 יציאה: '+info.depart+'\n':'')+(info.gear?'🎒 ציוד חובה: '+info.gear+'\n':'')+'לא לשכוח: מים, דלק מלא, מכשיר קשר טעון.\nיוצאים יחד, חוזרים יחד 💪';
}
function waCard(){
  return '<div class="card"><h2>💬 הודעה לוואטסאפ</h2>'+
  '<div class="acts" style="margin-bottom:8px"><button type="button" class="b-g" data-wa="remind">תזכורת טיול</button><button type="button" class="b-g" data-wa="reg">הרשמה נפתחה</button><button type="button" class="b-g" data-wa="settle">התחשבנות</button></div>'+
  '<textarea id="waMsg" rows="7" style="width:100%;box-sizing:border-box;font:inherit;padding:10px;border:1px solid #ccc;border-radius:10px">'+esc(waText('remind'))+'</textarea>'+
  '<div class="acts" style="margin-top:8px"><button type="button" class="b-wa" id="waGroup">שליחה לקבוצה</button><button type="button" class="b-g" id="waShare">שיתוף…</button><button type="button" class="b-g" id="waCopy">העתקה</button></div>'+
  '<p class="m mhint">"שליחה לקבוצה" מעתיק את ההודעה ופותח את קבוצת הוואטסאפ — רק להדביק ולשלוח.</p></div>';
}
function home(){
  var A=D.ads||{}, K={buy_click:'לחיצות "לקנייה"',seller_whatsapp:'פניות למוכרים'}, cl='';
  Object.keys(K).forEach(function(k){var r=(D.clicks||[]).filter(function(x){return x.kind===k}).slice(0,10); if(r.length)cl+='<h2 style="margin-top:6px">'+K[k]+'</h2>'+r.map(function(x){return '<div class="row"><span>'+esc(x.item)+'</span><b>'+x.n+'</b></div>'}).join('')});
  return '<div class="card"><div class="kpis">'+
    kpi(D.pending.length,'ממתינות לאישור','pending',D.pending.length>0)+kpi(D.live.length,'מודעות באוויר','ads')+kpi(D.regs,'הרשמות לטיולים','regs')+
    kpi(D.users,'משתמשים רשומים','users')+kpi(D.newWeek,'חדשים השבוע','users')+kpi(D.activeWeek,'פעילים השבוע','users')+'</div></div>'+
    (D.trips&&D.trips.length?'<div class="card"><h2>הרשמות לפי טיול</h2>'+D.trips.map(function(t){return '<div class="row"><span>'+esc(t.trip)+'</span><b>'+t.n+'</b></div>'}).join('')+'</div>':'')+
    '<div class="card">'+(cl||'<h2>לחיצות</h2><p class="empty">עדיין אין לחיצות.</p>')+'</div>'+
    '<div class="card"><h2>חיבור לצוצי</h2><p class="empty">מעתיק את מפתח החיבור של המנהל, כדי שצוצי יוכל לקרוא הרשמות ולעזור בניהול הטיולים. מדביקים אותו רק בקישור המאובטח שצוצי שולח, לא בצ׳אט.</p><button type="button" class="b-ok" id="copyBotKey">העתקת מפתח החיבור</button></div>';
}

function adCard(x,mode){
  var specs=[CAT[x.c]||'',x.year,x.mil&&x.mil.v?Number(x.mil.v).toLocaleString('he-IL')+(x.mil.u==='h'?' שעות':' ק"מ'):'',x.cond,x.area].filter(Boolean).join(' · ');
  var acts=mode==='pending'
    ?'<button class="b-ok" data-set="מאושר" data-id="'+esc(x.id)+'">✓ אישור</button><button class="b-no" data-set="נדחה" data-id="'+esc(x.id)+'">✕ דחייה</button>'
    :'<a class="b-g" href="market.html#ad='+esc(x.id)+'" target="_blank" rel="noopener">צפייה</a><button class="b-g" data-set="נמכר" data-id="'+esc(x.id)+'">נמכר</button><button class="b-no" data-set="נדחה" data-id="'+esc(x.id)+'">הורדה</button>';
  return '<div class="card ad"><img alt="" referrerpolicy="no-referrer" src="'+esc((x.imgs&&x.imgs[0])||NOIMG)+'">'+
    '<div><div class="t">'+esc((x.brand?x.brand+' ':'')+x.title)+(x.expired?'<span class="tag exp">פג תוקף</span>':'')+'</div><div class="p">'+nis(x.price)+'</div><div class="m">'+esc(specs)+'</div>'+
    '<div class="m">'+esc(x.email||'')+(x.phone?' · <a href="https://wa.me/'+intl(x.phone)+'" target="_blank" rel="noopener">'+esc(x.phone)+'</a>':'')+' · לפני '+x.days+' ימים'+(x.imgs&&x.imgs.length>1?' · '+x.imgs.length+' תמונות':'')+'</div></div>'+
    (x.d?'<p class="d">'+esc(x.d)+'</p>':'')+'<div class="acts">'+acts+'</div></div>';
}
function pending(){return D.pending.length?D.pending.map(function(x){return adCard(x,'pending')}).join(''):'<div class="card"><p class="empty">✓ אין מודעות שממתינות לאישור</p></div>'}
function ads(){return D.live.length?D.live.map(function(x){return adCard(x,'live')}).join(''):'<div class="card"><p class="empty">אין מודעות באוויר</p></div>'}
function isOff(r){return /^בוטל/.test(r.status||'')}
// הרשמות לפי טיול: הטיולים הקרובים קודם, ובכל טיול לפי סדר ההרשמה (הראשון שנרשם ראשון)
function regGroups(){
  var g={};
  D.regList.forEach(function(r){(g[r.trip]=g[r.trip]||{trip:r.trip,end:r.end||'',past:r.past,list:[]}).list.push(r)});
  var G=Object.keys(g).map(function(k){var x=g[k];x.list.sort(function(a,b){return a.t-b.t});
    var n=0,seen={};x.list.forEach(function(r){r.dup=false;if(isOff(r)){r.n=0;return}var k=(r.email||r.phone||r.orig||r.name).toLowerCase();if(seen[k]){r.dup=true;r.n=0;return}seen[k]=1;r.n=++n});x.act=n;return x});
  return G.sort(function(a,b){if(a.past!==b.past)return a.past?1:-1;return a.past?(b.end<a.end?-1:1):(a.end<b.end?-1:1)});
}
function regCard(r){var off=isOff(r), fl=flagOf(r.email,r.phone), px=paxOf(r), isNew=!off&&r.t>PREV.regs;
  var sk=[r.name,r.phone,r.plate,r.email,r.vehicle].join(' ').toLowerCase();
  return '<div class="card reg'+(off?' off':'')+(fl?(fl.n>1?' flag2':' flag1'):'')+(isNew?' isnew':'')+'" data-s="'+esc(sk)+'">'+flagBadge(fl)+'<div class="row" style="border:0;padding:0 0 6px"><span style="display:flex;gap:10px;align-items:center">'+(off||r.dup?'':'<i class="num">'+r.n+'</i>')+'<span><b style="font-size:16px">'+esc(r.name)+(r.orig?' <small class="m">('+esc(r.orig)+')</small>':'')+(isNew?' <span class="tag new">חדש</span>':'')+'</b><small>נרשם '+esc(r.date)+'</small></span></span>'+(off?'':'<span class="pax'+(px?'':' unk')+'">'+(px?'👥 '+px:'👥 ?')+'</span>')+'</div>'+
    (off?'<span class="tag exp">'+esc(r.status)+'</span>':(r.dup?'<span class="tag exp">הרשמה כפולה: אותו אדם כבר רשום לטיול הזה</span>':''))+
    '<div class="m" style="font-size:13px;color:var(--muted)">'+esc(vehOf(r))+(r.plate?' · '+esc(r.plate):'')+(r.email?' · '+esc(r.email):'')+'</div>'+
    '<div class="acts" style="margin-top:8px">'+(r.phone?'<a class="b-g" href="tel:'+esc(r.phone)+'">התקשרות</a><a class="b-wa" href="https://wa.me/'+intl(r.phone)+'" target="_blank" rel="noopener">וואטסאפ</a>':'')+
    (off?'<button class="b-g" data-restore="'+r.t+'">החזרה</button>':(r.dup&&D.dupOk?'<button class="b-no" data-dup="'+r.t+'">מחיקת הכפילות</button>':(r.past?'':'<button class="b-no" data-cancel="'+r.t+'">ביטול</button>')))+'<button class="b-g bflag" data-flag="'+r.t+'" aria-label="סימון משתתף">⚑</button></div></div>'}
function tripStats(x){var v=0,p=0,unk=0;x.list.forEach(function(r){if(isOff(r)||r.dup)return;v++;var n=paxOf(r);if(n)p+=n;else unk++});return {v:v,p:p,unk:unk}}
function regs(){
  var G=regGroups();
  if(tripF===null)tripF=(NEXT&&G.some(function(x){return x.trip===NEXT}))?NEXT:'';
  if(tripF&&!G.some(function(x){return x.trip===tripF}))tripF='';
  var sel='<select class="f" id="tripF" aria-label="סינון לפי טיול"><option value="">כל הטיולים</option>'+G.map(function(x){return '<option value="'+esc(x.trip)+'"'+(x.trip===tripF?' selected':'')+'>'+esc(x.trip)+' ('+x.act+')</option>'}).join('')+'</select>'+
    '<input type="search" class="f srch" id="regQ" placeholder="חיפוש לפי שם, טלפון או מספר רישוי" value="'+esc(Q)+'">';
  var show=G.filter(function(x){return !tripF||x.trip===tripF});
  if(!show.length) return sel+'<div class="card"><p class="empty">אין הרשמות</p></div>';
  return sel+show.map(function(x,gi){var off=x.list.filter(isOff).length, dups=x.list.filter(function(r){return r.dup}).length, S=tripStats(x);
    return '<div class="tgrp"><h2 class="tripH">'+esc(x.trip)+(x.past?' <span class="tag">התקיים</span>':'')+'<small><b>'+S.v+' כלים'+(S.p?' · '+S.p+' אנשים':'')+'</b>'+(S.unk?' ('+S.unk+' לא ציינו כמה מגיעים)':'')+(off?' · '+off+' בוטלו':'')+(dups?' · '+dups+' כפולות':'')+'</small>'+
      (S.v?'<button type="button" class="cpy" data-copy="'+gi+'">העתקת הרשימה</button>':'')+'</h2>'+
      x.list.filter(function(r){return !isOff(r)}).concat(x.list.filter(isOff)).map(regCard).join('')+'</div>'}).join('');
}
function copyList(x){
  var n=0, L=x.list.filter(function(r){return !isOff(r)&&!r.dup}).map(function(r){var p=paxOf(r);return (++n)+'. '+r.name+' · '+vehOf(r)+(p?' · '+p+' מגיעים':'')+(r.phone?' · '+r.phone:'')});
  var S=tripStats(x), txt=x.trip+'\n'+S.v+' כלים'+(S.p?', '+S.p+' אנשים':'')+'\n\n'+L.join('\n');
  (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(txt):Promise.reject()).then(function(){toast('✓ הרשימה הועתקה. אפשר להדביק בוואטסאפ')}).catch(function(){window.prompt('העתיקו את הרשימה:',txt)});
}
function applyQ(){var q=Q.trim().toLowerCase();[].forEach.call(app.querySelectorAll('.reg[data-s]'),function(c){c.hidden=!!q&&c.dataset.s.indexOf(q)<0});
  [].forEach.call(app.querySelectorAll('.tgrp'),function(g){g.hidden=!!q&&!g.querySelector('.reg:not([hidden])')})}
function applyUQ(){var q=UQ.trim().toLowerCase();[].forEach.call(app.querySelectorAll('.urow'),function(c){c.hidden=!!q&&c.dataset.s.indexOf(q)<0})}
// נעילת ההרשמה לטיול הקרוב
function lockCard(){
  if(!NEXT||!openL(NEXT,0)&&(D.closed||[]).indexOf(NEXT)<0) return '';
  var closed=(D.closed||[]).indexOf(NEXT)>=0, S=nextSummary();
  return '<div class="card lock'+(closed?' on':'')+'"><div class="lk"><span class="li">'+(closed?'🔒':'🟢')+'</span><span><small>הטיול הקרוב · '+S.v+' כלים'+(S.p?' · '+S.p+' אנשים'+(S.unk?' (+'+S.unk+' לא ציינו)':''):'')+'</small><b>'+esc(NEXT)+'</b><em>'+(closed?'ההרשמה נעולה, השיירה מלאה':'ההרשמה פתוחה')+'</em></span></div>'+
    '<button type="button" id="lockBtn" class="'+(closed?'b-ok':'b-no')+'">'+(closed?'פתיחת ההרשמה מחדש':'נעילת ההרשמה (השיירה מלאה)')+'</button></div>';
}
// פתיחת הרשמה: כל טיול סגור עד שפותחים אותו כאן (גם הטיול הקרוב)
function tripsAll(){return NEXT?[NEXT].concat(LATER):[]}
function hasMarks(){return (D.closed||[]).some(function(x){return x.indexOf(TRIPAPI.OPENP)===0})}
function openL(L,i){var C=D.closed||[];if(C.indexOf(L)>=0)return false;return C.indexOf(TRIPAPI.OPENP+L)>=0||(i===0&&!hasMarks())}
// מעבר חד-פעמי: הטיול הקרוב שהיה פתוח בשיטה הישנה נשאר פתוח
var MIGR=0;
function migrate(){if(MIGR||!D||!NEXT||!window.TRIPAPI)return;MIGR=1;if(hasMarks()||(D.closed||[]).indexOf(NEXT)>=0)return;
  post({action:'adminLock',idToken:AUTH.get().t,trip:TRIPAPI.OPENP+NEXT,closed:true}).then(function(j){D.closed=j.closed;draw()}).catch(function(){MIGR=0})}
function laterCard(){
  var A=tripsAll(); if(!A.length) return '';
  return '<div class="card"><h2>פתיחת הרשמה לטיולים</h2><p class="m" style="margin:-4px 0 6px;font-size:13px;color:var(--muted)">ההרשמה לכל טיול סגורה עד שאתה פותח אותה</p>'+A.map(function(L,i){var op=openL(L,i),full=(D.closed||[]).indexOf(L)>=0;
    return '<div class="row later"><span><b>'+esc(L)+'</b><small>'+(i===0?'הטיול הקרוב · ':'')+(full?'🔒 נעולה, השיירה מלאה':op?'🟢 ההרשמה פתוחה':'⏸️ ההרשמה סגורה')+'</small></span><button type="button" class="'+(op?'b-no':'b-ok')+'" data-later="'+i+'">'+(op?'סגירה':'פתיחת ההרשמה')+'</button></div>'}).join('')+'</div>';
}
// סימון משתתפים שהבריזו: לפי מייל או טלפון
function digits(p){return String(p||'').replace(/\D/g,'').slice(-9)}
function flagOf(email,phone){var e=String(email||'').toLowerCase(),ph=digits(phone);return (D.flags||[]).filter(function(f){return (e&&f.email===e)||(ph&&f.phone===ph)})[0]||null}
function flagBadge(fl){if(!fl)return '';return '<div class="fbadge">⚠️ הבריז '+(fl.n>1?fl.n+' פעמים':'פעם אחת')+(fl.note?' · '+esc(fl.note):'')+'</div>'}
function flagSheet(p){
  var fl=flagOf(p.email,p.phone)||{n:0,note:''};
  var w=document.createElement('div'); w.className='sheetbg';
  w.innerHTML='<div class="sheet" role="dialog" aria-modal="true" aria-label="סימון משתתף"><h2>סימון '+esc(p.name||p.email)+'</h2><p class="m">'+esc([p.email,p.phone].filter(Boolean).join(' · '))+'</p>'+
    '<p class="m">כמה פעמים הבריז מטיול? כל הרשמה שלו תסומן בצבע בלוח, ובמייל ההרשמה יופיע סימון.</p>'+
    '<div class="nsel">'+[0,1,2,3].map(function(n){return '<button type="button" data-n="'+n+'" class="'+(Math.min(fl.n,3)===n?'on':'')+'">'+(n===0?'ללא סימון':n===3?'3+':n)+'</button>'}).join('')+'</div>'+
    '<textarea id="fnote" rows="2" maxlength="300" placeholder="הערה לעצמך (לא חובה), למשל: לא הגיע לטיול בצאלים">'+esc(fl.note||'')+'</textarea>'+
    '<label class="fblock"><input type="checkbox" id="fblock"'+(fl.block?' checked':'')+'> 🚫 לחסום הרשמה לטיולים הבאים</label>'+
    '<div class="acts"><button class="b-ok" id="fgo">שמירה</button><button class="b-g" id="fcl">חזרה</button></div></div>';
  document.body.appendChild(w); history.pushState({sheet:1},'');
  var n=fl.n>3?fl.n:Math.min(fl.n,3);
  [].forEach.call(w.querySelectorAll('[data-n]'),function(b){b.onclick=function(){n=+b.dataset.n;[].forEach.call(w.querySelectorAll('[data-n]'),function(x){x.classList.toggle('on',x===b)})}});
  function close(){if(history.state&&history.state.sheet)history.back();else w.remove()} w.onclick=function(e){if(e.target===w)close()}; w.querySelector('#fcl').onclick=close;
  w.querySelector('#fgo').onclick=function(){var b=this;b.disabled=true;
    post({action:'adminFlag',idToken:AUTH.get().t,email:p.email,phone:p.phone,name:p.name,n:n,note:w.querySelector('#fnote').value.trim(),block:w.querySelector('#fblock').checked})
    .then(function(j){D.flags=j.flags;close();draw();toast(n||w.querySelector('#fblock').checked?'⚑ המשתתף סומן':'הסימון הוסר')}).catch(function(e){b.disabled=false;toast('לא הצלחנו לשמור ('+e.message+')')})};
}
// ---------- הנרשמים שלי: כל מי שנרשם לטיולים, לפי אדם ----------
var PQ='', PF='all';
function waLink(p){p=String(p||'').replace(/\D/g,'');return 'https://wa.me/'+(p.charAt(0)==='0'?'972'+p.slice(1):p)}
function people(){var m={},L=[];(D.regList||[]).forEach(function(r){var k=String(r.email||'').toLowerCase()||digits(r.phone)||r.name;if(!k)return;
    var P=m[k];if(!P){P=m[k]={k:k,email:r.email,phone:r.phone,name:r.name,orig:r.orig,veh:vehOf(r),make:r.make,model:r.model,plate:r.plate,trips:[],t:r.t};L.push(P)}
    P.trips.push({trip:r.trip,off:isOff(r),date:r.date});});
  L.forEach(function(P){P.fl=flagOf(P.email,P.phone)});return L}
function peopleTab(){var L=people(),nf=L.filter(function(P){return P.fl}).length;
  var h='<input type="search" class="f srch" id="pplQ" placeholder="חיפוש לפי שם, טלפון או כלי" value="'+esc(PQ)+'">'+
    '<div class="mseg pfil" role="group"><button type="button" data-pf="all" aria-pressed="'+(PF==='all')+'">כולם ('+L.length+')</button><button type="button" data-pf="flag" aria-pressed="'+(PF==='flag')+'">⚠️ מסומנים ('+nf+')</button></div>';
  var list=L.filter(function(P){return PF!=='flag'||P.fl});
  if(!list.length) return h+'<div class="card"><p class="empty">'+(PF==='flag'?'אין מסומנים.':'עדיין אין נרשמים.')+'</p></div>';
  return h+list.map(function(P,i){var fl=P.fl,cls=fl?(fl.block?' pblock':' pflag'):'';
    var srch=(P.name+' '+(P.orig||'')+' '+P.phone+' '+P.email+' '+P.veh+' '+P.plate).toLowerCase();
    return '<div class="card pcard'+cls+'" data-s="'+esc(srch)+'">'+
      (fl?'<div class="fbadge">'+(fl.block?'🚫 חסום מהרשמה · ':'')+(fl.n?'⚠️ הבריז '+(fl.n>1?fl.n+' פעמים':'פעם אחת'):'')+(fl.note?' · '+esc(fl.note):'')+'</div>':'')+
      '<h3>'+esc(P.name)+(P.orig?' <small class="m">('+esc(P.orig)+')</small>':'')+'</h3>'+
      (P.phone?'<a class="mvph" href="'+waLink(P.phone)+'" target="_blank" rel="noopener">💬 '+esc(P.phone)+'</a>':'')+
      '<p class="m">'+esc([P.veh,P.plate?'רישוי '+P.plate:'',P.email].filter(Boolean).join(' · '))+'</p>'+
      '<p class="m ptrips">'+P.trips.length+(P.trips.length===1?' טיול':' טיולים')+': '+P.trips.map(function(t){return '<span'+(t.off?' class="poff"':'')+'>'+esc(String(t.trip).split(' · ')[0].replace(/^אנשי השטח\s*/,''))+' '+esc((String(t.trip).split(' · ')[1]||'').trim())+(t.off?' (בוטל)':'')+'</span>'}).join(', ')+'</p>'+
      '<div class="acts"><button class="b-g" data-pedit="'+esc(P.k)+'">✏️ עריכת פרטים</button><button class="'+(fl?'b-no':'b-g')+'" data-pflag="'+esc(P.k)+'">⚠️ '+(fl?'שינוי סימון':'סימון שהבריז')+'</button></div></div>'}).join('');
}
function personBy(k){return people().filter(function(P){return P.k===k})[0]}
function editSheet(P){
  var w=document.createElement('div'); w.className='sheetbg';
  w.innerHTML='<div class="sheet" role="dialog" aria-modal="true" aria-label="עריכת פרטים"><h2>עריכת פרטים</h2><p class="m">'+esc(P.email||'')+'</p>'+
    '<label class="pf">שם<input id="pe_name" value="'+esc(P.name)+'"></label><label class="pf">טלפון<input id="pe_phone" inputmode="tel" dir="ltr" value="'+esc(P.phone)+'"></label>'+
    '<label class="pf">יצרן<input id="pe_make" value="'+esc(P.make||'')+'"></label><label class="pf">דגם<input id="pe_model" value="'+esc(P.model||'')+'"></label>'+
    '<label class="pf">מספר רישוי<input id="pe_plate" dir="ltr" value="'+esc(P.plate||'')+'"></label>'+
    '<p class="m">השם מתעדכן בכל לוח הניהול (השם המקורי נשמר בתקנון). הטלפון, הכלי ומספר הרישוי מתעדכנים בגיליון, בכל ההרשמות שלו ובתקנון.</p>'+
    '<div class="acts"><button class="b-ok" id="pego">שמירה</button><button class="b-g" id="pecl">חזרה</button></div></div>';
  document.body.appendChild(w); history.pushState({sheet:1},'');
  function close(){if(history.state&&history.state.sheet)history.back();else w.remove()} w.onclick=function(e){if(e.target===w)close()}; w.querySelector('#pecl').onclick=close;
  function v(id){return w.querySelector('#'+id).value.trim()}
  w.querySelector('#pego').onclick=function(){var b=this;b.disabled=true;var jobs=[];
    var nm=v('pe_name');if(nm&&nm!==P.name){var m={};m[String(P.email||P.phone||P.orig||P.name).toLowerCase()]=nm;jobs.push(saveNames(m))}
    var ch={phone:v('pe_phone'),make:v('pe_make'),model:v('pe_model'),plate:v('pe_plate')};
    if(ch.phone!==(P.phone||'')||ch.make!==(P.make||'')||ch.model!==(P.model||'')||ch.plate!==(P.plate||''))
      jobs.push(post({action:'adminPerson',idToken:AUTH.get().t,email:P.email,oldPhone:P.phone,phone:ch.phone,make:ch.make,model:ch.model,plate:ch.plate}));
    if(!jobs.length){close();return}
    Promise.all(jobs).then(function(){close();toast('✓ הפרטים עודכנו');load()}).catch(function(e){b.disabled=false;toast('לא הצלחנו לשמור ('+(e&&e.message||'')+'). אם השרת התעדכן עכשיו, נסה שוב בעוד כמה דקות')})};
}
function regBy(t){return D.regList.filter(function(r){return String(r.t)===String(t)})[0]}
function waText(r,why){var first=(r.name||'').split(' ')[0];
  return why==='full'?'היי '+first+', תודה שנרשמת לטיול '+r.trip+'! הפעם השיירה כבר מלאה, אז לא נצליח לצרף אותך. אם יתפנה מקום נעדכן. מקווים לראות אותך בטיול הבא!'
    :'היי '+first+', רק רציתי לעדכן שההרשמה שלך לטיול '+r.trip+' בוטלה. מקווים לראות אותך בטיול הבא!'}
function cancelSheet(r){
  var w=document.createElement('div'); w.className='sheetbg';
  w.innerHTML='<div class="sheet" role="dialog" aria-modal="true" aria-label="ביטול הרשמה"><h2>ביטול ההרשמה של '+esc(r.name)+'</h2><p class="m">'+esc(r.trip)+'</p>'+
    '<label class="opt"><input type="radio" name="why" value="full" checked><span><b>אין מקום פנוי</b><small>השיירה מלאה</small></span></label>'+
    '<label class="opt"><input type="radio" name="why" value="cancel"><span><b>ביטול הרשמה</b><small>מכל סיבה אחרת</small></span></label>'+
    '<p class="m">לנרשם לא נשלח מייל. הוא יראה באזור האישי שההרשמה בוטלה, ואם תרצה לעדכן אותו, אחרי הביטול יופיע כפתור לשליחת הודעה בוואטסאפ.</p>'+
    '<div class="acts"><button class="b-no" id="go">ביטול ההרשמה</button><button class="b-g" id="cl">חזרה</button></div></div>';
  document.body.appendChild(w); history.pushState({sheet:1},'');
  function close(){if(history.state&&history.state.sheet)history.back();else w.remove()}
  w.onclick=function(e){if(e.target===w)close()}; w.querySelector('#cl').onclick=close;
  w.querySelector('#go').onclick=function(){
    var b=this, a=AUTH.get(); b.disabled=true; b.textContent='מבטל…';
    var why=w.querySelector('[name=why]:checked').value;
    post({action:'adminReg',idToken:a.t,t:r.t,reason:why}).then(function(j){
      r.status=j.status; draw(); toast('✓ ההרשמה בוטלה');
      var sh=w.querySelector('.sheet');
      sh.innerHTML='<h2>✓ ההרשמה של '+esc(r.name)+' בוטלה</h2>'+(r.phone?'<p class="m">רוצה לעדכן אותו? זו ההודעה שתישלח מהוואטסאפ שלך, ואפשר לערוך אותה לפני השליחה:</p><textarea id="wat" rows="4">'+esc(waText(r,why))+'</textarea>'+
        '<div class="acts"><a class="b-wa" id="wago" target="_blank" rel="noopener" href="#">שליחה בוואטסאפ</a><button class="b-g" id="cl2">סגירה</button></div>':'<div class="acts"><button class="b-g" id="cl2">סגירה</button></div>');
      sh.querySelector('#cl2').onclick=close;
      var wa=sh.querySelector('#wago'); if(wa) wa.onclick=function(){wa.href='https://wa.me/'+intl(r.phone)+'?text='+encodeURIComponent(sh.querySelector('#wat').value); setTimeout(close,300)};
    }).catch(function(e){b.disabled=false;b.textContent='ביטול ההרשמה';toast('לא הצלחנו לבטל ('+e.message+')')});
  };
}
// מחירי מוצרים: עריכה מהטלפון, נשמר בשרת ומוצג באתר מיד
var PROD=null, PR=null;
var PAGES=[['lights.html','תאורה'],['parts.html','חלקי חילוף'],['safety.html','בטיחות וחירום'],['accessories.html','אביזרים'],['cooking.html','בישול בשטח']];
function loadProducts(){
  if(PROD) return;
  PROD=[];
  Promise.all(PAGES.map(function(pg){return fetch(pg[0],{cache:'no-cache'}).then(function(r){return r.text()}).then(function(h){
    var d=new DOMParser().parseFromString(h,'text/html');
    return [].map.call(d.querySelectorAll('article[id]'),function(a){var b=a.querySelector('a[rel~="sponsored"]'),p=a.querySelector('p[style*="margin: auto 0 0"]'),im=a.querySelector('img');
      return {page:pg[0],cat:pg[1],id:a.id,name:(a.querySelector('h2')||{}).textContent||'',link:b?b.getAttribute('href'):'',upd0:a.getAttribute('data-upd')||'',orig:p?p.textContent.trim():'',img:im?im.getAttribute('src'):''}}).filter(function(x){return x.link});
  }).catch(function(){return []})}).concat(fetch(API_URL+'?action=prices').then(function(r){return r.json()}).then(function(j){PR=j.prices||{}}).catch(function(){PR={}})))
  .then(function(L){PROD=[].concat.apply([],L.slice(0,PAGES.length)); if(TAB==='prices'||TAB==='home')draw()});
}
function storeOf(u){return /amazon|amzn/.test(u)?'אמזון':/aliexpress/.test(u)?'AliExpress':/ksp/.test(u)?'KSP':'חנות'}
// גיל המחיר: מהעורך, ואם לא עודכן בו, מהתאריך שבו נכתב באתר. מעל שבועיים מסומן לבדיקה
var STALE_DAYS=14;
function updOf(x){return PR&&PR[x.link]&&PR[x.link].t&&PR[x.link].u||x.upd0||''}
function ageOf(x){var m=String(updOf(x)).match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})$/);if(!m)return 999;var y=+m[3];if(y<100)y+=2000;return Math.floor((Date.now()-new Date(y,m[2]-1,+m[1]).getTime())/864e5)}
function staleCount(){return PROD&&PR?PROD.filter(function(x){return ageOf(x)>STALE_DAYS}).length:0}
function pricesTab(){
  loadProducts();
  if(!PROD||!PROD.length||!PR) return '<div class="card"><p class="empty">טוען מוצרים…</p></div>';
  function card(x,i){
    var cur=PR[x.link]&&PR[x.link].t||x.orig, upd=updOf(x), age=ageOf(x), st=age>STALE_DAYS;
    return '<div class="card prc'+(st?' stale':'')+'"><div class="pt">'+(x.img?'<img src="'+esc(x.img)+'" alt="">':'')+'<span><b>'+esc(x.name)+'</b><small>'+storeOf(x.link)+(upd?' · עודכן '+esc(upd):'')+(st?' <span class="tag old">'+(age>=999?'לבדיקה':'לפני '+age+' ימים')+'</span>':'')+'</small></span></div>'+
      '<div class="prow"><input type="text" data-pi="'+i+'" value="'+esc(cur)+'" aria-label="מחיר"><button type="button" class="b-ok" data-ps="'+i+'">שמירה</button></div>'+
      '<a class="pchk" href="'+esc(x.link)+'" target="_blank" rel="noopener">בדיקת המחיר בחנות ↗</a></div>';
  }
  var idx=PROD.map(function(x,i){return i}), old=idx.filter(function(i){return ageOf(PROD[i])>STALE_DAYS}).sort(function(a,b){return ageOf(PROD[b])-ageOf(PROD[a])}), fresh=idx.filter(function(i){return old.indexOf(i)<0});
  var h='<p class="upd" style="margin-top:0">משנים מחיר ולוחצים "שמירה". המחיר מתעדכן באתר מיד, יחד עם תאריך העדכון.</p>';
  h+=old.length?'<h2 class="tripH stl">🟠 לא עודכנו מעל שבועיים<small><b>'+old.length+' מוצרים</b> · הכי ישנים קודם</small></h2>'+old.map(function(i){return card(PROD[i],i)}).join(''):'<div class="card"><p class="empty" style="padding:6px 0">✓ כל המחירים עודכנו בשבועיים האחרונים</p></div>';
  var cat='';
  h+=fresh.map(function(i){var x=PROD[i],t=(x.cat!==cat?'<h2 class="tripH">'+esc(x.cat)+'</h2>':'');cat=x.cat;return t+card(x,i)}).join('');
  return h;
}
function users(){
  var nu=D.userList.filter(function(u){return u.ft&&u.ft>PREV.users}).length;
  return '<input type="search" class="f srch" id="userQ" placeholder="חיפוש לפי שם או מייל" value="'+esc(UQ)+'"><div class="card"><h2>'+D.userList.length+' משתמשים רשומים'+(nu?' <span class="tag new">'+nu+' חדשים</span>':'')+'</h2>'+(D.userList.length?D.userList.map(function(u,i){var fl=flagOf(u.email),isNew=u.ft&&u.ft>PREV.users;
    return '<div class="row urow'+(fl?' urow-flag':'')+'" data-s="'+esc((u.name+' '+u.email).toLowerCase())+'"><span>'+esc(u.name||u.email)+(isNew?' <span class="tag new">חדש</span>':'')+(fl?' <b class="fmini">⚠️ '+fl.n+'</b>':'')+'<small>'+esc(u.email)+' · נרשם '+esc(u.first)+'</small></span><span style="display:flex;align-items:center;gap:8px"><small style="text-align:left">ביקור אחרון<br><b>'+esc(u.last)+'</b> · '+u.days+' ימים</small><button type="button" class="uflag" data-uflag="'+i+'" aria-label="סימון">⚑</button></span></div>'}).join(''):'<p class="empty">עדיין אין משתמשים</p>')+'</div>';
}
function wire(){
  [].forEach.call(app.querySelectorAll('[data-set]'),function(b){b.onclick=function(){
    if(b.dataset.set!=='מאושר'&&!b.classList.contains('sure')){b.classList.add('sure');var t=b.textContent;b.textContent='בטוח? שוב';setTimeout(function(){if(b.isConnected){b.classList.remove('sure');b.textContent=t}},3000);return}
    setStatus(b.dataset.id,b.dataset.set,b)}});
  [].forEach.call(app.querySelectorAll('[data-go]'),function(b){if(b.dataset.go)b.onclick=function(){go(b.dataset.go)}});
  if(TAB==='settle'&&window.SETTLE)SETTLE.mount($('stRoot'),{trips:ALLTRIPS,esc:esc,toast:toast,saveNames:saveNames,labels:function(){return regGroups().map(function(g){return g.trip})},regs:function(L){
    var nL=String(L).replace(/\s+/g,' ').trim(), g=regGroups().filter(function(x){return String(x.trip).replace(/\s+/g,' ').trim()===nL})[0]; if(!g) return [];
    return g.list.filter(function(r){return !isOff(r)&&!r.dup}).map(function(r){return {id:(r.email||r.phone||r.orig||r.name).toLowerCase(),name:r.name,pax:paxOf(r),phone:r.phone||''}})}});
  if(TAB==='tcard'&&window.TCARD)TCARD.mount($('tcRoot'),{trips:ALLTRIPS,esc:esc,toast:toast,closed:function(){return (D&&D.closed)||[]},info:tripInfo,save:saveTrip});
  if(TAB==='meal'&&window.MEAL)MEAL.mount($('mealRoot'),{trips:ALLTRIPS,esc:esc,toast:toast,info:tripInfo,saveTrip:saveTrip,saveNames:saveNames,cfg:D&&D.mealCfg,saveCfg:function(c){return post({action:'adminMeal',idToken:AUTH.get().t,cfg:c}).then(function(j){if(D)D.mealCfg=j.cfg;return j.cfg})},regs:function(L){
    var nL=String(L).replace(/\s+/g,' ').trim(), g=regGroups().filter(function(x){return String(x.trip).replace(/\s+/g,' ').trim()===nL})[0]; if(!g) return [];
    return g.list.filter(function(r){return !isOff(r)&&!r.dup}).map(function(r){return {id:(r.email||r.phone||r.orig||r.name).toLowerCase(),name:r.name,veh:vehOf(r),pax:paxOf(r),phone:r.phone||''}})}});
  if($('tripF'))$('tripF').onchange=function(){tripF=this.value;draw()};
  if($('regQ')){$('regQ').oninput=function(){Q=this.value;applyQ()};applyQ()}
  if($('userQ')){$('userQ').oninput=function(){UQ=this.value;applyUQ()};applyUQ()}
  [].forEach.call(app.querySelectorAll('[data-copy]'),function(b){b.onclick=function(){var G=regGroups().filter(function(x){return !tripF||x.trip===tripF});copyList(G[+b.dataset.copy])}});

  [].forEach.call(app.querySelectorAll('[data-wa]'),function(b){b.onclick=function(){$('waMsg').value=waText(b.dataset.wa)}});
  if($('waCopy'))$('waCopy').onclick=function(){navigator.clipboard.writeText($('waMsg').value).then(function(){toast('✓ ההודעה הועתקה')})};
  if($('waGroup'))$('waGroup').onclick=function(){navigator.clipboard.writeText($('waMsg').value).catch(function(){});window.open('https://chat.whatsapp.com/Cq5MzI6njIgBBiydEVZkpB','_blank','noopener');toast('ההודעה הועתקה — הדבק בקבוצה ושלח')};
  if($('waShare'))$('waShare').onclick=function(){var x=$('waMsg').value;if(navigator.share){navigator.share({text:x}).catch(function(){})}else window.open('https://wa.me/?text='+encodeURIComponent(x),'_blank','noopener')};
  if($('copyBotKey'))$('copyBotKey').onclick=function(){var t=AUTH.get()&&AUTH.get().t;if(!t){toast('צריך להתחבר מחדש');return}navigator.clipboard.writeText(t).then(function(){toast('✓ המפתח הועתק. הדבק אותו בקישור המאובטח של צוצי')}).catch(function(){prompt('העתק את המפתח:',t)})};
  if($('seenAll'))$('seenAll').onclick=function(){markSeen('regs');markSeen('users');PREV.regs=SEEN.regs;PREV.users=SEEN.users;draw();toast('✓ סומן כנקרא')};
  [].forEach.call(app.querySelectorAll('[data-flag]'),function(b){b.onclick=function(){flagSheet(regBy(b.dataset.flag))}});
  [].forEach.call(app.querySelectorAll('[data-pedit]'),function(b){b.onclick=function(){var P=personBy(b.dataset.pedit);if(P)editSheet(P)}});
  [].forEach.call(app.querySelectorAll('[data-pflag]'),function(b){b.onclick=function(){var P=personBy(b.dataset.pflag);if(P)flagSheet({email:P.email,phone:P.phone,name:P.name})}});
  [].forEach.call(app.querySelectorAll('[data-pf]'),function(b){b.onclick=function(){PF=b.dataset.pf;draw()}});
  if($('pplQ'))$('pplQ').oninput=function(){PQ=this.value;var q=PQ.trim().toLowerCase();[].forEach.call(app.querySelectorAll('.pcard'),function(c){c.hidden=q&&c.dataset.s.indexOf(q)<0})};
  [].forEach.call(app.querySelectorAll('[data-uflag]'),function(b){b.onclick=function(){var u=D.userList[+b.dataset.uflag];flagSheet({email:u.email,name:u.name})}});
  [].forEach.call(app.querySelectorAll('[data-dup]'),function(b){b.onclick=function(){
    if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='למחוק? לחצו שוב';return}
    var r=regBy(b.dataset.dup); b.disabled=true;
    post({action:'adminReg',idToken:AUTH.get().t,t:r.t,reason:'dup'}).then(function(){D.regList=D.regList.filter(function(x){return x!==r});draw();toast('✓ הכפילות נמחקה. ההרשמה המקורית נשארה')})
    .catch(function(e){b.disabled=false;toast('לא נמחק ('+e.message+')')});
  }});
  [].forEach.call(app.querySelectorAll('[data-cancel]'),function(b){b.onclick=function(){cancelSheet(regBy(b.dataset.cancel))}});
  [].forEach.call(app.querySelectorAll('[data-restore]'),function(b){b.onclick=function(){
    if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='להחזיר? שוב';return}
    var r=regBy(b.dataset.restore); b.disabled=true;
    post({action:'adminReg',idToken:AUTH.get().t,t:r.t,reason:'restore'}).then(function(){r.status='';draw();toast('✓ ההרשמה הוחזרה')}).catch(function(e){b.disabled=false;toast('שגיאה ('+e.message+')')});
  }});
  wireInstall();
  [].forEach.call(app.querySelectorAll('[data-ps]'),function(b){b.onclick=function(){
    var x=PROD[+b.dataset.ps], v=app.querySelector('[data-pi="'+b.dataset.ps+'"]').value.trim()||x.orig; // גם שמירה של אותו מחיר נחשבת בדיקה ומעדכנת את התאריך
    b.disabled=true; b.textContent='שומר…';
    post({action:'adminPrice',idToken:AUTH.get().t,link:x.link,text:v}).then(function(j){PR=j.prices;draw();toast('✓ המחיר והתאריך עודכנו באתר')})
    .catch(function(e){b.disabled=false;b.textContent='שמירה';toast('לא נשמר ('+e.message+')')});
  }});
  [].forEach.call(app.querySelectorAll('[data-later]'),function(b){b.onclick=function(){
    var i=+b.dataset.later, L=tripsAll()[i], P=TRIPAPI.OPENP, op=openL(L,i);
    b.disabled=true; b.textContent='שומר…';
    var done=function(j){D.closed=j.closed;draw();toast(op?'⏸️ ההרשמה ל'+L+' נסגרה':'✓ ההרשמה ל'+L+' נפתחה')};
    var fail=function(e){b.disabled=false;toast('לא הצלחנו לעדכן ('+e.message+')');draw()};
    // פתיחה: מוסיפים סימון "פתוח" ומורידים נעילה אם הייתה. סגירה: מורידים את הסימון
    (op&&i===0&&!hasMarks()?post({action:'adminLock',idToken:AUTH.get().t,trip:P+'-',closed:true}):post({action:'adminLock',idToken:AUTH.get().t,trip:P+L,closed:!op})).then(function(j){
      if(!op&&(j.closed||[]).indexOf(L)>=0) return post({action:'adminLock',idToken:AUTH.get().t,trip:L,closed:false});
      return j;
    }).then(done).catch(fail);
  }});
  if($('lockBtn'))$('lockBtn').onclick=function(){
    var b=this, closed=(D.closed||[]).indexOf(NEXT)>=0;
    if(!closed&&!b.classList.contains('sure')){b.classList.add('sure');b.textContent='לנעול? לחצו שוב';return}
    b.disabled=true;
    post({action:'adminLock',idToken:AUTH.get().t,trip:NEXT,closed:!closed}).then(function(j){D.closed=j.closed;draw();toast(closed?'✓ ההרשמה נפתחה':'🔒 ההרשמה ננעלה')})
    .catch(function(e){b.disabled=false;toast('לא הצלחנו לעדכן ('+e.message+')')});
  };
}
[].forEach.call(tabs.querySelectorAll('button'),function(b){b.onclick=function(){go(b.dataset.t)}});
// כפתור "אחורה" בטלפון: חוזר ללשונית הקודמת / סוגר חלון פתוח, ולא יוצא מלוח הניהול
// פרטי טיול שנשמרו (מפגש, שעות, מסלול...) לפי תאריך
function tripInfo(){return (D&&D.tripInfo)||{}}
// שמות תצוגה לכל לוח הניהול (נשמרים בשרת). אחרי שמירה מעדכנים את השמות שכבר נטענו
function saveNames(map){return post({action:'adminNames',idToken:AUTH.get().t,map:map}).then(function(j){
  if(D){D.names=j.names;function ap(o,keys){for(var i=0;i<keys.length;i++){var k=String(keys[i]||'').toLowerCase().trim();if(k&&j.names[k]){if(!o.orig)o.orig=o.name;o.name=j.names[k];return}}}
    (D.regList||[]).forEach(function(r){ap(r,[r.email,r.phone,r.orig||r.name])});(D.userList||[]).forEach(function(u){ap(u,[u.email,u.orig||u.name])})}
  return j.names})}
function saveTrip(date,info){return post({action:'adminTrip',idToken:AUTH.get().t,date:date,info:info}).then(function(j){if(D)D.tripInfo=j.info;return j.info})}
var TABS=['home','pending','ads','regs','users','prices','meal','tcard','settle','people'];
function go(t){if(t===TAB)return;TAB=t;history.pushState({tab:t},'','#'+t);if(D)draw();window.scrollTo(0,0)}
(function(){var h=location.hash.slice(1);if(TABS.indexOf(h)>=0)TAB=h;history.replaceState({tab:TAB},'',TAB==='home'?location.pathname:'#'+TAB)})();
window.addEventListener('popstate',function(e){
  var sh=document.querySelector('.sheetbg'); if(sh){sh.remove();return}
  var t=(e.state&&e.state.tab)||location.hash.slice(1)||'home'; if(TABS.indexOf(t)<0)t='home';
  TAB=t; if(D)draw(); window.scrollTo(0,0);
});
$('refresh').onclick=load;
document.addEventListener('visibilitychange',function(){if(!document.hidden&&D&&Date.now()-D.at>60000)load()});
if(window.TRIPAPI)TRIPAPI.load().then(function(l){TRIPOBJ=l.slice(0,4);ALLTRIPS=TRIPOBJ.concat(PASTOBJ);if(l.length){NEXT=TRIPAPI.label(l[0]);LATER=l.slice(1,4).map(TRIPAPI.label)}if(D)draw()}).catch(function(){});
if(window.TRIPAPI&&TRIPAPI.past)TRIPAPI.past(365).then(function(p){PASTOBJ=p;ALLTRIPS=TRIPOBJ.concat(PASTOBJ);if(D&&/meal|tcard|settle/.test(TAB))draw()});
AUTH.on(function(){load()});
load();
})();
