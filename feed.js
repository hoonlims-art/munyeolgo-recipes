// 게시판(깃허브)에서 받은 새 방송 요리를 앱에 든 요리에 더한다.
// 받은 글은 믿지 않고 여기서 모두 거른다. 규칙에 안 맞는 요리는 그 요리만 버린다. 앱에 이미 있는 요리는 바꾸지 않는다.
var FEED=(function(){
 var BAD=/공식|감수|제휴|인증|독점|원조 레시피|https?:|www\./,JOB=['셰프','요리사','요리연구가','조리기능장','배우','가수','방송인','아나운서','김치 명인','개그맨','웹툰 작가'],MAX=600;
 function txt(x,n){if(typeof x!=='string')return'';x=x.replace(/[<>&"`\\{}\u0000-\u001f\u2028\u2029]/g,' ').replace(/\s+/g,' ').trim();return x.length>n?'':x}
 function int(x,a,b){return typeof x==='number'&&x%1===0&&x>=a&&x<=b?x:0}
 function key(t){return t.replace(/\s/g,'')}
 // 요리 하나를 살펴 고친 것을 돌려준다. 안 맞으면 까닭(글)을 돌려준다
 function one(a,shelf){
  if(!a||typeof a!=='object')return'모양이 다름';
  var r={t:txt(a.t,24),by:txt(a.by,14),role:JOB.indexOf(a.role)>=0?a.role:'셰프',how:txt(a.how,90),u:'',k:txt(a.k,20)||'방송 요리 기사',p:txt(a.p,30),e:txt(a.e,30),pic:txt(a.pic,24),min:int(a.min,1,600),lv:int(a.lv,1,3),tip:txt(a.tip,120),g:[],st:[]},i,x,n,q,all;
  if(r.t.length<2||/[\/|#]/.test(r.t))return'요리 이름';if(r.by.length<2||/[\/|#]/.test(r.by))return'소개한 사람';if(!r.how)return'설명';if(!r.p)return'방송';if(!/^20\d\d\.\d|, 20\d\d\.\d/.test(r.e))return'방송 날짜';
  if(typeof a.u==='string'&&/^https:\/\/[A-Za-z0-9.-]+\/[A-Za-z0-9\/?=&%._~,;:+@!$*()-]*$/.test(a.u)&&a.u.length<300)r.u=a.u;else return'자료 주소';
  if(!r.min||!r.lv)return'시간이나 난이도';if(!Array.isArray(a.g)||a.g.length<2||a.g.length>30)return'재료 수';if(!Array.isArray(a.st)||a.st.length<2||a.st.length>12)return'순서 수';
  for(i=0;i<a.g.length;i++){x=a.g[i];if(!Array.isArray(x))return'재료 모양';n=txt(x[0],14);q=txt(x[1],30);if(!n||/\s/.test(n)||!q)return'재료 '+(n||i+1);if(r.g.some(function(y){return y[0]===n}))return'겹친 재료 '+n;r.g.push(x[2]?[n,q,1]:[n,q])}
  if(!r.g.some(function(y){return shelf[y[0]]&&!y[2]}))return'꼭 필요한 재료';
  for(i=0;i<a.st.length;i++){x=txt(a.st[i],160);if(!x)return'순서 '+(i+1);r.st.push(x)}
  all=[r.t,r.by,r.how,r.tip,r.p].concat(r.st).join(' ');if(BAD.test(all))return'쓰면 안 되는 말 '+BAD.exec(all)[0];
  return r}
 // 받은 글 전체: {day:'2027-01-04', list:[요리...]}. have는 이미 있는 요리 이름
 function read(s,shelf,have){var o=null,out=[],no=[],seen={};try{o=JSON.parse(s)}catch(e){}
  if(!o||!Array.isArray(o.list)||!/^20\d\d-\d\d-\d\d$/.test(o.day))return{ok:false,day:'',list:out,no:['파일 모양이 다름']};
  o.list.slice(0,MAX).forEach(function(a,i){var r=one(a,shelf),k;if(typeof r==='string'){no.push((a&&a.t||i+1)+': '+r);return}k=key(r.t);if(have[k]||seen[k]){no.push(r.t+': 이미 있는 이름');return}seen[k]=1;out.push(r)});
  return{ok:true,day:o.day,list:out,no:no}}
 // 사람 이름 대신 쓰는 번호. 같은 이름은 늘 같은 번호가 된다
 function no(s){var h=2166136261,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return'h'+(h>>>0).toString(36)}
 // 출시용(PLAY)에서는 받은 요리에서도 사람 이름을 뺀다. 글에 이름이 섞인 요리는 버리고, 앱에 없는 방송 이름은 적지 않는다
 var SHOWS=Object.create(null);
 function pass(r){if(typeof window==='undefined'||!window.PLAY)return r;
  var n=key(r.by),how=r.how.replace(/ ?방송 이름은 '.+?'(입니다|에 나온[^.]*)\. ?/,'').trim(),c=(r.p.match(/^(tvN|KBS\d?|MBC|SBS|JTBC|MBN|EBS|TV조선|채널A|올리브|ENA|넷플릭스|티빙)(?= )/)||[''])[0];
  if(!how||key([r.t,how,r.tip].concat(r.st).join('|')).indexOf(n)>=0)return null;
  return{t:r.t,by:no(r.by),role:'셰프',how:how,u:'',k:'',p:SHOWS[r.p]?r.p:/^유튜브/.test(r.p)?'유튜브 영상':(c?c+' ':'')+'요리 방송',e:r.e,pic:r.pic,min:r.min,lv:r.lv,tip:r.tip.replace(/ ?방송 이름은 [^.]*\./g,''),g:r.g,st:r.st}}
 return{read:read,key:key,JOB:JOB,ids:[],no:no,pass:pass,shows:SHOWS}})();
if(typeof SHELF!=='undefined'&&typeof CHEFS!=='undefined'&&CHEFS.length)(function(){
 FEED.shelf=Object.create(null);FEED.have=Object.create(null);SHELF.forEach(function(s){Object.keys(s[1]).forEach(function(n){FEED.shelf[n]=1})});
 CHEFS.forEach(function(a){FEED.have[FEED.key(a[0])]=1;FEED.shows[a[8]]=1});HOMES.forEach(function(a){FEED.have[FEED.key(a[0])]=1});
 var s='';try{s=window.App&&App.text?String(App.text('feed')||''):''}catch(e){}if(!s)return;
 var d=FEED.read(s,FEED.shelf,FEED.have);if(!d.ok)return;
 var must=function(y){return FEED.shelf[y[0]]&&!y[2]},some=function(y){return FEED.shelf[y[0]]&&y[2]},rest=function(y){return!FEED.shelf[y[0]]},nam=function(y){return y[0]};
 d.list.map(FEED.pass).filter(Boolean).forEach(function(r){var id=r.t+'/'+r.by;if(window.WHOS&&!WHOS[r.by])WHOS[r.by]=r.by;
  CHEFS.push([r.t,r.by,r.how,r.g.filter(must).map(nam).join(' '),r.g.filter(some).map(nam).join(' '),r.g.filter(rest).map(nam).join(', '),r.u,r.k,r.p,r.e]);
  CHOW[id]=[r.min,r.lv,r.g,r.st,r.tip];if(!ROLE[r.by]&&r.role!=='셰프')ROLE[r.by]=r.role;if(r.pic&&PHOTO[r.pic]&&!PHOTO[r.t])PHOTO[r.t]=[PHOTO[r.pic][0],1];
  if(window.TV)TV.list.unshift([r.t,r.by]);FEED.ids.push(id)});
 if(window.TV&&d.day>TV.day)TV.day=d.day})();
if(typeof module!=='undefined')module.exports=FEED;
