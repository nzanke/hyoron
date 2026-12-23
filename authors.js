(async()=>{
const D=await loadData(),A=D.articles,T=table($('list'),{yomi:D.yomi});
const M=new Map();A.forEach(w=>w.a.forEach(n=>{const k=ak(n);if(!M.has(k))M.set(k,{n,y:D.yomi[n]||'',L:[]});M.get(k).L.push(w)}));
const P=[...M.values()];
const ROW=[['あ','あ-おぁ-ぉゔ'],['か','か-ご'],['さ','さ-ぞ'],['た','た-どっ'],['な','な-の'],['は','は-ぽ'],['ま','ま-も'],['や','ゃ-よ'],['ら','ら-ろ'],['わ','ゎ-ん']].map(([n,r])=>[n,new RegExp('^['+r+']')]);
// よみが未登録でも、かな・英字で始まる名前はそのまま分ける
P.forEach(p=>{const h=nk(p.y||p.n);p.s=h;p.g=(ROW.find(r=>r[1].test(h))||[/^[a-z0-9]/.test(h)?'英数':'よみ未登録'])[0]});
const S={g:'',sort:'n',c:''};
function list(){
 document.body.classList.remove('x-au');$('one').hidden=true;$('all').hidden=false;$('q').hidden=false;
 const q=ak($('q').value),F=P.filter(p=>!q||ak(p.n+p.y).includes(q)),c=tally(F,p=>[p.g]);
 const G=[...ROW.map(r=>r[0]),'英数','よみ未登録'].filter(g=>P.some(p=>p.g===g)),set=o=>{Object.assign(S,o);list()};
 filter([['五十音',G.map(g=>chip(g,S.g===g,()=>set({g:S.g===g?'':g}),c.get(g)||0))],['並び順',[chip('記事の多い順',S.sort==='n',()=>set({sort:'n'})),chip('五十音順',S.sort==='y',()=>set({sort:'y'}))]]],
  [...(S.g?[[/^.$/.test(S.g)?S.g+'行':S.g,()=>set({g:''})]]:[]),...(S.sort==='y'?[['五十音順',()=>set({sort:'n'})]]:[])],()=>set({g:'',sort:'n'}));
 const kana=(a,b)=>(a.g==='よみ未登録')-(b.g==='よみ未登録')||a.s.localeCompare(b.s,'ja');
 const L=F.filter(p=>!S.g||p.g===S.g).sort((a,b)=>S.sort==='n'?b.L.length-a.L.length||kana(a,b):kana(a,b));
 $('count').textContent=L.length.toLocaleString()+'人';
 $('alist').hidden=!L.length;$('aempty').hidden=!!L.length;$('aempty').textContent=P.length?'当てはまる著者はいません。':'まだ著者がいません。記事を登録すると、ここに自動で並びます。';
 $('alist').replaceChildren(...L.map(p=>{const li=el('li'),a=el('a');a.href=authorUrl(p.n);if(p.y)a.title=p.y;a.append(el('span','',p.n),el('span','n',p.L.length+'件'));li.append(a);return li}))}
function one(p){
 document.body.classList.add('x-au');$('one').hidden=false;$('all').hidden=true;$('q').hidden=true;
 $('name').textContent=p.n;$('yomi').textContent=p.y;document.title=p.n+'｜評論まとめ';
 const c=tally(p.L,w=>w.c);if(!c.has(S.c))S.c='';
 const set=x=>{S.c=x;one(p)};
 filter([['カテゴリ',D.cats.filter(x=>c.get(x)).map(x=>chip(x,S.c===x,()=>set(S.c===x?'':x),c.get(x)))]],S.c?[[S.c,()=>set('')]]:[],()=>set(''));
 const L=p.L.filter(w=>!S.c||w.c.includes(S.c));$('count').textContent=L.length+'件';T.show(L)}
function route(){const n=hashGet().get('a'),p=n&&M.get(ak(n));S.c='';$('panel').hidden=true;$('fbtn').setAttribute('aria-expanded',false);if(p){one(p);scrollTo(0,0)}else{document.title='著者別｜評論まとめ';list()}}
$('q').oninput=list;addEventListener('hashchange',route);route();
})().catch(fail);
