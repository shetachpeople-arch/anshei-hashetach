// שלב 1: כרטיס טיול לקבוצה (לפני ההרשמה). אזור כללי בלבד, בלי נקודת מפגש מדויקת ובלי מסלול.
// הפרטים נשמרים בשרת ומופיעים בדף הטיול. נקודת המפגש, המסלול והאוכל נשלחים בשלב 2 מתכנון הטיול
(function(){
var F=[['area','📍 אזור','למשל: אזור צאלים'],['gather','⏰ שעת התכנסות',''],['depart','🚦 יציאה לשטח',''],['back','🏁 חזרה משוערת',''],
  ['food','',''],['gear','🎒 מה להביא',''],['level','⛰️ רמת קושי',''],['notes','📝 עוד פרטים על הטיול','כמה מילים על המסלול, נופים, נקודות עצירה…']];
var LEVELS=['','קל','קל-בינוני','בינוני','בינוני-קשה','קשה'];
var KEYS=[['meet',/^(נקודת\s*מפגש|מפגש|מקום\s*מפגש)$/],['gather',/^(התכנסות|שעת\s*התכנסות)$/],['depart',/^(יציאה|שעת\s*יציאה|זינוק)$/],['food',/^(עצירת\s*אוכל|עצירה|אוכל|ארוחה)$/],['back',/^(חזרה|סיום|חזרה\s*משוערת|סיום\s*משוער)$/],['route',/^(מסלול|קישור\s*למסלול)$/],['gear',/^(ציוד|להביא|מה\s*להביא)$/]];
function fromDesc(desc){var t=document.createElement('textarea');t.innerHTML=String(desc||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|li)>/gi,'\n').replace(/<[^>]+>/g,'');var o={},n=[];
  t.value.split('\n').map(function(l){return l.trim()}).filter(Boolean).forEach(function(l){var m=l.match(/^[^\wא-ת]*([א-ת][א-ת\s"']{1,20}?)\s*[:：]\s*(.+)$/),k=null;if(m)KEYS.forEach(function(x){if(!k&&x[1].test(m[1].trim()))k=x[0]});if(k)o[k]=m[2].trim();else n.push(l)});
  if(n.length)o.notes=n.join('\n');return o}
function nice(k){return new Date(k+'T12:00:00').toLocaleDateString('he-IL',{weekday:'long',day:'numeric',month:'numeric',year:'numeric'})}
function isFri(k){return k&&new Date(k+'T12:00:00Z').getUTCDay()===5}
var S={i:0,v:{},dirty:false};

function text(t,v){
  var o=['*🚙 אנשי השטח יוצאים לשטח!*','*'+t.name.trim()+'*','📅 '+nice(t.date)];
  var a=TRIPAPI.areaOf(t,v); if(a) o.push('📍 '+a);
  if(v.notes) o.push('',v.notes.trim());
  var d=[];
  if(v.gather||v.depart) d.push('⏰ *'+[v.gather?'התכנסות '+v.gather:'',v.depart?'יציאה לשטח '+v.depart:''].filter(Boolean).join(' · ')+'*');
  if(v.back) d.push('🏁 *חזרה משוערת: '+v.back+'*');
  d.push((v.foodStop==='0'?'☕ ':'🍳 ')+TRIPAPI.foodStopText(v).replace(/\s*[🍳☕]$/u,''));
  if(v.spring) d.push('💦 *יש טבילה במעיין! להביא בגד ים*');
  if(isFri(t.date)||isFri(t.end)) d.push('🕯️ *משתדלים לחזור לפני כניסת השבת*');
  if(v.level) d.push('⛰️ רמת קושי: '+v.level);
  var gt=TRIPAPI.gearText(v); if(gt) d.push('🎒 מה להביא: '+gt);
  d.push('⛽ *'+TRIPAPI.FUEL+'*');
  o.push('');o=o.concat(d);
  o.push('','🔒 נקודת המפגש המדויקת והמסלול יישלחו לנרשמים.');
  o.push('','👉 *להרשמה לטיול:*',location.origin+'/register.html?t='+t.date);
  o.push('','_אנחנו קבוצת חברים ולא גוף רשמי. כל אחד נוהג באחריותו, עם כלי תקין, רישוי וביטוח בתוקף._');
  return o.map(function(l){return l?'\u200F'+l:l}).join('\n');
}
function render(){
  var C=S.ctx, esc=C.esc, T=C.trips, t=T[S.i];
  if(!t){S.root.innerHTML='<div class="card"><p class="empty">טוען את הטיולים מהיומן…</p></div>';return}
  var L=TRIPAPI.label(t), open=TRIPAPI.isOpen(t,S.i,C.closed()), v=S.v;
  var h='<div class="card meal"><h2>🎫 כרטיס טיול לקבוצה</h2><label class="mtrip">טיול<select id="tcT">'+T.map(function(x,i){return '<option value="'+i+'"'+(i===S.i?' selected':'')+'>'+esc(TRIPAPI.label(x))+'</option>'}).join('')+'</select></label>'+
    (open?'':'<p class="m tcwarn">⚠️ ההרשמה לטיול הזה עוד סגורה. אפשר לפתוח אותה בדף הבית של הניהול לפני השליחה.</p>')+
    '<p class="m mhint"><b>שלב 1</b> · הודעה לקבוצה לפני ההרשמה: אזור כללי, שעות וקישור להרשמה. נקודת המפגש, המסלול והאוכל נשלחים לנרשמים בשלב 2, מ"תכנון טיול וארוחה". מה שתמלא כאן נשמר ומופיע גם בדף הטיול.</p></div>';
  h+='<div class="card tcf">'+F.map(function(f){var k=f[0],val=esc(v[k]||'');
    if(k==='notes') return '<label class="tcwide">'+f[1]+'<textarea data-k="notes" rows="4" placeholder="'+f[2]+'">'+val+'</textarea></label><button type="button" class="tcai tcwide" id="tcRegion">✨ להחליף בטקסט לפי האיזור</button>';
    if(k==='gear') return '<label class="tcwide">'+f[1]+'<textarea data-k="gear" rows="2" placeholder="'+f[2]+'">'+val+'</textarea></label><label class="tcchk tcwide"><input type="checkbox" id="tcSpring"'+(v.spring?' checked':'')+'> 💦 יש טבילה במעיינות <small>(מוסיף: '+TRIPAPI.SPRING_GEAR+')</small></label>';
    if(k==='level') return '<label>'+f[1]+'<select data-k="level">'+LEVELS.map(function(x){return '<option value="'+x+'"'+(x===(v.level||'')?' selected':'')+'>'+(x||'בלי')+'</option>'}).join('')+'</select></label>';
    if(k==='food') return '<div class="tcwide tcfood"><span>🍳 עצירת אוכל</span><div class="mseg" role="radiogroup"><button type="button" role="radio" data-fs="1" aria-checked="'+(v.foodStop!=='0')+'">יש עצירת אוכל</button><button type="button" role="radio" data-fs="0" aria-checked="'+(v.foodStop==='0')+'">אין, עוצרים בדרך</button></div>'+
      (v.foodStop==='0'?'<p class="m mhint">'+esc(TRIPAPI.FOOD_NO)+'</p>':'<input data-k="foodText" value="'+esc(v.foodText||'')+'" placeholder="'+esc(TRIPAPI.FOOD_YES)+'"><small class="mhint">ריק = '+esc(TRIPAPI.FOOD_YES)+'</small>')+'</div>';
    if(k==='area') val=esc(v.area||TRIPAPI.areaOf(t,{}));
    var wide=/area|gear/.test(k);
    return '<label'+(wide?' class="tcwide"':'')+'>'+f[1]+'<input data-k="'+k+'"'+(/gather|depart|back/.test(k)?' type="time"':'')+' value="'+val+'" placeholder="'+f[2]+'"></label>'}).join('')+
    '<button type="button" class="b-ok tcsave" id="tcSave"'+(S.dirty?'':' disabled')+'>'+(S.dirty?'💾 שמירה':'✓ שמור')+'</button></div>';
  h+='<div class="card"><h2>תצוגה מקדימה · שלב 1</h2><pre class="mcard" id="tcPrev">'+esc(text(t,v))+'</pre>'+
    '<div class="mshare"><button type="button" class="b-ok" id="tcWa">שליחה לוואטסאפ</button><button type="button" id="tcCopy">העתקה</button></div>'+
    '<p class="m mhint"><a href="trip.html?t='+t.date+'" target="_blank" rel="noopener">לצפייה בדף הטיול ←</a></p></div>';
  S.root.innerHTML=h; wire(t);
}
function load(){var t=S.ctx.trips[S.i];if(!t)return;var saved=(S.ctx.info()||{})[t.date];S.v=fromDesc(t.desc);if(saved)Object.keys(saved).forEach(function(k){S.v[k]=saved[k]});S.dirty=false;
  if(!S.v.gear){S.v.gear=TRIPAPI.GEAR_DEF;S.dirty=true}if(!S.v.area&&TRIPAPI.areaOf(t,{})){S.v.area=TRIPAPI.areaOf(t,{});S.dirty=true}if(!S.v.notes){S.v.notes=TRIPAPI.regionText(t);S.dirty=true}}
function save(t){
  return S.ctx.save(t.date,S.v).then(function(){S.dirty=false;S.ctx.toast('✓ נשמר. מופיע גם בדף הטיול');render()})
    .catch(function(e){S.ctx.toast(e&&e.message?e.message:'השמירה לא הצליחה. אם עדכנו עכשיו את השרת, נסה שוב בעוד כמה דקות');throw e});
}
function wire(t){
  var R=S.root; function q(s){return R.querySelector(s)}
  q('#tcT').onchange=function(){if(S.dirty&&!window.confirm('יש שינויים שלא נשמרו. לעבור טיול?')){this.value=S.i;return}S.i=+this.value;load();render()};
  [].forEach.call(R.querySelectorAll('[data-k]'),function(e){e[e.tagName==='SELECT'?'onchange':'oninput']=function(){S.v[e.dataset.k]=e.value;S.dirty=true;q('#tcPrev').textContent=text(t,S.v);var b=q('#tcSave');b.disabled=false;b.textContent='💾 שמירה'}});
  function upd(){S.dirty=true;q('#tcPrev').textContent=text(t,S.v);var b=q('#tcSave');b.disabled=false;b.textContent='💾 שמירה'}
  [].forEach.call(R.querySelectorAll('[data-fs]'),function(b){b.onclick=function(){S.v.foodStop=b.dataset.fs;S.dirty=true;render()}});
  q('#tcSpring').onchange=function(){if(this.checked)S.v.spring='1';else delete S.v.spring;upd()};
  q('#tcRegion').onclick=function(){if(S.v.notes&&S.v.notes!==TRIPAPI.regionText(t)&&!window.confirm('להחליף את מה שכתוב בטקסט לפי האיזור?'))return;S.v.notes=TRIPAPI.regionText(t);q('[data-k=notes]').value=S.v.notes;upd()};
  q('#tcSave').onclick=function(){this.disabled=true;save(t).catch(function(){})};
  q('#tcCopy').onclick=function(){var x=text(t,S.v);(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(x):Promise.reject()).then(function(){S.ctx.toast('✓ הועתק. אפשר להדביק בקבוצה')}).catch(function(){window.prompt('העתיקו:',x)})};
  q('#tcWa').onclick=function(){var x=text(t,S.v);
    if(S.dirty) save(t).catch(function(){});
    if(navigator.share){navigator.share({text:x}).catch(function(){});return}
    window.open('https://wa.me/?text='+encodeURIComponent(x),'_blank','noopener')};
}
window.TCARD={
  // ctx: {trips, esc, toast, closed(), info(), save(date, info)->Promise}
  mount:function(root,ctx){var first=!S.ctx||S.ctx.trips!==ctx.trips;S.root=root;S.ctx=ctx;if(first||!S.dirty){if(first)S.i=0;load()}render()}
};
})();
