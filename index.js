VIEW.index=async($,live)=>{
const D=await loadData(),A=D.articles,T=cards($('list'),{yomi:D.yomi,big:true,onsort:()=>draw()}),Y=new Date().getFullYear();
const S={y:'',mo:'',c:new Set(),k:new Set(),m:new Set()};
function fromHash(){const h=hashGet();S.y=h.get('y')||'';S.mo=h.get('mo')||'';S.c=new Set((h.get('c')||'').split('|').filter(Boolean));S.k=new Set((h.get('k')||'').split('|').filter(Boolean));S.m=new Set((h.get('m')||'').split('|').filter(Boolean))}
const yr=w=>(w.d||'').slice(0,4);
// 直近5年は1年ずつ、それより前は「2010年代」のようにまとめる
const bucket=w=>{const y=+yr(w);return !y?'':y>Y-5?String(y):Math.floor(y/10)*10+'s'};
const inY=w=>!S.y||(S.y.endsWith('s')?bucket(w)===S.y:yr(w)===S.y);
const OK={y:inY,mo:w=>!S.mo||(w.d||'').slice(5,7)===S.mo,c:w=>!S.c.size||w.c.some(c=>S.c.has(c)),k:w=>!S.k.size||S.k.has(w.k),m:w=>!S.m.size||S.m.has(w.m)};
const pick=(...skip)=>A.filter(w=>Object.keys(OK).every(k=>skip.includes(k)||OK[k](w)));
const go=o=>{Object.assign(S,o);draw()},tog=(s,x)=>{s.has(x)?s.delete(x):s.add(x);draw()};
function draw(){
 hashSet({y:S.y,mo:S.mo,c:[...S.c].join('|'),k:[...S.k].join('|'),m:[...S.m].join('|')});
 const L=pick(),noY=pick('y','mo'),by=tally(noY,w=>[bucket(w)].filter(Boolean)),all=new Set(A.map(bucket).filter(Boolean));
 const one=/^\d{4}$/.test(S.y),dec=one&&+S.y<=Y-5?S.y.slice(0,3)+'0s':S.y;
 const yn=y=>y.endsWith('s')?(+y.slice(0,4)+9>Y-5?`${y.slice(0,4)}〜${Y-5}年`:y.slice(0,4)+'年代'):y+'年';
 const kc=tally(pick('k'),w=>[w.k]),mc=tally(pick('m'),w=>[w.m]);S.m.forEach(m=>mc.has(m)||mc.set(m,0));
 const lines=[T.sorts(),
  ['発表年',[...all].sort((a,b)=>parseInt(b)-parseInt(a)||(a.endsWith('s')?1:-1)).map(y=>chip(yn(y),dec===y,()=>go({y:dec===y?'':y,mo:''}),by.get(y)||0))]];
 if(dec.endsWith('s')){const c=tally(noY.filter(w=>bucket(w)===dec),w=>[yr(w)]);if(one&&!c.has(S.y))c.set(S.y,0);lines.push(['年を選ぶ',[...c.keys()].sort().reverse().map(y=>chip(y+'年',S.y===y,()=>go({y:S.y===y?dec:y,mo:''}),c.get(y)))])}
 if(one){const c=tally(pick('mo'),w=>[(w.d||'').slice(5,7)].filter(Boolean));lines.push(['発表月',[...Array(12)].map((_,i)=>String(i+1).padStart(2,'0')).filter(m=>c.get(m)||S.mo===m).map(m=>chip(+m+'月',S.mo===m,()=>go({mo:S.mo===m?'':m}),c.get(m)||0))])}
 lines.push(['種類',Object.keys(TYPE).filter(k=>kc.get(k)||S.k.has(k)).map(k=>chip(TYPE[k],S.k.has(k),()=>tog(S.k,k),kc.get(k)||0))],
  ['媒体',[...mc].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'ja')).map(([m,n])=>chip(m,S.m.has(m),()=>tog(S.m,m),n))]);
 filter(lines,[...[...S.c].map(c=>[c,()=>tog(S.c,c)]).filter(()=>S.c.size>1),...(S.y?[[yn(S.y),()=>go({y:'',mo:''})]]:[]),...(S.mo?[[+S.mo+'月',()=>go({mo:''})]]:[]),...[...S.k].map(k=>[TYPE[k]||k,()=>tog(S.k,k)]),...[...S.m].map(m=>[m,()=>tog(S.m,m)])],()=>{if(S.c.size>1)S.c.clear();S.k.clear();S.m.clear();go({y:'',mo:''})});
 $('count').textContent=L.length.toLocaleString()+'件';
 const cat=S.c.size===1?[...S.c][0]:'',sd=el('li','side');nav(S.c.size>1?null:cat);
 $('title').textContent=(cat?cat+'の':'')+({p:'人気',d:'新着'}[SORT]||'')+'評論'+(SORT in{p:1,d:1}?'':'（'+SORTS[SORT]+'）');
 sd.append(el('h3','','発表年'),...[...all].sort((a,b)=>parseInt(b)-parseInt(a)||(a.endsWith('s')?1:-1)).slice(0,6).map(y=>{const b=el('button',dec===y?'on':'',yn(y));b.type='button';b.append(el('span','n',(by.get(y)||0)+'件'));b.onclick=()=>go({y:dec===y?'':y,mo:''});return b}));
 if(A.length)T.show(L,'',{cat,side:sd});else{const a=el('a','','記事登録');a.href='register.html';const s=el('span','','まだ記事がありません。');s.append(a,'から追加できます。');T.show([],s)}
}
fromHash();draw();
};
