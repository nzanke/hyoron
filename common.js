// 全ページ共通：データの読み込み・一覧表・小物
// 表示中の画面（VIEW の1つ）の中だけから要素を探す
let ROOT=document,NAME='';const VIEW={},$=s=>ROOT.querySelector('#'+s);
const REPO='nzanke/hyoron',FILE='data.json',API='https://api.github.com/repos/'+REPO;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const chip=(x,on,f,n)=>{const b=el('button','chip'+(on?' on':''),x);b.type='button';b.setAttribute('aria-pressed',!!on);if(n!=null)b.append(el('span','n',n));b.onclick=f;return b};
const nk=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const ak=s=>nk(s).replace(/\s/g,''); // 著者名の照合用（空白の有無を区別しない）
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch{return''}};
const isWeb=u=>/^https?:\/\//.test(u||'');
const TYPE={web:'ネット記事',blog:'個人ブログ・note',print:'雑誌・書籍'};
const authorUrl=n=>'authors.html#a='+encodeURIComponent(n);
// 記事：id・t題名・a著者[]・cカテゴリ[]・d発表日・k種類・m媒体・v号/ページ・p出版社・uURL・s対象[]・e概要・i画像URL・r登録日時
const token=()=>{try{return localStorage.getItem('hyoron-token')||''}catch{return''}};
async function gh(path,o={}){
 const r=await fetch(API+path,{...o,cache:'no-store',headers:{Authorization:'Bearer '+token(),Accept:'application/vnd.github+json',...(o.headers||{})}});
 if(!r.ok){const e=new Error('GitHub '+r.status);e.status=r.status;throw e}
 return r}
async function readRepo(){ // 保存直後の内容を GitHub から直接読む
 const f=(await(await gh('/contents/data')).json()).find(x=>x.name===FILE);
 return{sha:f.sha,data:await(await gh('/git/blobs/'+f.sha,{headers:{Accept:'application/vnd.github.raw+json'}})).json()}}
// 記事データ：メモリ→端末の控え→公開中の data.json の順に使い、公開分は裏で確かめて新しければ描き直す。
// 新旧は at（保存日時）で決める。data.json を手で直すときは at も進めること
let MEM=null,last=0,onData=null;
const newer=(a,b)=>(a?.at||'')>(b?.at||'');
const kept=()=>{try{return JSON.parse(localStorage.getItem('hyoron-saved'))}catch{return null}};
const keep=d=>{MEM=d;try{localStorage.setItem('hyoron-saved',JSON.stringify(d))}catch{}};
async function check(){last=Date.now();const p=window.DATA||fetch('data/'+FILE,{cache:'no-cache'});window.DATA=null;const r=await p;if(!r.ok)throw new Error(r.status);return r.json()}
async function loadData(){
 MEM=MEM||kept();if(!MEM){keep(await check());return MEM}
 if(Date.now()-last>6e4)check().then(d=>{if(newer(d,MEM)){keep(d);NAME==='register'?onData?.():show()}}).catch(()=>{});
 return MEM}
addEventListener('storage',e=>{if(e.key==='hyoron-saved'&&newer(kept(),MEM))MEM=kept()});
const newest=(a,b)=>(b.d||'').localeCompare(a.d||'')||(b.r||'').localeCompare(a.r||'');
const BOOK='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.500C6.500 2.500 4 2.300 1.500 2.700v9.800c2.500-.4 5-.2 6.500.8 1.500-1 4-1.200 6.500-.8V2.700C12 2.300 9.500 2.500 8 3.500zm0 0v9.800" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>';
const NOIMG='<svg viewBox="0 0 227 127" aria-hidden="true"><rect x="72" y="35" width="83" height="57" rx="2" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="91" cy="51" r="6" fill="currentColor"/><path d="M78 86l22-21 11 10 19-24 20 35z" fill="currentColor"/></svg>';
const paper=w=>w.k==='print'?`『${w.m}』${w.v||''}${w.p?(w.v?'、':'')+w.p:''}`:'';
function links(c,L,url){const s=el('span',c);L.forEach((x,i)=>{if(i)s.append('、');const a=el('a','',x);a.href=url(x);s.append(a)});return s}
// 登録画面の「登録済みの記事」用
function titleCell(w){
 const sb=el('span','sb'),t=el(isWeb(w.u)?'a':'span','un',w.t);
 if(isWeb(w.u)){t.href=w.u;t.target='_blank';t.rel='noopener'}
 sb.append(t);if(w.k==='print')sb.append(el('span','src',paper(w)));return sb}
const day=w=>(w.d||'').split('-').join('/');
const dateCell=w=>el('span','dt',day(w));
/* ---- カテゴリの帯：色は、はてなの並びと同じ順に付ける ---- */
const COL=['#008fde','#a78358','#a78358','#068b71','#068b71','#00a5de','#f5ac0f','#f5ac0f','#f5ac0f','#ff6c84'],catUrl=c=>'./#c='+encodeURIComponent(c);
const color=c=>COL[(MEM?.cats||[]).indexOf(c)]||'#999';
function nav(cur){ // cur：''＝総合、null＝どれでもない
 const A=[['総合','./',''],...(MEM?.cats||[]).map(c=>[c,catUrl(c),c])].map(([n,u,k])=>{const a=el('a','',n);a.href=u;a.style.setProperty('--c',k?color(k):'#008fde');if(k===cur)a.setAttribute('aria-current','page');return a});
 document.getElementById('cat').replaceChildren(...A.map(a=>{const l=el('li');l.append(a);return l}));
 document.querySelectorAll('.fc').forEach(f=>f.replaceChildren(...A.map(a=>a.cloneNode(true))));
 const l=document.querySelector('#cat [aria-current]');if(l){const u=l.closest('ul'),x=l.offsetLeft-u.offsetLeft;if(x+l.offsetWidth>u.clientWidth)u.scrollLeft=x-40}}
/* ---- はてなブックマークの件数 ----
   相手のプログラムを読み込む形でしか取れないので、鍵や記事データに触れない隔離した枠（sandbox）の中で動かし、数だけを受け取る */
const HB=(()=>{try{return JSON.parse(localStorage.getItem('hyoron-users'))||{}}catch{return{}}})(),asked=new Set();
const users=w=>isWeb(w.u)?HB[w.u]?.[0]:undefined;
const entry=u=>'https://b.hatena.ne.jp/entry/'+(u.startsWith('https')?'s/':'')+u.replace(/^https?:\/\//,'');
async function count(L){ // 半日より古い分だけ取り直す。何か取れたら true
 const U=[...new Set(L.map(w=>w.u).filter(isWeb))].filter(u=>!asked.has(u)&&!(Date.now()-HB[u]?.[1]<432e5)),J=[];U.forEach(u=>asked.add(u));
 for(let i=0;i<U.length;i+=50){const B=U.slice(i,i+50);J.push(new Promise(ok=>{
  const f=el('iframe'),end=x=>{clearTimeout(t);removeEventListener('message',on);f.remove();ok(x)},t=setTimeout(()=>end(0),1e4);
  const on=e=>{if(e.source!==f.contentWindow)return;const d=e.data||{};B.forEach(u=>{if(Number.isFinite(d[u]))HB[u]=[d[u],Date.now()]});end(1)};
  addEventListener('message',on);f.hidden=true;f.setAttribute('sandbox','allow-scripts');
  f.srcdoc='<script>function f(d){parent.postMessage(d,"*")}</script><script src="https://bookmark.hatenaapis.com/count/entries?callback=f'+B.map(u=>'&amp;url='+encodeURIComponent(u).replace(/'/g,'%27')).join('')+'"></script>';
  document.body.append(f)}))}
 const got=(await Promise.all(J)).some(Boolean);if(got)try{localStorage.setItem('hyoron-users',JSON.stringify(HB))}catch{}
 return got}
/* ---- 記事のカード ---- */
function usersCell(w){
 const s=el('span','us');if(!isWeb(w.u)){s.textContent=TYPE[w.k];return s}
 const n=users(w),a=el(n?'a':'span');a.append(el('i','',n==null?'–':n.toLocaleString()),' users');
 if(n){a.href=entry(w.u);a.target='_blank';a.rel='noopener';a.title='はてなブックマークのコメントを見る'}
 s.append(a);return s}
function card(w,cat){
 const li=el('li','card'),bx=el('div','bx'),mn=el('div','mn'+(isWeb(w.i)?' hi':'')+(w.e?' hd':'')),t=el('h3','t'),web=isWeb(w.u);
 li.style.setProperty('--c',color(w.c.includes(cat)?cat:w.c[0]));
 const h=el(web?'a':'span','',w.t);h.title=w.t;const out=a=>{a.href=w.u;a.target='_blank';a.rel='noopener'};if(web)out(h);t.append(h);
 const bd=el('div','bd');if(w.e)bd.append(el('p','ds',w.e));
 const th=el(web?'a':'span','th'),none=()=>{th.innerHTML=NOIMG};if(web){out(th);th.tabIndex=-1;th.setAttribute('aria-hidden','true')}
 if(isWeb(w.i)){const i=el('img');i.alt='';i.loading='lazy';i.referrerPolicy='no-referrer';i.onerror=()=>{none();mn.classList.remove('hi')};i.src=w.i;th.append(i)}else none();
 bd.append(th);
 const mt=el('div','mt'),ct=el('span','ct');w.c.forEach(c=>{const a=el('a','',c);a.href=catUrl(c);a.style.setProperty('--c',color(c));ct.append(a)});mt.append(ct,el('span','dt',day(w)));
 const dm=el('div','dm');
 if(web&&w.k!=='print'){const i=el('img');i.src=`https://www.google.com/s2/favicons?domain=${host(w.u)}&sz=32`;i.alt='';i.loading='lazy';dm.append(i)}else dm.insertAdjacentHTML('beforeend',BOOK);
 const m=el('a','m',w.m);m.href='./#m='+encodeURIComponent(w.m);m.title=w.m;dm.append(m,links('au',w.a,authorUrl));
 mn.append(usersCell(w),t,bd,mt,dm);if(w.k==='print'&&(w.v||w.p))mn.append(el('div','pp',[w.v,w.p].filter(Boolean).join('、')));
 if(w.s?.length){const g=el('div','tg');w.s.forEach(x=>{const a=el('a','',x);a.href='search.html#q='+encodeURIComponent(x)+'&in=s';g.append(a)});mn.append(g)}
 bx.append(mn);li.append(bx);return li}
// 一覧。opt.big＝先頭を大きく出し、横に side の欄を置く（トップだけ）
let SORT='d';const SORTS={p:'人気',d:'新着',o:'古い順',a:'著者順',m:'媒体順'};
function cards(box,opt={}){
 const T={list:[],side:null,max:40,cat:''},ul=el('ul','cards'),more=el('button','more','さらに表示'),em=el('p','empty');more.type='button';let my=0;
 const by={p:(a,b)=>(users(b)??-1)-(users(a)??-1),d:()=>0,o:(a,b)=>!a.d-!b.d||newest(b,a),a:(a,b)=>key(a).localeCompare(key(b),'ja'),m:(a,b)=>nk(a.m).localeCompare(nk(b.m),'ja')},key=w=>nk((opt.yomi||{})[w.a[0]]||w.a[0]);
 more.onclick=()=>{T.max+=40;draw()};
 const set=k=>{SORT=k;opt.onsort()};
 function draw(){
  const L=[...T.list].sort((x,y)=>by[SORT](x,y)||newest(x,y)),V=L.slice(0,T.max),id=++my;
  $('sorts').replaceChildren(...['p','d'].map(k=>{const b=el('button','',SORTS[k]);b.type='button';b.setAttribute('aria-pressed',SORT===k);b.onclick=()=>set(k);return b}));
  ul.hidden=!L.length;em.hidden=!!L.length;more.hidden=L.length<=T.max;
  const N=V.map(w=>card(w,T.cat));if(opt.big&&N.length){N[0].classList.add('big');if(T.side)N.splice(1,0,T.side)}
  ul.replaceChildren(...N);
  count(SORT==='p'?L:V).then(ok=>{if(!ok||id!==my)return;if(SORT==='p')return draw();const C=ul.querySelectorAll('.card');V.forEach((w,i)=>C[i].querySelector('.us').replaceWith(usersCell(w)))})}
 box.replaceChildren(ul,em,more);
 return{sorts:()=>['並び順',Object.keys(SORTS).map(k=>chip(SORTS[k],SORT===k,()=>set(k)))],
  show(L,msg,o={}){T.list=L;T.max=40;Object.assign(T,o);em.replaceChildren(msg||'当てはまる記事はありません。');draw()}}}
// 絞り込み：全ページ共通のボタンと枠。lines＝[見出し, ボタン[]]、on＝[効いている条件の名前, 外す処理]
function filter(lines,on,clear){
 const box=el('div','fil');lines.forEach(([n,C])=>{if(!C.length)return;const d=el('div','chips');d.append(...C);box.append(el('b','',n),d)});
 const p=$('panel'),y=p.scrollTop;p.replaceChildren(box);p.scrollTop=y;
 $('fn').textContent=on.length||'';$('fbtn').classList.toggle('on',on.length>0);$('now').hidden=!on.length;
 $('now').replaceChildren(...on.map(([x,f])=>chip(x+' ×',0,f)),...(on.length>1?[chip('すべて外す',0,clear)]:[]));
 $('fbtn').onclick=()=>{const o=p.hidden;p.hidden=!o;$('fbtn').setAttribute('aria-expanded',o)}}
const hashGet=()=>new URLSearchParams(location.hash.slice(1));
const hashSet=o=>{const p=new URLSearchParams();Object.entries(o).forEach(([k,v])=>v&&p.set(k,v));history.replaceState(null,'',p+''?'#'+p:location.pathname+location.search)};
const tally=(L,f)=>{const c=new Map();L.forEach(w=>f(w).forEach(x=>c.set(x,(c.get(x)||0)+1)));return c};
const fail=e=>{const m=document.querySelector('main');m.prepend(el('p','empty','データを読み込めませんでした。少し待ってから開き直してください。'));console.error(e)};
/* ---- 画面の切り替え：開き直さず、中身だけを入れ替える ---- */
const viewOf=u=>{const f=u.pathname.split('/').pop().replace(/\.html$/,'')||'index';return VIEW[f]?f:null};
/* ---- 上の帯・表示の切り替え・スマホのメニュー ---- */
const GH=document.querySelector('.gh'),DB=document.querySelector('.dbtn'),LAYS=[...document.querySelectorAll('.lay button')];
function drawer(o){document.body.classList.toggle('dopen',o);DB.setAttribute('aria-expanded',o);DB.setAttribute('aria-label',o?'メニューを閉じる':'メニュー')}
function closeAll(){drawer(false);GH.classList.remove('so');document.querySelector('.about').open=false}
DB.onclick=()=>drawer(!document.body.classList.contains('dopen'));document.querySelector('.shade').onclick=()=>drawer(false);
document.querySelector('.sopen').onclick=()=>{if(GH.classList.toggle('so'))GH.querySelector('input').focus()};
document.querySelectorAll('.sform').forEach(f=>f.onsubmit=e=>{e.preventDefault();const i=f.elements.q,q=i.value.trim();i.value='';i.blur();go('search.html'+(q?'#q='+encodeURIComponent(q):''))});
function layout(k){document.body.className=document.body.className.replace(/\bl-\w+/,'l-'+k);LAYS.forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===k))}
LAYS.forEach(b=>b.onclick=()=>{layout(b.dataset.l);try{localStorage.setItem('hyoron-layout',b.dataset.l)}catch{}});
let lay0='';try{lay0=localStorage.getItem('hyoron-layout')}catch{}layout(['tile','list','head'].includes(lay0)?lay0:'tile');
let form=null,turn=0; // form＝登録画面。入力途中の内容を残すため作り直さない
function show(y=scrollY){
 const n=viewOf(location)||'index',t=document.getElementById('v-'+n),my=++turn;NAME=n;
 const old=document.querySelector('main'),fresh=n!=='register'||!form;
 ROOT=fresh?el('main'):form;if(fresh)ROOT.append(t.content.cloneNode(true));
 if(old!==ROOT)old.replaceWith(ROOT);
 document.title=t.dataset.title;ROOT.className='v-'+n;closeAll();nav(null);document.querySelector('.gototop').hidden=n==='index'&&!hashGet().get('c');
 if(!fresh){onData?.();scrollTo(0,y);return}
 if(n==='register')form=ROOT;
 const root=ROOT;VIEW[n](s=>root.querySelector('#'+s),()=>my===turn).then(()=>my===turn&&scrollTo(0,y)).catch(fail)}
function go(u,replace){if(!replace)history.replaceState({y:scrollY},'');history[replace?'replaceState':'pushState'](null,'',u);show(0)}
document.addEventListener('click',e=>{
 const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target||a.origin!==location.origin||!viewOf(a)||a.pathname.replace(/[^/]*$/,'')!==location.pathname.replace(/[^/]*$/,''))return;
 e.preventDefault();go(a.href)});
history.scrollRestoration='manual';addEventListener('popstate',e=>show(e.state?.y||0));
