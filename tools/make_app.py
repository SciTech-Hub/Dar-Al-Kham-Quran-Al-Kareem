# يبني الواجهة السريعة (app/) من Index.html نفسه — نفس الشاشات والكود، مع وصلة تنادي النظام عبر /exec
import json,sys
EXEC='https://script.google.com/macros/s/AKfycbxJ5RZ6JxcAOplRYYtbemvGg6_9vnzmoxra_8VOE5Gr_JuyYpeTXvHJFVMaH-SDRIbP4g/exec'
src=open(sys.argv[1],encoding='utf-8').read(); out=sys.argv[2]
import os
look=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'look.json')).read()
old="<script>var LOGO_SRC='data:image/jpeg;base64,<?!= logo ?>',PAGE='<?!= page ?>',PK='<?!= pk ?>',ADULT='<?!= adult ?>',LOOK=<?!= look ?>;</script>"
assert src.count(old)==1, 'template line changed'
shim="""<script>
/* الواجهة السريعة لنظام دار خادم القرآن: الملفات تُحمَّل من الإنترنت فورًا، وكل طلب يذهب إلى النظام في Google مباشرة.
   لا تُحفظ هنا أي بيانات للطلاب؛ البيانات في جدول الدار وحده. */
var EXEC='%s',FAST_UI=1;
(function(){
  /* السرعة (الإصدار 39): كل طلب إلى Google يأخذ نحو 3 ثوانٍ مهما صغر، فـ:
     1) الطلبات التي تخرج في اللحظة نفسها تُدمج في طلب واحد؛ 2) شاشة القراءة التي فُتحت قبل ثوانٍ تظهر فورًا من ذاكرة الصفحة (لا تُحفظ على الجهاز)،
     وأي حفظ يمسح هذه الذاكرة. والإعدادان يأتيان من لوحة التحكم مع كل رد. */
  var OPT={batch:true,memo:15,api:''},Q=[],QT=null,MEMO={},NOBATCH=false;
  /* الإصدار 40: إن كان النظام أحدث من هذا التطبيق يظهر للإدارة شريط تنبيه مرة واحدة */
  var VERW=false;function verCheck(v){if(VERW||!v||typeof UI_VER==='undefined'||+v<=+UI_VER)return;
    /* الإصدار 46: قبل التنبيه نجرّب تحديث التطبيق نفسه مرة واحدة (قد تكون النسخة القديمة من ذاكرة الجوال فقط) */
    var fk='dk_upd_'+v;try{if(!sessionStorage.getItem(fk)){sessionStorage.setItem(fk,'1');VERW=true;var done=function(){location.reload()};
      var p1=(window.caches&&caches.keys)?caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}):Promise.resolve();
      var p2=(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations)?navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.update()}))}):Promise.resolve();
      Promise.all([p1,p2]).then(done,done);return}}catch(e){}
    try{if(!(window.isAdmin&&isAdmin()))return}catch(e){return}VERW=true;
    var d=document.createElement('div');d.style.cssText='position:fixed;bottom:0;left:0;right:0;z-index:99;background:#7a4b00;color:#fff;padding:.55rem .9rem;font-size:.9rem;text-align:center';
    d.innerHTML='⚠️ التطبيق السريع أقدم من النظام ('+v+' ← '+UI_VER+'). ارفعوا ملف Index.html الجديد إلى GitHub (مجلد src) فيتحدّث وحده. <b style="cursor:pointer;margin-inline-start:.6rem" onclick="this.parentNode.remove()">✕</b>';document.body.appendChild(d)}
  /* الإصدار 41: إن ضُبط «رابط الخادم السريع» تذهب الطلبات إليه، وإن تعطل نرجع إلى النظام المعتاد وحدنا */
  try{var _a=localStorage.getItem('dk_api');if(_a&&/^https:\\/\\//.test(_a))OPT.api=_a}catch(e){}
  function send(url,body){return fetch(url,{method:'POST',body:JSON.stringify(body),redirect:'follow',cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.json()})}
  function post(body){var u=OPT.api||EXEC;return (u===EXEC?send(EXEC,body):send(u,body).catch(function(){return send(EXEC,body)})).then(function(j){if(j&&j.opts){var a=j.opts.api||'';OPT=j.opts;OPT.api=a;try{if(a)localStorage.setItem('dk_api',a);else localStorage.removeItem('dk_api')}catch(e){}verCheck(j.opts.ver)}return j})}
  function isRead(fn){var W=window.WRITE_RE,SV=window.SAVE_FN||'';if(W&&W.test(fn))return false;if(SV.indexOf(' '+fn+' ')>=0)return false;
    return !/Logout|Login|Public|Verify|Pledge|Sign|Submit|Act$|Set|Mark|Upd|Train|Export|Report|Send|Req|Decide|Save|Add|Del|Clear|Pay|Count|Move|Close|Open|Ack|Reply|Fix|Undo|Promote|Publish|Accept|Match|Paper|Bulk|Archive|Day/.test(fn)}
  function flush(){QT=null;var q=Q;Q=[];if(!q.length)return;
    if(q.length===1||NOBATCH||!OPT.batch){q.forEach(function(x){post({fn:x.fn,args:x.args}).then(x.res,x.rej)});return}
    post({batch:q.map(function(x){return{fn:x.fn,args:x.args}})}).then(function(j){
      if(!j||!Array.isArray(j.batch)){NOBATCH=true;q.forEach(function(x){post({fn:x.fn,args:x.args}).then(x.res,x.rej)});return}
      q.forEach(function(x,i){x.res(j.batch[i]||{ok:false,error:'حدث خطأ'})})},function(e){q.forEach(function(x){x.rej(e)})})}
  function callApi(fn,args){var rd=isRead(fn),key=rd?fn+'|'+JSON.stringify(args):'',now=Date.now();
    if(!rd)MEMO={};
    else if(!(fn==='apiBoot'&&args[1])&&OPT.memo&&MEMO[key]&&now-MEMO[key].t<OPT.memo*1000)return Promise.resolve(MEMO[key].j);
    return new Promise(function(res,rej){
      var done=function(j){if(rd&&j&&j.ok&&OPT.memo)MEMO[key]={t:Date.now(),j:j};res(j)};
      if(!rd){post({fn:fn,args:args}).then(done,rej);return}
      Q.push({fn:fn,args:args,res:done,rej:rej});if(!QT)QT=setTimeout(flush,25)})}
  function runner(ok,fail){return new Proxy({},{get:function(t,k){
    if(k==='withSuccessHandler')return function(h){return runner(h,fail)};
    if(k==='withFailureHandler')return function(h){return runner(ok,h)};
    if(k==='withUserObject')return function(){return runner(ok,fail)};
    if(typeof k!=='string')return undefined;
    return function(){var a=[].slice.call(arguments);callApi(k,a).then(function(j){if(j&&j.ok){if(ok)ok(j.data)}else{if(fail)fail(new Error((j&&j.error)||'حدث خطأ'))}},function(){if(fail)fail(new Error('تعذّر الاتصال بالنظام — تحقق من الإنترنت ثم أعد المحاولة'))})}}})}
  window.google={script:{run:runner(null,null),
    history:{push:function(st,p,h){try{history.pushState(st,'',h?('#'+h):location.hash)}catch(e){}},replace:function(st,p,h){try{history.replaceState(st,'',h?('#'+h):location.hash)}catch(e){}},
      setChangeHandler:function(f){window.addEventListener('popstate',function(e){f({state:e.state,location:{hash:location.hash.replace(/^#/,''),parameter:{},parameters:{}}})})}},
    host:{close:function(){},setHeight:function(){},editor:{focus:function(){}}},
    url:{getLocation:function(cb){var q={};new URLSearchParams(location.search).forEach(function(v,k){q[k]=v});cb({hash:location.hash.replace(/^#/,''),parameter:q,parameters:{}})}}}};
  setTimeout(function(){google.script.run.withSuccessHandler(function(L){try{localStorage.setItem('dk_look',JSON.stringify(L))}catch(e){}}).apiLook()},4000);
  if('serviceWorker' in navigator)window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
})();
</script>""" % EXEC
new=("<script>var DEF_LOOK=%s,_q=new URLSearchParams(location.search),_pg=_q.get('p')||'',LOGO_SRC='logo.jpg',"
     "PAGE=(['register','update','partner','parent','feedback','pledge','teacher','support','verify','sponsor','kafala'].indexOf(_pg)>=0?_pg:''),"
     "PK=(_q.get('k')||'').replace(/[^a-fA-F0-9]/g,'').slice(0,40),ADULT=_q.get('a')==='1'?'1':'',"
     "LOOK=(function(){try{return JSON.parse(localStorage.getItem('dk_look'))||DEF_LOOK}catch(e){return DEF_LOOK}})();</script>") % look
src=src.replace(old,shim+"\n"+new)
assert '<?' not in src.replace('<?xml',''), 'template tag left'
head_add=('<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#124a34">'
  '<link rel="apple-touch-icon" href="icon-192.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">'
  '<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>نظام دار خادم القرآن الكريم</title>')
i=src.find('<head>'); assert i>=0
src=src[:i+6]+head_add+src[i+6:]
open(out,'w',encoding='utf-8').write(src)
print('built',len(src))
