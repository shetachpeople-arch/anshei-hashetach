# בונה דף שיתוף לכל מודעה בלוח המכירות: ad/<id>.html עם תצוגה מקדימה לוואטסאפ
# (תמונת המודעה עם מחיר וכותרת), שמעבירה את הגולש למודעה עצמה באתר.
# רץ ב-GitHub Actions כל כמה דקות. בלי סודות: לוקח רק את המודעות הציבוריות.
import json, os, re, sys, html, io, hashlib, urllib.request
from PIL import Image, ImageDraw, ImageFont, ImageOps, features

API = 'https://script.google.com/macros/s/AKfycbzNcqeK4F5dBzrlxob9coQaGiE4Ac9bsMq9M2d0bl1pTDBPDb-iSyz6UNFonVtOekpqHQ/exec?action=listings'
SITE = 'https://anshei-hashetach.onrender.com'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'ad')
FONT = os.path.join(ROOT, 'fonts', 'Heebo.ttf')
LOGO = os.path.join(ROOT, 'images', 'logo-round-128.png')
CATS = {'utv': 'רכב שטח', 'atv': 'טרקטורון', 'moto': 'אופנוע שטח', 'trl': 'נגרר', 'acc': 'אביזרים'}
W, H = 1200, 630
RAQM = features.check('raqm')


def fetch(url, binary=False):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (anshei-hashetach ad builder)'})
    with urllib.request.urlopen(req, timeout=40) as r:
        data = r.read()
    return data if binary else data.decode('utf-8')


def font(size, weight='Bold'):
    f = ImageFont.truetype(FONT, size, layout_engine=ImageFont.Layout.RAQM if RAQM else ImageFont.Layout.BASIC)
    try:
        f.set_variation_by_name(weight)
    except Exception:
        pass
    return f


def rtl(text):
    if RAQM:
        return text
    from bidi.algorithm import get_display
    return get_display(text)


def draw_rtl(d, xy_right, text, fnt, fill):
    """כותב טקסט מיושר לימין: xy_right = (קצה ימני, למעלה)"""
    kw = {'direction': 'rtl', 'language': 'he'} if RAQM else {}
    t = rtl(text)
    w = d.textlength(t, font=fnt, **kw)
    d.text((xy_right[0] - w, xy_right[1]), t, font=fnt, fill=fill, **kw)
    return w


def fit(d, text, fnt, maxw):
    kw = {'direction': 'rtl', 'language': 'he'} if RAQM else {}
    if d.textlength(rtl(text), font=fnt, **kw) <= maxw:
        return text
    while text and d.textlength(rtl(text + '…'), font=fnt, **kw) > maxw:
        text = text[:-1]
    return text.rstrip() + '…'


def nis(n):
    return f'{int(n):,} ₪' if n else 'מחיר לפי בקשה'


def title(x):
    return ((x.get('brand') or '') + ' ' + (x.get('title') or '')).strip()


def card(x, photo):
    """תמונת שיתוף 1200x630: התמונה של המודעה + פס עם כותרת, מחיר ולוגו"""
    img = Image.new('RGB', (W, H), (22, 36, 26))
    if photo is not None:
        ph = ImageOps.fit(photo.convert('RGB'), (W, H), method=Image.LANCZOS, centering=(0.5, 0.45))
        img.paste(ph, (0, 0))
    # הדרגה כהה בתחתית כדי שהטקסט יהיה קריא
    grad = Image.new('L', (1, H))
    for y in range(H):
        grad.putpixel((0, y), int(max(0, (y - H * 0.42) / (H * 0.58)) ** 1.3 * 235))
    shade = Image.new('RGB', (W, H), (10, 18, 12))
    img = Image.composite(shade, img, grad.resize((W, H)))
    d = ImageDraw.Draw(img)
    # תגית מחיר
    pf = font(64, 'ExtraBold')
    price = nis(x.get('price'))
    kw = {'direction': 'rtl', 'language': 'he'} if RAQM else {}
    pw = d.textlength(rtl(price), font=pf, **kw)
    bx1, by1 = W - 48, 40
    bx0 = bx1 - pw - 56
    d.rounded_rectangle((bx0, by1, bx1, by1 + 96), radius=48, fill=(159, 87, 36))
    draw_rtl(d, (bx1 - 28, by1 + 8), price, pf, (255, 255, 255))
    # כותרת ופרטים
    tf, sf = font(62, 'ExtraBold'), font(34, 'Medium')
    draw_rtl(d, (W - 56, H - 200), fit(d, title(x), tf, W - 260), tf, (255, 255, 255))
    bits = [CATS.get(x.get('c'), '')]
    if x.get('year'):
        bits.append(str(x['year']))
    if x.get('mil') and x['mil'].get('v'):
        bits.append(f"{int(x['mil']['v']):,} " + ('שעות מנוע' if x['mil'].get('u') == 'h' else 'ק"מ'))
    if x.get('area'):
        bits.append(x['area'])
    draw_rtl(d, (W - 56, H - 118), fit(d, ' · '.join(b for b in bits if b), sf, W - 260), sf, (232, 236, 228))
    # לוגו ושם הלוח
    try:
        lg = Image.open(LOGO).convert('RGBA').resize((112, 112), Image.LANCZOS)
        img.paste(lg, (48, H - 160), lg)
    except Exception:
        pass
    ff = font(26, 'Bold')
    d.text((172, H - 128), 'לוח המכירות' if RAQM else rtl('לוח המכירות'), font=ff, fill=(232, 181, 116), **kw)
    d.text((172, H - 92), 'אנשי השטח' if RAQM else rtl('אנשי השטח'), font=font(30, 'ExtraBold'), fill=(255, 255, 255), **kw)
    return img


PAGE = '''<!doctype html>
<html lang="he" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="אנשי השטח">
<meta property="og:locale" content="he_IL">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
{img}<meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="noindex">
<link rel="canonical" href="{target}">
<meta http-equiv="refresh" content="0; url={target}">
<style>body{{margin:0;background:#16241A;color:#F1F2EC;font-family:system-ui,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center}}a{{color:#E8B574}}</style>
</head><body><p>פותח את המודעה…<br><a href="{target}">לחצו כאן אם זה לא נפתח</a></p>
<script>location.replace({target_js})</script></body></html>
'''


def page(x, has_img, ver):
    aid = x['id']
    target = f'{SITE}/market.html#ad={aid}'
    if x.get('gone'):
        t, desc = 'המודעה כבר לא זמינה | אנשי השטח', 'אפשר לראות מודעות נוספות בלוח המכירות של אנשי השטח.'
        target = f'{SITE}/market.html'
    else:
        t = f'{title(x)} · {nis(x.get("price"))}'
        bits = [CATS.get(x.get('c'), ''), str(x['year']) if x.get('year') else '', x.get('area') or '']
        desc = ' · '.join(b for b in bits if b) + ' – בלוח המכירות של אנשי השטח. מפרסמים מודעה בחינם באתר.'
    img = (f'<meta property="og:image" content="{SITE}/ad/{aid}.jpg?v={ver}">\n'
           f'<meta property="og:image:width" content="{W}">\n<meta property="og:image:height" content="{H}">\n'
           f'<meta property="og:image:alt" content="{html.escape(t)}">\n') if has_img else \
          f'<meta property="og:image" content="{SITE}/images/share.jpg">\n'
    return PAGE.format(t=html.escape(t), desc=html.escape(desc), url=f'{SITE}/ad/{aid}.html', img=img,
                       target=html.escape(target), target_js=json.dumps(target))


def main():
    os.makedirs(OUT, exist_ok=True)
    data = json.loads(fetch(API))
    if not data.get('ok'):
        sys.exit('listings failed')
    items = [x for x in data.get('items', []) if re.fullmatch(r'[\w-]{4,40}', str(x.get('id', '')))]
    live = {x['id'] for x in items}
    state_path = os.path.join(OUT, 'state.json')
    try:
        state = json.load(open(state_path, encoding='utf-8'))
    except Exception:
        state = {}
    changed = False
    for x in items:
        sig = json.dumps([title(x), x.get('price'), x.get('year'), x.get('area'), x.get('c'), x.get('mil'), (x.get('imgs') or [''])[0]], ensure_ascii=False)
        if state.get(x['id']) == sig and os.path.exists(os.path.join(OUT, x['id'] + '.html')):
            continue
        photo = None
        if x.get('imgs'):
            try:
                photo = Image.open(io.BytesIO(fetch(x['imgs'][0], binary=True)))
            except Exception as e:
                print('photo failed', x['id'], e)
        card(x, photo).save(os.path.join(OUT, x['id'] + '.jpg'), 'JPEG', quality=82, optimize=True, progressive=True)
        ver = hashlib.md5(sig.encode()).hexdigest()[:8]
        open(os.path.join(OUT, x['id'] + '.html'), 'w', encoding='utf-8').write(page(x, True, ver))
        state[x['id']] = sig
        changed = True
        print('built', x['id'], title(x))
    # מודעה שירדה: הדף נשאר (קישורים ששותפו לא נשברים) ומפנה ללוח
    for aid in list(state):
        if aid not in live and state[aid] != 'gone':
            open(os.path.join(OUT, aid + '.html'), 'w', encoding='utf-8').write(page({'id': aid, 'gone': True}, False, '0'))
            jp = os.path.join(OUT, aid + '.jpg')
            if os.path.exists(jp):
                os.remove(jp)
            state[aid] = 'gone'
            changed = True
            print('gone', aid)
    if changed:
        json.dump(state, open(state_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('done, changed' if changed else 'done, no changes')


if __name__ == '__main__':
    main()
