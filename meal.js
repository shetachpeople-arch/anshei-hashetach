// תכנון ארוחת שטח: לפי מספר כלים ואנשים בכלי, מחשב רשימת קניות, ציוד ותוכנית עבודה. כל פעם תפריט אחר (שניצל / שווארמה)
(function(){
// pp = כמות לאדם. step = עיגול כלפי מעלה ליחידת קנייה. min = מינימום. per = "1 לכל X אנשים"
// הנתונים: לפי הרשימות שבנינו (כמות, "לכל X אנשים" / "לסט של 6" / "לטיול", עיגול, יחידה, קטגוריה, מחיר משוער ליחידה ב-₪)
// b: 'p' = לאדם (q לכל n אנשים), 's6' = לכל סט של 6 אנשים, 't' = פעם אחת לטיול. r: 0.5 = עיגול לחצי, 1 = יחידה שלמה
function I(n,q,b,per,r,u,c,cost){return {n:n,q:q,b:b,per:per||1,r:r,u:u,c:c,cost:cost}}
// שתייה ומאפים: לשתי הארוחות
var COMMON=[
  I('בירות',2,'p',1,6,'בקבוקים','בירות',4),
  I('שישיית מים (לשתייה ולשטיפה)',1,'s6',1,1,'שישיות','שתייה',15),
  I('מיצים ממותקים',2,'s6',1,1,'בקבוקים','שתייה',12),
  I('בורקס',0.5,'s6',1,0.5,'ק"ג','מאפים',50),
  I('קרואסונים',0.5,'s6',1,0.5,'ק"ג','מאפים',50),
  I('כוסות לשתייה קרה',1,'p',25,1,'חבילות','חד פעמי',8),
  I('כוסות לשתייה חמה',1,'p',50,1,'חבילות','חד פעמי',12),
  I('צלחות',1,'p',25,1,'חבילות','חד פעמי',12),
  I('מזלגות',1,'p',30,1,'חבילות','חד פעמי',8)];
var MENUS={
  shawarma:{name:'ארוחת שווארמה',ic:'🌯',
    items:[
      I('פרגיות פרוסות לרצועות',0.3,'p',1,0.5,'ק"ג','בשר / עוף',60),
      I('פיתות',2,'p',1,10,'יח\'','לחמניות / פיתות',2),
      I('בצל',1,'p',2,1,'יח\'','ירקות',2),
      I('עגבניות',1,'p',3,1,'יח\'','ירקות',2),
      I('מלפפונים',0.5,'p',1,1,'יח\'','ירקות',1.5),
      I('פלפל חריף',1,'p',4,1,'יח\'','ירקות',0.5),
      I('תבלין שווארמה',1,'p',12,1,'חבילות','סופר',8),
      I('מלח',1,'t',1,1,'שקיות','סופר',5),
      I('פלפל שחור',1,'t',1,1,'שקיות','סופר',8),
      I('שמן',1,'t',1,1,'בקבוקים','סופר',12),
      I('טחינה',1,'t',1,1,'קופסאות','סופר',12),
      I('עמבה',1,'t',1,1,'קופסאות','סופר',10),
      I('מלפפון חמוץ',1,'s6',1,1,'קופסאות','סלטים מוכנים',12),
      I('חומוס גדול',1,'s6',1,1,'קופסאות','סלטים מוכנים',20),
      I('תבניות אלומיניום',1,'t',1,1,'יח\'','סופר',10),
      I('כרוב אדום',1,'s6',1,1,'קופסאות','סלטים מוכנים',10),
      I('מטבוחה',1,'s6',1,1,'קופסאות','סלטים מוכנים',10)],
    gear:function(P,B){return [['מלקחיים (אחד לכל עמדה)',B],['שקיות לחימום פיתות',2]]},
    rate:{per:1.5,min:12,label:'זמן צלייה משוער',kg:true},
    plan:[
      'הפרגיות מגיעות פרוסות לרצועות, בצידנית עם קרח.',
      'בשטח מתבלים: תבלין שווארמה, מלח, פלפל שחור ומעט שמן, ומוסיפים בצל פרוס.',
      'בשטח: להעמיד את הגזיות במקום ישר ומוגן מרוח, רחוק מהכלים.',
      'מחבת גדולה על אש גבוהה. לא להעמיס: שכבה אחת, 12 עד 15 דקות, להפוך מדי פעם עד שמשחים.',
      'בזמן הצלייה: לחמם את המאפה בצד המחבת ולסדר שולחן סלטים ותוספות שכל אחד ירכיב לעצמו.',
      'בסוף: לנקות את המחבת כשהיא עוד חמה, לאסוף את כל הזבל. משאירים את השטח נקי.']},
  schnitzel:{name:'ארוחת שניצל',ic:'🍗',
    items:[
      I('שניצל פרוס',0.25,'p',1,0.5,'ק"ג','בשר / עוף',45),
      I('ביצים',1,'p',3,1,'יח\'','בשר / עוף',1.5),
      I('פירורי לחם',1,'t',1,1,'חבילות','סופר',8),
      I('מלפפונים',1,'p',3,1,'יח\'','ירקות',1.5),
      I('עגבניות',1,'p',3,1,'יח\'','ירקות',2),
      I('גמבה',1,'p',5,1,'יח\'','ירקות',3),
      I('בצל סגול',1,'p',3,1,'יח\'','ירקות',2),
      I('פלפל חריף',1,'p',2,1,'יח\'','ירקות',0.5),
      I('חצילים',1,'p',4,1,'יח\'','ירקות',3),
      I('לימון',1,'p',6,1,'יח\'','ירקות',1.5),
      I('לחמניות חלה',1.5,'p',1,1,'יח\'','לחמניות / פיתות',2.5),
      I('חומוס גדול',1,'s6',1,1,'קופסאות','סלטים מוכנים',20),
      I('מטבוחה גדולה',1,'s6',1,1,'קופסאות','סלטים מוכנים',20),
      I('כרוב סגול גדול',1,'s6',1,1,'קופסאות','סלטים מוכנים',20),
      I('מלפפון חמוץ',1,'s6',1,1,'קופסאות','סלטים מוכנים',12),
      I('מלח',1,'t',1,1,'שקיות','סופר',5),
      I('פלפל שחור',1,'t',1,1,'שקיות','סופר',8),
      I('פיצוחים ונשנושים',1,'t',1,1,'יח\'','סופר',50)],
    gear:function(P,B){return [['קערות לציפוי (ביצה, פירורים)',2],['מגשים לשניצלים מוכנים',Math.max(2,B)],['נייר סופג (גלילים)',Math.max(2,Math.ceil(P/15))],['מלקחיים (אחד לכל עמדה)',B]]},
    rate:{per:6,min:7,label:'זמן טיגון משוער'},
    plan:[
      'השניצל הפרוס, הביצים ופירורי הלחם נוסעים בצידנית עם קרח. השניצלים מוכנים בשטח.',
      'בשטח: להעמיד את הגזיות במקום ישר ומוגן מרוח, רחוק מהכלים.',
      'עמדת ציפוי: קערה עם ביצים טרופות (עם מלח ופלפל), קערה עם פירורי לחם. טובלים בביצה, אחר כך בפירורים, ומניחים במגש.',
      'בזמן שמצפים, מישהו אחר חותך ירקות לסלט.',
      'לחמם שמן במחבת (בערך 1 ס"מ). לטגן 3 עד 4 דקות לכל צד, עד שזהוב.',
      'שניים על כל מחבת: אחד מטגן, אחד מעביר לנייר סופג ומגיש.',
      'בסוף: לתת לשמן להתקרר לגמרי לפני שמחזירים לבקבוק. לא שופכים בשטח.']}
};
var LBL={schnitzel:'שניצל',shawarma:'שווארמה'};
// הגדרות קבועות לכל הטיולים: נשמרות בשרת (ועותק בטלפון). בלי הגדרות: הרשימות שלמעלה
var CFG=null;
function cfg(){return CFG||{}}
function setN(){return +cfg().set||6}
function gasCost(){var g=cfg().gas;return g===0?0:(+g||40)}
function stationN(){return +cfg().station||10}
function assumeN(){return +cfg().assume||2}
// שמות שהשתנו בברירת המחדל: מתעדכנים גם ברשימות שמורות (כדי שלא יופיעו פעמיים)
var RENAME={'חזה עוף':'שניצל פרוס','פיצוחים מגוון':'פיצוחים ונשנושים'};
function rn(x){return RENAME[x.n]?Object.assign({},x,{n:RENAME[x.n]}):x}
function defItems(k){return k==='common'?COMMON:MENUS[k].items}
// רשימה שמורה בהגדרות גוברת, אבל פריטי ברירת מחדל חדשים נוספים אליה לבד (אלא אם נמחקו במפורש בהגדרות)
function itemsOf(k){var m=cfg().menus;if(!(m&&m[k]&&m[k].length))return defItems(k);
  var have={},del=((cfg().deleted||{})[k])||[],out=m[k].map(rn);out.forEach(function(x){have[x.n]=1});
  defItems(k).forEach(function(x){if(!have[x.n]&&del.indexOf(x.n)<0)out.push(x)});return out}
function planOf(k){var m=cfg().plan;return m&&m[k]&&m[k].length?m[k]:MENUS[k].plan}
function gearCfg(){var g=cfg().gear||{};return {rm:g.rm||[],ov:g.ov||{},add:g.add||[]}}
function localCfg(){try{return JSON.parse(localStorage.getItem('mealCfg'))||null}catch(e){return null}}
function keepLocal(c){try{localStorage.setItem('mealCfg',JSON.stringify(c))}catch(e){}}
function fmt(x){return (Math.round(x*100)/100).toString()}
function qty(it,P){var raw=it.b==='t'?it.q:it.b==='s6'?it.q*Math.ceil(P/setN()):it.q*P/it.per;return Math.max(it.r,Math.ceil(raw/it.r-1e-9)*it.r)}
function qtxt(x){var t=fmt(x.q)+' '+x.u;if(x.n==='בירות'&&x.q>=6)t+=' ('+(x.q/6===1?'שישייה אחת':fmt(x.q/6)+' שישיות')+')';if(x.n==='פיתות'&&x.q>=10)t+=' ('+(Math.ceil(x.q/10)===1?'שקית אחת':fmt(Math.ceil(x.q/10))+' שקיות')+')';return t}
function money(x){return '₪'+Math.round(x).toLocaleString('he-IL')}
function baseGear(M,P,B){return [['גזיות',B],['מחבתות גדולות',B],['בלוני גז מלאים (אחד לכל גזייה + רזרבי)',B+1]].concat(M.gear(P,B),[['קרש חיתוך וסכין (אחד לכל עמדה)',B],['צידניות (עם קרח)',Math.max(1,Math.ceil(P/15))]])}

// פרטי הטיול מתוך האירוע ביומן (אותם שדות כמו בדף הטיול)
var KEYS=[['meet',/^(נקודת\s*מפגש|מפגש|מקום\s*מפגש)$/],['gather',/^(התכנסות|שעת\s*התכנסות)$/],['depart',/^(יציאה|שעת\s*יציאה|זינוק)$/],['food',/^(עצירת\s*אוכל|עצירה|אוכל|ארוחה)$/],['back',/^(חזרה|סיום|חזרה\s*משוערת|סיום\s*משוער)$/],['route',/^(מסלול|קישור\s*למסלול)$/]];
function details(desc){var t=document.createElement('textarea');t.innerHTML=String(desc||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|li)>/gi,'\n').replace(/<[^>]+>/g,'');var o={};
  t.value.split('\n').forEach(function(l){var m=l.trim().match(/^[^\wא-ת]*([א-ת][א-ת\s"']{1,20}?)\s*[:：]\s*(.+)$/),k=null;if(m)KEYS.forEach(function(x){if(!k&&x[1].test(m[1].trim()))k=x[0]});if(k)o[k]=m[2].trim()});return o}
function nice(k){return new Date(k+'T12:00:00').toLocaleDateString('he-IL',{weekday:'long',day:'numeric',month:'numeric',year:'numeric'})}

// התוכנית לכל טיול נשמרת בטלפון של המנהל
function key(L){return 'tripPlan:'+L}
function loadPlan(L){try{return JSON.parse(localStorage.getItem(key(L)))||null}catch(e){return null}}
function backupPlan(L){try{var cur=localStorage.getItem(key(L));if(!cur)return;var bk=JSON.parse(localStorage.getItem('tripPlanBak:'+L)||'null'),d=new Date().toISOString().slice(0,10);if(!bk||bk.d!==d)localStorage.setItem('tripPlanBak:'+L,JSON.stringify({d:d,plan:JSON.parse(cur)}))}catch(e){}}
function savePlan(){try{localStorage.setItem(key(S.trip),JSON.stringify(S.plan))}catch(e){}}
function lastMenu(){try{return JSON.parse(localStorage.getItem('mealLast'))||{}}catch(e){return{}}}
function setLastMenu(o){try{localStorage.setItem('mealLast',JSON.stringify(o))}catch(e){}}

var S={trip:'',plan:null,edit:false,egear:false,ctx:null,root:null};
function trips(){return (S.ctx.trips||[])}
function tripObj(){var t=null;trips().forEach(function(x){if(TRIPAPI.label(x)===S.trip)t=x});return t}
function newPlan(L){var last=lastMenu();var menu=last.trip&&last.trip!==L?(last.menu==='schnitzel'?'shawarma':'schnitzel'):(last.menu||'schnitzel');
  return {list:[],removed:[],menu:menu,prev:last.trip&&last.trip!==L?last.menu:'',ed:{},gear:{ov:{},rm:[],add:[]}}}
// מיזוג עם ההרשמות: נרשמים חדשים נכנסים לסוף, מי שביטל יוצא. שמות, מספרים וסדר שערכת נשמרים
function sync(){
  var regs=S.ctx.regs(S.trip), ids={}, P=S.plan;
  regs.forEach(function(r){ids[r.id]=r});
  P.list=P.list.filter(function(v){return v.src!=='reg'||ids[v.id]});
  P.list.forEach(function(v){if(v.src==='reg'){v.pax=ids[v.id].pax||0; if(!v.name) v.name=ids[v.id].name; v.veh=ids[v.id].veh; v.phone=ids[v.id].phone||v.phone||''}});
  var have={};P.list.forEach(function(v){have[v.id]=1});
  regs.forEach(function(r){if(!have[r.id]&&P.removed.indexOf(r.id)<0)P.list.push({id:r.id,src:'reg',name:r.name,veh:r.veh,pax:r.pax||0,phone:r.phone||''})});
}
function ed(){var e=S.plan.ed[S.plan.menu];if(!e)e=S.plan.ed[S.plan.menu]={ov:{},rm:[],add:[]};return e}
// אנשים בכלי: לפי ההרשמה. מי שלא ציין: מה שבחרת ידנית, ואם לא בחרת, מחושב כ-2
function paxOf(v){return +v.pax||+v.paxOv||assumeN()}
function unknown(){return S.plan.list.filter(function(v){return !(+v.pax)&&!(+v.paxOv)}).length}
function waN(p){p=String(p||'').replace(/\D/g,'');return p.charAt(0)==='0'?'972'+p.slice(1):p}
function people(){return S.plan.list.reduce(function(a,v){return a+paxOf(v)},0)}
// אנשים שמשתתפים בארוחה (בלי כלים שסומנו 🚫)
function mealPeople(){return S.plan.list.reduce(function(a,v){return a+(v.noMeal?0:paxOf(v))},0)}
function shopping(P){var M=MENUS[S.plan.menu],E=ed(),out=[];
  itemsOf(S.plan.menu).concat(itemsOf('common')).forEach(function(it){if(E.rm.indexOf(it.n)>=0)return;var o=E.ov[it.n]||{};out.push({n:it.n,c:it.c,u:it.u,r:+it.r||1,q:o.q!=null?o.q:qty(it,P),cost:o.cost!=null?o.cost:it.cost,edited:o.q!=null||o.cost!=null})});
  E.add.forEach(function(a){out.push({n:a.n,c:'נוספו',u:a.u||'יח\'',q:+a.q||0,cost:+a.cost||0,added:true})});
  return out}
function gearList(P,B){var M=MENUS[S.plan.menu],G=S.plan.gear,out=[];
  var C=gearCfg();
  baseGear(M,P,B).forEach(function(g){if(C.rm.indexOf(g[0])>=0||G.rm.indexOf(g[0])>=0)return;var q=C.ov[g[0]]!=null?C.ov[g[0]]:g[1];out.push([g[0],G.ov[g[0]]!=null?G.ov[g[0]]:q,G.ov[g[0]]!=null])});
  C.add.forEach(function(a){if(G.rm.indexOf(a.n)>=0)return;out.push([a.n,G.ov[a.n]!=null?G.ov[a.n]:(+a.q||1),G.ov[a.n]!=null])});
  G.add.forEach(function(a){out.push([a.n,+a.q||1,true,true])});return out}
// חלוקה: עמדת בישול שלמה (גזייה, מחבת, מלקחיים, קרש וסכין + לקנות בלון גז) לכלים הראשונים בסדר הנסיעה,
// צידנית + לקנות קרח יחד, ושאר הציוד והקניות (לפי קטגוריות, מאוזן לפי סכום) בין השאר. אפשר להעביר כל פריט ידנית
var ST=[[/^גזיות/,'גזייה'],[/^מחבתות/,'מחבת'],[/^(מלקחיים|מרית)/,'מלקחיים'],[/^קרש חיתוך/,'קרש חיתוך וסכין']];
function distribute(items,gear,B){
  var L=S.plan.list, V=Math.max(1,L.length), bk=[], cnt={}, gas=0, cool=0, rest=[];
  for(var i=0;i<V;i++) bk.push({buy:[],bring:[],sum:0});
  // כלים שמסומנים 💰 לא מקבלים כלום (רק משתתפים בהוצאות)
  var EL=[];for(var i=0;i<V;i++)if(!(L[i]&&(L[i].payOnly||L[i].noMeal)))EL.push(i);if(!EL.length)for(var i=0;i<V;i++)if(!(L[i]&&L[i].noMeal))EL.push(i);if(!EL.length)EL.push(0);var EV=EL.length;
  gear.forEach(function(g){var n=+g[1]||0;
    if(/^בלוני גז/.test(g[0])){gas=n;return}
    if(/^צידניות/.test(g[0])){cool=n;return}
    var st=ST.filter(function(x){return x[0].test(g[0])})[0];
    if(st){cnt[st[1]]=(cnt[st[1]]||0)+n;return}
    for(var k=0;k<n;k++) rest.push({key:'g:'+g[0]+'#'+k,t:g[0].replace(/\s*\(.*\)$/,'')})});
  for(var i=0;i<B;i++){var k=EL[i%EV], parts=[];
    ST.forEach(function(x){if(cnt[x[1]]>0){parts.push(x[1]);cnt[x[1]]--}});
    if(parts.length) bk[k].bring.push({key:'st'+i,t:'עמדת בישול: '+parts.join(', ')});
    // לכל עמדת בישול בלון גז משלה (גם אם בהגדרות הוגדר פחות)
    bk[k].buy.push({key:'gas'+i,t:'בלון גז מלא לעמדה',station:i});gas=Math.max(0,gas-1)}
  ST.forEach(function(x){for(var n=0;n<(cnt[x[1]]||0);n++) rest.push({key:'g:'+x[1]+'#x'+n,t:x[1]})});
  var p=B%EV; function nx(){var k=EL[p%EV];p++;return k}
  for(var n=0;n<gas;n++) bk[nx()].buy.push({key:'gasx'+n,t:'בלון גז רזרבי (מלא)'});
  for(var n=0;n<cool;n++){var k=nx();bk[k].bring.push({key:'cool'+n,t:'צידנית'});bk[k].buy.push({key:'ice'+n,t:'קרח לצידנית'})}
  rest.forEach(function(e){bk[nx()].bring.push(e)});
  // קניות: קטגוריות שלמות, מאוזן לפי סכום. עדיפות קלה לכלים שלא מביאים עמדה
  var cats={}, order=[], load=[], SPL=S.plan.split||{}, PARTS=S.plan.parts||{}, A0=S.plan.assign||{}, ix0={};L.forEach(function(v,i){ix0[v.id]=i});
  items.forEach(function(x){if(!cats[x.c]){cats[x.c]={sum:0,items:[]};order.push(x.c)}cats[x.c].sum+=x.q*x.cost;cats[x.c].items.push(x)});
  for(var i=0;i<V;i++) load.push(EL.indexOf(i)<0?Infinity:(EL.indexOf(i)<B?0.5:0));
  order.map(function(c){return cats[c]}).sort(function(a,b){return b.sum-a.sum}).forEach(function(g){
    var k=0;for(var i=1;i<V;i++)if(load[i]<load[k])k=i;load[k]+=g.sum;
    g.items.forEach(function(x){var key='i:'+x.n, r=+x.r||1, ch=Math.round(x.q/r), n=Math.min(+(SPL[key])||1,ch);
      // פיצול: חלקים שהועברו לכלים אחרים (כמה יחידות ולמי). השאר נשאר אצל מי שקיבל את הפריט
      var parts=(PARTS[key]||[]);
      if(parts.length){var given=0;parts.forEach(function(p,pi){var to=ix0[p.to],m=Math.min(+p.n||0,ch-given-1);if(to==null||m<=0)return;given+=m;var cq=+(m*r).toFixed(2);
          bk[to].buy.push({key:key+'|p'+pi,t:x.n+' '+qtxt({n:x.n,q:cq,u:x.u}),sum:cq*x.cost,base:key,pidx:pi,piece:true})});
        var rq=+((ch-given)*r).toFixed(2);bk[k].buy.push({key:key,t:x.n+' '+qtxt({n:x.n,q:rq,u:x.u}),sum:rq*x.cost,canSplit:ch-given>=2,base:key,r:r,u:x.u,nm:x.n,rem:ch-given,split:given>0});return}
      if(n<=1){bk[k].buy.push({key:key,t:x.n+' '+qtxt(x),sum:x.q*x.cost,canSplit:ch>=2,base:key,r:r,u:x.u,nm:x.n,rem:ch});return}
      // פיצול: מחלקים ליחידות שלמות (שישייה, שקית…) ומפזרים בין הכלים, החל מהכלי שקיבל את הפריט
      var own=A0[key]!=null&&ix0[A0[key]]!=null?ix0[A0[key]]:k, b0=Math.floor(ch/n), ex=ch%n, at=EL.indexOf(own);
      for(var j=0;j<n;j++){var cq=+((b0+(j<ex?1:0))*r).toFixed(2), tg=j===0?own:(at<0?EL[j%EV]:EL[(at+j)%EV]);
        bk[tg].buy.push({key:key+'|'+j,t:x.n+' '+qtxt({n:x.n,q:cq,u:x.u}),sum:cq*x.cost,part:(j+1)+'/'+n,canSplit:n<ch,base:key})}})});
  // העברות ידניות (נשמרות לטיול הזה, לפי מזהה הכלי)
  var A=clone(S.plan.assign||{}), idx={};L.forEach(function(v,i){idx[v.id]=i});
  // בלון הגז עובר יחד עם עמדת הבישול שלו
  Object.keys(A).forEach(function(k){var m=k.match(/^st(\d+)$/);if(m&&A['gas'+m[1]]==null)A['gas'+m[1]]=A[k]});
  Object.keys(A).forEach(function(key){var to=idx[A[key]];if(to==null)return;
    for(var k=0;k<V;k++)['buy','bring'].forEach(function(f){var a=bk[k][f];for(var j=0;j<a.length;j++)if(a[j].key===key&&k!==to){var e=a.splice(j,1)[0];e.moved=true;bk[to][f].push(e);return}})});
  // בלוני גז אצל אותו כלי: שורה אחת ("2 בלוני גז מלאים"), עם מחיר
  bk.forEach(function(b){var g=b.buy.filter(function(e){return /^gas/.test(e.key)});if(!g.length)return;
    b.buy=b.buy.filter(function(e){return !/^gas/.test(e.key)});var n=g.length;
    b.buy.unshift({key:g.map(function(e){return e.key}).join(','),t:n===1?'בלון גז מלא':n+' בלוני גז מלאים',sum:n*gasCost(),moved:g.some(function(e){return e.moved})})});
  var out=[];L.forEach(function(v,i){var b=bk[i];b.sum=b.buy.reduce(function(a,e){return a+(e.sum||0)},0);
    out.push({i:i,empty:!b.buy.length&&!b.bring.length&&!v.payOnly&&!v.noMeal,pay:!!v.payOnly,noMeal:!!v.noMeal,who:'כלי '+(i+1)+(v.name?' · '+v.name:''),nm:v.name||'כלי '+(i+1),buyE:b.buy,bringE:b.bring,
      shopL:b.buy.map(function(e){return e.t}),gearL:b.bring.map(function(e){return e.t}),sum:b.sum})});
  return out;
}
function render(){
  var esc=S.ctx.esc, P=S.plan, L=P.list, PP=Math.max(1,mealPeople()), V=L.length, B=Math.max(1,Math.ceil(PP/stationN())), M=MENUS[P.menu];
  if(S.view==='cfg'){renderCfg();return}
  var h='<div class="card meal"><h2>🗺️ תכנון טיול וארוחה</h2>';
  h+='<button type="button" class="mcfgbtn" id="mCfg">⚙️ הגדרות קבועות לכל הטיולים</button>';
  h+='<label class="mtrip">טיול<select id="mT">'+TRIPAPI.tripOptions(trips(),trips().map(TRIPAPI.label).indexOf(S.trip),esc)+'</select></label>';
  h+='</div>';
  // שלב 2: פרטים שנשלחים רק לנרשמים
  var tt=tripObj(), TD=tdet(tt), noFood=TD.foodStop==='0';
  if(tt) h+='<div class="card tcf"><h2 class="tcwide">🔒 פרטים לנרשמים <small class="mcnt">שלב 2</small></h2>'+
    '<label class="tcwide">📍 נקודת מפגש מדויקת<input id="s2meet" value="'+esc(TD.meet||'')+'" placeholder="כתובת, או הדבקת קישור מוויז"></label>'+
    '<label class="tcwide">🗺️ קישור למסלול באופרוד<input id="s2route" type="url" inputmode="url" dir="ltr" value="'+esc(TD.route||'')+'" placeholder="https://..."></label>'+
    '<p class="m mhint tcwide">נשמר אוטומטית. השעות, מה להביא ועצירת האוכל נלקחים מכרטיס הטיול (שלב 1).</p></div>';
  // כלים
  var unk=unknown();
  h+='<div class="card"><h2>🚙 כלים לפי סדר נסיעה <small class="mcnt">'+V+' כלים · '+people()+' אנשים'+(mealPeople()<people()?' · '+mealPeople()+' בארוחה':'')+'</small></h2>'+
    (unk?'<p class="m mhint">'+(unk===1?'כלי אחד לא ציין':unk+' כלים לא ציינו')+' כמה מגיעים (מסומן ?). בחישוב נספרים '+assumeN()+' בכלי. אפשר לבחור מספר ידנית.</p>':'');
  if(!V) h+='<p class="m mhint">עדיין אין נרשמים לטיול הזה. אפשר להוסיף כלים ידנית.</p>';
  h+=L.map(function(v,i){return '<div class="mveh" data-i="'+i+'"><i class="num">'+(i+1)+'</i><div class="mvin"><input class="mvname" data-i="'+i+'" value="'+esc(v.name||'')+'" placeholder="שם הנהג"><small>'+esc(v.veh||(v.src==='manual'?'נוסף ידנית':''))+'</small>'+(v.phone?'<a class="mvph" href="https://wa.me/'+waN(v.phone)+'" target="_blank" rel="noopener">💬 '+esc(v.phone)+'</a>':'')+'</div>'+
    (v.src==='reg'&&+v.pax?'<span class="mvpax mvsync" title="לפי ההרשמה">'+v.pax+'</span>':
      '<select class="mvpax'+(!(+v.pax)&&!(+v.paxOv)?' mvunk':'')+'" data-i="'+i+'" aria-label="אנשים בכלי">'+(v.src==='reg'?'<option value="0">?</option>':'')+[1,2,3,4,5].map(function(n){return '<option value="'+n+'"'+(n===(+v.pax||+v.paxOv)?' selected':'')+'>'+n+'</option>'}).join('')+'</select>')+
    '<div class="mvbtn">'+(v.noMeal?'<span class="mvtag">🚫 לא בארוחה</span>':v.payOnly?'<span class="mvtag">💰 רק משתתף בהוצאות</span>':'')+'<button type="button" class="mpay'+(v.payOnly?' on':'')+'" data-pay="'+i+'" aria-pressed="'+!!v.payOnly+'" title="לא מביא כלום, משתתף בהוצאות">💰</button><button type="button" class="mpay'+(v.noMeal?' on':'')+'" data-nomeal="'+i+'" aria-pressed="'+!!v.noMeal+'" title="לא משתתף בארוחה">🚫</button><button type="button" data-up="'+i+'" aria-label="למעלה"'+(i?'':' disabled')+'>▲</button><button type="button" data-down="'+i+'" aria-label="למטה"'+(i<V-1?'':' disabled')+'>▼</button><button type="button" data-del="'+i+'" aria-label="הסרה">✕</button></div></div>'}).join('');
  var rnm={};(S.ctx.regs(S.trip)||[]).forEach(function(r){rnm[r.id]=r.name});
  var diff=L.filter(function(v){return v.src==='reg'&&v.name&&rnm[v.id]!=null&&rnm[v.id]!==v.name}).length;
  if(diff&&S.ctx.saveNames) h+='<button type="button" class="b-ok mnames" id="mNames">🔄 לעדכן '+(diff===1?'שם אחד':diff+' שמות')+' בכל לוח הניהול</button>';
  h+='<div class="mvadd"><button type="button" id="mAdd">+ הוספת כלי</button>'+(P.removed.length?'<button type="button" id="mRestore">החזרת נרשמים שהוסרו ('+P.removed.length+')</button>':'')+'</div></div>';
  if(noFood){h+='<div class="card"><p class="m mhint">☕ בכרטיס הטיול סומן שאין עצירת אוכל, לכן אין רשימת קניות. אפשר לשנות את זה ב"כרטיס טיול לקבוצה".</p></div>';
    if(V){S.food=S.text=stage2([],0,PP,true);h+=stage2Card(esc)}S.root.innerHTML=h;wire();return}
  // תפריט
  h+='<div class="card"><h2>🍽️ ארוחה</h2><div class="mseg" role="radiogroup">'+Object.keys(MENUS).map(function(k){return '<button type="button" role="radio" aria-checked="'+(k===P.menu)+'" data-menu="'+k+'">'+MENUS[k].ic+' '+MENUS[k].name+'</button>'}).join('')+'</div>'+
    (P.prev?'<p class="m mhint">בטיול הקודם הייתה ארוחת '+LBL[P.prev]+', לכן הפעם מוצעת '+LBL[P.prev==='schnitzel'?'shawarma':'schnitzel']+'.</p>':'')+'</div>';
  if(V){
    var items=shopping(PP), total=0; items.forEach(function(x){total+=x.q*x.cost});
    var gear=gearList(PP,B), gasN=B; gear.forEach(function(g){if(/^בלוני גז/.test(g[0]))gasN=Math.max(B,+g[1]||0)}); total+=gasN*gasCost(); var r=M.rate, meat=items[0]&&r.kg?items[0].q:2*PP, mins=Math.ceil(meat/(r.per*B))*r.min, duties=distribute(items,gear,B);
    h+='<div class="card"><div class="msum"><b>'+PP+'</b> אנשים · <b>'+V+'</b> כלים · '+B+' עמדות בישול · '+r.label+': כ-'+mins+' דק\'</div>'+
      '<div class="mcost"><div><b>'+money(total)+'</b><span>עלות משוערת</span></div><div><b>'+money(total/PP)+'</b><span>לאדם</span></div><div><b>'+money(total/V)+'</b><span>לכלי</span></div></div>'+
      '<h2>🛒 רשימת קניות <button type="button" class="medit" id="mEdit">'+(S.edit?'סיום עריכה':'עריכה')+'</button></h2>';
    var cats=[];items.forEach(function(x){if(cats.indexOf(x.c)<0)cats.push(x.c)});
    h+=cats.map(function(c){return '<h3 class="mcat">'+esc(c)+'</h3>'+items.filter(function(x){return x.c===c}).map(function(x){
      if(!S.edit) return '<div class="row"><span>'+esc(x.n)+(x.edited||x.added?' <small class="mchg">✎</small>':'')+'</span><b>'+esc(qtxt(x))+' <small class="mprice">'+money(x.q*x.cost)+'</small></b></div>';
      return '<div class="mrow"><span>'+esc(x.n)+'</span><input type="number" step="0.5" min="0" inputmode="decimal" data-q="'+esc(x.n)+'" value="'+fmt(x.q)+'" aria-label="כמות"><small>'+esc(x.u)+'</small><input type="number" step="0.5" min="0" inputmode="decimal" data-c="'+esc(x.n)+'" value="'+fmt(x.cost)+'" aria-label="מחיר ליחידה"><small>₪</small><button type="button" data-rm="'+esc(x.n)+'" aria-label="הסרה">✕</button></div>'}).join('')}).join('');
    if(gasCost()) h+='<h3 class="mcat">גז</h3><div class="row"><span>בלוני גז מלאים</span><b>'+gasN+' יח\' <small class="mprice">'+money(gasN*gasCost())+'</small></b></div>';
    if(S.edit) h+='<div class="madd"><input id="naN" placeholder="פריט חדש"><input id="naQ" type="number" inputmode="decimal" placeholder="כמות"><input id="naU" placeholder="יחידה"><input id="naC" type="number" inputmode="decimal" placeholder="₪ ליח\'"><button type="button" id="naGo">הוספה</button></div>'+
      '<button type="button" class="mreset" id="mReset">ביטול השינויים של הטיול הזה</button><p class="m mhint">שינוי כאן הוא רק לטיול הזה, והכמות נשארת קבועה (לא משתנה לפי מספר האנשים). לשינוי לכל הטיולים: ⚙️ הגדרות קבועות למעלה.</p>';
    h+='</div>';
    h+='<div class="card"><h2>🔧 ציוד <button type="button" class="medit" id="mEditG">'+(S.egear?'סיום עריכה':'עריכה')+'</button></h2>'+gear.map(function(g){
      if(!S.egear) return '<div class="row"><span>'+esc(g[0])+(g[2]?' <small class="mchg">✎</small>':'')+'</span><b>'+g[1]+'</b></div>';
      return '<div class="mrow"><span>'+esc(g[0])+'</span><input type="number" min="0" inputmode="numeric" data-gq="'+esc(g[0])+'" value="'+g[1]+'" aria-label="כמות"><button type="button" data-grm="'+esc(g[0])+'" aria-label="הסרה">✕</button></div>'}).join('')+
      (S.egear?'<div class="madd"><input id="ngN" placeholder="ציוד נוסף"><input id="ngQ" type="number" inputmode="numeric" placeholder="כמה"><button type="button" id="ngGo">הוספה</button></div><button type="button" class="mreset" id="mResetG">ביטול השינויים בציוד לטיול הזה</button>':'')+'</div>';
    var opts=L.map(function(v,i){return [v.id,(i+1)+'. '+(v.name||'כלי '+(i+1))]});
    function line(e,i){
      var sel='<select class="mmove" data-key="'+esc(e.key)+'"'+(e.piece?' data-piece="'+esc(e.base)+'" data-pidx="'+e.pidx+'"':'')+' aria-label="העברה לכלי אחר">'+opts.map(function(o,k){return '<option value="'+esc(o[0])+'"'+(k===i?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')+'</select>';
      var h='<li'+(e.moved||e.piece?' class="mmoved"':'')+'><span>'+esc(e.t)+(e.piece?' <small class="mpart">פוצל</small>':'')+(e.part?' <small class="mpart">חלק '+e.part+'</small>':'')+'</span>'+
        (e.canSplit?'<button type="button" class="msplit" data-split="'+esc(e.base)+'" aria-expanded="'+(S.splitOpen===e.base)+'" title="להעביר חלק לכלי אחר">✂️</button>':'')+
        (e.piece?'<button type="button" class="msplit" data-unpiece="'+esc(e.base)+'" data-pidx="'+e.pidx+'" title="החזרה">⤺</button>':'')+
        (e.part?'<button type="button" class="msplit" data-merge="'+esc(e.base)+'" title="איחוד חזרה">⤺</button>':'')+sel+'</li>';
      if(S.splitOpen===e.base&&e.canSplit&&e.rem>=2){var cnt='';for(var n=1;n<e.rem;n++)cnt+='<option value="'+n+'">'+esc(qtxt({n:e.nm,q:+(n*e.r).toFixed(2),u:e.u}))+'</option>';
        h+='<li class="mspl"><span>✂️ להעביר</span><select id="spN">'+cnt+'</select><span>ל-</span><select id="spTo">'+opts.filter(function(o,k){return k!==i}).map(function(o){return '<option value="'+esc(o[0])+'">'+esc(o[1])+'</option>'}).join('')+'</select><button type="button" class="b-ok" id="spGo" data-base="'+esc(e.base)+'">העברה</button></li>'}
      return h}
    h+='<div class="card"><h2>🧰 מי מביא מה</h2><p class="m mhint">העברה: בוחרים כלי ברשימה שליד הפריט. ✂️ מעביר רק חלק (למשל שישייה אחת מהבירות) לכלי שבוחרים. ⤺ מחזיר.</p>'+duties.map(function(d){return '<div class="mduty"><b>'+esc(d.who)+'</b>'+(d.empty?'<p class="m mhint">✅ אין משהו מיוחד להביא. אפשר להעביר אליו פריטים מהרשימות.</p>':'')+(d.noMeal?'<p class="mpayl">🚫 לא משתתף בארוחה · לא מביא כלום</p>':'')+(d.pay?'<p class="mpayl">💰 לא מביא כלום, משתתף בהוצאות · בערך '+money(total/PP*paxOf(L[d.i]))+' <small class="mprice">(לפי '+paxOf(L[d.i])+' אנשים)</small></p>':'')+
      (d.buyE.length?'<p class="mdh">🛒 לקנות <small class="mprice">(בערך '+money(d.sum)+')</small></p><ul class="mdl">'+d.buyE.map(function(e){return line(e,d.i)}).join('')+'</ul>':'')+
      (d.bringE.length?'<p class="mdh">🔧 להביא</p><ul class="mdl">'+d.bringE.map(function(e){return line(e,d.i)}).join('')+'</ul>':'')+'</div>'}).join('')+
      ((P.assign&&Object.keys(P.assign).length)||(P.split&&Object.keys(P.split).length)||(P.parts&&Object.keys(P.parts).length)?'<button type="button" class="mreset" id="mUnmove">ביטול כל ההעברות והפיצולים</button>':'')+'</div>';
    h+='<div class="card"><h2>📋 תוכנית עבודה</h2><ol class="mplan">'+planOf(P.menu).map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ol></div>';
    S.text=S.food=stage2(duties,total,PP,false);
    h+=stage2Card(esc);
  }
  S.root.innerHTML=h; wire();
}
// הטקסט שנשלח לקבוצה: פרטי הטיול, סדר הנסיעה, מי מביא מה והקניות
function tdet(t){if(!t)return {};var d=details(t.desc),I=(S.ctx.info&&S.ctx.info()||{})[t.date]||{};Object.keys(I).forEach(function(k){if(I[k])d[k]=I[k]});return d}
function isFri(k){return k&&new Date(k+'T12:00:00Z').getUTCDay()===5}
// שלב 2: הודעה לנרשמים. נקודת מפגש, מסלול, שעות ומה להביא (מכרטיס הטיול), האוכל, סדר נסיעה ומי מביא מה
function stage2(duties,total,PP,noFood){
  var t=tripObj(), d=tdet(t), M=MENUS[S.plan.menu], L=S.plan.list, o=[];
  o.push('*🚙 '+(t?t.name.trim():S.trip)+' · פרטים לנרשמים*');
  if(t) o.push('📅 '+nice(t.date));
  o.push('');
  var mp=TRIPAPI.meetParts(d.meet);
  if(mp.text) o.push('📍 נקודת מפגש: '+mp.text);
  if(mp.url) o.push((mp.text?'🧭 ניווט בוויז: ':'📍 נקודת מפגש (ניווט בוויז): ')+mp.url);
  if(d.gather||d.depart) o.push('⏰ *'+[d.gather?'התכנסות '+d.gather:'',d.depart?'יציאה לשטח '+d.depart:''].filter(Boolean).join(' · ')+'*');
  if(d.back) o.push('🏁 *חזרה משוערת: '+d.back+'*');
  o.push('⛽ *'+TRIPAPI.FUEL+'*');
  if(d.route) o.push('🗺️ המסלול באופרוד: '+d.route);
  o.push(noFood?'☕ עצירה בדרך: עגלת קפה או פודטראק':M.ic+' עצירת אוכל: '+LBL[S.plan.menu]);
  if(d.spring) o.push('💦 *יש טבילה במעיין! להביא בגד ים, מגבת, כפכפים ובגדים להחלפה*');
  if(t&&(isFri(t.date)||isFri(t.end))) o.push('🕯️ *משתדלים לחזור לפני כניסת השבת*');
  var gt=(d.gear||'').trim(); if(gt) o.push('🎒 *מה להביא בכלי:* '+gt);
  o.push('','*🚙 סדר נסיעה:*');
  L.forEach(function(v,i){o.push((i+1)+'. '+(v.name||'כלי '+(i+1)))});
  if(!noFood&&duties.length){
    o.push('','*'+M.ic+' '+M.name+': מי מביא מה*');
    duties.forEach(function(x){o.push('','*'+x.nm+'*');if(x.empty)o.push('✅ אין משהו מיוחד להביא');if(x.noMeal)o.push('🚫 לא משתתף בארוחה, לא מביא כלום');if(x.pay)o.push('💰 לא מביא כלום, משתתף בהוצאות');if(x.shopL.length){o.push('🛒 לקנות:');x.shopL.forEach(function(y){o.push('● '+y)})}if(x.gearL.length){o.push('🔧 להביא:');x.gearL.forEach(function(y){o.push('● '+y)})}});
    o.push('','💰 *בסוף הטיול מתחלקים בסכום הכולל שווה בשווה, לפי מספר האנשים בכל כלי.* שמרו קבלות 🧾');
  }
  o.push('','_אנחנו קבוצת חברים ולא גוף רשמי. כל אחד נוהג באחריותו, עם כלי תקין, רישוי וביטוח בתוקף._');
  o.push('','נתראה בשטח! 🚙💨');
  // וואטסאפ מיישר שורה לפי התו הראשון: סימן RLM בתחילת כל שורה כדי שהכל יהיה צמוד לימין
  o=o.map(function(l){return l?'\u200F'+l:l});
  return o.join('\n');
}
function stage2Card(esc){return '<div class="card"><h2>📨 הודעה לנרשמים <small class="mcnt">שלב 2</small></h2><pre class="mcard">'+esc(S.text)+'</pre>'+
  '<div class="mshare"><button type="button" class="b-ok" id="mWa">שליחה לוואטסאפ</button><button type="button" id="mCopy">העתקה</button></div></div>'}
function wire(){
  var R=S.root, P=S.plan, esc=S.ctx.esc, toast=S.ctx.toast;
  function q(s){return R.querySelector(s)} function all(s,f){[].forEach.call(R.querySelectorAll(s),f)}
  function done(){savePlan();render()}
  if(q('#mCfg')) q('#mCfg').onclick=function(){draftInit();S.view='cfg';S.tab=S.plan.menu;render();window.scrollTo(0,0)};
  var t=q('#mT'); if(t) t.onchange=function(){var x=trips()[+t.value]; if(x) open(TRIPAPI.label(x))};
  // שם של נרשם שמשנים כאן מתעדכן גם בכל לוח הניהול (הרשמות, משתמשים)
  function regNames(){var m={};(S.ctx.regs(S.trip)||[]).forEach(function(r){m[r.id]=r.name});return m}
  function pushNames(map,quiet){if(!S.ctx.saveNames||!Object.keys(map).length)return;S.ctx.saveNames(map).then(function(){if(!quiet)toast('✓ השמות עודכנו בכל לוח הניהול');render()}).catch(function(){toast('עדכון השם בלוח הניהול לא הצליח, נסה שוב בעוד כמה דקות')})}
  all('.mvname',function(e){e.onchange=function(){var v=P.list[+e.dataset.i];v.name=e.value.trim();done();
    if(v.src==='reg'&&v.name){var m={};m[v.id]=v.name;pushNames(m,true);toast('✓ השם עודכן גם בהרשמות')}}});
  if(q('#mNames')) q('#mNames').onclick=function(){var rn=regNames(),m={};P.list.forEach(function(v){if(v.src==='reg'&&v.name&&rn[v.id]!=null&&rn[v.id]!==v.name)m[v.id]=v.name});pushNames(m)};
  all('select.mvpax',function(e){e.onchange=function(){var v=P.list[+e.dataset.i];if(v.src==='reg')v.paxOv=+e.value;else v.pax=+e.value;done()}});
  all('[data-up]',function(b){b.onclick=function(){var i=+b.dataset.up;if(i<1)return;var x=P.list.splice(i,1)[0];P.list.splice(i-1,0,x);done()}});
  all('[data-down]',function(b){b.onclick=function(){var i=+b.dataset.down;if(i>=P.list.length-1)return;var x=P.list.splice(i,1)[0];P.list.splice(i+1,0,x);done()}});
  all('[data-pay]',function(b){b.onclick=function(){var v=P.list[+b.dataset.pay];v.payOnly=!v.payOnly;if(v.payOnly)v.noMeal=false;done()}});
  all('[data-nomeal]',function(b){b.onclick=function(){var v=P.list[+b.dataset.nomeal];v.noMeal=!v.noMeal;if(v.noMeal)v.payOnly=false;done()}});
  all('[data-del]',function(b){b.onclick=function(){var v=P.list[+b.dataset.del];if(!confirmDel(v))return;if(v.src==='reg')P.removed.push(v.id);P.list.splice(+b.dataset.del,1);done()}});
  if(q('#mAdd')) q('#mAdd').onclick=function(){P.list.push({id:'m'+Date.now(),src:'manual',name:'',veh:'',pax:2});done();var n=R.querySelectorAll('.mvname');if(n.length)n[n.length-1].focus()};
  if(q('#mRestore')) q('#mRestore').onclick=function(){P.removed=[];sync();done()};
  all('[data-menu]',function(b){b.onclick=function(){P.menu=b.dataset.menu;setLastMenu({trip:S.trip,menu:P.menu});done()}});
  all('.mmove',function(e){e.onchange=function(){
    if(e.dataset.piece){var pp=(P.parts||{})[e.dataset.piece];if(pp&&pp[+e.dataset.pidx])pp[+e.dataset.pidx].to=e.value;done();return}
    P.assign=P.assign||{};e.dataset.key.split(',').forEach(function(k){P.assign[k]=e.value});done()}});
  if(q('#mUnmove')) q('#mUnmove').onclick=function(){P.assign={};P.split={};P.parts={};S.splitOpen='';done()};
  function clearMoves(base){var A=P.assign||{};Object.keys(A).forEach(function(k){if(k.indexOf(base+'|')===0)delete A[k]})}
  all('[data-split]',function(b){b.onclick=function(){var k=b.dataset.split;S.splitOpen=S.splitOpen===k?'':k;render()}});
  if(q('#spGo')) q('#spGo').onclick=function(){var k=this.dataset.base;P.parts=P.parts||{};if(P.split&&P.split[k]){delete P.split[k];clearMoves(k)}
    var to=q('#spTo').value,n=+q('#spN').value,arr=P.parts[k]=P.parts[k]||[],same=arr.filter(function(p){return p.to===to})[0];if(same)same.n+=n;else arr.push({to:to,n:n});S.splitOpen='';done()};
  all('[data-unpiece]',function(b){b.onclick=function(){var k=b.dataset.unpiece,arr=(P.parts||{})[k];if(arr){arr.splice(+b.dataset.pidx,1);if(!arr.length)delete P.parts[k]}done()}});
  all('[data-merge]',function(b){b.onclick=function(){var k=b.dataset.merge;if(P.split)delete P.split[k];clearMoves(k);done()}});
  if(q('#mEdit')) q('#mEdit').onclick=function(){S.edit=!S.edit;render()};
  if(q('#mEditG')) q('#mEditG').onclick=function(){S.egear=!S.egear;render()};
  var E=P.ed[P.menu]||{ov:{},rm:[],add:[]};
  function addOv(n,k,v){var a=E.add.filter(function(x){return x.n===n})[0];if(a){a[k==='q'?'q':'cost']=v;return}(E.ov[n]=E.ov[n]||{})[k]=v}
  all('[data-q]',function(e){e.onchange=function(){ed();E=P.ed[P.menu];addOv(e.dataset.q,'q',Math.max(0,+e.value||0));done()}});
  all('[data-c]',function(e){e.onchange=function(){ed();E=P.ed[P.menu];addOv(e.dataset.c,'cost',Math.max(0,+e.value||0));done()}});
  all('[data-rm]',function(b){b.onclick=function(){ed();E=P.ed[P.menu];var n=b.dataset.rm;if(E.add.some(function(x){return x.n===n}))E.add=E.add.filter(function(x){return x.n!==n});else E.rm.push(n);done()}});
  if(q('#naGo')) q('#naGo').onclick=function(){var n=q('#naN').value.trim();if(!n)return;ed();P.ed[P.menu].add.push({n:n,q:+q('#naQ').value||1,u:q('#naU').value.trim()||'יח\'',cost:+q('#naC').value||0});done()};
  if(q('#mReset')) q('#mReset').onclick=function(){P.ed[P.menu]={ov:{},rm:[],add:[]};done()};
  all('[data-gq]',function(e){e.onchange=function(){P.gear.ov[e.dataset.gq]=Math.max(0,parseInt(e.value,10)||0);done()}});
  all('[data-grm]',function(b){b.onclick=function(){var n=b.dataset.grm;if(P.gear.add.some(function(x){return x.n===n}))P.gear.add=P.gear.add.filter(function(x){return x.n!==n});else P.gear.rm.push(n);done()}});
  if(q('#ngGo')) q('#ngGo').onclick=function(){var n=q('#ngN').value.trim();if(!n)return;P.gear.add.push({n:n,q:parseInt(q('#ngQ').value,10)||1});done()};
  if(q('#mResetG')) q('#mResetG').onclick=function(){P.gear={ov:{},rm:[],add:[]};done()};
  function share(x){if(navigator.share){navigator.share({text:x}).catch(function(){});return}window.open('https://wa.me/?text='+encodeURIComponent(x),'_blank','noopener')}
  function copy(x){(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(x):Promise.reject()).then(function(){toast('✓ הועתק. אפשר להדביק בקבוצה')}).catch(function(){window.prompt('העתיקו:',x)})}
  if(q('#mFoodWa')) q('#mFoodWa').onclick=function(){share(S.food)};
  if(q('#mFoodCopy')) q('#mFoodCopy').onclick=function(){copy(S.food)};
  // פרטים לנרשמים: נשמרים לבד ביציאה מהשדה
  function s2save(){var t=tripObj();if(!t||!S.ctx.saveTrip)return;
    var r=q('#s2route').value.trim();if(r&&!/^https:\/\//.test(r)){toast('קישור המסלול צריך להתחיל ב-https://');return}
    var I=JSON.parse(JSON.stringify((S.ctx.info()||{})[t.date]||{}));var m=q('#s2meet').value.trim();if((I.meet||'')===m&&(I.route||'')===r)return;I.meet=m;I.route=r;
    S.ctx.saveTrip(t.date,I).then(function(){toast('✓ נשמר');render()}).catch(function(e){toast(e&&e.message?e.message:'השמירה לא הצליחה, נסה שוב בעוד כמה דקות')})}
  if(q('#s2meet')){q('#s2meet').onchange=s2save;q('#s2route').onchange=s2save}
  if(q('#mCopy')) q('#mCopy').onclick=function(){var x=S.text;(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(x):Promise.reject()).then(function(){toast('✓ הועתק. אפשר להדביק בקבוצה')}).catch(function(){window.prompt('העתיקו:',x)})};
  if(q('#mWa')) q('#mWa').onclick=function(){var x=S.text;if(navigator.share){navigator.share({text:x}).catch(function(){});return}window.open('https://wa.me/?text='+encodeURIComponent(x),'_blank','noopener')};
}
// ---------- מסך הגדרות קבועות ----------
var TABS=[['shawarma','🌯 שווארמה'],['schnitzel','🍗 שניצל'],['common','🍺 שתייה ומאפים'],['gear','🔧 ציוד'],['gen','⚙️ כללי']];
function clone(x){return JSON.parse(JSON.stringify(x))}
function draftInit(){var c=cfg();S.draft={set:setN(),station:stationN(),assume:assumeN(),gas:gasCost(),menus:{},plan:{},gear:clone(gearCfg()),deleted:clone(c.deleted||{})};
  ['shawarma','schnitzel','common'].forEach(function(k){S.draft.menus[k]=clone(itemsOf(k))});
  Object.keys(MENUS).forEach(function(k){S.draft.plan[k]=planOf(k).slice()});S.dirty=false}
function exP(){var n=S.plan&&S.plan.list.length?people():0;return n||12}
function renderCfg(){
  var esc=S.ctx.esc, D=S.draft, T=S.tab||'shawarma', EP=exP();
  var h='<div class="card meal"><h2>⚙️ הגדרות קבועות <small class="mcnt">לכל הטיולים</small></h2><p class="m mhint">מה שמשנים כאן נשמר לתמיד, ומשפיע על כל טיול. שינוי לטיול אחד בלבד עושים במסך התכנון.</p>'+
    '<div class="cftabs">'+TABS.map(function(t){return '<button type="button" data-tab="'+t[0]+'" aria-pressed="'+(t[0]===T)+'">'+t[1]+'</button>'}).join('')+'</div></div>';
  if(MENUS[T]||T==='common'){
    var L=D.menus[T], cats={};itemsOf('shawarma').concat(itemsOf('schnitzel'),itemsOf('common'),L).forEach(function(x){cats[x.c]=1});
    h+='<div class="card"><p class="m mhint">דוגמה לחישוב: '+EP+' אנשים</p><datalist id="cfCats">'+Object.keys(cats).map(function(c){return '<option value="'+esc(c)+'">'}).join('')+'</datalist>';
    h+=L.map(function(x,i){var Q=qty(x,EP);return '<div class="cfi" data-i="'+i+'">'+
      '<div class="cfh"><input data-f="n" value="'+esc(x.n)+'" aria-label="שם הפריט"><button type="button" data-x="'+i+'" aria-label="מחיקה">✕</button></div>'+
      '<div class="cfgrid">'+
        '<label>כמות<input data-f="q" type="number" step="any" min="0" inputmode="decimal" value="'+fmt(x.q)+'"></label>'+
        '<label>יחידה<input data-f="u" value="'+esc(x.u)+'"></label>'+
        '<label>חישוב<select data-f="b"><option value="p"'+(x.b==='p'?' selected':'')+'>לכל X אנשים</option><option value="s6"'+(x.b==='s6'?' selected':'')+'>לכל סט ('+D.set+')</option><option value="t"'+(x.b==='t'?' selected':'')+'>קבוע לטיול</option></select></label>'+
        (x.b==='p'?'<label>X אנשים<input data-f="per" type="number" step="any" min="0.1" inputmode="decimal" value="'+fmt(x.per||1)+'"></label>':'<span></span>')+
        '<label>עיגול למעלה ל-<input data-f="r" type="number" step="any" min="0.1" inputmode="decimal" value="'+fmt(x.r)+'"></label>'+
        '<label>₪ ליחידה<input data-f="cost" type="number" step="any" min="0" inputmode="decimal" value="'+fmt(x.cost)+'"></label>'+
        '<label class="cfwide">קטגוריה (מי קונה מה מתחלק לפיה)<input data-f="c" list="cfCats" value="'+esc(x.c)+'"></label>'+
      '</div><small class="cfprev">'+EP+' אנשים ← '+esc(qtxt({n:x.n,q:Q,u:x.u}))+' · '+money(Q*x.cost)+'</small></div>'}).join('');
    h+='<button type="button" class="madd1" id="cfAdd">+ פריט חדש</button>';
    if(MENUS[T]) h+='<h3 class="mcat">📋 תוכנית עבודה (שורה לכל שלב)</h3><textarea class="cfplan" id="cfPlan" rows="7">'+esc(D.plan[T].join('\n'))+'</textarea>';
    h+='<button type="button" class="mreset" id="cfDef">החזרת '+(T==='common'?'שתייה ומאפים':MENUS[T].name)+' לברירת המחדל</button></div>';
  } else if(T==='gear'){
    var names=[],seen={};Object.keys(MENUS).forEach(function(k){baseGear(MENUS[k],EP,Math.max(1,Math.ceil(EP/D.station))).forEach(function(g){if(!seen[g[0]]){seen[g[0]]={q:g[1],m:[]};names.push(g[0])}seen[g[0]].m.push(LBL[k])})});
    h+='<div class="card"><p class="m mhint">ריק = כמות אוטומטית לפי מספר האנשים. מספר = כמות קבועה בכל טיול.</p>'+names.map(function(n){var on=D.gear.rm.indexOf(n)<0,o=D.gear.ov[n];
      return '<div class="cfgear"><label class="cfchk"><input type="checkbox" data-gon="'+esc(n)+'"'+(on?' checked':'')+'> '+esc(n)+(seen[n].m.length<2?' <small class="mprice">('+seen[n].m[0]+')</small>':'')+'</label><input type="number" min="0" inputmode="numeric" data-gfix="'+esc(n)+'" value="'+(o!=null?o:'')+'" placeholder="אוטו\' ('+seen[n].q+')"'+(on?'':' disabled')+' aria-label="כמות"></div>'}).join('')+
      D.gear.add.map(function(a,i){return '<div class="cfgear"><span class="cfchk">'+esc(a.n)+'</span><input type="number" min="0" inputmode="numeric" data-gaq="'+i+'" value="'+(+a.q||1)+'" aria-label="כמות"><button type="button" data-gax="'+i+'" aria-label="מחיקה">✕</button></div>'}).join('')+
      '<div class="madd"><input id="cgN" placeholder="ציוד נוסף לכל טיול"><input id="cgQ" type="number" inputmode="numeric" placeholder="כמה"><button type="button" id="cgGo">הוספה</button></div></div>';
  } else {
    h+='<div class="card"><label class="cfnum">כמה אנשים בסט<input type="number" min="1" inputmode="numeric" data-g="set" value="'+D.set+'"></label>'+
      '<label class="cfnum">כמה אנשים לכל עמדת בישול<input type="number" min="1" inputmode="numeric" data-g="station" value="'+D.station+'"></label>'+
      '<label class="cfnum">מחיר בלון גז (₪)<input type="number" min="0" inputmode="numeric" data-g="gas" value="'+D.gas+'"></label>'+
      '<label class="cfnum">כמה לספור בכלי שלא ציין כמה מגיעים<input type="number" min="1" max="5" inputmode="numeric" data-g="assume" value="'+D.assume+'"></label></div>';
  }
  h+='<div class="cfbar"><button type="button" class="b-ok" id="cfSave">'+(S.dirty?'💾 שמירה לכל הטיולים':'✓ שמור')+'</button><button type="button" id="cfBack">'+(S.dirty?'ביטול':'חזרה לתכנון')+'</button></div>';
  S.root.innerHTML=h; wireCfg();
}
function wireCfg(){
  var R=S.root, D=S.draft, T=S.tab;
  function q(s){return R.querySelector(s)} function all(s,f){[].forEach.call(R.querySelectorAll(s),f)}
  function ch(){S.dirty=true;renderCfg()}
  var num=function(v,min){v=parseFloat(v);return isNaN(v)?min:Math.max(min,v)};
  all('[data-tab]',function(b){b.onclick=function(){S.tab=b.dataset.tab;renderCfg()}});
  all('.cfi [data-f]',function(e){e.onchange=function(){var x=D.menus[T][+e.closest('.cfi').dataset.i],f=e.dataset.f,v=e.value;
    if(f==='q'||f==='cost')v=num(v,0);else if(f==='per'||f==='r')v=num(v,0.1)||1;else v=v.trim();
    if(f==='n'&&!v)return renderCfg();x[f]=v;if(f==='b'&&!x.per)x.per=1;ch()}});
  all('[data-x]',function(b){b.onclick=function(){var x=D.menus[T][+b.dataset.x];if(!window.confirm('למחוק את "'+x.n+'" מהרשימה הקבועה?'))return;D.deleted=D.deleted||{};(D.deleted[T]=D.deleted[T]||[]).push(x.n);D.menus[T].splice(+b.dataset.x,1);ch()}});
  if(q('#cfAdd')) q('#cfAdd').onclick=function(){D.menus[T].push(I('פריט חדש',1,'p',1,1,'יח\'',T==='common'?'שתייה':'סופר',0));ch();var n=R.querySelectorAll('.cfi [data-f=n]');n=n[n.length-1];if(n){n.focus();n.select()}};
  if(q('#cfPlan')) q('#cfPlan').onchange=function(){D.plan[T]=this.value.split('\n').map(function(x){return x.trim()}).filter(Boolean);S.dirty=true;renderCfg()};
  if(q('#cfDef')) q('#cfDef').onclick=function(){if(!window.confirm('להחזיר את הרשימה הזו לברירת המחדל? השינויים הקבועים שעשית בה יימחקו'))return;D.menus[T]=clone(T==='common'?COMMON:MENUS[T].items);if(D.deleted)delete D.deleted[T];if(MENUS[T])D.plan[T]=MENUS[T].plan.slice();ch()};
  all('[data-gon]',function(e){e.onchange=function(){var n=e.dataset.gon;D.gear.rm=D.gear.rm.filter(function(x){return x!==n});if(!e.checked)D.gear.rm.push(n);ch()}});
  all('[data-gfix]',function(e){e.onchange=function(){var n=e.dataset.gfix;if(e.value==='')delete D.gear.ov[n];else D.gear.ov[n]=Math.max(0,parseInt(e.value,10)||0);ch()}});
  all('[data-gaq]',function(e){e.onchange=function(){D.gear.add[+e.dataset.gaq].q=Math.max(0,parseInt(e.value,10)||0);ch()}});
  all('[data-gax]',function(b){b.onclick=function(){D.gear.add.splice(+b.dataset.gax,1);ch()}});
  if(q('#cgGo')) q('#cgGo').onclick=function(){var n=q('#cgN').value.trim();if(!n)return;D.gear.add.push({n:n,q:parseInt(q('#cgQ').value,10)||1});ch()};
  all('[data-g]',function(e){e.onchange=function(){D[e.dataset.g]=e.dataset.g==='gas'?Math.max(0,parseInt(e.value,10)||0):Math.max(1,parseInt(e.value,10)||1);if(e.dataset.g==='assume')D.assume=Math.min(5,D.assume);ch()}});
  q('#cfBack').onclick=function(){if(S.dirty&&!window.confirm('לצאת בלי לשמור?'))return;S.view='';render()};
  q('#cfSave').onclick=function(){if(!S.dirty){S.view='';render();return}
    var c=clone(D);['shawarma','schnitzel','common'].forEach(function(k){c.menus[k]=c.menus[k].filter(function(x){return x.n})});
    CFG=c;keepLocal(c);S.dirty=false;var b=this;b.disabled=true;b.textContent='שומר…';
    (S.ctx.saveCfg?S.ctx.saveCfg(c):Promise.reject()).then(function(){S.ctx.toast('✓ נשמר לכל הטיולים');S.view='';render()})
      .catch(function(){S.ctx.toast('נשמר בטלפון הזה. השמירה בשרת לא הצליחה, נסה שוב בעוד כמה דקות');S.dirty=true;renderCfg()})};
}
function confirmDel(v){return window.confirm('להוריד את '+(v.name||'הכלי')+' מהרשימה של התכנון? (ההרשמה לטיול לא מתבטלת)')}
function open(L){backupPlan(L);S.trip=L;S.splitOpen='';S.plan=loadPlan(L)||newPlan(L);if(!S.plan.gear)S.plan.gear={ov:{},rm:[],add:[]};if(!S.plan.ed)S.plan.ed={};
  setLastMenu({trip:L,menu:S.plan.menu});sync();savePlan();S.edit=false;S.egear=false;render()}

window.MEAL={
  // ctx: {trips:[אירועי יומן], next:'תווית הטיול הקרוב', regs:function(label)->[{id,name,veh,pax}], esc, toast}
  mount:function(root,ctx){S.root=root;S.ctx=ctx;
    if(ctx.cfg){CFG=ctx.cfg;keepLocal(ctx.cfg)}else if(!CFG)CFG=localCfg();
    if(!ctx.trips.length){root.innerHTML='<div class="card"><p class="empty">טוען את הטיולים מהיומן…</p></div>';return}
    open(S.trip&&ctx.trips.some(function(t){return TRIPAPI.label(t)===S.trip})?S.trip:TRIPAPI.label(ctx.trips[0]))}
};
})();
