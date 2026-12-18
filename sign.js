(function(){
// כתובת ה-Web App של Google Apps Script, ששולח את הטופס החתום למייל הקבוצה
var SIGN_URL=''; // לחיבור מחדש: https://script.google.com/macros/s/AKfycbyj3uN_e_9SybQouC_2AYeguDRr9NVEn74Vs62KUQmI4tdClYVSWrXX_KZT9Ae9XvjzOQ/exec
var form=document.getElementById('rf'), pad=document.getElementById('pad'), msg=document.getElementById('msg');
var ctx=pad.getContext('2d'), drawing=false, signed=false;
var val=function(i){return document.getElementById(i).value.trim()};
var today=new Date().toLocaleDateString('he-IL'); document.getElementById('today').textContent=today;
function white(){ctx.fillStyle='#fff';ctx.fillRect(0,0,pad.width,pad.height);signed=false}
white();
function pos(e){var r=pad.getBoundingClientRect();return [(e.clientX-r.left)*pad.width/r.width,(e.clientY-r.top)*pad.height/r.height]}
pad.addEventListener('pointerdown',function(e){drawing=true;pad.setPointerCapture(e.pointerId);var p=pos(e);ctx.beginPath();ctx.moveTo(p[0],p[1])});
pad.addEventListener('pointermove',function(e){if(!drawing)return;var p=pos(e);ctx.lineTo(p[0],p[1]);ctx.lineWidth=3;ctx.lineCap='round';ctx.strokeStyle='#111';ctx.stroke();signed=true});
['pointerup','pointercancel'].forEach(function(n){pad.addEventListener(n,function(){drawing=false})});
document.getElementById('clear').onclick=white;
form.addEventListener('submit',function(e){
  e.preventDefault();
  if(!signed){msg.textContent='חסרה חתימה';return}
  var d={trip:val('d'),name:val('n'),id:val('z'),phone:val('t'),vehicle:val('v'),plate:val('p'),date:today,signature:pad.toDataURL('image/png')};
  if(!SIGN_URL){
    location.href='mailto:shetachpeople@gmail.com?subject='+encodeURIComponent('הרשמה ואישור תקנון - '+d.trip+' - '+d.name)+'&body='+encodeURIComponent('טיול: '+d.trip+'\nשם מלא: '+d.name+'\nתעודת זהות: '+d.id+'\nטלפון: '+d.phone+'\nסוג כלי: '+d.vehicle+'\nמספר רישוי: '+d.plate+'\nתאריך: '+d.date+'\n\nקראתי את תקנון קבוצת אנשי השטח ואת הצהרת המשתתף ואני מסכים/ה לכל תנאיהם.');
    msg.textContent='נפתחה אפליקציית המייל. כדי להשלים את ההרשמה לחצו שם על "שליחה".';return}
  var b=document.getElementById('send'); b.disabled=true; msg.textContent='שולח...';
  fetch(SIGN_URL,{method:'POST',body:JSON.stringify(d)}).then(function(r){return r.json()}).then(function(j){
    if(!j.ok) throw 0; form.innerHTML='<div class="done" role="status"><div class="v">✓</div><h2>ההרשמה נקלטה!</h2><p>החתימה התקבלה. מנהלי הקבוצה יאשרו את מקומכם.</p><a href="index.html">חזרה לדף הבית</a></div>'; form.scrollIntoView({behavior:'smooth',block:'center'});
  }).catch(function(){b.disabled=false;msg.innerHTML='ההרשמה נכשלה. אנא פנו למנהל הקבוצה: <a href="https://wa.me/972555707434">וואטסאפ</a> או <a href="mailto:shetachpeople@gmail.com">מייל</a>.'});
});
})();
