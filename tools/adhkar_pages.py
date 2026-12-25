#!/usr/bin/env python3
"""يولّد صفحات ثابتة لكل قسم من «أذكار المسلم» (adhkar-<id>.html) من data/adhkar.json
ليظهر النص كاملاً لمحركات البحث، مع بقاء العدّاد التفاعلي. شغّله بعد أي تعديل في البيانات:
    python3 tools/adhkar_pages.py
"""
import json, html, re, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(f'{R}/data/adhkar.json'))
T = open(f'{R}/adhkar.html').read()
BASE = 'https://dar-khadim.pages.dev/'
AR = lambda n: str(n).translate(str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩'))
def CN(n): return 'ذكر واحد' if n == 1 else 'ذكران' if n == 2 else f'{AR(n)} أذكار' if n <= 10 else f'{AR(n)} ذكراً'
E = lambda t: html.escape(str(t), quote=True)
SEO = {
 'sabah': ('أذكار الصباح مكتوبة كاملة بالتشكيل مع فضلها ومصدرها', 'أذكار الصباح كاملة مكتوبة بالتشكيل: آية الكرسي والمعوذات وسيد الاستغفار وأصبحنا وأصبح الملك لله وحسبي الله، مع عدد كل ذكر وفضله ودرجته ومصدره، وعدّاد يساعدك على إتمامها.'),
 'masa': ('أذكار المساء مكتوبة كاملة بالتشكيل مع فضلها ومصدرها', 'أذكار المساء كاملة مكتوبة بالتشكيل: آية الكرسي وخواتيم البقرة والمعوذات وأمسينا وأمسى الملك لله وأعوذ بكلمات الله التامات، مع العدد والفضل والمصدر وعدّاد لكل ذكر.'),
 'salah': ('أذكار بعد الصلاة المكتوبة مكتوبة بالتشكيل', 'أذكار ما بعد السلام من الصلاة: الاستغفار، اللهم أنت السلام، التسبيح والتحميد والتكبير ثلاثاً وثلاثين، آية الكرسي والمعوذات، مع الفضل والمصدر وعدّاد.'),
 'istiqadh': ('أذكار الاستيقاظ من النوم', 'ما يقوله المسلم إذا استيقظ من نومه من الأذكار الصحيحة بنصها ومصدرها.'),
 'nawm': ('أذكار النوم مكتوبة بالتشكيل', 'أذكار النوم الصحيحة مكتوبة بالتشكيل مع مصدرها ودرجتها وعدّاد لكل ذكر.'),
 'adhan': ('أذكار الأذان وما يقال بعده', 'ما يقال عند سماع الأذان وبعده: الترديد مع المؤذن والصلاة على النبي ﷺ ودعاء الوسيلة، بنصوص صحيحة ومصادرها.'),
}
def card(it, i):
    txt = it['t'] if it['k'] != 'h' or not it.get('m') else it['m']
    rep = 'مرة واحدة' if it['n'] == 1 else f"التكرار {AR(it['n'])} مرات"
    return (f'<article class="card" id="c{i}" data-i="{i}"><div class="txt{" q" if it["k"]=="q" else ""}">{E(txt)}</div>'
            + (f'<div class="fadl"><b>فضله:</b> {E(it["f"])}</div>' if it.get('f') else '')
            + (f'<div class="meta">{E(it["note"])}</div>' if it.get('note') else '')
            + f'<div class="meta">{E(it["by"])}{(" · درجته: " + E(it["g"])) if it.get("g") else ""} · <a href="{E(it["u"])}" target="_blank" rel="noopener">المصدر</a> · {rep}</div></article>')
def head(t, title, desc, url):
    t = re.sub(r'<title>.*?</title>', f'<title>{E(title)} | دار خادم القرآن الكريم</title>', t, 1, re.S)
    t = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{E(desc)}">', t, 1)
    t = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">', t, 1)
    og = (f'<meta property="og:type" content="article"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">'
          f'<meta property="og:url" content="{url}"><meta property="og:image" content="{BASE}og-image.jpg"><meta property="og:locale" content="ar_AR">')
    t = re.sub(r'<meta property="og:[^>]*>', '', t)
    t = t.replace('<link rel="icon"', og + '\n<link rel="icon"', 1)
    return t
def ld(obj): return '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False) + '</script>'
total = sum(len(s['items']) for s in D)
chips = lambda cur: '<a href="adhkar"' + (' class="on"' if cur == 'hub' else '') + '>كل الأقسام</a>' + ''.join(f'<a href="adhkar-{s["id"]}"' + (' class="on"' if s['id'] == cur else '') + f'>{E(s["n"])}</a>' for s in D)
urls = []
for s in D:
    title, desc = SEO.get(s['id'], (s['n'] + ' بنصوصها الصحيحة', f'{s["n"]}: أذكار وأدعية صحيحة بنصها وتشكيلها مع الدرجة والمصدر وعدّاد لكل ذكر.'))
    url = BASE + 'adhkar-' + s['id']; urls.append(url)
    pre = (f'<nav class="crumb"><a href="./">دار خادم القرآن</a> › <a href="adhkar">أذكار المسلم</a> › {E(s["n"])}</nav>'
           f'<h1 id="h1">{E(s["n"])}</h1><p class="sub" id="sub">{CN(len(s["items"]))} بنصوصها الصحيحة، مع العدد والفضل والمصدر. اضغط النص أو العدّاد عند كل مرة تقولها.</p>'
           f'<div id="list">' + ''.join(card(it, i) for i, it in enumerate(s['items'])) + '</div>')
    t = head(T, title, desc, url).replace('<body data-sec="">', f'<body data-sec="{s["id"]}">', 1)
    t = re.sub(r'<!--PRE-->.*?<!--/PRE-->', '<!--PRE-->' + pre + '<!--/PRE-->', t, 1, re.S)
    t = t.replace('<nav class="secs" id="secs" aria-label="أقسام الأذكار"></nav>', f'<nav class="secs" id="secs" aria-label="أقسام الأذكار">{chips(s["id"])}</nav>', 1)
    t = t.replace('</head>', ld({"@context": "https://schema.org", "@graph": [
        {"@type": "Article", "headline": title, "description": desc, "inLanguage": "ar", "mainEntityOfPage": url, "image": BASE + 'og-image.jpg',
         "author": {"@type": "Organization", "name": "دار خادم القرآن الكريم", "url": BASE}, "publisher": {"@type": "Organization", "name": "دار خادم القرآن الكريم", "logo": {"@type": "ImageObject", "url": BASE + 'logo.webp'}}},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "دار خادم القرآن الكريم", "item": BASE},
         {"@type": "ListItem", "position": 2, "name": "أذكار المسلم", "item": BASE + 'adhkar'}, {"@type": "ListItem", "position": 3, "name": s['n'], "item": url}]}]}) + '\n</head>', 1)
    open(f'{R}/adhkar-{s["id"]}.html', 'w').write(t)
# hub: static tiles + chips in adhkar.html itself
tiles = ('<h1 id="h1">أذكار المسلم</h1><p class="sub" id="sub">' + f'{AR(len(D))} قسماً و{AR(total)} ذكراً بنصوصها الصحيحة وفضلها ومصدرها.</p>'
         '<div id="list"><p class="intro">أذكار الصباح والمساء وبعد الصلاة والنوم والاستيقاظ والأذان والمنزل والطعام والسفر، وأدعية من القرآن والسنة، منقولة بنصها وتشكيلها من مصادر موثوقة، مع عدّاد لكل ذكر يحفظ تقدّمك اليوم.</p><div class="tiles">'
         + ''.join(f'<a class="tile" href="adhkar-{s["id"]}"><b>{E(s["n"])}</b><small>{CN(len(s["items"]))}</small></a>' for s in D) + '</div></div>')
h = open(f'{R}/adhkar.html').read()
h = re.sub(r'<!--PRE-->.*?<!--/PRE-->', '<!--PRE-->' + tiles + '<!--/PRE-->', h, 1, re.S)
h = re.sub(r'<nav class="secs" id="secs" aria-label="أقسام الأذكار">.*?</nav>', f'<nav class="secs" id="secs" aria-label="أقسام الأذكار">{chips("hub")}</nav>', h, 1, re.S)
h = re.sub(r'<title>.*?</title>', '<title>أذكار المسلم كاملة: أذكار الصباح والمساء وبعد الصلاة والنوم | دار خادم القرآن الكريم</title>', h, 1, re.S)
h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="أذكار المسلم كاملة مكتوبة بالتشكيل: أذكار الصباح والمساء وبعد الصلاة والنوم والاستيقاظ والأذان، وأدعية من القرآن والسنة — {AR(total)} ذكراً بنصوص صحيحة مع الفضل والمصدر وعدّاد لكل ذكر.">', h, 1)
open(f'{R}/adhkar.html', 'w').write(h)
ix = open(f'{R}/index.html').read()
ix = re.sub(r'<div class="dx-azg">.*?</div>', '<div class="dx-azg">' + ''.join(f'<a class="dx-azt" href="adhkar-{s["id"]}"><b>{E(s["n"])}</b><small>{CN(len(s["items"]))}</small></a>' for s in D) + '</div>', ix, count=1, flags=re.S)
open(f'{R}/index.html', 'w').write(ix)
# sitemap
sm = open(f'{R}/sitemap.xml').read()
sm = re.sub(r'\s*<url><loc>https://dar-khadim.pages.dev/adhkar-[^<]*</loc>.*?</url>', '', sm)
sm = sm.replace('</urlset>', ''.join(f'  <url><loc>{u}</loc><changefreq>monthly</changefreq><priority>{"0.9" if u.endswith(("sabah","masa")) else "0.7"}</priority></url>\n' for u in urls) + '</urlset>')
open(f'{R}/sitemap.xml', 'w').write(sm)
print(len(urls), 'pages;', total, 'items')
