# 各ページのHTMLを書き出す。CSS・JSはHTMLの中に入れる（通信の往復を減らし、古いCSS・JSが残る問題もなくす）。直したら必ずこれを動かす
import pathlib
R=pathlib.Path(__file__).resolve().parent.parent
T=lambda f:(R/f).read_text().replace('</script','<\\/script')
ABOUT='''<details class="about"><summary>このサイトについて</summary><div class="aboutbox"><p class="abh">このサイトについて</p>
<p>ネットの記事・個人ブログ・雑誌や書籍に載った評論を、分野を問わず集めた一覧です。題名を押すと元の記事が開きます。</p>
<p><b>発表</b>：評論が発表された日です。論じている作品の公開時期ではありません。日や月がわからないものは年だけを出しています。</p>
<p><b>対象</b>：その評論が論じている作品や人物です。</p>
<p><b>users</b>：はてなブックマークでその記事をブックマークしている人の数です。「人気」はこの数の多い順、「新着」は発表日の新しい順です。</p>
<p>著者名を押すと、その著者の評論だけの一覧が開きます。著者順などの並び替えは「絞り込み」の中にあります。</p></div></details>'''
FUN='<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M1.5 3h13M4 8h8M6.5 13h3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>'
LENS='<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M6.500 1.500a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM10.200 10.200l4.300 4.300" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>'
def bar(ph=''): # カテゴリの下の段：見出し・並び順・件数・絞り込み。検索画面だけ検索欄が付く
    q=f'<div class="big-s"><input type="search" id="q" placeholder="{ph}" aria-label="{ph}"></div>' if ph else ''
    return f'<div class="np"><h2 id="title"></h2><div class="sorts" id="sorts"></div><div class="nr"><p class="count" id="count" aria-live="polite"></p><button type="button" id="fbtn" class="fbtn" aria-expanded="false" aria-controls="panel">{FUN}<span>絞り込み</span><b id="fn"></b></button></div></div>\n{q}<div id="panel" class="panel" hidden></div>\n<div id="now" class="now" hidden></div>'
BODY={
'index':('評論一覧',bar(),'<div id="list"></div>'),
'search':('評論検索',bar('題名・著者・対象・媒体で検索'),'<div id="list"></div>'),
'authors':('著者の評論',bar(),'<div id="list"></div>'),
'register':('記事登録','','''<form class="fbox" id="form" autocomplete="off"><h2 id="ftitle">記事を登録</h2>
<div class="form">
<b>種類</b><div class="chips" id="kinds"></div>
<label for="f-u" id="l-u">URL</label><div><input type="url" id="f-u" placeholder="貼り付けると、題名などを自動で入れます"><p class="hint" id="meta" aria-live="polite"></p><p class="hint warn" id="dup"></p></div>
<label for="f-t">題名</label><input type="text" id="f-t">
<label for="f-a">著者</label><input type="text" id="f-a" list="dl-a" placeholder="複数のときは「、」で区切る">
<label id="yl" hidden>著者のよみ</label><div id="yrow" hidden><div class="yomi" id="yomis"></div><p class="hint">著者での並び替えと検索に使います。空のままでも登録できます。</p></div>
<label for="f-m" id="l-m">媒体名</label><input type="text" id="f-m" list="dl-m">
<label class="pr" for="f-v">号・ページ／出版社</label><div class="two pr"><input type="text" id="f-v" placeholder="2019年5月号、120-128頁"><input type="text" id="f-p" placeholder="出版社" aria-label="出版社"></div>
<label for="f-d">発表日</label><div><input type="text" id="f-d" placeholder="2026-12-23（年だけ・年月だけでも可）" style="max-width:20em"></div>
<b>カテゴリ</b><div><div class="chips" id="cats"></div><div class="act" style="margin-top:6px"><input type="text" id="newcat" placeholder="新しいカテゴリ" aria-label="新しいカテゴリ" style="width:12em"><button type="button" class="sbtn" id="addcat">足す</button></div></div>
<label for="f-s">対象（任意）</label><input type="text" id="f-s" list="dl-s" placeholder="論じている作品・人物。複数のときは「、」で区切る">
<label for="f-e">概要（任意）</label><textarea id="f-e" placeholder="一覧で題名の下に出る文。URLを貼ると自動で入ります"></textarea>
<label for="f-i">画像のURL（任意）</label><input type="url" id="f-i" placeholder="一覧に出る画像。URLを貼ると自動で入ります">
</div>
<div class="act"><button class="go" id="save">登録する</button><button type="button" class="sbtn" id="cancel" hidden>やめる</button><span class="hint" id="msg" role="status" style="margin:0"></span></div>
<datalist id="dl-a"></datalist><datalist id="dl-m"></datalist><datalist id="dl-s"></datalist></form>
<details class="fbox"><summary>読んでいる記事から直接登録する（パソコン用）</summary>
<p><a class="bm" id="bm" href="#">評論に登録</a></p>
<p>このボタンをブックマークバーへドラッグしておくと、記事を開いた状態で押すだけで、題名・著者・発表日・媒体名が入った登録画面が開きます。URLを貼る方法は外部の読み取りサービスを使うため1日25回ほどが上限ですが、こちらに上限はありません。</p><p class="hint warn" id="bmnote"></p></details>
<details class="fbox" id="keybox"><summary>鍵の設定</summary><p id="kst">確認しています…</p>
<p>鍵は GitHub に記事を保存するための許可証です。この端末のブラウザにだけ残ります。このサイト専用で、ほかの自作サイトの鍵には影響しません。</p>
<div class="act"><input type="password" id="key" placeholder="GitHub の鍵" aria-label="GitHub の鍵" autocomplete="off"><button type="button" class="sbtn" id="keysave">鍵を入れる</button></div></details>
<div class="lhead"><h2>登録済みの記事</h2><p class="count" id="count"></p><input type="search" id="fq" placeholder="題名・著者などで探す" aria-label="登録済みの記事を探す"><button type="button" class="sbtn warn" id="del" hidden></button></div>
<ul class="done" id="done"></ul><p class="empty" id="none" hidden></p><button class="more" id="more" type="button" hidden>さらに表示</button>'''),
}
# どのHTMLも中身は同じ（全画面のひな形とプログラム入り）。どの画面を出すかは、URLを見て common.js が決める
TITLE=lambda k,t:'評論まとめ' if k=='index' else t+'｜評論まとめ'
SEARCH=lambda c,i:f'<form class="sform {c}" role="search"><input type="search" name="q" placeholder="題名・著者・対象・媒体を検索" aria-label="{i}"><button aria-label="検索">{LENS}</button></form>'
G=lambda p:f'<svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="{p}"/></svg>'
LAY=''.join(f'<button type="button" data-l="{k}" aria-label="{n}で表示" title="{n}">{G(p)}</button>' for k,n,p in [
 ('tile','タイル','M1 1h8v8H1zM11 1h8v8h-8zM1 11h8v8H1zM11 11h8v8h-8z'),
 ('list','リスト','M1 2h5v5H1zM9 1h10v2H9zM9 5h10v2H9zM1 12h5v5H1zM9 11h10v2H9zM9 15h10v2H9z'),
 ('head','見出しだけ','M1 2h3v3H1zM7 2.500h12v2H7zM1 8.500h3v3H1zM7 9h12v2H7zM1 15h3v3H1zM7 15.500h12v2H7z')])
views='\n'.join(f'<template id="v-{k}" data-title="{TITLE(k,t)}">\n{top}\n{main}\n</template>' for k,(t,top,main) in BODY.items())
for k,(t,top,main) in BODY.items():
    (R/(k+'.html')).write_text(f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{TITLE(k,t)}</title><meta name="description" content="ネット・雑誌・書籍の評論を、時期・カテゴリ・著者から探せる一覧">
<style>{T('style.css')}</style><script>window.DATA=fetch("data/data.json",{{cache:"no-cache"}});DATA.catch(()=>{{}})</script></head>
<body class="l-tile">
<header class="gh"><div class="in"><a class="gl" href="./" aria-label="評論まとめ">評</a>{SEARCH('','上の検索欄')}<div class="gm"><button type="button" class="sopen" aria-label="検索欄を開く">{LENS}</button>{ABOUT}<a class="reg" href="register.html">記事登録</a></div></div></header>
<div class="brand in"><div class="bt"><h1><a href="./"><span class="bm0" aria-hidden="true">評</span>評論まとめ</a></h1><p class="gototop" hidden><a href="./">トップへ戻る</a></p></div>{SEARCH('lt','検索')}<div class="lay" role="group" aria-label="表示の切り替え">{LAY}</div></div>
<nav class="navi" aria-label="カテゴリ"><ul class="in" id="cat"></ul></nav>
<main></main>
{views}
<footer class="foot"><div class="in"><div><b>カテゴリ</b><div class="fc"></div></div><div class="fp"><b>評論まとめ</b><a href="./">評論一覧</a><a href="search.html">評論検索</a><a href="register.html">記事登録</a></div></div></footer>
<div class="shade"></div><aside class="drawer" id="drawer" aria-label="メニュー"><a href="./">評論一覧</a><a href="search.html">評論検索</a><a href="register.html">記事登録</a><b>カテゴリ</b><div class="fc"></div></aside>
<button type="button" class="dbtn" aria-label="メニュー" aria-expanded="false" aria-controls="drawer"><svg class="h" viewBox="0 0 20 20" width="22" height="22"><path d="M0 3h20M0 10h20M0 17h20" stroke="currentColor" stroke-width="1.8"/></svg><svg class="x" viewBox="0 0 20 20" width="18" height="18"><path d="M3 3l14 14M17 3L3 17" stroke="currentColor" stroke-width="1.8"/></svg></button>
<script>{T('common.js')}{''.join(T(n+'.js') for n in BODY)}show(0)</script></body></html>
''')
