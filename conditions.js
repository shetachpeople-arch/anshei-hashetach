// מצב השטח היום: תחזית לפי אזורים (Open-Meteo) והתראות אוטומטיות לפי התחזית.
// זו לא אזהרה רשמית. לאזהרות רשמיות יש קישורים בתחתית הכרטיס.
(function(){
var box=document.getElementById('conds'); if(!box) return;
var R=[
 {n:'גליל וגולן',la:32.97,lo:35.62},
 {n:'עמקים וגלבוע',la:32.52,lo:35.38},
 {n:'מרכז ושפלה',la:31.85,lo:34.9},
 {n:'הרי ירושלים',la:31.78,lo:35.15},
 {n:'מדבר יהודה',la:31.45,lo:35.33,desert:1},
 {n:'נגב',la:30.85,lo:34.8,desert:1},
 {n:'ערבה ואילת',la:30.1,lo:35.1,desert:1}
];
var ICON={0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',51:'🌦️',53:'🌦️',55:'🌦️',61:'🌧️',63:'🌧️',65:'🌧️',80:'🌦️',81:'🌧️',82:'⛈️',95:'⛈️',96:'⛈️',99:'⛈️'};
function el(t,c,x){var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e}
var url='https://api.open-meteo.com/v1/forecast?latitude='+R.map(function(r){return r.la}).join(',')+'&longitude='+R.map(function(r){return r.lo}).join(',')+
 '&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,windgusts_10m_max&timezone=Asia%2FJerusalem&forecast_days=2';
fetch(url,{cache:'no-store'}).then(function(r){return r.json()}).then(function(data){
  if(!Array.isArray(data)) data=[data];
  var warn={}, list=box.querySelector('.cond-list'); list.textContent='';
  data.forEach(function(d,i){
    var r=R[i], D=d.daily; if(!D) return;
    var row=el('div','cond-row');
    row.appendChild(el('span','cond-n',r.n));
    row.appendChild(el('span','cond-i',ICON[D.weathercode[0]]||'🌡️'));
    row.appendChild(el('span','cond-t',Math.round(D.temperature_2m_min[0])+'°–'+Math.round(D.temperature_2m_max[0])+'°'));
    var p=D.precipitation_probability_max[0]; row.appendChild(el('span','cond-r',p>=20?'גשם '+p+'%':''));
    list.appendChild(row);
    for(var k=0;k<2;k++){
      var rain=D.precipitation_sum[k]||0, prob=D.precipitation_probability_max[k]||0, gust=D.windgusts_10m_max[k]||0, hot=D.temperature_2m_max[k]||0, when=k?'מחר':'היום';
      if((r.desert||r.n==='הרי ירושלים')&&(rain>=2||prob>=50)) warn.flood=warn.flood||when;
      if(rain>=15) warn.rain=warn.rain||when;
      if(gust>=60) warn.wind=warn.wind||when;
      if(hot>=35&&k===0) warn.heat='היום';
    }
  });
  var W=box.querySelector('.cond-warn'); W.textContent='';
  var M={flood:'סכנת שיטפונות בנחלי המדבר ('+warn.flood+'). לא נכנסים לערוצי נחלים ולא חוצים נחל זורם.',
         rain:'גשם כבד צפוי ('+warn.rain+'). שבילים בוציים וחלקלקים, סכנת שקיעה.',
         wind:'רוחות חזקות ('+warn.wind+'). אבק וראות נמוכה, זהירות בקצוות ובמצוקים.',
         heat:'עומס חום היום. הרבה מים, יציאה מוקדמת והפסקות בצל.'};
  var any=false;
  ['flood','rain','wind','heat'].forEach(function(k){ if(warn[k]){ W.appendChild(el('p','cond-w','⚠️ '+M[k])); any=true } });
  if(!any) W.appendChild(el('p','cond-ok','✓ אין התראות מיוחדות לפי התחזית'));
  box.hidden=false; document.getElementById('condsec').hidden=false;
}).catch(function(){ box.hidden=true });
})();
