(function(){
var root=document.getElementById('mag-lib');if(!root)return;
var KEY='jp-dept-mags-v1',list=[];
try{var j=JSON.parse(localStorage.getItem(KEY)||'null');if(Array.isArray(j))list=j}catch(e){}
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function save(){try{localStorage.setItem(KEY,JSON.stringify(list));return true}catch(e){return false}}
function feedLog(k,kind,title,href,n,rm){try{var K='jp-dept-feed-v1',l=JSON.parse(localStorage.getItem(K)||'[]'),o;if(!Array.isArray(l))l=[];o=l.filter(function(x){return x.k===k})[0];l=l.filter(function(x){return x.k!==k});if(!rm)l.unshift({k:k,kind:kind,title:title,href:href,n:(n||(o&&o.n))?1:0,t:Date.now()});localStorage.setItem(K,JSON.stringify(l.slice(0,40)))}catch(e){}}
function btn(label,icon,act,cls,id){var b=el('button','ev-btn'+(cls?' '+cls:''));b.type='button';b.setAttribute('data-mg',act);if(id)b.setAttribute('data-id',id);if(icon){var i=el('i','fa fa-'+icon);i.setAttribute('aria-hidden','true');b.appendChild(i);if(label)b.appendChild(document.createTextNode(' '))}if(label)b.appendChild(document.createTextNode(label));return b}
function closeD(){var o=document.querySelector('.mg-ov');if(o)o.remove();document.removeEventListener('keydown',esc)}
function esc(e){if(e.key==='Escape')closeD()}
function shell(title){closeD();var ov=el('div','ev-ov mg-ov'),f=el('form','ev-box');f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.appendChild(el('h4',0,title));ov.appendChild(f);ov.addEventListener('mousedown',function(e){if(e.target===ov)closeD()});document.body.appendChild(ov);document.addEventListener('keydown',esc);return f}
function msg(title,text,okL,cb,danger){var f=shell(title);f.appendChild(el('p','ev-msg',text));var ac=el('div','acts'),s=null;if(okL){s=el('button','ev-btn '+(danger?'dng':'pri'),okL);s.type='submit';ac.appendChild(s)}var c=el('button','ev-btn',okL?'إلغاء':'حسناً');c.type='button';c.onclick=closeD;ac.appendChild(c);f.appendChild(ac);f.onsubmit=function(e){e.preventDefault();closeD();if(cb)cb()};(s||c).focus()}
function shrink(file,cb){var r=new FileReader();r.onerror=function(){cb(null)};r.onload=function(){var im=new Image();im.onerror=function(){cb(null)};im.onload=function(){try{var w=im.naturalWidth||600,h=im.naturalHeight||800,s=Math.min(1,800/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.82))}catch(e){cb(null)}};im.src=r.result};r.readAsDataURL(file)}
function readPdf(file,cb){var r=new FileReader();r.onerror=function(){cb(null)};r.onload=function(){cb(r.result)};r.readAsDataURL(file)}
function toBlob(d){var p=d.split(','),b=atob(p[1]),n=b.length,u=new Uint8Array(n);while(n--)u[n]=b.charCodeAt(n);return new Blob([u],{type:'application/pdf'})}
function find(id){for(var i=0;i<list.length;i++)if(list[i].id===id)return i;return -1}
function render(){root.innerHTML='';if(!list.length){root.appendChild(el('p','mg-empty','لم تُضف أي مجلة بعد.'));return}
list.forEach(function(m){var c=el('div','mg-card'),pic=btn('','','open','mg-pic',m.id);pic.className='mg-pic';pic.setAttribute('aria-label','فتح '+m.title);var im=el('img');im.src=m.img;im.alt=m.title;pic.appendChild(im);c.appendChild(pic);
var tx=el('div','mg-tx');tx.appendChild(el('h3',0,m.title));if(m.text)tx.appendChild(el('p',0,m.text));var o=btn('فتح المجلة','book','open','pri',m.id);tx.appendChild(o);
var t=el('div','mg-tools');var u=btn('','arrow-up','up','',m.id),d=btn('','arrow-down','down','',m.id);u.setAttribute('aria-label','تحريك للأعلى');d.setAttribute('aria-label','تحريك للأسفل');t.appendChild(u);t.appendChild(d);t.appendChild(btn('تعديل','pencil','edit','',m.id));t.appendChild(btn('حذف','trash','del','dng',m.id));tx.appendChild(t);c.appendChild(tx);root.appendChild(c)})}
function form(m){var f=shell(m?'تعديل المجلة':'إضافة مجلة');
function row(l,n,h){f.appendChild(el('label',0,l));f.appendChild(n);if(h)f.appendChild(el('small',0,h))}
var ti=el('input');ti.type='text';ti.value=m?m.title:'';
var tx=el('textarea');tx.rows=4;tx.value=m?m.text:'';
var cv=el('input');cv.type='file';cv.accept='image/*';
var lk=el('input');lk.type='text';lk.dir='ltr';lk.placeholder='https://';lk.value=m&&m.url?m.url:'';
var pd=el('input');pd.type='file';pd.accept='application/pdf,.pdf';
row('اسم المجلة',ti);row('النص الذي يظهر بجانب الصورة',tx);row('صورة غلاف المجلة',cv,m?'اتركها فارغة للإبقاء على الصورة الحالية.':'');
row('رابط المجلة',lk,'رابط من درايف أو أي موقع. أو ارفع ملف PDF بالأسفل.');row('ملف PDF (اختياري)',pd,m&&m.pdf?'يوجد ملف مرفوع. اتركه فارغاً للإبقاء عليه.':'حتى 2 ميغابايت تقريباً. الملفات الأكبر الأفضل رفعها على درايف ولصق رابطها.');
var er=el('div','ev-err');f.appendChild(er);
var ac=el('div','acts'),s=el('button','ev-btn pri','حفظ');s.type='submit';var c=el('button','ev-btn','إلغاء');c.type='button';c.onclick=closeD;ac.appendChild(s);ac.appendChild(c);f.appendChild(ac);ti.focus();
f.onsubmit=function(e){e.preventDefault();er.textContent='';var t=ti.value.trim();if(!t){er.textContent='اكتب اسم المجلة.';return}
var cf=cv.files[0],pf=pd.files[0],url=lk.value.trim();if(url&&!/^https?:\/\//i.test(url))url='https://'+url;
if(!cf&&!(m&&m.img)){er.textContent='اختر صورة غلاف المجلة.';return}
if(!url&&!pf&&!(m&&(m.pdf||m.url))){er.textContent='ضع رابط المجلة أو ارفع ملف PDF.';return}
if(pf&&pf.size>2000000){er.textContent='ملف PDF كبير. ارفعه على درايف والصق رابطه.';return}
s.disabled=true;
function fin(img,pdf){var rec={id:m?m.id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),title:t,text:tx.value.trim(),img:img,url:pdf?'':url,pdf:pdf};if(!pf&&!url&&m){rec.url=m.url||'';rec.pdf=m.pdf||''}else if(!pf&&url){rec.pdf=''}
var old=list.slice();if(m)list[find(m.id)]=rec;else list.push(rec);if(!save()){list=old;s.disabled=false;er.textContent='المساحة ممتلئة في المتصفح. استعمل صورة أو ملفاً أصغر، أو احذف مجلة قديمة.';return}feedLog('mag:'+rec.id,'مجلة',rec.title,'magazine.html',m?0:1);closeD();render()}
function withPdf(img){if(pf)readPdf(pf,function(d){if(!d){s.disabled=false;er.textContent='تعذّر قراءة ملف PDF.';return}fin(img,d)});else fin(img,'')}
if(cf)shrink(cf,function(img){if(!img){s.disabled=false;er.textContent='تعذّر فتح الصورة. جرّب JPG أو PNG.';return}withPdf(img)});else withPdf(m.img)}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-mg]');if(!b||!document.body.contains(b)||b.closest('.mg-ov'))return;e.preventDefault();var a=b.getAttribute('data-mg'),id=b.getAttribute('data-id'),i=id?find(id):-1;
if(a==='add'){form(null);return}if(i<0)return;var m=list[i];
if(a==='open'){if(m.pdf){var u=URL.createObjectURL(toBlob(m.pdf)),w=window.open(u,'_blank');if(!w)msg('تعذّر فتح المجلة','المتصفح منع النافذة الجديدة. اسمح بالنوافذ المنبثقة لهذا الموقع وجرّب مرة ثانية.')}else if(m.url){var w2=window.open(m.url,'_blank','noopener');if(!w2)msg('رابط المجلة',m.url)}return}
if(a==='edit'){form(m);return}
if(a==='up'&&i>0){list.splice(i-1,0,list.splice(i,1)[0]);save();render()}
if(a==='down'&&i<list.length-1){list.splice(i+1,0,list.splice(i,1)[0]);save();render()}
if(a==='del'){msg('حذف المجلة','ستُحذف «'+m.title+'» من هذه الصفحة.','حذف',function(){list.splice(find(id),1);save();feedLog('mag:'+id,0,0,0,0,1);render()},1)}
});
render();
})();