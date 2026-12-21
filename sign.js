(function(){
// כתובת ה-Web App של Google Apps Script שמקבל את ה-PDF החתום ושולח אותו למייל הקבוצה
var SIGN_URL='https://script.google.com/macros/s/AKfycbzNcqeK4F5dBzrlxob9coQaGiE4Ac9bsMq9M2d0bl1pTDBPDb-iSyz6UNFonVtOekpqHQ/exec';
var MAIL='shetachpeople@gmail.com', WA='https://wa.me/972555707434';
var form=document.getElementById('rf'), pad=document.getElementById('pad'), msg=document.getElementById('msg');
var ctx=pad.getContext('2d'), drawing=false, signed=false, TERMS_OK=false;
var val=function(i){return document.getElementById(i).value.trim()};
var today=new Date().toLocaleDateString('he-IL'); document.getElementById('today').textContent=today;
function white(){ctx.fillStyle='#fff';ctx.fillRect(0,0,pad.width,pad.height);signed=false}
white();
function pos(e){var r=pad.getBoundingClientRect();return [(e.clientX-r.left)*pad.width/r.width,(e.clientY-r.top)*pad.height/r.height]}
pad.addEventListener('pointerdown',function(e){drawing=true;pad.setPointerCapture(e.pointerId);var p=pos(e);ctx.beginPath();ctx.moveTo(p[0],p[1])});
pad.addEventListener('pointermove',function(e){if(!drawing)return;var p=pos(e);ctx.lineTo(p[0],p[1]);ctx.lineWidth=3;ctx.lineCap='round';ctx.strokeStyle='#111';ctx.stroke();signed=true});
['pointerup','pointercancel'].forEach(function(n){pad.addEventListener(n,function(){drawing=false})});
document.getElementById('clear').onclick=white;

/* ---------- בניית ה-PDF בדפדפן: דפי A4 מצוירים על canvas ונארזים בקובץ PDF ---------- */
var PW=1240, PH=1754, M=100, FONT="'Heebo','Arial Hebrew',Arial,sans-serif";
function termsBlocks(){
  var out=[]; document.querySelectorAll('.terms>*').forEach(function(n){
    if(n.tagName==='H3') out.push({t:'h',x:n.textContent});
    else if(n.tagName==='P') out.push({t:'p',x:n.textContent});
    else if(n.tagName==='UL') n.querySelectorAll('li').forEach(function(li){out.push({t:'li',x:'• '+li.textContent})});
  }); return out;
}
function buildPages(d){
  var pages=[], c, g, y;
  function newPage(){c=document.createElement('canvas'); c.width=PW; c.height=PH; g=c.getContext('2d');
    g.fillStyle='#fff'; g.fillRect(0,0,PW,PH); g.fillStyle='#111'; g.direction='rtl'; g.textAlign='right'; y=M; pages.push(c)}
  function lines(text,w){var words=text.split(' '),cur='',res=[];
    words.forEach(function(wd){var t=cur?cur+' '+wd:wd; if(g.measureText(t).width>w&&cur){res.push(cur);cur=wd}else cur=t});
    if(cur) res.push(cur); return res}
  function para(text,size,bold,gap,indent){
    g.font=(bold?'700 ':'400 ')+size+'px '+FONT; var lh=Math.round(size*1.5);
    lines(text,PW-2*M-(indent||0)).forEach(function(l){
      if(y+lh>PH-M){newPage(); g.font=(bold?'700 ':'400 ')+size+'px '+FONT}
      g.fillText(l,PW-M-(indent||0),y+size); y+=lh});
    y+=gap}
  function need(h){if(y+h>PH-M) newPage()}
  newPage();
  para('תקנון קבוצת "אנשי השטח" - תקנון חתום',44,true,10);
  para('חתימה חד-פעמית: התקנון תקף לכל הטיולים של הקבוצה.',24,false,20);
  termsBlocks().forEach(function(b){
    if(b.t==='h') {need(90); para(b.x,28,true,6)} else para(b.x,24,false,b.t==='li'?2:10,b.t==='li'?30:0)});
  need(560);
  y+=10; para('פרטי המשתתף/ת',30,true,8);
  [['שם מלא',d.name],['מייל (מאומת דרך Google)',d.email||'—'],['תעודת זהות',d.id],['טלפון',d.phone],['יצרן הכלי',d.make],['דגם',d.model],['מספר רישוי',d.plate],['תאריך החתימה',d.date]].forEach(function(r){para(r[0]+': '+r[1],26,false,2)});
  y+=14; para('המשתתף/ת סימן/ה שקרא/ה את התקנון וההצהרה ומסכים/ה לכל תנאיהם.',24,false,10);
  para('חתימה:',28,true,6);
  g.drawImage(pad,PW-M-420,y,420,Math.round(420*pad.height/pad.width)); g.strokeStyle='#999'; g.strokeRect(PW-M-420,y,420,Math.round(420*pad.height/pad.width));
  pages.forEach(function(p,i){var h=p.getContext('2d'); h.direction='rtl'; h.textAlign='center'; h.fillStyle='#666'; h.font='20px '+FONT; h.fillText('עמוד '+(i+1)+' מתוך '+pages.length,PW/2,PH-50)});
  return pages;
}
function jpegBytes(c){var b=atob(c.toDataURL('image/jpeg',0.82).split(',')[1]),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function makePdf(pages){
  var enc=new TextEncoder(), parts=[], off=0, xref=[];
  function add(x){var u=typeof x==='string'?enc.encode(x):x; parts.push(u); off+=u.length}
  function obj(n,body,stream){xref[n]=off; add(n+' 0 obj\n'+body+(stream?'\nstream\n':'\nendobj\n')); if(stream){add(stream); add('\nendstream\nendobj\n')}}
  var n=pages.length, kids=[]; for(var i=0;i<n;i++) kids.push((4+i*3)+' 0 R');
  add('%PDF-1.4\n');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>'); obj(2,'<< /Type /Pages /Kids ['+kids.join(' ')+'] /Count '+n+' >>');
  pages.forEach(function(c,i){var p=4+i*3, jb=jpegBytes(c), cs='q 595 0 0 842 0 0 cm /Im0 Do Q';
    obj(p,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 '+(p+1)+' 0 R >> >> /Contents '+(p+2)+' 0 R >>');
    obj(p+1,'<< /Type /XObject /Subtype /Image /Width '+c.width+' /Height '+c.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jb.length+' >>',jb);
    obj(p+2,'<< /Length '+cs.length+' >>',enc.encode(cs))});
  var total=3+n*3, x=off; add('xref\n0 '+(total+1)+'\n0000000000 65535 f \n');
  for(var k=1;k<=total;k++) add(('0000000000'+xref[k]).slice(-10)+' 00000 n \n');
  add('trailer\n<< /Size '+(total+1)+' /Root 1 0 R >>\nstartxref\n'+x+'\n%%EOF');
  var all=new Uint8Array(off),pos=0; parts.forEach(function(u){all.set(u,pos);pos+=u.length}); return all;
}
function b64(u){var s='',ch=0x8000;for(var i=0;i<u.length;i+=ch)s+=String.fromCharCode.apply(null,u.subarray(i,i+ch));return btoa(s)}

function mailFallback(d){
  location.href='mailto:'+MAIL+'?subject='+encodeURIComponent('הרשמה ואישור תקנון - '+d.trip+' - '+d.name)+'&body='+encodeURIComponent('טיול: '+d.trip+'\nשם מלא: '+d.name+'\nתעודת זהות: '+d.id+'\nטלפון: '+d.phone+'\nכלי: '+d.vehicle+'\nמגיעים בכלי: '+d.pax+'\nמספר רישוי: '+d.plate+'\nתאריך: '+d.date+'\n\nמצורף המסמך החתום (PDF).\n\nקראתי את תקנון קבוצת אנשי השטח ואת הצהרת המשתתף ואני מסכים/ה לכל תנאיהם.');
}
var pdfBytes=null;
function fname(d){return 'אישור-תקנון-'+d.name.replace(/[^\u0590-\u05FFA-Za-z0-9 ]/g,'').trim().replace(/ +/g,'-')+'.pdf'}
function savePdf(d){
  var blob=new Blob([pdfBytes],{type:'application/pdf'}), a=document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download=fname(d); document.body.appendChild(a); a.click(); a.remove();
}
function sharePdf(d){
  var f=new File([pdfBytes],fname(d),{type:'application/pdf'});
  if(navigator.canShare&&navigator.canShare({files:[f]})) return navigator.share({files:[f],title:'אישור תקנון - '+d.name,text:'אישור תקנון והרשמה לטיול: '+d.trip+'\nנא לשלוח ל-'+MAIL});
  return Promise.reject(new Error('noshare'));
}
// כשהשליחה האוטומטית לא עובדת: שומרים את ה-PDF החתום אצל המשתתף ופותחים לו מייל מוכן אליכם, רק צריך לצרף את הקובץ
function fail(d,why){
  var b=document.getElementById('send'); b.disabled=false;
  if(TERMS_OK){msg.style.color='#B3261E';msg.textContent='ההרשמה לא נשלחה'+(why?' ('+why+')':'')+'. נסו שוב בעוד רגע.';return}
  msg.innerHTML='השליחה האוטומטית לא זמינה כרגע'+(why?' ('+why+')':'')+'. כדי להשלים את ההרשמה:<br><button type="button" id="sharebtn" class="ghost">1. שמירה/שיתוף של המסמך החתום (PDF)</button><br><button type="button" id="mailbtn" class="ghost">2. פתיחת מייל לאישור (לצרף את הקובץ)</button><br>או פנו למנהל הקבוצה: <a href="'+WA+'">וואטסאפ</a>';
  document.getElementById('sharebtn').onclick=function(){sharePdf(d).catch(function(){savePdf(d)})};
  document.getElementById('mailbtn').onclick=function(){mailFallback(d)};
}
// בדיקת שדות: שדה שגוי או ריק מסומן באדום עם הסבר מתחתיו

// התקנון נחתם פעם אחת: מי שכבר חתם רואה טופס הרשמה קצר, בלי תקנון וחתימה
var INFO={}, SERVER_V=0, EDITING=false;
function $i(i){return document.getElementById(i)}
function setv(id,v){var el=$i(id);if(el&&v!=null&&String(v).trim())el.value=String(v).trim()}
function editNote(show){
  var e=$i('editNote');
  if(!show){if(e)e.remove();return}
  if(!e){e=document.createElement('p');e.id='editNote';e.className='editnote';var h=form.querySelector('h2.t1');h.parentNode.insertBefore(e,h)}
  e.innerHTML='✏️ <b>משנים פרטים או כלי?</b> בגלל שהפרטים מופיעים בתקנון החתום, צריך לחתום עליו שוב עם הפרטים החדשים.<br><button type="button" id="undoEdit">ביטול השינוי, הפרטים הקודמים נכונים</button>';
  $i('undoEdit').onclick=function(){EDITING=false;setTermsMode(true);form.scrollIntoView({behavior:'smooth',block:'start'})};
}
function setTermsMode(ok,info){
  TERMS_OK=!!ok; if(info)INFO=info;
  [].forEach.call(document.querySelectorAll('.t1'),function(el){el.hidden=TERMS_OK});
  var note=$i('signedNote'), btn=$i('send'), lb=$i('lockBox'), okw=$i('okWrap');
  var need=!INFO.make||!INFO.model; // הרשמות ישנות: בלי יצרן ודגם
  if(TERMS_OK){
    setv('n',INFO.name);setv('t',INFO.phone);setv('p',INFO.plate);setv('mk',INFO.make);setv('md',INFO.model);
    var rows=[['שם מלא',INFO.name],['טלפון',INFO.phone]];
    if(need){if(INFO.vehicle)rows.push(['כלי',INFO.vehicle])}else{rows.push(['יצרן',INFO.make],['דגם',INFO.model])}
    rows.push(['מספר רישוי',INFO.plate]);
    lb.innerHTML='<dl>'+rows.map(function(r){return '<dt>'+r[0]+'</dt><dd></dd>'}).join('')+'</dl><button type="button" class="chg" id="chgBtn">שינוי פרטים או החלפת כלי<small>מחייב חתימה מחדש על התקנון</small></button>';
    [].forEach.call(lb.querySelectorAll('dd'),function(dd,i){dd.textContent=rows[i][1]||'—'});
    $i('chgBtn').onclick=function(){EDITING=true;setTermsMode(false);var h=form.querySelector('h2.t1');if(h)h.scrollIntoView({behavior:'smooth',block:'start'})};
    lb.hidden=false;
    [].forEach.call(document.querySelectorAll('#editBox .ed'),function(el){el.hidden=!(need&&el.classList.contains('mk'))});
    okw.hidden=false; $i('ok').checked=false; editNote(false);
    note.hidden=false; note.textContent='✓ כבר חתמתם על התקנון'+(INFO.date?' ('+INFO.date+')':'')+'. הפרטים שלכם שמורים: בדקו שהם נכונים, סמנו ✓ וציינו כמה מגיעים בכלי.'+(need?' חסרים רק יצרן ודגם הכלי, ממלאים אותם פעם אחת.':'');
    btn.textContent='הרשמה לטיול';
  }else{
    lb.hidden=true; okw.hidden=true;
    [].forEach.call(document.querySelectorAll('#editBox .ed'),function(el){el.hidden=false});
    editNote(EDITING); note.hidden=true; btn.textContent='חתימה ושליחה';
  }
}
function checkTerms(a){
  var tripNow=function(){return (document.getElementById('d')||{}).value||''};
  var go=function(){
    fetch(SIGN_URL,{method:'POST',body:JSON.stringify({action:'termsStatus',idToken:a.t,trip:tripNow()})}).then(function(r){return r.json()})
    .then(function(j){SERVER_V=(j&&j.v)||0;setTermsMode(j&&j.ok&&j.signed,j&&j.info); if(j&&j.registered)alreadyIn()}).catch(function(){setTermsMode(false)});
  };
  // מחכים שהטיול הקרוב ייטען מהיומן, כדי לבדוק אם כבר נרשמו אליו
  var tries=0; (function wait(){ if(tripNow()||tries++>20) go(); else setTimeout(wait,250) })();
}
// כבר רשומים לטיול הזה: במקום הטופס מציגים הודעה
function alreadyIn(){
  form.innerHTML='<div class="done" role="status"><div class="v">✓</div><h2>אתם כבר רשומים לטיול הזה</h2><p>אין צורך להירשם שוב. אפשר לראות את ההרשמה, וגם לבטל אותה, ב<a href="account.html">אזור האישי</a>.</p><a href="index.html">חזרה לדף הבית</a></div>';
  var i=document.getElementById('regIntro'); if(i)i.hidden=true;
}
// הרשמה לטיול רק אחרי כניסה עם Google: המייל המאומת מופיע במסמך החתום
(function(){
  var g=document.createElement('div'); g.className='reggate'; form.parentNode.insertBefore(g,form);
  var intro=document.getElementById('regIntro');
  function draw(a){
    if(a){
      form.hidden=false; if(intro)intro.hidden=false; g.className='reggate on';
      g.innerHTML='<span>נרשמים בתור <b></b></span> <button type="button">לא אתם? התנתקות</button>';
      g.querySelector('b').textContent=a.email; g.querySelector('button').onclick=function(){AUTH.signOut()};
      var n=document.getElementById('n'); if(n&&!n.value.trim()&&a.name)n.value=a.name;
      checkTerms(a);
    }else{
      form.hidden=true; if(intro)intro.hidden=true; g.className='reggate locked';
      g.innerHTML='<div class="lk" aria-hidden="true"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>'+
        '<h2>התחברו כדי להמשיך</h2><p>ההרשמה לטיולים פתוחה לחברי הקבוצה שמתחברים עם חשבון Google.</p><div class="gb"></div>'+
        '<p class="sm">אין לכם חשבון Google? אפשר ליצור חשבון חינם גם עם המייל הקיים שלכם, גם באייפון.</p>';
      AUTH.button(g.querySelector('.gb'),{text:'continue_with'});
    }
  }
  AUTH.on(draw); draw(AUTH.get());
})();
form.noValidate=true;
function idOk(v){v=v.replace(/\D/g,'');if(v.length<5||v.length>9)return false;v=('000000000'+v).slice(-9);var s=0;for(var i=0;i<9;i++){var x=+v[i]*((i%2)+1);s+=x>9?x-9:x}return s%10===0}
var RULES={
  d:[function(v){return v.trim().length>1},'אין כרגע טיול פתוח להרשמה'],
  n:[function(v){return v.trim().split(/\s+/).filter(function(w){return w.length>1}).length>=2},'כתבו שם מלא: שם פרטי ושם משפחה'],
  z:[idOk,'מספר תעודת הזהות לא תקין. בדקו את הספרות (כולל ספרת ביקורת)'],
  t:[function(v){var p=v.replace(/\D/g,'').replace(/^972/,'0');return /^0\d{8,9}$/.test(p)},'מספר טלפון לא תקין. למשל: 050-1234567'],
  mk:[function(v){return v.trim().length>1},'כתבו את יצרן הכלי, למשל Polaris'],
  md:[function(v){return v.trim().length>0},'כתבו את דגם הכלי, למשל RZR XP 1000'],
  pax:[function(v){return /^\d+$/.test(v)},'בחרו כמה מגיעים בכלי, כולל הנהג'],
  p:[function(v){var p=v.replace(/[\s-]/g,'');return /^\d{5,8}$/.test(p)},'מספר רישוי לא תקין: 5 עד 8 ספרות']
};
function errEl(el){var box=el.closest('label')||el, e=box.nextElementSibling;
  if(!e||!e.classList||!e.classList.contains('ferr')){e=document.createElement('p');e.className='ferr';e.id=(el.id||'pad')+'-err';e.setAttribute('role','alert');box.parentNode.insertBefore(e,box.nextSibling)}return e}
function setErr(el,text){var e=errEl(el);e.textContent=text||'';e.hidden=!text;el.classList.toggle('bad',!!text);
  if(el.tagName==='INPUT'){el.setAttribute('aria-invalid',text?'true':'false');if(text)el.setAttribute('aria-describedby',e.id);else el.removeAttribute('aria-describedby')}
  var lb=el.closest('label');if(lb)lb.classList.toggle('bad',!!text)}
function checkField(id){var el=document.getElementById(id),r=RULES[id];var ok=r[0](el.value);setErr(el,ok?'':(el.value.trim()?r[1]:'שדה חובה. '+r[1]));return ok}
function checkAll(){
  var bad=[];
  Object.keys(RULES).forEach(function(id){var el=document.getElementById(id);if(el.closest('[hidden]')){setErr(el,'');return}if(!checkField(id))bad.push(el)});
  if(TERMS_OK){var ok=document.getElementById('ok');setErr(ok,ok.checked?'':'סמנו שהפרטים נכונים');if(!ok.checked)bad.push(ok)}
  if(!TERMS_OK){
  var ag=document.getElementById('agree'); setErr(ag,ag.checked?'':'צריך לסמן שקראתם ומסכימים לתקנון'); if(!ag.checked)bad.push(ag);
  setErr(pad,signed?'':'חסרה חתימה. חתמו באצבע בתוך המסגרת'); if(!signed)bad.push(pad);
  }
  bad.sort(function(a,b){return a.compareDocumentPosition(b)&4?-1:1});
  return bad;
}
Object.keys(RULES).forEach(function(id){var el=document.getElementById(id);
  el.addEventListener('blur',function(){if(el.value.trim()||el.classList.contains('bad'))checkField(id)});
  el.addEventListener('input',function(){if(el.classList.contains('bad'))checkField(id)})});
document.getElementById('agree').addEventListener('change',function(){if(this.checked)setErr(this,'')});
document.getElementById('ok').addEventListener('change',function(){if(this.checked)setErr(this,'')});
document.getElementById('pax').addEventListener('change',function(){checkField('pax')});
// הצעות ליצרן ולדגם מתוך רשימת לוח המכירות
(function(){var B=window.MKT_BRANDS||{},M={};Object.keys(B).forEach(function(c){Object.keys(B[c]).forEach(function(b){M[b]=(M[b]||[]).concat(B[c][b])})});
  var ml=document.getElementById('mkList'),dl=document.getElementById('mdList');
  Object.keys(M).sort().forEach(function(b){var o=document.createElement('option');o.value=b;ml.appendChild(o)});
  function models(){dl.textContent='';var l=M[document.getElementById('mk').value.trim()]||[];l.filter(function(x,i){return l.indexOf(x)===i}).forEach(function(m){var o=document.createElement('option');o.value=m;dl.appendChild(o)})}
  document.getElementById('mk').addEventListener('input',models);models();
})();
pad.addEventListener('pointerup',function(){if(signed)setErr(pad,'')});
form.addEventListener('submit',function(e){
  e.preventDefault();
  var bad=checkAll();
  if(bad.length){msg.textContent=bad.length===1?'יש שדה אחד שצריך לתקן (מסומן באדום)':'יש '+bad.length+' שדות שצריך לתקן (מסומנים באדום)';msg.style.color='#B3261E';bad[0].scrollIntoView({behavior:'smooth',block:'center'});if(bad[0].focus&&bad[0]!==pad)setTimeout(function(){bad[0].focus({preventScroll:true})},350);return}
  msg.style.color='';
  var ga=window.AUTH&&AUTH.get(); if(!ga){AUTH.require('ההתחברות פגה. התחברו שוב עם Google כדי לשלוח את ההרשמה.');return}
  var d={trip:val('d'),name:val('n'),id:val('z'),phone:val('t'),make:val('mk'),model:val('md'),plate:val('p'),pax:val('pax'),date:today,email:ga.email,idToken:ga.t};
  d.vehicle=(d.make+' '+d.model).trim();
  if(SERVER_V<25)d.vehicle+=' · '+d.pax+' מגיעים'; // שרת ישן שעוד לא שומר את מספר המגיעים
  var b=document.getElementById('send'); b.disabled=true;
  if(TERMS_OK){delete d.id; msg.textContent='שולח...';}else msg.textContent='מכין את המסמך החתום...';
  (TERMS_OK?Promise.resolve('skip'):document.fonts&&document.fonts.load?Promise.all([document.fonts.load('400 24px Heebo'),document.fonts.load('700 24px Heebo')]).catch(function(){}):Promise.resolve()).then(function(x){
    if(TERMS_OK) return fetch(SIGN_URL,{method:'POST',body:JSON.stringify(d)});
    pdfBytes=makePdf(buildPages(d)); d.pdf=b64(pdfBytes);
    msg.textContent='שולח...';
    return fetch(SIGN_URL,{method:'POST',body:JSON.stringify(d)});
  }).then(function(r){return r.json()}).then(function(j){
    if(!j.ok) throw new Error(j.error||'server');
    if(j.already){alreadyIn();form.scrollIntoView({behavior:'smooth',block:'center'});return}
    if(window.track)track('trip_registered',{trip:d.trip.slice(0,60)});
    form.innerHTML='<div class="done" role="status"><div class="v">✓</div><h2>איזה כיף, נרשמתם!</h2>'+(TERMS_OK?'':'<p>✍️ התקנון נחתם. מעכשיו נרשמים לטיולים בלי לחתום שוב.</p>')+'<p>קיבלנו את ההרשמה ('+(+d.pax===1?'מגיע אחד בכלי':d.pax+' מגיעים בכלי')+'). אנחנו יוצאים בשיירה קטנה ולכן המקומות מוגבלים, אז נעדכן אתכם בקרוב אם יש מקום.</p><p>את ההרשמה אפשר לראות, וגם לבטל, ב<a href="account.html">אזור האישי</a>.</p><a href="index.html">חזרה לדף הבית</a></div>'; form.scrollIntoView({behavior:'smooth',block:'center'});
  }).catch(function(err){ fail(d,String(err&&err.message||err).slice(0,60)) });
});
})();
