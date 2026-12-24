// 著者ごとの評論リスト。一覧や検索の著者名から authors.html#a=名前 で開く
VIEW.authors=async($,live)=>{
const D=await loadData(),T=cards($('list'),{yomi:D.yomi,onsort:()=>draw()});
let c='';
function draw(){
 const n=hashGet().get('a');if(!n)return go('./',true);
 const k=ak(n),A=D.articles.filter(w=>w.a.some(x=>ak(x)===k)),name=A.length?A[0].a.find(x=>ak(x)===k):n;
 $('title').textContent=name+'の評論';nav(null);document.title=name+'｜評論まとめ';
 const t=tally(A,w=>w.c);if(!t.has(c))c='';
 const set=x=>{c=x;draw()},L=A.filter(w=>!c||w.c.includes(c));
 filter([T.sorts(),['カテゴリ',D.cats.filter(x=>t.get(x)).map(x=>chip(x,c===x,()=>set(c===x?'':x),t.get(x)))]],c?[[c,()=>set('')]]:[],()=>set(''));
 $('count').textContent=L.length.toLocaleString()+'件';T.show(L,'この著者の記事はありません。')}
draw();
};
