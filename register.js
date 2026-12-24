VIEW.register=async($,live)=>{
let D=await loadData(),editing=null,auto='';
const F=k=>$('f-'+k),S={k:'web',c:new Set(),del:new Set()},max=20;let shown=max;
const say=(x,bad)=>{$('msg').textContent=x;$('msg').classList.toggle('warn',!!bad)};
const why=e=>e.status===401?'鍵が正しくないか、期限が切れています。下の「鍵の設定」で入れ直してください。':e.status===403||e.status===404?'この鍵には hyoron への書き込みの許可がありません。鍵の対象が hyoron、Contents が Read and write になっているか確かめてください。':'保存できませんでした（'+e.message+'）。入力はそのまま残っています。';
const names=()=>[...new Set(F('a').value.split(/[、,，;；\n]/).map(cleanName).filter(Boolean))];
// 漢字・かなの間の空白は取る（「東 浩紀」と「東浩紀」を別人にしない）
function cleanName(s){return s.normalize('NFKC').trim().replace(/\s+/g,' ').replace(/([^\x00-\x7f]) (?=[^\x00-\x7f])/g,'$1')}
function toDate(s){
 const m=/^(\d{4})(?:[-\/.年]\s*(\d{1,2})(?:[-\/.月]\s*(\d{1,2}))?)?[日月年]?$/.exec(s.normalize('NFKC').trim())||/^(\d{4})(\d\d)(\d\d)$/.exec(s.trim());
 if(!m)return null;const[,y,mo,d]=m,z=x=>String(x).padStart(2,'0');
 if(mo&&(+mo<1||+mo>12)||d&&(+d<1||+d>new Date(y,mo,0).getDate()))return null;
 return[y,mo&&z(mo),d&&z(d)].filter(Boolean).join('-')}
const urlKey=u=>{try{const x=new URL(u);[...x.searchParams.keys()].forEach(k=>/^(utm_|fbclid|gclid|ref$|s$|from$)/.test(k)&&x.searchParams.delete(k));return x.hostname.replace(/^(www|m|amp)\./,'')+x.pathname.replace(/\/$/,'')+(x.search||'')}catch{return''}};
const BLOG=/(^|\.)(note\.com|hatenablog\.(com|jp)|hatenadiary\.(com|jp|org)|hateblo\.jp|ameblo\.jp|blogspot\.com|fc2\.com|livedoor\.(jp|blog|biz)|blog\.jp|wordpress\.com|seesaa\.net|sblo\.jp|exblog\.jp|cocolog-nifty\.com|goo\.ne\.jp|medium\.com|substack\.com|d\.hatena\.ne\.jp)$/;

const tidy=u=>{try{const x=new URL(u);[...x.searchParams.keys()].forEach(k=>/^(utm_.*|fbclid|gclid)$/.test(k)&&x.searchParams.delete(k));return x.href}catch{return u}};
/* ---- 入力欄 ---- */
function kinds(){$('kinds').replaceChildren(...Object.keys(TYPE).map(k=>chip(TYPE[k],S.k===k,()=>{S.k=k;kinds()})));
 const p=S.k==='print';$('form').querySelectorAll('.pr').forEach(e=>e.hidden=!p);$('l-m').textContent=p?'誌名・書名':S.k==='blog'?'ブログ名':'媒体名';$('l-u').textContent=p?'URL（あれば）':'URL'}
function cats(){$('cats').replaceChildren(...D.cats.map(c=>chip(c,S.c.has(c),()=>{S.c.has(c)?S.c.delete(c):S.c.add(c);cats()})));}
function yomis(){
 const keep={};$('yomis').querySelectorAll('input').forEach(i=>keep[i.dataset.n]=i.value);
 const N=names();$('yrow').hidden=$('yl').hidden=!N.length;
 $('yomis').replaceChildren(...N.map(n=>{const l=el('label','',n),i=el('input');i.type='text';i.dataset.n=n;i.placeholder='ひらがな';i.value=keep[n]??D.yomi[n]??'';l.append(i);return l}))}
function hints(){
 const v=F('a').value,i=Math.max(v.lastIndexOf('、'),v.lastIndexOf(','))+1,pre=v.slice(0,i);
 $('dl-a').replaceChildren(...[...new Set(D.articles.flatMap(w=>w.a))].map(n=>new Option(pre+n)))}
function lists(){$('dl-m').replaceChildren(...[...new Set(D.articles.map(w=>w.m))].map(n=>new Option(n)));$('dl-s').replaceChildren(...[...new Set(D.articles.flatMap(w=>w.s||[]))].map(n=>new Option(n)))}
function dup(){
 const k=urlKey(F('u').value.trim()),h=k&&D.articles.find(w=>w.id!==editing&&urlKey(w.u)===k);
 $('dup').textContent=h?`このURLは登録済みです：${h.a.join('、')}「${h.t}」`:'';return h}
function put(o){ // 空いている欄だけに入れる
 const got=[];const set=(k,v,n)=>{if(v&&!F(k).value.trim()){F(k).value=v;got.push(n)}};
 let t=(o.t||'').trim(),m=(o.m||'').trim();const h=host(o.u||'');
 for(const p of[' | ','｜',' - ',' – ',' — ',' : ','│']){const i=t.lastIndexOf(p);if(i>0&&m){const x=nk(t.slice(i+p.length)).trim(),y=nk(m);if(x&&(x.includes(y)||y.includes(x))){t=t.slice(0,i).trim();break}}}
 const old=h&&!BLOG.test(h)?D.articles.find(w=>host(w.u)===h):null; // 同じサイトの前回の媒体名にそろえる
 set('t',t,'題名');set('a',/^(https?:|@)/.test(o.a||'')?'':o.a,'著者');set('d',o.d,'発表日');set('m',old?old.m:m||h,'媒体名');set('e',clip(o.e),'概要');set('i',isWeb(o.i)?o.i:'','画像');
 yomis();$('meta').textContent=got.length?`自動で入れました：${got.join('・')}。違っていたら直してください。`:'自動で入れられる情報はありませんでした。';}
const clip=s=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>200?s.slice(0,200)+'…':s};
const jst=s=>{if(!s)return'';if(/^\d{4}-\d\d-\d\d$/.test(s))return s;const d=new Date(s);return isNaN(d)?'':new Date(+d+324e5).toISOString().slice(0,10)};
async function fetchMeta(){
 const u=F('u').value.trim();if(!isWeb(u)||u===auto||editing)return;auto=u;
 if(S.k!=='print'){S.k=BLOG.test(host(u))?'blog':'web';kinds()}
 if(dup())return;$('meta').textContent='記事の情報を読み込んでいます…';
 try{const r=await fetch('https://api.microlink.io/?url='+encodeURIComponent(u)),j=await r.json();
  if(F('u').value.trim()!==u)return;if(j.status!=='success')throw new Error(r.status);
  const d=j.data;put({u,t:d.title,m:d.publisher,a:d.author,d:jst(d.date),e:d.description,i:d.image?.url})}
 catch{$('meta').textContent='記事の情報を読み込めませんでした。手で入れてください。'}}
function clear(){editing=null;auto='';['u','t','a','d','m','v','p','s','e','i'].forEach(k=>F(k).value='');S.c.clear();$('meta').textContent=$('dup').textContent='';$('save').textContent='登録する';$('cancel').hidden=true;$('ftitle').textContent='記事を登録';cats();yomis()}
function edit(w){clear();editing=w.id;auto=w.u||'';S.k=w.k;S.c=new Set(w.c);F('u').value=w.u||'';F('t').value=w.t;F('a').value=w.a.join('、');F('d').value=w.d||'';F('m').value=w.m;F('v').value=w.v||'';F('p').value=w.p||'';F('e').value=w.e||'';F('i').value=w.i||'';F('s').value=(w.s||[]).join('、');
 $('save').textContent='直して保存';$('cancel').hidden=false;$('ftitle').textContent='記事を直す';kinds();cats();yomis();say('');scrollTo({top:0,behavior:'smooth'})}

/* ---- 保存：毎回いちばん新しい data.json に変更を重ねる ---- */
let busy=false;
async function commit(change,message){
 if(!token()){const e=new Error('鍵なし');e.status=401;$('keybox').open=true;throw e}
 busy=true;$('save').disabled=true;
 try{for(let i=0;;i++){
  const{sha,data}=await readRepo();change(data);data.at=new Date().toISOString();
  const text='{\n"at":'+JSON.stringify(data.at)+',\n"cats":'+JSON.stringify(data.cats)+',\n"yomi":'+JSON.stringify(data.yomi)+',\n"articles":[\n'+data.articles.map(x=>JSON.stringify(x)).join(',\n')+'\n]}\n';
  const by=new TextEncoder().encode(text);let b='';for(let j=0;j<by.length;j+=8192)b+=String.fromCharCode(...by.subarray(j,j+8192));
  const me={name:'nzanke',email:'nzanke@users.noreply.github.com'};
  try{await gh('/contents/data/'+FILE,{method:'PUT',body:JSON.stringify({message,content:btoa(b),sha,author:me,committer:me})});D=data;keep(data);lists();nav(null);return}
  catch(e){if(![409,422].includes(e.status)||i>2)throw e}}}
 finally{busy=false;$('save').disabled=false}}
$('form').onsubmit=async ev=>{
 ev.preventDefault();if(busy)return;
 const d=toDate(F('d').value),a=names(),t=F('t').value.trim(),m=F('m').value.trim(),u=F('u').value.trim(),miss=[];
 if(!t)miss.push('題名');if(!a.length)miss.push('著者');if(!d)miss.push('発表日（例：2026-12-23、2026-12、2026）');if(!m)miss.push($('l-m').textContent);if(!S.c.size)miss.push('カテゴリ');if(S.k!=='print'&&!isWeb(u)||u&&!isWeb(u))miss.push('URL');
 if(miss.length)return say('入っていない、または形が違う欄があります：'+miss.join('、'),1);
 if(dup())return say('同じURLの記事が登録済みです。',1);
 const w={id:editing||Date.now().toString(36)+Math.random().toString(36).slice(2,5),t,a,c:D.cats.filter(c=>S.c.has(c)),d,k:S.k,m};
 if(u)w.u=tidy(u);if(S.k==='print'){if(F('v').value.trim())w.v=F('v').value.trim();if(F('p').value.trim())w.p=F('p').value.trim()}
 const s=F('s').value.split(/[、\n]/).map(x=>x.trim()).filter(Boolean);if(s.length)w.s=[...new Set(s)];
 const e=clip(F('e').value),im=F('i').value.trim();if(e)w.e=e;if(isWeb(im))w.i=im;
 const y={};$('yomis').querySelectorAll('input').forEach(i=>y[i.dataset.n]=i.value.trim());
 say('保存しています…');
 try{await commit(o=>{const i=o.articles.findIndex(x=>x.id===w.id);w.r=i<0?new Date().toISOString():o.articles[i].r;i<0?o.articles.push(w):o.articles[i]=w;
   Object.entries(y).forEach(([n,v])=>{v?o.yomi[n]=v:delete o.yomi[n]});w.c.forEach(c=>o.cats.includes(c)||o.cats.push(c))},(editing?'記事を修正：':'記事を登録：')+t);
  const was=editing;clear();list();say(`${was?'直しました':'登録しました'}：「${t}」。ほかの端末には1分ほどで出ます。`)}
 catch(e){say(why(e),1)}};
$('cancel').onclick=()=>{clear();say('')};
$('addcat').onclick=async()=>{const c=$('newcat').value.trim();if(!c||busy)return;if(!D.cats.includes(c))try{say('カテゴリを足しています…');await commit(o=>{o.cats.includes(c)||o.cats.push(c)},'カテゴリを追加：'+c);say('カテゴリ「'+c+'」を足しました。')}catch(e){return say(why(e),1)}
 $('newcat').value='';S.c.add(c);cats()};
$('newcat').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('addcat').click()}};

/* ---- 登録済みの記事 ---- */
const PEN='<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M2.500 13.500l.7-3 7.600-7.600a1.400 1.400 0 0 1 2 0l.3.3a1.400 1.400 0 0 1 0 2l-7.600 7.600z" fill="none" stroke="currentColor" stroke-width="1.300" stroke-linejoin="round"/></svg>';
let armed=false;
function delbtn(){const n=S.del.size;$('del').hidden=!n;$('del').textContent=armed?`もう一度押すと${n}件を削除`:`選んだ${n}件を削除`}
function list(){
 const W=nk($('fq').value).split(/\s+/).filter(Boolean),L=[...D.articles].sort((a,b)=>(b.r||'').localeCompare(a.r||'')).filter(w=>{const x=nk([w.t,...w.a,w.m,...(w.s||[])].join(' '));return W.every(q=>x.includes(q))});
 $('count').textContent=`全${D.articles.length.toLocaleString()}件`;$('done').hidden=!L.length;$('none').hidden=!!L.length;$('none').textContent=D.articles.length?'当てはまる記事はありません。':'まだ登録した記事はありません。';$('more').hidden=L.length<=shown;
 $('done').replaceChildren(...L.slice(0,shown).map(w=>{const li=el('li'),l=el('label'),c=el('input');c.type='checkbox';c.checked=S.del.has(w.id);c.setAttribute('aria-label','削除に選ぶ：'+w.t);c.onchange=()=>{c.checked?S.del.add(w.id):S.del.delete(w.id);armed=false;delbtn()};l.append(c);
  const p=el('button','pen');p.type='button';p.innerHTML=PEN;p.title='直す';p.setAttribute('aria-label','直す：'+w.t);p.onclick=()=>edit(w);
  li.append(l,p,titleCell(w),links('au',w.a,authorUrl),dateCell(w));return li}));delbtn()}
$('fq').oninput=()=>{shown=max;list()};$('more').onclick=()=>{shown+=50;list()};
$('del').onclick=async()=>{if(busy)return;if(!armed){armed=true;return delbtn()}armed=false;const ids=new Set(S.del);
 try{say('削除しています…');await commit(o=>{o.articles=o.articles.filter(w=>!ids.has(w.id))},`記事を${ids.size}件削除`);S.del.clear();if(ids.has(editing))clear();list();say(ids.size+'件を削除しました。')}catch(e){delbtn();say(why(e),1)}};

/* ---- 鍵 ---- */
async function keycheck(){
 if(!token()){$('kst').textContent='鍵がまだ入っていません。登録するには鍵が必要です。';$('keybox').open=true;return}
 try{const r=await(await gh('')).json();if(!r.permissions?.push)throw Object.assign(new Error(),{status:403});$('kst').textContent='この端末には鍵が入っています。登録できます。'}
 catch(e){$('kst').textContent=why(e);$('keybox').open=true}}
$('keysave').onclick=async()=>{const v=$('key').value.trim();if(!v)return;localStorage.setItem('hyoron-token',v);$('key').value='';await keycheck();try{D=(await readRepo()).data;keep(D);cats();list()}catch{}};

/* ---- ブックマークレット：開いている記事の題名などを拾って、この画面に渡す ---- */
const bm=function(R){const q=(s,a)=>{const e=document.querySelector(s);return e?(a?e.getAttribute(a):e.textContent)||'':''};let a='',d='',t='';
 const walk=o=>{if(!o||typeof o!=='object')return;if(Array.isArray(o))return o.forEach(walk);if(/Article|Posting|Review/.test(String(o['@type']))){d=d||o.datePublished||'';t=t||o.headline||'';if(!a&&o.author)a=[].concat(o.author).map(x=>typeof x==='string'?x:x&&x.name).filter(Boolean).join('、')}if(o['@graph'])walk(o['@graph'])};
 document.querySelectorAll('script[type="application/ld+json"]').forEach(s=>{try{walk(JSON.parse(s.textContent))}catch(e){}});
 const o={u:q('link[rel=canonical]','href')||location.href,t:q('meta[property="og:title"]','content')||t||document.title,m:q('meta[property="og:site_name"]','content'),a:a||q('meta[name=author]','content')||q('[rel=author]').trim(),d:d||q('meta[property="article:published_time"]','content')||q('time[datetime]','datetime'),e:q('meta[property="og:description"]','content')||q('meta[name=description]','content'),i:q('meta[property="og:image"]','content')};
 if(!/^https?:/.test(o.u))o.u=location.href;window.open(R+'#b='+encodeURIComponent(JSON.stringify(o)))};
$('bm').href='javascript:('+encodeURIComponent(bm.toString())+')('+encodeURIComponent(JSON.stringify(location.origin+location.pathname))+')';
$('bm').onclick=e=>{e.preventDefault();$('bmnote').textContent='押すのではなく、ブックマークバーへドラッグしてください。'};
function fromBm(){const b=hashGet().get('b');if(!b)return;history.replaceState(null,'',location.pathname);try{const o=JSON.parse(b),s=x=>String(x||'').slice(0,500);clear();F('u').value=auto=s(o.u);S.k=BLOG.test(host(auto))?'blog':'web';kinds();if(!dup())put({u:auto,t:s(o.t),m:s(o.m),a:s(o.a),d:jst(s(o.d)),e:s(o.e),i:String(o.i||'').slice(0,2000)})}catch{}}

F('u').onchange=fetchMeta;F('u').onpaste=()=>setTimeout(fetchMeta);F('u').oninput=dup;F('a').oninput=()=>{hints();yomis()};
onData=()=>{if(D!==MEM&&!busy){D=MEM;lists();cats();list()}};nav(null);
kinds();cats();lists();hints();yomis();list();fromBm();addEventListener('hashchange',fromBm);keycheck();
};
