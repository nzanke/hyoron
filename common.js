// 全ページ共通：データの読み込み・一覧表・小物
const $=s=>document.getElementById(s),REPO='nzanke/hyoron',FILE='data.json',API='https://api.github.com/repos/'+REPO;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const chip=(x,on,f,n)=>{const b=el('button','chip'+(on?' on':''),x);b.type='button';b.setAttribute('aria-pressed',!!on);if(n!=null)b.append(el('span','n',n));b.onclick=f;return b};
const nk=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const ak=s=>nk(s).replace(/\s/g,''); // 著者名の照合用（空白の有無を区別しない）
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch{return''}};
const isWeb=u=>/^https?:\/\//.test(u||'');
const TYPE={web:'ネット記事',blog:'個人ブログ・note',print:'雑誌・書籍'};
const authorUrl=n=>'authors.html#a='+encodeURIComponent(n);
// 記事：id・t題名・a著者[]・cカテゴリ[]・d発表日・k種類・m媒体・v号/ページ・p出版社・uURL・s対象[]・r登録日時
const token=()=>{try{return localStorage.getItem('hyoron-token')||''}catch{return''}};
async function gh(path,o={}){
 const r=await fetch(API+path,{...o,cache:'no-store',headers:{Authorization:'Bearer '+token(),Accept:'application/vnd.github+json',...(o.headers||{})}});
 if(!r.ok){const e=new Error('GitHub '+r.status);e.status=r.status;throw e}
 return r}
async function readRepo(){ // 保存直後の内容を GitHub から直接読む
 const f=(await(await gh('/contents/data')).json()).find(x=>x.name===FILE);
 return{sha:f.sha,data:await(await gh('/git/blobs/'+f.sha,{headers:{Accept:'application/vnd.github.raw+json'}})).json()}}
// 端末に残した控えですぐ描き、裏で公開中の data.json を確かめる。新しい方は at（保存日時）で決める。
// data.json を手で直すときは at も進めること（進めないと、控えのある端末に出ない）
const keep=d=>{try{localStorage.setItem('hyoron-saved',JSON.stringify(d))}catch{}};
const kept=()=>{try{return JSON.parse(localStorage.getItem('hyoron-saved'))}catch{return null}};
const newer=(a,b)=>(a?.at||'')>(b?.at||'');
async function loadData(wait){ // wait＝控えで済ませず確かめてから返す（登録ページ用）
 const mine=kept(),site=(window.DATA||fetch('data/'+FILE,{cache:'no-cache'})).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
 if(!mine||wait){let d=null;try{d=await site}catch(e){if(!mine)throw e}
  if(!d||newer(mine,d))return mine;keep(d);return d}
 site.then(d=>{if(newer(d,mine)&&newer(d,kept())){keep(d);location.reload()}}).catch(()=>{});
 // 裏で用意されたあとに登録や削除があったら、開いた瞬間に作り直す
 if(document.prerendering)document.addEventListener('prerenderingchange',()=>{if(newer(kept(),mine))location.reload()},{once:true});
 return mine}
const newest=(a,b)=>(b.d||'').localeCompare(a.d||'')||(b.r||'').localeCompare(a.r||'');
const BOOK='<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5C6.500 2.500 4 2.300 1.500 2.700v9.800c2.500-.4 5-.2 6.500.8 1.500-1 4-1.200 6.500-.8V2.700C12 2.300 9.500 2.500 8 3.500zm0 0v9.800" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>';
const paper=w=>w.k==='print'?`『${w.m}』${w.v||''}${w.p?(w.v?'、':'')+w.p:''}`:'';
function links(c,L,url){const s=el('span',c);L.forEach((x,i)=>{if(i)s.append('、');const a=el('a','',x);a.href=url(x);s.append(a)});return s}
function mediaCell(w){
 const c=el('span','sn');c.title=w.m;
 if(isWeb(w.u)&&w.k!=='print'){const i=el('img','fav');i.src=`https://www.google.com/s2/favicons?domain=${host(w.u)}&sz=32`;i.alt='';i.width=i.height=14;i.loading='lazy';c.append(i)}
 else c.insertAdjacentHTML('beforeend',BOOK);
 c.append(el('span','',w.m));return c}
function titleCell(w){
 const sb=el('span','sb'),t=el(isWeb(w.u)?'a':'span','un',w.t);
 if(isWeb(w.u)){t.href=w.u;t.target='_blank';t.rel='noopener'}
 t.title=`${w.t}\n${w.a.join('、')}（${w.m}）`;sb.append(t);
 if(w.k==='print')sb.append(el('span','src',paper(w)));return sb}
function dateCell(w){
 const d=(w.d||'').split('-'),c=el('span','dt');c.title=w.d||'';
 c.append(el('span','s0',d.join('/')),el('span','s1',d[1]?d[0].slice(2)+'/'+d[1]:d[0]));return c}
function row(w){
 const li=el('li','ur');
 li.append(mediaCell(w),titleCell(w),links('sj',w.s||[],x=>'search.html#q='+encodeURIComponent(x)+'&in=s'),links('au',w.a,authorUrl),links('ct',w.c,x=>'./#c='+encodeURIComponent(x)),dateCell(w));
 return li}
// 一覧表。見出しを押すと並び替え、もう一度で逆順
function table(box,opt={}){
 const T={list:[],sort:'d',asc:false,max:200},KEY={d:w=>w.d||'',a:w=>nk((opt.yomi||{})[w.a[0]]||w.a[0]),m:w=>nk(w.m)};
 const h=el('div','uh'),ul=el('ul','ulist'),more=el('button','more','さらに表示'),em=el('p','empty');more.type='button';
 const H=[['sn','媒体','m'],['sb','題名'],['sj','対象'],['au','著者','a'],['ct','カテゴリ'],['dt','発表','d']].map(([c,n,k])=>{
  if(!k){const s=el('span',c,n);h.append(s);return}
  const b=el('button',c+' hs',n);b.type='button';b.dataset.k=k;h.append(b);
  b.onclick=()=>{if(T.sort===k)T.asc=!T.asc;else{T.sort=k;T.asc=k!=='d'}T.max=200;draw()};return b}).filter(Boolean);
 more.onclick=()=>{T.max+=200;draw()};
 function draw(){
  const f=KEY[T.sort],s=T.asc?1:-1,L=[...T.list].sort((x,y)=>s*f(x).localeCompare(f(y),'ja')||newest(x,y));
  H.forEach(b=>{b.classList.toggle('on',b.dataset.k===T.sort);b.classList.toggle('asc',b.dataset.k===T.sort&&T.asc)});
  h.hidden=ul.hidden=!L.length;em.hidden=!!L.length;more.hidden=L.length<=T.max;
  ul.replaceChildren(...L.slice(0,T.max).map(row))}
 box.replaceChildren(h,ul,em,more);
 return{show(L,msg){T.list=L;T.max=200;em.replaceChildren(msg||'当てはまる記事はありません。');draw()}}}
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
// 中身が出て手が空いてから、次に開きそうなページをブラウザに裏で用意させる（Chrome など。対応しないブラウザでは何も起きない）
addEventListener('load',()=>setTimeout(()=>{
 if(document.prerendering||!HTMLScriptElement.supports?.('speculationrules'))return;
 const s=el('script');s.type='speculationrules';
 s.textContent=JSON.stringify({prerender:[{urls:['./','search.html'].filter(u=>new URL(u,location).pathname!==location.pathname),eagerness:'immediate'},{where:{href_matches:['./authors.html*','./register.html*']},eagerness:'moderate'}]});
 document.head.append(s)},300));
