// כרטיסי מוצרים: לחיצה על כל הכרטיס פותחת את הקישור, כפתור שיתוף לכל מוצר,
// ובדף "קישורים מומלצים" גם רשימה של כל המוצרים מכל הקטגוריות.
(function(){
var SHARE='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>';
function txt(el){return (el&&el.textContent||'').replace(/\s+/g,' ').trim()}
function toast(t){var e=document.getElementById('ptoast');if(!e){e=document.createElement('div');e.id='ptoast';document.body.appendChild(e)}e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on')},2200)}

// מחירים מעודכנים מלוח הניהול (נשמרים בגיליון), לפי קישור הקנייה
var PRICES=null, priceWait=[];
function priceLine(card){var b=card.querySelector('a[rel~="sponsored"]');var p=card.querySelector('p[style*="margin: auto 0 0"]');return b&&p?[b.getAttribute('href'),p]:null}
// תאריך עדכון המחיר: המחיר החדש יותר מנצח, בין לוח הניהול לבין המחיר הכתוב באתר
function setUpd(card,u){var x=priceLine(card);if(!x)return;var d=u||card.dataset.upd;if(!d)return;var e=card.querySelector('.pupd');if(!e){e=document.createElement('p');e.className='pupd';x[1].parentNode.insertBefore(e,x[1].nextSibling)}e.textContent='המחיר עודכן ב-'+d}
function dateVal(d){var m=String(d||'').match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})$/);if(!m)return 0;var y=+m[3];if(y<100)y+=2000;return y*10000+(+m[2])*100+(+m[1])}
function applyPrice(card){if(!PRICES){setUpd(card);priceWait.push(card);return}var x=priceLine(card),P=x&&PRICES[x[0]];var useSheet=P&&P.t&&dateVal(P.u)>=dateVal(card.dataset.upd);if(useSheet)x[1].textContent=P.t;setUpd(card,useSheet?P.u:'')}
if(window.API_URL)fetch(API_URL+'?action=prices').then(function(r){return r.json()}).then(function(j){PRICES=j.prices||{};priceWait.splice(0).forEach(applyPrice)}).catch(function(){PRICES={};priceWait=[]});
function enhance(card,url){
  if(card.dataset.pc) return; card.dataset.pc='1'; applyPrice(card);
  var buy=card.querySelector('a[rel~="sponsored"]'); if(!buy) return;
  var name=txt(card.querySelector('h2'));
  card.classList.add('pcard');
  // שורת כפתורים: "לקנייה" + שיתוף
  var row=document.createElement('div'); row.className='pacts';
  buy.parentNode.insertBefore(row,buy); row.appendChild(buy);
  var sh=document.createElement('button'); sh.type='button'; sh.className='pshare'; sh.setAttribute('aria-label','שיתוף '+name); sh.innerHTML=SHARE;
  row.appendChild(sh);
  sh.onclick=function(e){
    e.stopPropagation();
    var link=new URL(url,location.href).href;
    var pr=card.querySelector('p[style*="margin: auto 0 0"]'), price=txt(pr);
    var text=name+(price?' · '+price:'')+'\nמצאתי באתר של אנשי השטח:';
    if(window.track) track('share_product',{item_name:name.slice(0,80)});
    if(navigator.share){navigator.share({title:name,text:text,url:link}).catch(function(){});return}
    window.open('https://wa.me/?text='+encodeURIComponent(text+'\n'+link),'_blank','noopener');
  };
  // לחיצה בכל מקום בכרטיס פותחת את הקישור (דרך הכפתור עצמו, כדי שהספירה תמשיך לעבוד)
  card.addEventListener('click',function(e){
    if(e.target.closest('a,button')) return;
    var s=window.getSelection&&String(window.getSelection()); if(s) return;
    buy.click();
  });
}

// מוצרים בדף הנוכחי
var here=location.pathname.split('/').pop()||'index.html';
[].forEach.call(document.querySelectorAll('article[id]'),function(a){enhance(a,here+'#'+a.id)});

// הדגשה כשמגיעים מקישור ששותף (#item2)
function flash(){var id=location.hash.slice(1); if(!/^item\d+$/.test(id)) return; var a=document.getElementById(id); if(!a) return;
  a.scrollIntoView({block:'center'}); a.classList.add('pflash'); setTimeout(function(){a.classList.remove('pflash')},2400)}
if(document.readyState==='complete') flash(); else window.addEventListener('load',flash);

// דף הקישורים: כל המוצרים מכל הקטגוריות
var cats=[].slice.call(document.querySelectorAll('a[href$=".html"][style*="flex: 1 1 240px"]'));
if(!cats.length||!document.getElementById('allProducts')) return;
var box=document.getElementById('allProducts'), grid=box.querySelector('.pgrid'), chips=box.querySelector('.pchips');
grid.innerHTML='<p class="pload">טוען מוצרים…</p>';
Promise.all(cats.map(function(c){
  var page=c.getAttribute('href'), cat=txt(c.querySelector('span[style*="22px"]'))||page;
  return fetch(page,{cache:'no-cache'}).then(function(r){return r.text()}).then(function(h){
    var doc=new DOMParser().parseFromString(h,'text/html');
    return [].map.call(doc.querySelectorAll('article[id]'),function(a){return {page:page,cat:cat,el:a}});
  }).catch(function(){return []});
})).then(function(lists){
  var all=[].concat.apply([],lists); grid.innerHTML='';
  if(!all.length){grid.innerHTML='<p class="pload">לא הצלחנו לטעון את המוצרים כרגע.</p>';return}
  var names=[];
  all.forEach(function(p){
    var a=document.importNode(p.el,true); a.removeAttribute('id'); a.dataset.cat=p.cat;
    [].forEach.call(a.querySelectorAll('img'),function(im){im.loading='lazy'});
    var tag=document.createElement('span'); tag.className='pcat'; tag.textContent=p.cat;
    var body=a.children[1]; if(body) body.insertBefore(tag,body.firstChild);
    grid.appendChild(a); enhance(a,p.page+'#'+p.el.id);
    if(names.indexOf(p.cat)<0) names.push(p.cat);
  });
  box.querySelector('.pcount').textContent=all.length+' מוצרים';
  // סינון מהיר לפי קטגוריה
  chips.innerHTML=['הכול'].concat(names).map(function(n,i){return '<button type="button" class="pchip'+(i?'':' on')+'">'+n+'</button>'}).join('');
  [].forEach.call(chips.children,function(b,i){b.onclick=function(){
    [].forEach.call(chips.children,function(x){x.classList.toggle('on',x===b)});
    [].forEach.call(grid.children,function(a){a.hidden=!!i&&a.dataset.cat!==b.textContent});
  }});
});
})();
