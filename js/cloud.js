/* دخول الإدارة والحفظ على Supabase (للاستضافة خارج claude.ai).
   - الزوار: يقرؤون المحتوى المحفوظ فقط، ولا يرون أي أداة تعديل.
   - الأدمن: يضغط «دخول الإدارة» في قائمة المزيد، يكتب إيميله وكلمة السر، فتظهر أدوات التعديل
     وتُحفظ تعديلاته على الإنترنت وتظهر لكل الزوار.
   الأمان الحقيقي في قاعدة البيانات (سياسات RLS): الكتابة مسموحة للإيميلات الموجودة في جدول admins فقط.
   الإعدادات (العنوان والمفتاح العام) في js/config.js. */
(function(){
if(window.__jpCloud)return;window.__jpCloud=1;
var CFG=window.JP_CLOUD||{},URL_=String(CFG.url||'').replace(/\/+$/,''),KEY=String(CFG.key||'');
var ON=(/^https:\/\//.test(URL_)||/^http:\/\/localhost[:/]/.test(URL_))&&KEY.length>20;
var PFX='jp-dept-',SKIP={'jp-dept-lang':1,'jp-dept-night':1,'jp-dept-feed-v1':1},META='jp-cloud-meta',SESS='jp-sb-session',BIG=20000,ARM=3000;
var T0=Date.now(),ready=false,admin=false,meta={},timers={},busy={},again={},own={},imgCache={},toastEl=null,toastT=0;
var S=Storage.prototype,oSet=S.setItem,oRem=S.removeItem,oGet=S.getItem;
function want(k){return typeof k==='string'&&k.indexOf(PFX)===0&&!SKIP[k]}
function LS(){try{return window.localStorage}catch(e){return null}}
try{meta=JSON.parse(oGet.call(LS(),META)||'{}')||{}}catch(e){meta={}}
function saveMeta(){try{oSet.call(LS(),META,JSON.stringify(meta))}catch(e){}}
function M(k){return meta[k]||(meta[k]={})}
function ver(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function editing(){return !!(document.body&&document.body.classList.contains('pg-editing'))}

/* ---------- أدوات التعديل مخفية افتراضياً ---------- */
(function(){
  var st=document.createElement('style');st.id='jp-noedit';
  st.textContent='.ev-bar,.mg-bar,.pg-bar,.fe-bar,.pg-tools,.pg-addrow,.x-tools,.mg-tools,.pg-txt{display:none!important}'+
  '.jp-login-ov{position:fixed;inset:0;z-index:100000;background:rgba(10,18,40,.65);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl}'+
  '.jp-login-box{background:#fff;color:#222;border-radius:14px;max-width:380px;width:100%;padding:26px 24px;box-shadow:0 12px 40px rgba(0,0,0,.35);font-family:Tahoma,Arial,sans-serif}'+
  '.jp-login-box h3{margin:0 0 4px;font-size:20px;color:#16294b}.jp-login-box p{margin:0 0 16px;font-size:13px;color:#666}'+
  '.jp-login-box label{display:block;font-size:13px;margin:10px 0 4px;color:#333}'+
  '.jp-login-box input{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #ccd;border-radius:8px;font:inherit;direction:ltr;text-align:left}'+
  '.jp-login-box .jp-err{color:#b3261e;font-size:13px;min-height:18px;margin-top:10px}'+
  '.jp-login-box .jp-row{display:flex;gap:8px;margin-top:14px}'+
  '.jp-login-box button{flex:1;padding:10px;border:0;border-radius:8px;font:600 14px Tahoma,Arial,sans-serif;cursor:pointer}'+
  '.jp-login-box .jp-go{background:#16294b;color:#fff}.jp-login-box .jp-cancel{background:#eef0f5;color:#16294b}';
  (document.head||document.documentElement).appendChild(st);
  window.LANG_D=window.LANG_D||[];
  window.LANG_D.push(['دخول الإدارة','Admin login','管理者ログイン'],['تسجيل الخروج','Log out','ログアウト']);
})();
function revealEdit(){var s=document.getElementById('jp-noedit');if(s){/* نُبقي أنماط النافذة فقط */
  s.textContent=s.textContent.replace(/^[^}]*\}/,'')}}

/* ---------- إشعار صغير ---------- */
function toast(msg,kind,act){
  if(!document.body)return;
  if(!toastEl){
    toastEl=document.createElement('div');toastEl.className='fe-ui jp-sync-toast';toastEl.setAttribute('role','status');
    toastEl.style.cssText='position:fixed;left:14px;bottom:14px;z-index:99999;max-width:320px;padding:9px 14px;border-radius:10px;font:600 13px/1.5 Tahoma,Arial,sans-serif;color:#fff;box-shadow:0 4px 16px rgba(0,0,0,.25);direction:rtl;transition:opacity .25s;opacity:0;display:flex;gap:10px;align-items:center';
    document.body.appendChild(toastEl);
  }
  toastEl.textContent='';var s=document.createElement('span');s.textContent=msg;toastEl.appendChild(s);
  if(act){var b=document.createElement('button');b.type='button';b.textContent=act.label;b.style.cssText='border:0;border-radius:6px;padding:3px 10px;font:inherit;cursor:pointer;background:#fff;color:#16294b';b.onclick=act.fn;toastEl.appendChild(b)}
  toastEl.style.background=kind==='bad'?'#b3261e':kind==='ok'?'#1f7a3d':'#16294b';
  toastEl.style.opacity='1';clearTimeout(toastT);
  if(kind!=='bad'&&!act)toastT=setTimeout(function(){if(toastEl)toastEl.style.opacity='0'},2600);
}

/* ---------- الجلسة والطلبات ---------- */
function sess(){try{return JSON.parse(oGet.call(LS(),SESS)||'null')}catch(e){return null}}
function setSess(s){try{if(s)oSet.call(LS(),SESS,JSON.stringify(s));else oRem.call(LS(),SESS)}catch(e){}}
function mkSess(j,email){return {at:j.access_token,rt:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000,email:email||(j.user&&j.user.email)||''}}
function token(){
  var s=sess();if(!s||!s.at)return Promise.resolve(null);
  if(s.exp>Date.now()+60000)return Promise.resolve(s.at);
  return fetch(URL_+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:s.rt})})
   .then(function(r){return r.ok?r.json():Promise.reject()})
   .then(function(j){var n=mkSess(j,s.email);if(!n.rt)n.rt=s.rt;setSess(n);return n.at})
   .catch(function(){setSess(null);return null});
}
function req(path,o){
  o=o||{};
  return token().then(function(t){
    var h={apikey:KEY};if(t)h.Authorization='Bearer '+t;
    if(o.json!==undefined)h['Content-Type']='application/json';
    if(o.type)h['Content-Type']=o.type;
    for(var k in (o.headers||{}))h[k]=o.headers[k];
    return fetch(URL_+path,{method:o.method||'GET',headers:h,body:o.json!==undefined?JSON.stringify(o.json):o.body});
  });
}
function checkAdmin(){
  return token().then(function(t){
    if(!t)return false;
    return req('/rest/v1/admins?select=email').then(function(r){return r.ok?r.json():[]}).then(function(a){return Array.isArray(a)&&a.length>0}).catch(function(){return false});
  });
}

/* ---------- هوك على localStorage ---------- */
function touched(k){
  if(!admin)return;
  if(!ready&&Date.now()-T0<ARM)return;
  M(k).d=1;saveMeta();schedule(k);
}
S.setItem=function(k,v){var r=oSet.apply(this,arguments);try{if(this===LS()&&want(k))touched(k)}catch(e){}return r};
S.removeItem=function(k){var r=oRem.apply(this,arguments);try{if(this===LS()&&want(k))touched(k)}catch(e){}return r};

/* ---------- الصور الكبيرة إلى Storage بدل base64 ---------- */
function toBlob(u){var m=/^data:([^;,]+);base64,(.*)$/.exec(u);if(!m)return null;var b=atob(m[2]),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:m[1]})}
function hsh(s){var h=2166136261,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return s.length+'-'+(h>>>0).toString(36)}
var EXT={'image/png':'png','image/jpeg':'jpg','image/jpg':'jpg','image/gif':'gif','image/webp':'webp','video/mp4':'mp4','video/webm':'webm'};
var RX=/data:(?:image\/(?:png|jpeg|jpg|gif|webp)|video\/(?:mp4|webm));base64,[A-Za-z0-9+\/=]+/g;
function externalize(str){
  var found=str.match(RX)||[],todo=[],map={};
  found.forEach(function(u){if(u.length>BIG&&todo.indexOf(u)<0)todo.push(u)});
  return todo.reduce(function(p,u){return p.then(function(){
    var h=hsh(u);if(imgCache[h]){map[u]=imgCache[h];return}
    var b=toBlob(u);if(!b)return;
    var name='img/'+h+'.'+(EXT[b.type]||'bin');
    return req('/storage/v1/object/site/'+name,{method:'POST',body:b,type:b.type,headers:{'x-upsert':'true'}}).then(function(r){
      if(r.ok){var url=URL_+'/storage/v1/object/public/site/'+name;imgCache[h]=url;map[u]=url}
    }).catch(function(){})
  })},Promise.resolve()).then(function(){return str.replace(RX,function(u){return map[u]||u})});
}

/* ---------- الدفع ---------- */
function schedule(k){clearTimeout(timers[k]);timers[k]=setTimeout(function(){push(k)},900)}
function push(k){
  if(!admin)return;
  if(busy[k]){again[k]=1;return}
  busy[k]=1;
  var raw=null;try{raw=oGet.call(LS(),k)}catch(e){}
  var v=ver();own[v]=1;
  if(editing())toast('جاري حفظ التعديلات…');
  var job=(raw===null?Promise.resolve(null):externalize(raw)).then(function(txt){
    return req('/rest/v1/store?on_conflict=key',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},json:[{key:k,value:txt,v:v,updated_at:new Date().toISOString()}]});
  }).then(function(r){
    if(!r.ok){var e=new Error('http '+r.status);e.status=r.status;throw e}
    var m=M(k);m.rv=v;m.d=0;saveMeta();
    if(editing())toast('✓ حُفظت التعديلات وصارت تظهر لكل الزوار','ok');
  }).catch(function(e){
    if(e&&(e.status===401||e.status===403)){M(k).d=0;saveMeta();admin=false;toast('انتهت جلسة الدخول أو ما عندك صلاحية. سجّل الدخول من جديد من قائمة المزيد.','bad')}
    else{toast('تعذّر الحفظ على الإنترنت الآن، راح أعيد المحاولة','bad');setTimeout(function(){push(k)},8000)}
  }).then(function(){busy[k]=0;if(again[k]){again[k]=0;schedule(k)}});
  return job;
}

/* ---------- السحب ---------- */
function applyRows(rows){
  var map={},changed=false;
  rows.forEach(function(r){if(r&&want(r.key))map[r.key]=r});
  Object.keys(map).forEach(function(k){
    var x=map[k],m=M(k);
    if(own[x.v]||m.rv===x.v)return;
    if(m.d&&admin){schedule(k);return}
    var val=x.value===null||x.value===undefined?null:String(x.value),cur=null;
    try{cur=oGet.call(LS(),k)}catch(e){}
    m.rv=x.v;m.d=0;saveMeta();
    if(val===cur)return;
    try{if(val===null)oRem.call(LS(),k);else oSet.call(LS(),k,val);changed=true}catch(e){}
  });
  return {map:map,changed:changed};
}
function pull(){
  return req('/rest/v1/store?select=key,value,v').then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.json()}).then(function(rows){
    var res=applyRows(rows);
    if(res.changed){try{location.reload()}catch(e){}return}
    return res.map;
  });
}

/* ---------- نافذة الدخول ---------- */
function openLogin(){
  if(document.querySelector('.jp-login-ov'))return;
  var ov=document.createElement('div');ov.className='jp-login-ov fe-ui';
  var bx=document.createElement('form');bx.className='jp-login-box';bx.noValidate=true;
  function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
  bx.appendChild(el('h3',0,'دخول الإدارة'));
  bx.appendChild(el('p',0,'للمالك والأدمن فقط. الزوار يتصفحون الموقع بدون تسجيل.'));
  var l1=el('label',0,'البريد الإلكتروني'),e=el('input');e.type='email';e.autocomplete='username';e.name='email';l1.appendChild(e);
  var l2=el('label',0,'كلمة السر'),p=el('input');p.type='password';p.autocomplete='current-password';p.name='password';l2.appendChild(p);
  var er=el('div','jp-err');er.setAttribute('role','alert');
  var row=el('div','jp-row'),go=el('button','jp-go','دخول'),cn=el('button','jp-cancel','إلغاء');go.type='submit';cn.type='button';
  row.appendChild(go);row.appendChild(cn);
  bx.appendChild(l1);bx.appendChild(l2);bx.appendChild(er);bx.appendChild(row);ov.appendChild(bx);document.body.appendChild(ov);
  e.focus();
  function close(){ov.remove()}
  cn.onclick=close;ov.addEventListener('mousedown',function(ev){if(ev.target===ov)close()});
  bx.addEventListener('submit',function(ev){
    ev.preventDefault();er.textContent='';
    var em=e.value.trim(),pw=p.value;
    if(!em||!pw){er.textContent='اكتب البريد وكلمة السر';return}
    go.disabled=true;go.textContent='جاري الدخول…';
    fetch(URL_+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({email:em,password:pw})})
     .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j}})})
     .then(function(x){
       if(!x.ok||!x.j.access_token){throw new Error('bad')}
       setSess(mkSess(x.j,em));p.value='';
       return checkAdmin().then(function(ok){
         if(!ok){setSess(null);throw new Error('notadmin')}
         admin=true;close();grant();toast('تم الدخول. أدوات التعديل ظهرت أسفل الصفحة.','ok');
         /* مفاتيح محلية غير محفوظة بعد: تُرفع */
         return pull().then(function(map){try{for(var j=0;j<LS().length;j++){var k=LS().key(j);if(want(k)&&!(map&&map[k])&&!M(k).rv){M(k).d=1;schedule(k)}}}catch(e){}});
       });
     })
     .catch(function(err){
       go.disabled=false;go.textContent='دخول';p.value='';
       er.textContent=err&&err.message==='notadmin'?'هذا الحساب ليس من الأدمن.':'البريد أو كلمة السر غير صحيحة.';
     });
  });
}
function grant(){
  revealEdit();
  var a=document.querySelector('.jp-cloud-li a');
  if(a){a.textContent='تسجيل الخروج';a.setAttribute('data-out','1')}
  try{document.documentElement.setAttribute('data-jp-admin','1')}catch(e){}
}
function bind(){
  document.addEventListener('click',function(ev){
    var a=ev.target.closest&&ev.target.closest('.jp-cloud-li a');if(!a)return;
    ev.preventDefault();
    if(a.getAttribute('data-out')){setSess(null);try{location.reload()}catch(e){}return}
    if(!ON){toast('لم يُضبط ربط قاعدة البيانات بعد (js/config.js).','bad');return}
    openLogin();
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);else bind();

/* ---------- تشغيل ---------- */
if(ON){
  Promise.all([pull().catch(function(){return null}),checkAdmin()]).then(function(r){
    ready=true;admin=!!r[1];
    if(admin){
      var go=function(){grant()};
      if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
      var map=r[0];
      try{for(var j=0;j<LS().length;j++){var k=LS().key(j);if(want(k)&&map&&!map[k]&&!M(k).rv){M(k).d=1;schedule(k)}}}catch(e){}
    }
  }).catch(function(){ready=true});
}
window.addEventListener('pagehide',function(){Object.keys(timers).forEach(function(k){if(M(k).d){clearTimeout(timers[k]);push(k)}})});
})();
