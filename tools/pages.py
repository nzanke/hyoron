# 4ページのHTMLを書き出す。CSS・JSには中身から作った版（?v=）を付け、直したらすぐ新しいものが読まれるようにする
import hashlib,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
V=lambda f:f+'?v='+hashlib.sha1((R/f).read_bytes()).hexdigest()[:10]
NAV=[('./','一覧','index'),('search.html','検索','search'),('authors.html','著者別','authors'),('register.html','記事登録','register')]
FUN='<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M1.5 3h13M4 8h8M6.5 13h3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>'
ABOUT='''<details class="about"><summary><span class="qi">?</span>このサイトについて</summary><div class="aboutbox"><p class="abh">このサイトについて</p>
<p>ネットの記事・個人ブログ・雑誌や書籍に載った評論を、分野を問わず集めた一覧です。題名を押すと元の記事が開きます。</p>
<p><b>発表</b>：評論が発表された日です。論じている作品の公開時期ではありません。日や月がわからないものは年だけを出しています。</p>
<p><b>対象</b>：その評論が論じている作品や人物です。</p>
<p>表の見出し「媒体」「著者」「発表」を押すと並び替え、もう一度押すと逆順になります。</p></div></details>'''
BODY={
'index':('評論一覧','<div class="yrow"><nav class="seg" id="seg" aria-label="発表された時期"></nav><button type="button" id="fbtn" class="sitebtn" aria-expanded="false" aria-controls="panel">'+FUN+'<span>絞り込み</span><b id="fn"></b></button></div>',
'<nav id="sub" aria-label="カテゴリ"></nav>\n<div id="panel" class="sitepanel" hidden></div>\n<div id="now" class="siterow" hidden></div>\n<div id="list"></div>'),
'search':('評論検索','<div class="sbar"><input type="search" id="q" placeholder="題名・著者・対象・媒体で検索" aria-label="検索する言葉"></div>',
'<div class="fbox fil"><b>検索する欄</b><div class="scope" id="in"></div><b>カテゴリ</b><div class="chips" id="cat"></div><b>種類</b><div class="chips" id="kind"></div><b>発表年</b><div><select id="from" aria-label="発表年のはじめ"></select> から <select id="to" aria-label="発表年のおわり"></select> まで</div></div>\n<div id="list"></div>'),
'authors':('著者別','<div class="sbar" id="qrow"><input type="search" id="q" placeholder="著者の名前・よみで探す" aria-label="著者の名前・よみで探す"></div>',
'<div id="all"><nav id="gsub" class="subnav" aria-label="五十音"></nav><div class="siterow" id="sort"></div><ul class="alist" id="alist"></ul><p class="empty" id="aempty" hidden></p></div>\n<div id="one" hidden><div class="ahead"><h2 id="name"></h2><span id="yomi"></span><a href="authors.html#">著者の一覧へ</a></div><nav id="csub" class="subnav" aria-label="カテゴリ"></nav><div id="list"></div></div>'),
'register':('記事登録','','''<form class="fbox" id="form" autocomplete="off"><h2 id="ftitle">記事を登録</h2>
<div class="form">
<b>種類</b><div class="chips" id="kinds"></div>
<label for="f-u" id="l-u">URL</label><div><input type="url" id="f-u" placeholder="貼り付けると、題名などを自動で入れます"><p class="hint" id="meta" aria-live="polite"></p><p class="hint warn" id="dup"></p></div>
<label for="f-t">題名</label><input type="text" id="f-t">
<label for="f-a">著者</label><input type="text" id="f-a" list="dl-a" placeholder="複数のときは「、」で区切る">
<label id="yl" hidden>著者のよみ</label><div id="yrow" hidden><div class="yomi" id="yomis"></div><p class="hint">著者別ページの五十音順に使います。空のままでも登録できます。</p></div>
<label for="f-m" id="l-m">媒体名</label><input type="text" id="f-m" list="dl-m">
<label class="pr" for="f-v">号・ページ／出版社</label><div class="two pr"><input type="text" id="f-v" placeholder="2019年5月号、120-128頁"><input type="text" id="f-p" placeholder="出版社" aria-label="出版社"></div>
<label for="f-d">発表日</label><div><input type="text" id="f-d" placeholder="2026-12-23（年だけ・年月だけでも可）" style="max-width:20em"></div>
<b>カテゴリ</b><div><div class="chips" id="cats"></div><div class="act" style="margin-top:6px"><input type="text" id="newcat" placeholder="新しいカテゴリ" aria-label="新しいカテゴリ" style="width:12em"><button type="button" class="sbtn" id="addcat">足す</button></div></div>
<label for="f-s">対象（任意）</label><input type="text" id="f-s" list="dl-s" placeholder="論じている作品・人物。複数のときは「、」で区切る">
</div>
<div class="act"><button class="go" id="save">登録する</button><button type="button" class="sbtn" id="cancel" hidden>やめる</button><span class="hint" id="msg" role="status" style="margin:0;font-size:12px"></span></div>
<datalist id="dl-a"></datalist><datalist id="dl-m"></datalist><datalist id="dl-s"></datalist></form>
<details class="fbox"><summary>読んでいる記事から直接登録する（パソコン用）</summary>
<p><a class="bm" id="bm" href="#">評論に登録</a></p>
<p>このボタンをブックマークバーへドラッグしておくと、記事を開いた状態で押すだけで、題名・著者・発表日・媒体名が入った登録画面が開きます。URLを貼る方法は外部の読み取りサービスを使うため1日25回ほどが上限ですが、こちらに上限はありません。</p><p class="hint warn" id="bmnote"></p></details>
<details class="fbox" id="keybox"><summary>鍵の設定</summary><p id="kst">確認しています…</p>
<p>鍵は GitHub に記事を保存するための許可証です。この端末のブラウザにだけ残ります。このサイト専用で、ほかの自作サイトの鍵には影響しません。</p>
<div class="act"><input type="password" id="key" placeholder="GitHub の鍵" aria-label="GitHub の鍵" autocomplete="off"><button type="button" class="sbtn" id="keysave">鍵を入れる</button></div></details>
<div class="lhead"><h2>登録済みの記事</h2><input type="search" id="fq" placeholder="題名・著者などで探す" aria-label="登録済みの記事を探す"><button type="button" class="sbtn warn" id="del" hidden></button></div>
<div class="edit"><ul class="ulist" id="done"></ul></div><p class="empty" id="none" hidden></p><button class="more" id="more" type="button" hidden>さらに表示</button>'''),
}
F='https://fonts.googleapis.com/css2?family=BIZ+UDGothic:wght@400;700&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap'
for k,(t,top,main) in BODY.items():
    nav=''.join(f'<a href="{u}"'+(' aria-current="page"' if n==k else '')+f'>{x}</a>' for u,x,n in NAV)
    title='評論まとめ' if k=='index' else t+'｜評論まとめ'
    (R/(k+'.html')).write_text(f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="ネット・雑誌・書籍の評論を、時期・カテゴリ・著者から探せる一覧">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="{F}"><link rel="stylesheet" href="{V('style.css')}"></head>
<body><div class="wrap">
<div class="top"><header class="head"><h1 class="sitename"><a href="./">評論まとめ</a></h1><nav class="pages" aria-label="ページ">{nav}</nav><div class="cbar"><p class="count" id="count" aria-live="polite"></p>{ABOUT}</div></header>
{top}</div>
<main>
{main}
</main>
</div><script src="{V('common.js')}"></script><script src="{V(k+'.js')}"></script></body></html>
''')
