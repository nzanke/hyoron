VIEW.search=async($,live)=>{
const D=await loadData(),A=D.articles,T=cards($('list'),{yomi:D.yomi,onsort:()=>draw()});
const IN={t:['題名',w=>w.t],a:['著者',w=>w.a.concat(w.a.map(x=>D.yomi[x]||'')).join(' ')],s:['対象',w=>(w.s||[]).join(' ')],m:['媒体',w=>[w.m,w.v,w.p].join(' ')]};
A.forEach(w=>{w.x={};for(const k in IN)w.x[k]=nk(IN[k][1](w)).replace(/\s/g,'')});
const S={in:new Set(Object.keys(IN)),c:new Set(),k:new Set()};
const FR=el('select'),TO=el('select');FR.setAttribute('aria-label','発表年のはじめ');TO.setAttribute('aria-label','発表年のおわり');FR.onchange=TO.onchange=()=>draw();
const ys=A.map(w=>+(w.d||'').slice(0,4)).filter(Boolean),lo=Math.min(...ys),hi=Math.max(...ys);
for(const s of[FR,TO]){s.append(new Option(s===FR?'最初':'最後',''));if(ys.length)for(let y=hi;y>=lo;y--)s.append(new Option(y+'年',y))}
function fromHash(){const h=hashGet(),g=k=>(h.get(k)||'').split('|').filter(Boolean);$('q').value=h.get('q')||'';const i=(h.get('in')||'').split('').filter(k=>IN[k]);S.in=new Set(i.length?i:Object.keys(IN));S.c=new Set(g('c'));S.k=new Set(g('k'));FR.value=h.get('from')||'';TO.value=h.get('to')||''}
function draw(){
 const q=$('q').value.trim(),W=nk(q).split(/\s+/).filter(Boolean),f=FR.value,t=TO.value;
 hashSet({q,in:S.in.size<4?[...S.in].join(''):'',c:[...S.c].join('|'),k:[...S.k].join('|'),from:f,to:t});
 const tg=(s,x)=>()=>{s.has(x)?s.delete(x):s.add(x);draw()},yr=el('div','yrs');yr.append(FR,'から',TO,'まで');
 const scope=k=>{tg(S.in,k)();if(!S.in.size)tg(S.in,k)()};
 nav(null);$('title').textContent=q?`「${q}」の検索結果`:'評論検索';
 filter([T.sorts(),['検索する欄',Object.keys(IN).map(k=>chip(IN[k][0],S.in.has(k),()=>scope(k)))],['カテゴリ',D.cats.map(c=>chip(c,S.c.has(c),tg(S.c,c)))],['発表年',[yr]],['種類',Object.keys(TYPE).map(k=>chip(TYPE[k],S.k.has(k),tg(S.k,k)))]],
  [...(S.in.size<4?[[[...S.in].map(k=>IN[k][0]).join('・')+'だけ',()=>{S.in=new Set(Object.keys(IN));draw()}]]:[]),...[...S.c].map(c=>[c,tg(S.c,c)]),...(f||t?[[`${f?f+'年':''}〜${t?t+'年':''}`,()=>{FR.value=TO.value='';draw()}]]:[]),...[...S.k].map(k=>[TYPE[k],tg(S.k,k)])],
  ()=>{S.in=new Set(Object.keys(IN));S.c.clear();S.k.clear();FR.value=TO.value='';draw()});
 const any=W.length||S.c.size||S.k.size||f||t;
 const L=!any?[]:A.filter(w=>{const y=(w.d||'').slice(0,4);return W.every(x=>[...S.in].some(k=>w.x[k].includes(x)))&&(!S.c.size||w.c.some(c=>S.c.has(c)))&&(!S.k.size||S.k.has(w.k))&&(!f||y>=f)&&(!t||y&&y<=t)});
 $('count').textContent=any?L.length.toLocaleString()+'件':`全${A.length.toLocaleString()}件`;
 T.show(L,any?'当てはまる記事はありません。':'言葉を入れるか、条件を選ぶと結果が出ます。空白で区切ると、すべてを含む記事を探します。')}
let tm;$('q').oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>live()&&draw(),120)};
fromHash();draw();if(!matchMedia('(max-width:600px)').matches)$('q').focus();
};
