// סגירת חשבון אחרי טיול: כמה כל כלי הוציא, כמה אנשים הגיעו בכלי, חלוקה שווה לפי אנשים ומי מעביר למי.
// הכלים נלקחים מתכנון הטיול (סדר הנסיעה), ואם אין תכנון מההרשמות. נשמר בטלפון של המנהל
(function(){
var MIN=10; // סכום מתחת לזה לא מעבירים
var S={i:0,ctx:null,root:null,st:null};
function money(x){return '₪'+Math.round(x).toLocaleString('he-IL')}
function key(L){return 'settle:'+L}
function load(L){try{var v=localStorage.getItem(key(L));if(!v){var n=String(L).replace(/\s+/g,' ').trim();for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf('settle:')===0&&k.slice(7).replace(/\s+/g,' ').trim()===n){v=localStorage.getItem(k);break}}}return JSON.parse(v)||null}catch(e){return null}}
function save(){try{localStorage.setItem(key(S.L),JSON.stringify(S.st))}catch(e){}}
// שם טיול בלי הבדלי רווחים (ביומן לפעמים יש רווח כפול)
function norm(L){return String(L||'').replace(/\s+/g,' ').trim()}
function planKey(L){var n=norm(L);try{if(localStorage.getItem('tripPlan:'+L))return 'tripPlan:'+L;for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf('tripPlan:')===0&&norm(k.slice(9))===n)return k}}catch(e){}return 'tripPlan:'+L}
function plan(L){try{return JSON.parse(localStorage.getItem(planKey(L)))||null}catch(e){return null}}
// מקור: סדר הנסיעה מהתכנון, אחרת ההרשמות. כלי חדש נכנס לסוף, מה שכבר הוזן נשמר
function source(L){var p=plan(L);
  if(p&&p.list&&p.list.length) return p.list.map(function(v){return {id:v.id,name:v.name||'',pax:+v.pax||+v.paxOv||0,noMeal:!!v.noMeal,phone:v.phone||''}});
  return (S.ctx.regs(L)||[]).map(function(r){return {id:r.id,name:r.name,pax:+r.pax||0,phone:r.phone||''}})}
// כל הטיולים: הקרובים מהיומן + טיולים שעברו (מההרשמות ומתכנונים שמורים), החדש למעלה
function dateOf(L){var m=String(L).match(/(\d{1,2})\.(\d{1,2})\.(\d{4})\s*$/);return m?m[3]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2):''}
function nameOf(L){return String(L).split(' · ')[0].trim()}
function list(){var m={},add=function(L){var n=norm(L);if(L&&!m[n])m[n]={L:L,name:nameOf(L),date:dateOf(L)}};
  (S.ctx.trips||[]).forEach(function(t){add(TRIPAPI.label(t))});
  (S.ctx.labels?S.ctx.labels():[]).forEach(add);
  try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);var x=k.match(/^(tripPlan|settle):(.+)$/);if(x)add(x[2])}}catch(e){}
  return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return a.date<b.date?1:-1})}
function pick(){var today=TRIPAPI.today(),best=0;S.list.forEach(function(x,i){if(x.date&&x.date<=today&&(S.list[best].date>today||!S.list[best].date))best=i});
  // ברירת מחדל: הטיול האחרון שכבר היה (או היום). אם אין, הקרוב
  var past=S.list.map(function(x,i){return [x,i]}).filter(function(a){return a[0].date&&a[0].date<=today});return past.length?past[0][1]:S.list.length-1}
// סנכרון עם התכנון: סדר הנסיעה, שמות, כלים חדשים, כלים שהוסרו (אם לא הוזן להם סכום).
// full=true (כפתור "רענון מהתכנון"): גם מספר האנשים וסימון "לא בארוחה" לפי התכנון
function sync(full){var src=source(S.L),old={},out=[],seen={};S.st.rows.forEach(function(r){old[r.id]=r});
  src.forEach(function(r){var o=old[r.id];seen[r.id]=1;
    if(o){if(r.name)o.name=r.name;if(r.phone)o.phone=r.phone;if(full){if(r.pax)o.pax=r.pax;o.noMeal=!!r.noMeal}out.push(o)}
    else out.push({id:r.id,name:r.name,pax:r.pax||2,spent:'',absent:false,noMeal:!!r.noMeal,phone:r.phone||''})});
  // מה שלא בתכנון: כלי שנוסף כאן ידנית, או כלי שכבר הוזן לו סכום, נשאר בסוף
  S.st.rows.forEach(function(r){if(!seen[r.id]&&(/^m\d+$/.test(r.id)||(r.spent!==''&&r.spent!=null)))out.push(r)});
  S.st.rows=out}
function open(){var t=S.list[S.i];if(!t)return;S.L=t.L;S.st=load(S.L)||{rows:[]};sync(false);save()}

function calc(){
  var rows=S.st.rows.filter(function(r){return !r.absent&&!r.noMeal}), total=0, people=0;
  rows.forEach(function(r){total+=+r.spent||0;people+=+r.pax||0});
  var per=people?total/people:0;
  var bal=rows.map(function(r){var share=per*(+r.pax||0);return {r:r,share:share,b:(+r.spent||0)-share}});
  // מי מעביר למי: הכי הרבה חוב לזה שהכי הרבה מגיע לו. סכום מתחת ל-10 ₪ לא מעבירים
  var cr=bal.filter(function(x){return x.b>0.5}).map(function(x){return {n:x.r.name||'?',v:x.b}}).sort(function(a,b){return b.v-a.v});
  var db=bal.filter(function(x){return x.b<-0.5}).map(function(x){return {n:x.r.name||'?',v:-x.b}}).sort(function(a,b){return b.v-a.v});
  var tr=[];
  while(cr.length&&db.length){var c=cr[0],d=db[0],a=Math.min(c.v,d.v);if(Math.round(a)>=MIN)tr.push({from:d.n,to:c.n,a:Math.round(a)});
    c.v-=a;d.v-=a;if(c.v<0.5)cr.shift();if(d.v<0.5)db.shift();cr.sort(function(a,b){return b.v-a.v});db.sort(function(a,b){return b.v-a.v})}
  return {total:total,people:people,per:per,bal:bal,tr:tr,absent:S.st.rows.filter(function(r){return r.absent}),nomeal:S.st.rows.filter(function(r){return !r.absent&&r.noMeal})};
}
function text(t,c){
  var o=['*💰 סגירת חשבון · '+t.name+'*'];
  o.push('','סה"כ הוצאות: *'+money(c.total)+'*','👥 '+c.people+' אנשים · *'+money(c.per)+' לאדם*');
  o.push('','*פירוט לפי כלי:*');
  c.bal.forEach(function(x){var r=x.r;o.push('● '+(r.name||'?')+' ('+r.pax+' '+(+r.pax===1?'איש':'אנשים')+'): הוציא '+money(+r.spent||0)+', החלק שלו '+money(x.share)+
    (Math.round(x.b)>=MIN?' → מקבל '+money(x.b):Math.round(-x.b)>=MIN?' → משלם '+money(-x.b):' → מאוזן'))});
  if(c.nomeal.length) o.push('','לא השתתפו בארוחה: '+c.nomeal.map(function(r){return r.name||'?'}).join(', '));
  if(c.absent.length) o.push('','לא הגיעו: '+c.absent.map(function(r){return r.name||'?'}).join(', '));
  o.push('','*🔁 מי מעביר למי:*');
  if(c.tr.length) c.tr.forEach(function(x){o.push('● *'+x.from+'* מעביר ל*'+x.to+'*: *'+money(x.a)+'*')});
  else o.push('אין העברות, כולם מאוזנים 👌');
  o.push('','_סכומים מתחת ל-'+MIN+' ₪ לא מעבירים._','','תודה לכולם, היה כיף! 🚙💨');
  return o.map(function(l){return l?'\u200F'+l:l}).join('\n');
}
function render(){
  var C=S.ctx, esc=C.esc, T=S.list, t=T[S.i];
  if(!t){S.root.innerHTML='<div class="card"><p class="empty">טוען את הטיולים מהיומן…</p></div>';return}
  var c=calc(), R=S.st.rows;
  var h='<div class="card meal"><h2>💰 סגירת חשבון</h2><label class="mtrip">טיול<select id="stT">'+(function(){var td=TRIPAPI.today(),up='',pa='';T.forEach(function(x,i){var o='<option value="'+i+'"'+(i===S.i?' selected':'')+'>'+esc(x.L)+'</option>';if(x.date&&x.date>=td)up+=o;else pa+=o});return (pa?'<optgroup label="טיולים קודמים">'+pa+'</optgroup>':'')+(up?'<optgroup label="טיולים קרובים">'+up+'</optgroup>':'')})()+'</select></label>'+
    '<p class="m mhint">לכל כלי: כמה הוציא בפועל וכמה אנשים הגיעו. הכלים נלקחים מסדר הנסיעה בתכנון הטיול.</p></div>';
  h+='<div class="card">'+(R.length?'':'<p class="m mhint">אין כלים לטיול הזה. אפשר להוסיף ידנית.</p>')+R.map(function(r,i){
    return '<div class="strow'+(r.absent?' stoff':'')+'"><div class="sthead"><input class="stname" data-i="'+i+'" value="'+esc(r.name)+'" placeholder="שם"><label class="stabs"><input type="checkbox" data-abs="'+i+'"'+(r.absent?' checked':'')+'> לא הגיע</label></div>'+
      (r.phone?'<a class="mvph" href="https://wa.me/'+(function(p){p=String(p).replace(/\D/g,'');return p.charAt(0)==='0'?'972'+p.slice(1):p})(r.phone)+'" target="_blank" rel="noopener">💬 '+esc(r.phone)+'</a>':'')+
      (r.absent?'':'<label class="stabs stnm"><input type="checkbox" data-nm="'+i+'"'+(r.noMeal?' checked':'')+'> 🚫 לא השתתף בארוחה</label>')+
      (r.absent||r.noMeal?'':'<div class="stin"><label>הוציא ₪<input type="number" min="0" step="any" inputmode="decimal" data-sp="'+i+'" value="'+esc(String(r.spent))+'" placeholder="0"></label>'+
      '<label>אנשים בכלי<select data-px="'+i+'">'+[1,2,3,4,5].map(function(n){return '<option'+(n===+r.pax?' selected':'')+'>'+n+'</option>'}).join('')+'</select></label></div>')+'</div>'}).join('')+
    '<div class="mvadd"><button type="button" id="stAdd">+ הוספת כלי</button><button type="button" id="stSync">רענון מהתכנון</button></div></div>';
  h+='<div class="card"><div class="mcost"><div><b>'+money(c.total)+'</b><span>סה"כ הוצאות</span></div><div><b>'+c.people+'</b><span>אנשים</span></div><div><b>'+money(c.per)+'</b><span>לאדם</span></div></div>'+
    '<h2>🔁 מי מעביר למי</h2>'+(c.tr.length?c.tr.map(function(x){return '<div class="row"><span><b>'+esc(x.from)+'</b> ← מעביר ל<b>'+esc(x.to)+'</b></span><b>'+money(x.a)+'</b></div>'}).join(''):'<p class="m mhint">'+(c.total?'אין העברות, כולם מאוזנים.':'ממלאים כמה כל אחד הוציא, והחישוב מופיע כאן.')+'</p>')+
    '<p class="m mhint">סכומים מתחת ל-'+MIN+' ₪ לא מעבירים.</p></div>';
  h+='<div class="card"><h2>תצוגה מקדימה</h2><pre class="mcard">'+esc(text(t,c))+'</pre><div class="mshare"><button type="button" class="b-ok" id="stWa">שליחה לוואטסאפ</button><button type="button" id="stCopy">העתקה</button></div></div>';
  S.root.innerHTML=h; wire(t);
}
function wire(t){
  var R=S.root; function q(s){return R.querySelector(s)} function all(s,f){[].forEach.call(R.querySelectorAll(s),f)}
  var rows=S.st.rows; function done(){save();render()}
  q('#stT').onchange=function(){S.i=+this.value;open();render()};
  // שם שמשנים כאן מתעדכן גם בתכנון הטיול ובכל לוח הניהול
  all('.stname',function(e){e.onchange=function(){var r=rows[+e.dataset.i];r.name=e.value.trim();done();if(!r.name)return;
    var p=plan(S.L);if(p&&p.list){var hit=0;p.list.forEach(function(v){if(v.id===r.id){v.name=r.name;hit=1}});if(hit)try{localStorage.setItem(planKey(S.L),JSON.stringify(p))}catch(x){}}
    if(S.ctx.saveNames&&!/^m\d+$/.test(r.id)){var m={};m[r.id]=r.name;S.ctx.saveNames(m).then(function(){S.ctx.toast('✓ השם עודכן בכל לוח הניהול')}).catch(function(){})}}});
  all('[data-nm]',function(e){e.onchange=function(){rows[+e.dataset.nm].noMeal=e.checked;done()}});
  all('[data-abs]',function(e){e.onchange=function(){rows[+e.dataset.abs].absent=e.checked;done()}});
  all('[data-sp]',function(e){e.onchange=function(){rows[+e.dataset.sp].spent=e.value===''?'':Math.max(0,+e.value||0);done()}});
  all('[data-px]',function(e){e.onchange=function(){rows[+e.dataset.px].pax=+e.value;done()}});
  q('#stAdd').onclick=function(){rows.push({id:'m'+Date.now(),name:'',pax:2,spent:'',absent:false});done();var n=R.querySelectorAll('.stname');if(n.length)n[n.length-1].focus()};
  q('#stSync').onclick=function(){sync(true);save();render();S.ctx.toast('✓ עודכן לפי התכנון: סדר, שמות ומספר אנשים')};
  var x=function(){return text(t,calc())};
  q('#stCopy').onclick=function(){var v=x();(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(v):Promise.reject()).then(function(){S.ctx.toast('✓ הועתק. אפשר להדביק בקבוצה')}).catch(function(){window.prompt('העתיקו:',v)})};
  q('#stWa').onclick=function(){var v=x();if(navigator.share){navigator.share({text:v}).catch(function(){});return}window.open('https://wa.me/?text='+encodeURIComponent(v),'_blank','noopener')};
}
window.SETTLE={
  // ctx: {trips, esc, toast, regs(label)}
  mount:function(root,ctx){var first=!S.ctx;S.root=root;S.ctx=ctx;var cur=S.list&&S.list[S.i]&&S.list[S.i].L;S.list=list();var j=-1;S.list.forEach(function(x,i){if(x.L===cur)j=i});S.i=j>=0?j:pick();open();render()}
};
})();
