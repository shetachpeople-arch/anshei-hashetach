// האזור האישי: פרטי החשבון, המודעות שלי וההרשמות שלי לטיולים
(function(){
var box=document.getElementById('acct');
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function post(d){return fetch(API_URL,{method:'POST',body:JSON.stringify(d)}).then(function(r){return r.json()}).then(function(j){if(!j.ok)throw new Error(j.error||'server');return j})}
var ST={'ממתין':['ממתינה לאישור','wait'],'מאושר':['באוויר','live'],'נדחה':['לא אושרה','no'],'נמכר':['נמכרה','']};
function nis(n){return Number(n).toLocaleString('he-IL')+' ₪'}

function draw(a){
  if(!a){
    box.innerHTML='<div class="acard center"><h2>האזור האישי</h2><p>התחברו עם חשבון Google כדי לפרסם מודעות, לנהל אותן מכל מכשיר ולהירשם לטיולים.</p><div class="gb"></div></div>';
    AUTH.button(box.querySelector('.gb')); return;
  }
  box.innerHTML=
    '<div class="acard prof"><span class="pav"></span><div><b class="pn"></b><span class="pe"></span></div><button type="button" class="out">התנתקות</button></div>'+
    '<div class="aquick"><a href="market.html#post" class="q1">＋ פרסום מודעה</a><a href="register.html" class="q2">הרשמה לטיול</a></div>'+
    '<div class="acard"><h2>המודעות שלי</h2><div id="ads"><p class="muted">טוען…</p></div></div>'+
    '<div class="acard"><h2>ההרשמות שלי לטיולים</h2><div id="regs"><p class="muted">טוען…</p></div></div>'+
    '<div class="acard" id="histCard" hidden><h2>היסטוריית הטיולים שלי</h2><div id="hist"></div></div>';
  var av=box.querySelector('.pav'); if(a.pic){var im=document.createElement('img');im.src=a.pic;im.alt='';im.referrerPolicy='no-referrer';av.appendChild(im)}else av.textContent=(a.first||a.email).charAt(0);
  box.querySelector('.pn').textContent=a.name||a.first||''; box.querySelector('.pe').textContent=a.email;
  var keep=document.createElement('small'); keep.className='pkeep'; keep.textContent=String(a.t).indexOf('s1.')===0?'החיבור שמור עד '+new Date(a.exp*1000).toLocaleDateString('he-IL'):'מחובר'; box.querySelector('.pe').after(keep);
  box.querySelector('.out').onclick=function(){AUTH.signOut()};

  if(a.email==='shetachpeople@gmail.com'){
    var st=document.createElement('div');st.className='acard admin';st.innerHTML='<a href="admin.html" class="adminlink">פתיחת לוח הניהול ←</a><h2>סטטיסטיקות (מנהל)</h2><div id="stats"><p class="muted">טוען…</p></div>';
    box.insertBefore(st,box.querySelector('.aquick').nextSibling);
    post({action:'stats',idToken:a.t}).then(function(s){
      var A=s.ads||{}, kp=function(n,l){return '<div class="kpi"><b>'+n+'</b><span>'+l+'</span></div>'};
      document.getElementById('stats').innerHTML=
        '<div class="kpis">'+kp(s.users,'משתמשים רשומים')+kp(s.newWeek,'חדשים השבוע')+kp(s.activeWeek,'פעילים השבוע')+kp(s.regs,'הרשמות לטיולים')+kp(A['מאושר']||0,'מודעות באוויר')+kp(A['ממתין']||0,'ממתינות לאישור')+'</div>'+
        (function(){var L=s.clicks||[],K={buy_click:'לחיצות "לקנייה"',seller_whatsapp:'פניות למוכרים בוואטסאפ',ad_view:'צפיות במודעות',share_ad:'שיתופי מודעות'},out='';
          Object.keys(K).forEach(function(k){var r=L.filter(function(x){return x.kind===k}).slice(0,8);if(r.length)out+='<h3>'+K[k]+'</h3>'+r.map(function(x){return '<div class="srow"><span>'+esc(x.item)+'</span><b>'+x.n+'</b></div>'}).join('')});
          return out||'<h3>לחיצות</h3><p class="muted">עדיין אין לחיצות. הנתונים יתחילו להצטבר מעכשיו.</p>'})()+
        (s.trips&&s.trips.length?'<h3>הרשמות לפי טיול</h3>'+s.trips.map(function(t){return '<div class="srow"><span>'+esc(t.trip)+'</span><b>'+t.n+'</b></div>'}).join(''):'')+
        (s.recent&&s.recent.length?'<h3>נכנסו לאחרונה</h3>'+s.recent.map(function(u){return '<div class="srow"><span>'+esc(u.name||u.email)+'<small>'+esc(u.email)+'</small></span><b>'+esc(u.last)+'</b></div>'}).join(''):'');
    }).catch(function(e){document.getElementById('stats').innerHTML='<p class="muted">לא הצלחנו לטעון ('+esc(e.message)+')</p>'});
  }
  post({action:'mine',idToken:a.t}).then(function(j){
    var el=document.getElementById('ads'), L=j.items||[];
    // שומרים גם במכשיר, כדי שלוח המכירות יזהה את המודעות
    try{var my=JSON.parse(localStorage.getItem('myAds')||'[]');L.forEach(function(o){if(!my.some(function(m){return m.id===o.id}))my.unshift(o)});localStorage.setItem('myAds',JSON.stringify(my))}catch(e){}
    if(!L.length){el.innerHTML='<p class="muted">עדיין לא פרסמתם מודעות.</p>';return}
    el.innerHTML='';
    L.forEach(function(o){
      var row=document.createElement('div');row.className='arow';row.innerHTML='<div><b></b><span class="s">…</span></div>';
      row.querySelector('b').textContent=o.t; el.appendChild(row);
      post({action:'get',id:o.id,token:o.token}).then(function(g){var it=g.item,st=ST[it.status]||[it.status,''];if(it.status==='מאושר'&&it.days>30)st=['פג תוקף',''];
        row.querySelector('b').textContent=o.t+' · '+nis(it.price);var s=row.querySelector('.s');s.textContent=st[0];s.className='s '+st[1]}).catch(function(){row.querySelector('.s').textContent='לא זמינה'});
    });
    var m=document.createElement('a');m.href='market.html#mine';m.className='alink';m.textContent='לניהול המודעות (עריכה, נמכר, מחיקה) ←';el.appendChild(m);
  }).catch(function(e){document.getElementById('ads').innerHTML='<p class="muted">'+(/להתחבר/.test(e.message)?'צריך להתחבר מחדש.':'לא הצלחנו לטעון ('+esc(e.message)+').')+'</p>'; if(/להתחבר/.test(e.message))AUTH.signOut()});

  loadRegs(a);
}
function regStatus(r){
  if(r.status==='בוטל - אין מקום') return ['בוטלה · השיירה מלאה','no'];
  if(r.status==='בוטל ע"י המנהל') return ['ההרשמה בוטלה','no'];
  if(/^בוטל/.test(r.status)) return ['ביטלתם את ההרשמה','no'];
  return ['רשומים · נרשמתם ב-'+r.date,'live'];
}
function loadRegs(a){
  post({action:'myRegs',idToken:a.t}).then(function(j){
    var el=document.getElementById('regs'), L=j.items||[];
    var now=L.filter(function(r){return !r.past}), hist=L.filter(function(r){return r.past&&!/^בוטל/.test(r.status)});
    el.innerHTML=now.length?'':'<p class="muted">אין הרשמות לטיולים קרובים.</p>';
    now.forEach(function(r){
      var st=regStatus(r), row=document.createElement('div'); row.className='arow';
      row.innerHTML='<div><b></b><span class="s '+st[1]+'"></span></div>';
      row.querySelector('b').textContent=r.trip; row.querySelector('.s').textContent=st[0];
      if(!/^בוטל/.test(r.status)){
        var x=document.createElement('button'); x.type='button'; x.className='rcancel'; x.textContent='ביטול הרשמה';
        x.onclick=function(){
          if(!x.classList.contains('sure')){x.classList.add('sure');x.textContent='לבטל? לחצו שוב';setTimeout(function(){if(x.isConnected&&!x.disabled){x.classList.remove('sure');x.textContent='ביטול הרשמה'}},4000);return}
          x.disabled=true; x.textContent='מבטל…';
          post({action:'cancelReg',idToken:a.t,t:r.t}).then(function(){if(window.track)track('trip_cancelled',{trip:String(r.trip).slice(0,60)});loadRegs(a)})
          .catch(function(e){x.disabled=false;x.classList.remove('sure');x.textContent='ביטול הרשמה';alert('לא הצלחנו לבטל: '+e.message)});
        };
        row.appendChild(x);
      }
      el.appendChild(row);
    });
    var hc=document.getElementById('histCard'); hc.hidden=!hist.length;
    document.getElementById('hist').innerHTML=hist.map(function(r){return '<div class="arow"><div><b>'+esc(r.trip)+'</b><span class="s">✓ השתתפתם</span></div></div>'}).join('')+
      (hist.length?'<p class="muted hsum">'+hist.length+(hist.length===1?' טיול':' טיולים')+' עם אנשי השטח</p>':'');
  }).catch(function(){document.getElementById('regs').innerHTML='<p class="muted">לא הצלחנו לטעון את ההרשמות.</p>'});
}
AUTH.on(draw); draw(AUTH.get());
})();
