(async()=>{
const D=await loadData(),A=D.articles,T=table($('list'),{yomi:D.yomi}),Y=new Date().getFullYear();
const S={y:'',mo:'',c:'',k:new Set(),m:new Set()};
function fromHash(){const h=hashGet();S.y=h.get('y')||'';S.mo=h.get('mo')||'';S.c=h.get('c')||'';S.k=new Set((h.get('k')||'').split('|').filter(Boolean));S.m=new Set((h.get('m')||'').split('|').filter(Boolean))}
const yr=w=>(w.d||'').slice(0,4);
// 直近5年は1年ずつ、それより前は「2010年代」のようにまとめる
const bucket=w=>{const y=+yr(w);return !y?'':y>Y-5?String(y):Math.floor(y/10)*10+'s'};
const inY=w=>!S.y||(S.y.endsWith('s')?bucket(w)===S.y:yr(w)===S.y);
const OK={y:inY,mo:w=>!S.mo||(w.d||'').slice(5,7)===S.mo,c:w=>!S.c||w.c.includes(S.c),k:w=>!S.k.size||S.k.has(w.k),m:w=>!S.m.size||S.m.has(w.m)};
const pick=(...skip)=>A.filter(w=>Object.keys(OK).every(k=>skip.includes(k)||OK[k](w)));
const go=o=>{Object.assign(S,o);draw()},tog=(s,x)=>{s.has(x)?s.delete(x):s.add(x);draw()};
function draw(){
 hashSet({y:S.y,mo:S.mo,c:S.c,k:[...S.k].join('|'),m:[...S.m].join('|')});
 const L=pick(),noY=pick('y','mo'),by=tally(noY,w=>[bucket(w)].filter(Boolean)),all=new Set(A.map(bucket).filter(Boolean));
 const one=/^\d{4}$/.test(S.y),dec=one&&+S.y<=Y-5?S.y.slice(0,3)+'0s':S.y;
 tabs($('seg'),[['すべて',noY.length,!S.y,()=>go({y:'',mo:''})],...[...all].sort((a,b)=>parseInt(b)-parseInt(a)||(a.endsWith('s')?1:-1)).map(y=>[y.endsWith('s')?(+y.slice(0,4)+9>Y-5?`${y.slice(0,4)}〜${Y-5}年`:y.slice(0,4)+'年代'):y+'年',by.get(y)||0,dec===y,()=>go({y,mo:''})])]);
 const cb=pick('c'),cc=tally(cb,w=>w.c),used=tally(A,w=>w.c);
 tabs($('sub'),[['すべて',cb.length,!S.c,()=>go({c:''})],...[...new Set([...D.cats,...used.keys()])].filter(c=>used.get(c)||c===S.c).map(c=>[c,cc.get(c)||0,S.c===c,()=>go({c})])]);
 seen($('seg'));seen($('sub'));
 // 絞り込みの枠
 const box=el('div','fil'),line=(n,C)=>{if(!C.length)return;const d=el('div','chips');d.append(...C);box.append(el('b','',n),d)};
 if(dec.endsWith('s')){const c=tally(noY.filter(w=>bucket(w)===dec),w=>[yr(w)]);if(one&&!c.has(S.y))c.set(S.y,0);line('発表年',[...c.keys()].sort().reverse().map(y=>chip(y+'年',S.y===y,()=>go({y:S.y===y?dec:y,mo:''}),c.get(y))))}
 if(one){const c=tally(pick('mo'),w=>[(w.d||'').slice(5,7)].filter(Boolean));line('発表月',[...Array(12)].map((_,i)=>String(i+1).padStart(2,'0')).filter(m=>c.get(m)||S.mo===m).map(m=>chip(+m+'月',S.mo===m,()=>go({mo:S.mo===m?'':m}),c.get(m)||0)))}
 const kc=tally(pick('k'),w=>[w.k]),mc=tally(pick('m'),w=>[w.m]);S.m.forEach(m=>mc.has(m)||mc.set(m,0));
 line('種類',Object.keys(TYPE).filter(k=>kc.get(k)||S.k.has(k)).map(k=>chip(TYPE[k],S.k.has(k),()=>tog(S.k,k),kc.get(k)||0)));
 line('媒体',[...mc].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'ja')).map(([m,n])=>chip(m,S.m.has(m),()=>tog(S.m,m),n)));
 if(!one&&!dec.endsWith('s'))box.append(el('b','','発表月'),el('p','hint','上の年を選ぶと、月でも絞り込めます。'));
 const y=$('panel').scrollTop;$('panel').replaceChildren(box);$('panel').scrollTop=y;
 // いま効いている条件
 const on=[...(S.mo?[[+S.mo+'月',()=>go({mo:''})]]:[]),...[...S.k].map(k=>[TYPE[k]||k,()=>tog(S.k,k)]),...[...S.m].map(m=>[m,()=>tog(S.m,m)])];
 $('fn').textContent=on.length||'';$('fbtn').classList.toggle('on',on.length>0);$('now').hidden=!on.length;
 $('now').replaceChildren(...on.map(([x,f])=>chip(x+' ×',0,f)),chip('すべて外す',0,()=>{S.k.clear();S.m.clear();go({mo:''})}));
 $('count').textContent=L.length.toLocaleString()+'件';
 if(A.length)T.show(L);else{const a=el('a','','記事登録');a.href='register.html';const s=el('span','','まだ記事がありません。');s.append(a,'から追加できます。');T.show([],s)}
}
$('fbtn').onclick=()=>{const o=$('panel').hidden;$('panel').hidden=!o;$('fbtn').setAttribute('aria-expanded',o)};
addEventListener('hashchange',()=>{fromHash();draw()});
fromHash();draw();
})().catch(fail);
