// לוח מכירות – אנשי השטח
// המודעות נשמרות בגיליון גוגל דרך אותו סקריפט של ההרשמה לטיולים.
// מודעה מוצגת רק אחרי שמנהל משנה את הסטטוס שלה ל"מאושר".
(function(){
var API='https://script.google.com/macros/s/AKfycbyj3uN_e_9SybQouC_2AYeguDRr9NVEn74Vs62KUQmI4tdClYVSWrXX_KZT9Ae9XvjzOQ/exec';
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
function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on')},3000)}
function opt(sel,list,first,labels){sel.textContent='';if(first!=null){var o=document.createElement('option');o.value='';o.textContent=first;sel.appendChild(o)}
  list.forEach(function(v){var e=document.createElement('option');e.value=v;e.textContent=(labels&&labels[v])||v;sel.appendChild(e)})}
function press(group,btn){[].forEach.call(group.querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',String(b===btn))})}
var NOIMG='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#E4E8DE"/></svg>');

/* ---------- load ---------- */
function load(){
  fetch(API+'?action=listings&_='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
    if(!j||!j.ok) throw new Error(j&&j.error||'bad');
    DATA=(j.items||[]).map(function(x){x.img=(x.imgs&&x.imgs[0])||NOIMG;return x}); LOADED=true; render();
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
function showItem(x){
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
    '<p class="tip">טיפ: '+tip+'</p><div id="soldWrap"></div>';
  $('dWa').onclick=function(){window.open(wa(x),'_blank','noopener')};
  $('dSold').onclick=function(){
    var w=$('soldWrap'); if(w.firstChild){w.textContent='';return}
    w.innerHTML='<div class="soldbox"><input id="sCode" inputmode="numeric" maxlength="6" placeholder="קוד המוכר" aria-label="קוד המוכר"><button type="button" id="sGo">הורדת המודעה</button></div><div class="hint">את הקוד קיבלתם כשפרסמתם את המודעה.</div>';
    $('sCode').focus();
    $('sGo').onclick=function(){
      var code=$('sCode').value.replace(/\D/g,''); if(code.length<6){toast('הקוד הוא 6 ספרות');return}
      this.disabled=true;
      fetch(API,{method:'POST',body:JSON.stringify({action:'sold',id:x.id,code:code})}).then(function(r){return r.json()}).then(function(j){
        if(!j.ok) throw new Error(j.error);
        DATA=DATA.filter(function(o){return o.id!==x.id}); $('detail').close(); render(); toast('המודעה סומנה כנמכרה. בהצלחה!');
      }).catch(function(e){$('sGo').disabled=false; toast(String(e&&e.message||'')==='קוד שגוי'?'הקוד לא נכון':'לא הצלחנו לעדכן. נסו שוב')});
    };
  };
  $('detail').showModal(); $('detail').querySelector('.mb').scrollTop=0;
}
[].forEach.call(document.querySelectorAll('#mkt [data-close]'),function(b){b.onclick=function(){b.closest('dialog').close()}});
[].forEach.call(document.querySelectorAll('#mkt dialog'),function(d){d.addEventListener('click',function(e){if(e.target===d)d.close()})});

/* ---------- post form ---------- */
var F={c:'',u:'km',cond:'כמו חדש',pics:[]};
var FORM_HTML=$('pf').innerHTML;
function initForm(){
  F={c:'',u:'km',cond:'כמו חדש',pics:[]};
  opt($('fArea'),AREAS,null); opt($('fYear'),ys,'בחרו שנה'); opt($('fTYear'),ys,'לא חובה');
  [].forEach.call($('sCat').querySelectorAll('button'),function(b){b.onclick=function(){
    press($('sCat'),b); F.c=b.dataset.c; $('eCat').classList.remove('on');
    var veh=F.c!=='acc'&&F.c!=='trl'; $('veh').hidden=!veh; $('accs').hidden=F.c!=='acc'; $('trls').hidden=F.c!=='trl';
    if(veh){var br=BRANDS[CAT[F.c].b]||{}; opt($('fBrand'),Object.keys(br).concat(['אחר']),'בחרו יצרן',BLABEL); opt($('fModel'),[],'בחרו יצרן קודם'); $('fModel').disabled=true; $('vOther').hidden=true;
      F.u=F.c==='moto'?'h':'km'; press($('sUnit'),$('sUnit').querySelector('[data-u="'+F.u+'"]'));}
  }});
  $('fBrand').onchange=function(){
    var br=(BRANDS[CAT[F.c].b]||{})[this.value]||[];
    if(this.value==='אחר'){opt($('fModel'),[],'—');$('fModel').disabled=true;$('vOther').hidden=false;}
    else{opt($('fModel'),br.concat(['אחר']),br.length?'בחרו דגם':'בחרו "אחר" וכתבו');$('fModel').disabled=!this.value;$('vOther').hidden=true;}
  };
  $('fModel').onchange=function(){$('vOther').hidden=this.value!=='אחר'};
  [].forEach.call($('sUnit').querySelectorAll('button'),function(b){b.onclick=function(){press($('sUnit'),b);F.u=b.dataset.u}});
  [].forEach.call($('sCond').querySelectorAll('button'),function(b){b.onclick=function(){press($('sCond'),b);F.cond=b.dataset.v}});
  $('fPrice').oninput=function(){var v=this.value.replace(/\D/g,'').slice(0,7);this.value=v?Number(v).toLocaleString('he-IL'):''};
  $('fMil').oninput=function(){var v=this.value.replace(/\D/g,'').slice(0,7);this.value=v?Number(v).toLocaleString('he-IL'):''};
  $('fPics').onchange=function(){var all=F.pics.concat([].slice.call(this.files));if(all.length>4)toast('אפשר עד 4 תמונות');F.pics=all.slice(0,4);this.value='';drawPics()};
  var EMAP={fPrice:'ePrice',fPhone:'ePhone',fAgree:'eAgree',fBrand:'eBrand',fModel:'eBrand',fVOther:'eBrand',fName:'eName',fTrl:'eTrl'};
  function clr(e){var id=EMAP[e.target.id];if(id)$(id).classList.remove('on')}
  $('pf').oninput=clr; $('pf').onchange=clr;
  $('pf').onsubmit=submit;
}
function drawPics(){
  var P=$('pics'), add=$('addpic'); [].slice.call(P.querySelectorAll('.p')).forEach(function(e){e.remove()});
  F.pics.forEach(function(f,i){var d=document.createElement('div');d.className='p';d.innerHTML='<img alt="">';d.querySelector('img').src=URL.createObjectURL(f);
    var x=document.createElement('button');x.type='button';x.textContent='✕';x.setAttribute('aria-label','הסרת תמונה');x.onclick=function(){F.pics.splice(i,1);drawPics()};d.appendChild(x);P.insertBefore(d,add)});
  add.hidden=F.pics.length>=4;
}
// מקטינים כל תמונה ל-1200 פיקסלים לפני השליחה, כדי שהשליחה תהיה מהירה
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
  var other=veh&&(b==='אחר'||m==='אחר');
  var d={action:'listing',c:F.c,
    brand:veh&&b!=='אחר'?b:'',
    title:F.c==='acc'?$('fName').value.trim():F.c==='trl'?$('fTrl').value.trim():(other?o:m),
    year:veh?$('fYear').value:F.c==='trl'?$('fTYear').value:'',
    mil:veh?$('fMil').value.replace(/\D/g,''):'', unit:veh?F.u:'',
    cond:F.c==='acc'?F.cond:'', price:$('fPrice').value.replace(/\D/g,''), area:$('fArea').value,
    desc:$('fDesc').value.trim().slice(0,1500), phone:$('fPhone').value.replace(/\D/g,''), pics:[]};
  var btn=form.querySelector('[type=submit]'); btn.textContent='שולח…'; form.classList.add('sending');
  Promise.all(F.pics.map(shrink)).then(function(p){d.pics=p;
    return fetch(API,{method:'POST',body:JSON.stringify(d)});
  }).then(function(r){return r.json()}).then(function(j){
    if(!j.ok) throw new Error(j.error||'server');
    form.classList.remove('sending');
    form.innerHTML='<div class="mb"><div class="ok"><b>✓ המודעה נשלחה לאישור</b>אחרי שמנהל הקבוצה יאשר אותה, היא תופיע בלוח.<br><br>הקוד של המודעה שלך:<br><span class="code">'+esc(j.code)+'</span><br><small style="color:var(--muted)">שמרו אותו (למשל צילום מסך). צריך אותו כדי לסמן את המודעה כנמכרה.</small></div></div>';
  }).catch(function(err){
    form.classList.remove('sending'); btn.textContent='שליחה לאישור';
    toast('השליחה נכשלה ('+String(err&&err.message||err).slice(0,40)+'). נסו שוב, או פנו למנהל הקבוצה');
  });
}
$('openPost').onclick=function(){
  if(!$('pf').querySelector('#sCat')){$('pf').innerHTML=FORM_HTML; initForm();}
  $('postDlg').showModal();
};
initForm();
render(); load();
})();
