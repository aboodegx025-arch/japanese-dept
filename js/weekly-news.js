(function(){
var cur=document.getElementById('wn-list'),prev=document.getElementById('wn-prev'),home=document.getElementById('wn-home');
if(!cur&&!prev&&!home)return;
var KEY='jp-dept-wnews-v1',list=[],lastWk=0;
var MON=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
var CATS=['فعاليات','دروس','ثقافة','المجلة','إعلانات'];
try{var j=JSON.parse(localStorage.getItem(KEY)||'null');if(Array.isArray(j))list=j.filter(function(x){return x&&x.id&&x.t})}catch(e){}
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function save(){try{localStorage.setItem(KEY,JSON.stringify(list));return true}catch(e){return false}}
function feedLog(k,kind,title,href,n,rm){try{var K='jp-dept-feed-v1',l=JSON.parse(localStorage.getItem(K)||'[]'),o;if(!Array.isArray(l))l=[];o=l.filter(function(x){return x.k===k})[0];l=l.filter(function(x){return x.k!==k});if(!rm)l.unshift({k:k,kind:kind,title:title,href:href,n:(n||(o&&o.n))?1:0,t:Date.now()});localStorage.setItem(K,JSON.stringify(l.slice(0,40)))}catch(e){}}
function wk(d){var s=new Date(d);s.setHours(0,0,0,0);s.setDate(s.getDate()-s.getDay());return s}
function bounds(){var s=wk(new Date()),p=new Date(s);p.setDate(p.getDate()-7);return{cur:s.getTime(),prev:p.getTime()}}
function fmt(t){var d=new Date(t);return d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear()}
function rng(s){var a=new Date(s),e=new Date(s);e.setDate(e.getDate()+6);if(a.getMonth()===e.getMonth())return a.getDate()+' – '+e.getDate()+' '+MON[e.getMonth()]+' '+e.getFullYear();return a.getDate()+' '+MON[a.getMonth()]+' – '+e.getDate()+' '+MON[e.getMonth()]+' '+e.getFullYear()}
function pad(n){return (n<10?'0':'')+n}
function ymd(t){var d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function cut(s){s=s.replace(/\s+/g,' ');return s.length>110?s.slice(0,110)+'…':s}
function btn(label,icon,act,cls,id){var b=el('button','ev-btn'+(cls?' '+cls:''));b.type='button';b.setAttribute('data-wn',act);if(id)b.setAttribute('data-id',id);if(icon){var i=el('i','fa fa-'+icon);i.setAttribute('aria-hidden','true');b.appendChild(i);if(label)b.appendChild(document.createTextNode(' '))}if(label)b.appendChild(document.createTextNode(label));return b}
function closeD(){var o=document.querySelector('.wn-ov');if(o)o.remove();document.removeEventListener('keydown',esc)}
function esc(e){if(e.key==='Escape')closeD()}
function shell(title){closeD();var ov=el('div','ev-ov wn-ov'),f=el('form','ev-box');f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.appendChild(el('h4',0,title));ov.appendChild(f);ov.addEventListener('mousedown',function(e){if(e.target===ov)closeD()});document.body.appendChild(ov);document.addEventListener('keydown',esc);return f}
function msg(title,text,okL,cb,danger){var f=shell(title);f.appendChild(el('p','ev-msg',text));var ac=el('div','acts'),s=null;if(okL){s=el('button','ev-btn '+(danger?'dng':'pri'),okL);s.type='submit';ac.appendChild(s)}var c=el('button','ev-btn',okL?'إلغاء':'حسناً');c.type='button';c.onclick=closeD;ac.appendChild(c);f.appendChild(ac);f.onsubmit=function(e){e.preventDefault();closeD();if(cb)cb()};(s||c).focus()}
function shrink(file,cb){var r=new FileReader();r.onerror=function(){cb(null)};r.onload=function(){var im=new Image();im.onerror=function(){cb(null)};im.onload=function(){try{var w=im.naturalWidth||800,h=im.naturalHeight||600,s=Math.min(1,900/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.8))}catch(e){cb(null)}};im.src=r.result};r.readAsDataURL(file)}
function find(id){for(var i=0;i<list.length;i++)if(list[i].id===id)return i;return -1}
function purge(b){var keep=[],gone=[];list.forEach(function(x){(x.t>=b.prev?keep:gone).push(x)});if(gone.length){gone.forEach(function(x){feedLog('wn:'+x.id,0,0,0,0,1)});list=keep;save()}}
function card(m){var c=el('div','news-card');
if(m.img){var p=el('div','pic'),im=el('img');im.src=m.img;im.alt=m.title;p.appendChild(im);c.appendChild(p)}
var tx=el('div','tx');tx.appendChild(el('h4',0,m.title));
var mt=el('div','meta'),i=el('i','fa fa-calendar');i.setAttribute('aria-hidden','true');mt.appendChild(i);mt.appendChild(document.createTextNode(' '+fmt(m.t)+(m.cat?'  |  '+m.cat:'')));tx.appendChild(mt);
if(m.text)tx.appendChild(el('p',0,m.text));
var t=el('div','mg-tools');t.appendChild(btn('تعديل','pencil','edit','',m.id));t.appendChild(btn('حذف','trash','del','dng',m.id));tx.appendChild(t);c.appendChild(tx);return c}
function meta(box,t){var a=el('i','icon-user fa-common');a.setAttribute('aria-hidden','true');box.appendChild(a);box.appendChild(el('p',0,'إدارة الموقع'));var b=el('i','icon-speedometer fa-common');b.setAttribute('aria-hidden','true');box.appendChild(b);box.appendChild(el('p',0,fmt(t)))}
function homeCol(m,big){var col=el('div','col-md-'+(big?8:4)),a=el('a','home_blog_link');a.href='news.html';
if(m.img){var bx=el('div','blog-img_box'),im=el('img','img-fluid blog_display');im.src=m.img;im.alt=m.title;bx.appendChild(im);var bt=el('div','blogtitle');bt.appendChild(el('h3',0,m.title));meta(bt,m.t);bx.appendChild(bt);a.appendChild(bx)}
else{var h=el('div','blog_hide'),ic=el('i','icon-link');ic.setAttribute('aria-hidden','true');h.appendChild(ic);h.appendChild(el('p','m-0',m.title+(m.text?': '+cut(m.text):'')));var bl=el('div','blogtitle-link');meta(bl,m.t);h.appendChild(bl);a.appendChild(h)}
col.appendChild(a);return col}
function fill(root,items,empty){root.innerHTML='';if(!items.length){root.appendChild(el('p','mg-empty',empty));return}items.forEach(function(m){root.appendChild(card(m))})}
function render(){var b=bounds();lastWk=b.cur;purge(b);
var c=list.filter(function(x){return x.t>=b.cur}).sort(function(a,b2){return b2.t-a.t}),p=list.filter(function(x){return x.t>=b.prev&&x.t<b.cur}).sort(function(a,b2){return b2.t-a.t});
if(cur)fill(cur,c,'لم تُنشر أخبار هذا الأسبوع بعد. اضغط «تعديل الصفحة» ثم «إضافة خبر».');
if(prev)fill(prev,p,'لا توجد أخبار من الأسبوع الماضي.');
var r=document.getElementById('wn-range');if(r)r.textContent='أخبار الأسبوع: '+rng(b.cur);
var pr=document.getElementById('wn-prange');if(pr)pr.textContent='أخبار الأسبوع الماضي: '+rng(b.prev)+'. تبقى هنا حتى الأحد القادم ثم تُحذف نهائياً.';
var ar=document.getElementById('wn-arch');if(ar)ar.textContent='أخبار الأسبوع الماضي ('+rng(b.prev)+')';
if(home){var sec=document.getElementById('wn-sec');home.innerHTML='';var top=c.slice(0,5);if(sec)sec.style.display=top.length?'':'none';if(top.length){var r1=el('div','row');r1.appendChild(homeCol(top[0],true));if(top[1])r1.appendChild(homeCol(top[1],false));home.appendChild(r1);if(top.length>2){var r2=el('div','row');top.slice(2).forEach(function(m){r2.appendChild(homeCol(m,false))});home.appendChild(r2)}}}}
function form(m){var f=shell(m?'تعديل الخبر':'إضافة خبر');var b=bounds();
function row(l,n,h){f.appendChild(el('label',0,l));f.appendChild(n);if(h)f.appendChild(el('small',0,h))}
var ti=el('input');ti.type='text';ti.value=m?m.title:'';
var tx=el('textarea');tx.rows=5;tx.value=m?m.text:'';
var ct=el('select');[''].concat(CATS).forEach(function(o){var op=el('option',0,o||'بدون تصنيف');op.value=o;ct.appendChild(op)});ct.value=m?m.cat||'':'';
var dt=el('input');dt.type='date';dt.min=ymd(b.prev);dt.max=ymd(Date.now());dt.value=ymd(m?m.t:Date.now());
var im=el('input');im.type='file';im.accept='image/*';
row('عنوان الخبر',ti);row('نص الخبر',tx);row('التصنيف',ct);row('تاريخ الخبر',dt,'الخبر يظهر في صفحة أسبوعه، وكل أحد ينتقل خبر الأسبوع السابق إلى صفحة الأسبوع الماضي.');row('صورة (اختياري)',im,m&&m.img?'توجد صورة. اتركها فارغة للإبقاء عليها.':'');
var er=el('div','ev-err');f.appendChild(er);
var ac=el('div','acts'),s=el('button','ev-btn pri','حفظ');s.type='submit';var c=el('button','ev-btn','إلغاء');c.type='button';c.onclick=closeD;ac.appendChild(s);ac.appendChild(c);f.appendChild(ac);ti.focus();
f.onsubmit=function(e){e.preventDefault();er.textContent='';var t=ti.value.trim();if(!t){er.textContent='اكتب عنوان الخبر.';return}
if(!dt.value||dt.value<dt.min||dt.value>dt.max){er.textContent='اختر تاريخاً من الأسبوع الماضي أو هذا الأسبوع، ولا يزيد عن اليوم.';return}
var tm;if(m&&dt.value===ymd(m.t))tm=m.t;else if(dt.value===ymd(Date.now()))tm=Date.now();else{var p=dt.value.split('-');tm=new Date(+p[0],+p[1]-1,+p[2],12,0,0).getTime()}
s.disabled=true;
function fin(img){var rec={id:m?m.id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),title:t,text:tx.value.trim(),cat:ct.value,img:img,t:tm};var old=list.slice();if(m)list[find(m.id)]=rec;else list.push(rec);if(!save()){list=old;s.disabled=false;er.textContent='المساحة ممتلئة في المتصفح. استعمل صورة أصغر أو احذف خبراً قديماً.';return}feedLog('wn:'+rec.id,'خبر',rec.title,'news.html',m?0:1);closeD();render()}
var file=im.files[0];if(file)shrink(file,function(d){if(!d){s.disabled=false;er.textContent='تعذّر فتح الصورة. جرّب JPG أو PNG.';return}fin(d)});else fin(m?m.img:'')}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-wn]');if(!b||!document.body.contains(b)||b.closest('.wn-ov'))return;e.preventDefault();var a=b.getAttribute('data-wn'),id=b.getAttribute('data-id'),i=id?find(id):-1;
if(a==='add'){form(null);return}if(i<0)return;var m=list[i];
if(a==='edit'){form(m);return}
if(a==='del'){msg('حذف الخبر','سيُحذف «'+m.title+'» نهائياً.','حذف',function(){list.splice(find(id),1);save();feedLog('wn:'+id,0,0,0,0,1);render()},1)}
});
window.addEventListener('pageshow',function(e){if(e.persisted)render()});
setInterval(function(){if(bounds().cur!==lastWk)render()},600000);
render();
})();
