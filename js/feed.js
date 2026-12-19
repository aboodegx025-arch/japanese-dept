(function(){
var host=document.querySelector('.event-img');if(!host)return;
var box=document.getElementById('upd-feed');
if(!box){box=document.createElement('div');box.id='upd-feed';box.className='upd';host.parentNode.insertBefore(box,host.nextSibling)}
function rd(k){try{var j=JSON.parse(localStorage.getItem(k)||'null');return Array.isArray(j)?j:[]}catch(e){return[]}}
function ts(id){var n=parseInt(String(id).slice(0,-4),36);return n>1e12&&n<4e12?n:0}
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function when(t){var d=new Date(t),a=new Date();d.setHours(0,0,0,0);a.setHours(0,0,0,0);var diff=Math.round((a-d)/864e5);if(diff<=0)return 'اليوم';if(diff===1)return 'أمس';try{return new Date(t).toLocaleDateString('ar-IQ',{day:'numeric',month:'long'})}catch(e){return new Date(t).toLocaleDateString()}}
function render(){
var log=rd('jp-dept-feed-v1'),mags=rd('jp-dept-mags-v1'),vids=rd('jp-dept-vids-v1'),have={},out=[];
log.forEach(function(x){if(!x||!x.k||!x.t)return;var m=/^(mag|vid):(.+)$/.exec(x.k);if(m){var src=m[1]==='mag'?mags:vids;if(!src.some(function(s){return s.id===m[2]}))return}have[x.k]=1;out.push(x)});
mags.forEach(function(m){var k='mag:'+m.id;if(have[k]||!ts(m.id))return;out.push({k:k,kind:'مجلة',title:m.title,href:'magazine.html',n:1,t:ts(m.id)})});
vids.forEach(function(m){var k='vid:'+m.id;if(have[k]||!ts(m.id))return;out.push({k:k,kind:'فيديو',title:m.title,href:'dialogues.html',n:1,t:ts(m.id)})});
out.sort(function(a,b){return b.t-a.t});out=out.slice(0,6);
box.innerHTML='';
var h=el('h2',0,'آخر التحديثات'),js=el('span','jp-sub jp','最新情報');h.appendChild(js);box.appendChild(h);
if(!out.length){box.appendChild(el('p','upd-empty','سيظهر هنا كل ما تنشره في أقسام الموقع: فعاليات، دروس، أخبار، مجلة وفيديوهات.'));return}
var ul=el('ul','upd-list');
out.forEach(function(x){var li=el('li'),a=el('a','upd-item');a.href=x.href||'index.html';a.appendChild(el('span','tag',x.kind||'تحديث'));a.appendChild(el('span','upd-title',x.title||''));a.appendChild(el('small','upd-date',(x.n?'جديد · ':'تحديث · ')+when(x.t)));li.appendChild(a);ul.appendChild(li)});
box.appendChild(ul)}
render();
window.addEventListener('pageshow',function(e){if(e.persisted)render()});
})();
