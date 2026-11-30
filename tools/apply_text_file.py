"""Apply an edited site-text file back onto the Kinfold site.

Run from the site folder:  python3 tools/apply_text_file.py path/to/kinfold-site-text-edited.html [--dry-run]
Prints every change it makes, and any text it could not place (for example because the page changed since
the text file was made).
"""
import sys, os, re, json, html

def norm(s): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()

def clean_inner(s):
    """Tidy what a browser's contenteditable leaves behind."""
    s = re.sub(r'<br\s*/?>\s*$', '', s.strip())
    s = re.sub(r'</?div[^>]*>', ' ', s)                    # Enter inside a box adds <div>s: flatten them
    s = re.sub(r'<br\s*/?>', ' ', s)
    s = re.sub(r'<span[^>]*style="[^"]*"[^>]*>(.*?)</span>', r'\1', s)
    s = s.replace('&nbsp;', ' ').replace(' ', ' ')
    return re.sub(r'[ \t\n]+', ' ', s).strip()

def to_source(new_inner, kind, orig_raw):
    if kind == 'html':
        return new_inner
    if kind == 'attr':
        return html.escape(html.unescape(re.sub(r'<[^>]+>', '', new_inner)), quote=True)
    # js string: keep inline markup only if the original had some
    text = new_inner if '<' in orig_raw else html.unescape(re.sub(r'<[^>]+>', '', new_inner))
    return text.replace('\\', '\\\\').replace("'", "\\'")

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]; dry = '--dry-run' in sys.argv
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
    edited = open(args[0], encoding='utf-8').read()
    items = json.loads(re.search(r'<script type="application/json" id="kinfold-text-map">(.*?)</script>', edited, re.S).group(1))
    fields = {int(i): body for i, body in re.findall(r'<div class="field[^"]*"[^>]*data-i="(\d+)"[^>]*>(.*?)</div><!--/f-->', edited, re.S)}
    edits = {}                                             # file -> list of (start, end, raw, new)
    changed = 0
    for i, it in enumerate(items):
        body = fields.get(i)
        if body is None: continue
        new = clean_inner(body)
        if norm(new) == norm(it['orig']): continue
        changed += 1
        print(f'• "{norm(it["orig"])[:70]}"\n  → "{norm(new)[:70]}"  ({len(it["locs"])} place{"s" if len(it["locs"])>1 else ""})')
        for f, s, e, raw, kind in it['locs']:
            edits.setdefault(f, []).append((s, e, raw, to_source(new, kind, raw)))
    problems = []
    for f, lst in edits.items():
        path = os.path.join(root, f); src = open(path, encoding='utf-8').read()
        for s, e, raw, new in sorted(lst, reverse=True):
            if src[s:e] != raw:                                # the page changed since the text file was made: find the text instead
                hits = [m.start() for m in re.finditer(re.escape(raw), src)]
                if len(hits) != 1: problems.append(f'{f}: could not find "{raw[:60]}"'); continue
                s, e = hits[0], hits[0] + len(raw)
            src = src[:s] + new + src[e:]
        if not dry: open(path, 'w', encoding='utf-8').write(src)
    print(f'\n{changed} text change(s) {"found" if dry else "applied"} across {len(edits)} file(s).')
    for p in problems: print('NOT APPLIED:', p)

if __name__ == '__main__':
    main()
