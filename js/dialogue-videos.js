(function(){
var root=document.getElementById('vid-lib');if(!root)return;
var KEY='jp-dept-vids-v1',list=[],urls=[];
try{var j=JSON.parse(localStorage.getItem(KEY)||'null');if(Array.isArray(j))list=j}catch(e){}
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function save(){try{localStorage.setItem(KEY,JSON.stringify(list));return true}catch(e){return false}}
function feedLog(k,kind,title,href,n,rm){try{var K='jp-dept-feed-v1',l=JSON.parse(localStorage.getItem(K)||'[]'),o;if(!Array.isArray(l))l=[];o=l.filter(function(x){return x.k===k})[0];l=l.filter(function(x){return x.k!==k});if(!rm)l.unshift({k:k,kind:kind,title:title,href:href,n:(n||(o&&o.n))?1:0,t:Date.now()});localStorage.setItem(K,JSON.stringify(l.slice(0,40)))}catch(e){}}
/* video files live in IndexedDB (too big for localStorage) */
function idb(cb){try{var r=indexedDB.open('jp-dept-vids',1);r.onupgradeneeded=function(){r.result.createObjectStore('f')};r.onsuccess=function(){cb(r.result)};r.onerror=function(){cb(null)}}catch(e){cb(null)}}
function putF(id,blob,cb){idb(function(d){if(!d){cb(false);return}try{var t=d.transaction('f','readwrite');t.objectStore('f').put(blob,id);t.oncomplete=function(){d.close();cb(true)};t.onerror=t.onabort=function(){d.close();cb(false)}}catch(e){cb(false)}})}
function getF(id,cb){idb(function(d){if(!d){cb(null);return}try{var q=d.transaction('f').objectStore('f').get(id);q.onsuccess=function(){d.close();cb(q.result||null)};q.onerror=function(){d.close();cb(null)}}catch(e){cb(null)}})}
function delF(id){idb(function(d){if(!d)return;try{d.transaction('f','readwrite').objectStore('f').delete(id)}catch(e){}})}
function parse(u){var m;
if((m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/)))return{k:'embed',s:'https://www.youtube.com/embed/'+m[1]};
if((m=u.match(/vimeo\.com\/(?:video\/)?(\d+)/)))return{k:'embed',s:'https://player.vimeo.com/video/'+m[1]};
if((m=u.match(/drive\.google\.com\/file\/d\/([\w-]+)/)))return{k:'embed',s:'https://drive.google.com/file/d/'+m[1]+'/preview'};
if(/\.(mp4|webm|ogg|mov|m4v)(\?|#|$)/i.test(u))return{k:'video',s:u};
return{k:'link',s:u}}
function btn(label,icon,act,cls,id){var b=el('button','ev-btn'+(cls?' '+cls:''));b.type='button';b.setAttribute('data-vd',act);if(id)b.setAttribute('data-id',id);if(icon){var i=el('i','fa fa-'+icon);i.setAttribute('aria-hidden','true');b.appendChild(i);if(label)b.appendChild(document.createTextNode(' '))}if(label)b.appendChild(document.createTextNode(label));return b}
function closeD(){var o=document.querySelector('.vd-ov');if(o)o.remove();document.removeEventListener('keydown',esc)}
function esc(e){if(e.key==='Escape')closeD()}
function shell(title){closeD();var ov=el('div','ev-ov vd-ov'),f=el('form','ev-box');f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.appendChild(el('h4',0,title));ov.appendChild(f);ov.addEventListener('mousedown',function(e){if(e.target===ov)closeD()});document.body.appendChild(ov);document.addEventListener('keydown',esc);return f}
function msg(title,text,okL,cb,danger){var f=shell(title);f.appendChild(el('p','ev-msg',text));var ac=el('div','acts'),s=null;if(okL){s=el('button','ev-btn '+(danger?'dng':'pri'),okL);s.type='submit';ac.appendChild(s)}var c=el('button','ev-btn',okL?'إلغاء':'حسناً');c.type='button';c.onclick=closeD;ac.appendChild(c);f.appendChild(ac);f.onsubmit=function(e){e.preventDefault();closeD();if(cb)cb()};(s||c).focus()}
function shrink(file,cb){var r=new FileReader();r.onerror=function(){cb(null)};r.onload=function(){var im=new Image();im.onerror=function(){cb(null)};im.onload=function(){try{var w=im.naturalWidth||800,h=im.naturalHeight||450,s=Math.min(1,1000/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.82))}catch(e){cb(null)}};im.src=r.result};r.readAsDataURL(file)}
function find(id){for(var i=0;i<list.length;i++)if(list[i].id===id)return i;return -1}
function render(){urls.forEach(function(u){URL.revokeObjectURL(u)});urls=[];root.innerHTML='';
if(!list.length){root.appendChild(el('p','mg-empty','لم يُضف أي فيديو بعد. اضغط «تعديل الصفحة» ثم «إضافة فيديو».'));return}
var grid=el('div','vd-grid');
list.forEach(function(m){var c=el('div','vd-card'),fr=el('div','vd-frame');
if(m.kind==='embed'){var f=el('iframe');f.src=m.src;f.title=m.title;f.setAttribute('allowfullscreen','');f.setAttribute('allow','autoplay; fullscreen; picture-in-picture');f.loading='lazy';fr.appendChild(f)}
else if(m.kind==='video'||m.kind==='file'){var v=el('video');v.controls=true;v.preload='metadata';v.setAttribute('playsinline','');if(m.img)v.poster=m.img;if(m.kind==='video')v.src=m.src;else(function(v){getF(m.id,function(b){if(!b){v.replaceWith(el('p','vd-miss','تعذّر تحميل هذا الفيديو من المتصفح. أعد رفعه من «تعديل».'));return}var u=URL.createObjectURL(b);urls.push(u);v.src=u})})(v);fr.appendChild(v)}
else if(m.kind==='link'){var o=btn('فتح الفيديو','play','open','pri',m.id);o.className='ev-btn pri vd-link';fr.appendChild(o)}
else if(m.img){var pi=el('img');pi.src=m.img;pi.alt=m.title;pi.style.cssText='width:100%;height:100%;object-fit:cover;display:block';fr.appendChild(pi)}
if(fr.childNodes.length)c.appendChild(fr);
var tx=el('div','vd-tx');tx.appendChild(el('h3',0,m.title));if(m.img&&(m.kind==='embed'||m.kind==='link')){var ci=el('img');ci.src=m.img;ci.alt=m.title;ci.style.cssText='width:100%;height:auto;display:block;margin:0 0 10px';tx.appendChild(ci)}if(m.text)tx.appendChild(el('p',0,m.text));
var t=el('div','mg-tools');var u=btn('','arrow-up','up','',m.id),d=btn('','arrow-down','down','',m.id);u.setAttribute('aria-label','تحريك للأعلى');d.setAttribute('aria-label','تحريك للأسفل');t.appendChild(u);t.appendChild(d);t.appendChild(btn('تعديل','pencil','edit','',m.id));t.appendChild(btn('حذف','trash','del','dng',m.id));tx.appendChild(t);c.appendChild(tx);grid.appendChild(c)});
root.appendChild(grid)}
function form(m){var f=shell(m?'تعديل الفيديو':'إضافة فيديو');
function row(l,n,h){f.appendChild(el('label',0,l));f.appendChild(n);if(h)f.appendChild(el('small',0,h))}
var ti=el('input');ti.type='text';ti.value=m?m.title:'';
var tx=el('textarea');tx.rows=3;tx.value=m?m.text:'';
var lk=el('input');lk.type='text';lk.dir='ltr';lk.placeholder='https://';lk.value=m&&m.url?m.url:'';
var fl=el('input');fl.type='file';fl.accept='video/*';
var im=el('input');im.type='file';im.accept='image/*';
row('العنوان',ti);row('النص (اختياري)',tx);row('صورة (اختياري)',im,m&&m.img?'توجد صورة. اتركها فارغة للإبقاء عليها.':'تظهر كغلاف للفيديو، أو وحدها إذا ما أضفت فيديو.');
row('رابط الفيديو',lk,'يوتيوب أو فيميو أو درايف أو رابط ملف mp4 مباشر. الأفضل للفيديوهات الطويلة.');
row('أو ارفع ملف فيديو',fl,m&&m.kind==='file'?'يوجد فيديو مرفوع. اتركه فارغاً للإبقاء عليه.':'يُحفظ في هذا المتصفح فقط، وبحد أقصى 200 ميغابايت تقريباً.');
var er=el('div','ev-err');f.appendChild(er);
var ac=el('div','acts'),s=el('button','ev-btn pri','حفظ');s.type='submit';var c=el('button','ev-btn','إلغاء');c.type='button';c.onclick=closeD;ac.appendChild(s);ac.appendChild(c);f.appendChild(ac);ti.focus();
f.onsubmit=function(e){e.preventDefault();er.textContent='';var t=ti.value.trim();if(!t){er.textContent='اكتب العنوان.';return}
var file=fl.files[0],imf=im.files[0],url=lk.value.trim();if(url&&!/^https?:\/\//i.test(url))url='https://'+url;

if(file&&file.size>200*1024*1024){er.textContent='الملف كبير. ارفعه على يوتيوب أو درايف والصق رابطه.';return}
var id=m?m.id:Date.now().toString(36)+Math.random().toString(36).slice(2,6);
var rec={id:id,title:t,text:tx.value.trim(),kind:m?m.kind:'',src:m?m.src:'',url:m?m.url:'',img:m&&m.img?m.img:''};
function fin(){var old=list.slice();if(m)list[find(m.id)]=rec;else list.push(rec);if(!save()){list=old;s.disabled=false;er.textContent='تعذّر الحفظ في المتصفح.';return}feedLog('vid:'+rec.id,'فيديو',rec.title,'dialogues.html',m?0:1);closeD();render()}
s.disabled=true;function go(){
if(file){putF(id,file,function(ok){if(!ok){s.disabled=false;er.textContent='تعذّر حفظ الفيديو في المتصفح (المساحة ممتلئة أو محجوبة). استعمل رابطاً بدلاً منه.';return}rec.kind='file';rec.src='';rec.url='';fin()})}
else if(url){var p=parse(url);if(m&&m.kind==='file')delF(m.id);rec.kind=p.k;rec.src=p.s;rec.url=url;fin()}
else fin()}
if(imf)shrink(imf,function(d){if(!d){s.disabled=false;er.textContent='تعذّر فتح الصورة. جرّب JPG أو PNG.';return}rec.img=d;go()});else go()}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vd]');if(!b||!document.body.contains(b)||b.closest('.vd-ov'))return;e.preventDefault();var a=b.getAttribute('data-vd'),id=b.getAttribute('data-id'),i=id?find(id):-1;
if(a==='add'){form(null);return}if(i<0)return;var m=list[i];
if(a==='open'){var w=window.open(m.src,'_blank','noopener');if(!w)msg('رابط الفيديو',m.url||m.src);return}
if(a==='edit'){form(m);return}
if(a==='up'&&i>0){list.splice(i-1,0,list.splice(i,1)[0]);save();render()}
if(a==='down'&&i<list.length-1){list.splice(i+1,0,list.splice(i,1)[0]);save();render()}
if(a==='del'){msg('حذف الفيديو','سيُحذف «'+m.title+'» من هذه الصفحة.','حذف',function(){if(m.kind==='file')delF(m.id);list.splice(find(id),1);save();feedLog('vid:'+id,0,0,0,0,1);render()},1)}
});
render();
})();
