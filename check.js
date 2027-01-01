// 올리기 전에 돌리는 검사: node check.js   문제가 하나라도 있으면 1로 끝난다. 그때는 올리지 않는다.
const fs=require('fs'),path=require('path'),D=__dirname+'/',FEED=require(D+'feed.js'),N=JSON.parse(fs.readFileSync(D+'names.json','utf8'));
const shelf=Object.create(null),have=Object.create(null),season=new Set(N.season),pics=new Set(N.pics);
N.shelf.forEach(a=>a[1].forEach(n=>shelf[n]=1));N.have.forEach(t=>have[FEED.key(t)]=1);
const raw=fs.readFileSync(D+'new.json','utf8'),d=FEED.read(raw,shelf,have),bad=[],see=[];
if(!d.ok)bad.push('new.json 모양이 다름');
d.no.forEach(x=>{(/이미 있는 이름/.test(x)?see:bad).push(x)}); // 새 판 앱에 들어간 요리는 앱이 알아서 건너뛴다
if(raw.length>1400000)bad.push('파일이 너무 큼');
const now=new Date(Date.now()+9*36e5).toISOString().slice(0,10);if(d.day>now)bad.push('day가 오늘보다 뒤: '+d.day);
const WORDS=['물','소금','후추','통후추','통깨'];
d.list.forEach(r=>{
 const st=r.st.join(' '),t=r.t+'/'+r.by;let sum=0;
 (st.match(/\[[^\]]*\]/g)||[]).forEach(x=>{const m=/^\[(?:(\d+)시간)?(?:(\d+)분)?(?:(\d+)초)?\]$/.exec(x);if(!m||x==='[]')bad.push(t+': 시간 적는 법 '+x);else sum+=(+m[1]||0)*60+(+m[2]||0)+(+m[3]||0)/60});
 if(sum>r.min)bad.push(t+': 순서의 시간 '+sum+'분이 전체 '+r.min+'분보다 김');
 if(/\d+\s*분(?!의)/.test(st.replace(/\[[^\]]*\]/g,'')))see.push(t+': 순서의 시간은 [6분]처럼 적는다');
 r.st.forEach(x=>{if(!/[.]$/.test(x))see.push(t+': 문장 끝 '+x.slice(-12))});
 if(FEED.key([r.t,r.how,r.tip].concat(r.st).join('|')).indexOf(FEED.key(r.by))>=0)bad.push(t+': 글에 사람 이름이 섞임');
 if(r.pic?!pics.has(r.pic):true)bad.push(t+': 사진 이름 '+(r.pic||'없음'));
 r.g.forEach(g=>{const n=g[0];if(!shelf[n]&&!season.has(n))see.push(t+': 처음 보는 양념 이름 '+n);
  const w=n.replace(/^(다진|삶은)/,'');if(!WORDS.includes(n)&&!st.includes(n)&&!st.includes(w)&&!st.includes(n.slice(-2))&&!g[2]&&shelf[n])bad.push(t+': 순서에 안 나오는 재료 '+n)});
 if(!(r.min<=300))see.push(t+': 오래 걸림 '+r.min+'분')});
console.log('요리',d.list.length,'가지, 날짜',d.day,', 문제',bad.length,', 살펴볼 것',see.length);
if(see.length)console.log('살펴볼 것\n '+see.join('\n '));if(bad.length){console.log('문제\n '+bad.join('\n '));process.exit(1)}
