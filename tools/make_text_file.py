"""Write site-text.html: every piece of text on the Kinfold site in one editable page.

Run from the site folder:  python3 tools/make_text_file.py
Edit the text in a browser, click "Download edited copy", then apply it with tools/apply_text_file.py.
"""
import sys, os, json, html, re
sys.path.insert(0, os.path.dirname(__file__))
import textmap

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
blocks = textmap.all_blocks(ROOT)

PAGE_NAMES = {'index.html': 'Home page', 'assets/tour-content.js': 'Home page: tour chapters',
              'design.html': 'How it works', 'evidence.html': 'Evidence', 'about.html': 'About',
              'viewer.html': '3D viewer page', 'assets/viewer.js': '3D viewer: side panel, labels and colorways',
              '404.html': 'Page not found'}
ORDER = ['index.html', 'assets/tour-content.js', 'design.html', 'evidence.html', 'about.html',
         'viewer.html', 'assets/viewer.js', '404.html']
KIND = {'title': 'Browser tab title', 'meta': 'Search and link-preview text', 'h1': 'Main heading', 'h2': 'Heading',
        'h3': 'Small heading', 'p': 'Paragraph', 'li': 'List item', 'a': 'Link', 'button': 'Button', 'summary': 'Question',
        'th': 'Table heading', 'td': 'Table cell', 'b': 'Bold text', 'span': 'Label', 'small': 'Small label',
        'strong': 'Number', 'i': 'Small word', 'div': 'Text', 'string': 'Text'}

def norm(s): return re.sub(r'\s+', ' ', html.unescape(s)).strip()

# merge identical text so it's edited once (menu, footer, repeated numbers)
groups, order = {}, []
for f, s, e, raw, kind, tag in blocks:
    shown = textmap.show(raw, kind)
    key = norm(shown)
    if key not in groups:
        groups[key] = {'shown': shown, 'tag': tag, 'file': f, 'locs': []}; order.append(key)
    groups[key]['locs'].append([f, s, e, raw, kind])

by_file = {f: [] for f in ORDER}
for key in order: by_file[groups[key]['file']].append(groups[key])

items, sections = [], []
for f in ORDER:
    rows = []
    for g in by_file[f]:
        i = len(items); items.append({'orig': g['shown'], 'locs': g['locs']})
        files = sorted({PAGE_NAMES[l[0]] for l in g['locs']} - {PAGE_NAMES[f]})
        also = f'<span class="also">also on: {", ".join(files)}</span>' if files else ''
        if len(g['locs']) > 1 and not files: also = f'<span class="also">used {len(g["locs"])} times on this page</span>'
        rows.append(f'<div class="item"><div class="meta">{KIND.get(g["tag"], "Text")}{also}</div>'
                    f'<div class="field" contenteditable="true" spellcheck="true" data-i="{i}">{g["shown"]}</div><!--/f--></div>')
    sections.append(f'<section><h2>{PAGE_NAMES[f]}</h2>{"".join(rows)}</section>')

map_json = json.dumps(items).replace('</', '<\\/')
sections_html = ''.join(sections)
page = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Kinfold site text</title>
<style>
:root{{color-scheme:light;--bg:#f3ede5;--surface:#fbf8f4;--ink:#3e342d;--sub:#5f534a;--line:#e7ddd1;--mark:#fff3c4;--cta:#3f5866}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 -apple-system,"Segoe UI",sans-serif}}
header{{position:sticky;top:0;z-index:2;background:var(--surface);border-bottom:1px solid var(--line);padding:14px max(16px,4vw)}}
header .in{{max-width:860px;margin:0 auto;display:flex;gap:10px 18px;align-items:center;flex-wrap:wrap}}
h1{{font-size:20px;margin:0;margin-right:auto}}
.count{{color:var(--sub);font-size:14px}}
button{{font:700 14px inherit;border-radius:8px;padding:8px 14px;border:1px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer}}
button.main{{background:var(--cta);border-color:var(--cta);color:#fff}}
main{{max-width:860px;margin:0 auto;padding:16px max(16px,4vw) 80px}}
.help{{color:var(--sub);font-size:15px;margin:8px 0 24px}}
section{{margin-top:28px}}
section h2{{font-size:17px;border-bottom:2px solid var(--ink);padding-bottom:6px}}
.item{{padding:10px 0;border-bottom:1px solid var(--line)}}
.meta{{font-size:12px;color:var(--sub);font-weight:700;margin-bottom:4px;display:flex;gap:10px;flex-wrap:wrap}}
.also{{font-weight:400}}
.field{{background:var(--surface);border:1px solid var(--line);border-radius:6px;padding:8px 10px;outline:none;min-height:1.5em}}
.field:focus{{border-color:var(--cta);box-shadow:0 0 0 2px #c8dbe7}}
.field.changed{{background:var(--mark);border-color:#e0c29a}}
.field a{{color:inherit}}
body.only-changed .item:not(:has(.changed)){{display:none}}
</style></head><body>
<header><div class="in"><h1>Kinfold site text</h1><span class="count" id="count">No changes yet</span>
<button type="button" id="only">Show only changed</button><button type="button" class="main" id="save">Download edited copy</button></div></header>
<main>
<p class="help">Click any box and retype the text. Changed boxes turn yellow. Text that appears in several places (the menu, the footer, repeated numbers) is listed once, and your edit is applied everywhere it's used. Links and bold words keep working if you type inside them. When you're done, click <b>Download edited copy</b> and send the downloaded file back to Claude.</p>
{sections_html}
</main>
<script type="application/json" id="kinfold-text-map">{map_json}</script>
<script>
const fields=[...document.querySelectorAll('.field')], map=JSON.parse(document.getElementById('kinfold-text-map').textContent);
const norm=s=>{{const t=document.createElement('textarea');t.innerHTML=s;return t.value.replace(/\\s+/g,' ').trim()}};
const origText=fields.map((f,i)=>{{const d=document.createElement('div');d.innerHTML=map[i].orig;return d.textContent.replace(/\\s+/g,' ').trim()}});
function check(){{let n=0;fields.forEach((f,i)=>{{const c=f.textContent.replace(/\\s+/g,' ').trim()!==origText[i];f.classList.toggle('changed',c);if(c)n++}});
  document.getElementById('count').textContent=n?n+(n===1?' change':' changes'):'No changes yet'}}
fields.forEach(f=>f.addEventListener('input',check));
fields.forEach(f=>f.addEventListener('paste',e=>{{e.preventDefault();document.execCommand('insertText',false,(e.clipboardData||window.clipboardData).getData('text/plain'))}}));
document.getElementById('only').onclick=e=>{{const on=document.body.classList.toggle('only-changed');e.target.textContent=on?'Show everything':'Show only changed'}};
document.getElementById('save').onclick=()=>{{const blob=new Blob(['<!DOCTYPE html>\\n'+document.documentElement.outerHTML],{{type:'text/html'}});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='kinfold-site-text-edited.html';document.body.appendChild(a);a.click();a.remove()}};
check();
</script></body></html>
'''
out = os.path.join(ROOT, 'site-text.html')
open(out, 'w', encoding='utf-8').write(page)
print(f'wrote {out}: {len(items)} editable boxes from {len(blocks)} text blocks')
