"""Find every piece of visible text in the Kinfold site, with its exact location in the source files.

Each text block is (file, start, end, raw, kind). `raw` is the exact source text between start and end.
kind is "html" (inner HTML of an element, may contain inline tags like <a> or <b>),
"attr" (a meta tag's content attribute) or "js" (a single-quoted string in a script, may contain markup).
"""
import re, html
from html.parser import HTMLParser

PAGES = ['index.html', 'design.html', 'evidence.html', 'about.html', 'viewer.html', '404.html']
VOID = {'meta','link','br','img','input','hr','source','area','base','col','embed','param','track','wbr'}
SKIP = {'script','style','svg','canvas'}

class Tree(HTMLParser):
    def __init__(self, src):
        super().__init__(convert_charrefs=False)
        self.src = src; self.lines = [0]
        for m in re.finditer('\n', src): self.lines.append(m.end())
        self.root = {'tag':'#root','children':[],'texts':[]}; self.stack=[self.root]
        self.feed(src)
    def off(self):
        l,c = self.getpos(); return self.lines[l-1]+c
    def handle_starttag(self, tag, attrs):
        start = self.off(); end = start + len(self.get_starttag_text())
        node = {'tag':tag,'attrs':dict(attrs),'start':start,'inner':end,'children':[],'texts':[]}
        self.stack[-1]['children'].append(node)
        if tag not in VOID: self.stack.append(node)
    def handle_startendtag(self, tag, attrs): pass
    def handle_endtag(self, tag):
        pos = self.off()
        for i in range(len(self.stack)-1, 0, -1):
            if self.stack[i]['tag'] == tag:
                self.stack[i]['close'] = pos; del self.stack[i:]; break
    def handle_data(self, d):
        if d.strip(): self.stack[-1]['texts'].append(d)
    def handle_entityref(self, n): self.stack[-1]['texts'].append('&'+n)
    def handle_charref(self, n): self.stack[-1]['texts'].append('&#'+n)

def html_blocks(path):
    src = open(path, encoding='utf-8').read(); t = Tree(src); out = []
    def walk(n):
        for ch in n['children']:
            if ch['tag'] in SKIP or 'close' not in ch and ch['tag'] not in VOID:
                if ch['tag'] == 'title' and 'close' in ch: pass
                else: continue
            if ch['tag'] in VOID:
                if ch['tag']=='meta' and ch['attrs'].get('name')=='description' or ch['attrs'].get('property') in ('og:title','og:description'):
                    raw = ch['attrs'].get('content') or ''
                    tag = src[ch['start']:ch['inner']]; i = tag.index('content="')+9
                    s = ch['start']+i; out.append((path, s, s+len(tag[i:].split('"')[0]), src[s:s+len(tag[i:].split('"')[0])], 'attr', 'meta'))
                continue
            if ch['texts']:                                   # has its own text: one editable block, inline tags included
                out.append((path, ch['inner'], ch['close'], src[ch['inner']:ch['close']], 'html', ch['tag']))
            else: walk(ch)
    walk(t.root)
    return out

JS_REGIONS = {
    'assets/tour-content.js': [('window.CHAPTERS = [', '];')],
    'assets/viewer.js': [('const MODES = {', '\n};'), ('const L = [', '].map'), ('const COLORWAYS = [', '];')],
}
LIT = re.compile(r"'((?:[^'\\\n]|\\.)*)'")
def js_blocks(path):
    src = open(path, encoding='utf-8').read(); out = []
    for a, b in JS_REGIONS[path]:
        i = src.index(a); j = src.index(b, i)
        for m in LIT.finditer(src, i, j):
            raw = m.group(1)
            if not re.search(r'[A-Za-z]{2}', raw) or raw in ('grp',) or re.fullmatch(r'#[0-9a-fA-F]{6}', raw): continue
            out.append((path, m.start(1), m.end(1), raw, 'js', 'string'))
    return out

def all_blocks(root='.'):
    import os
    os.chdir(root)
    blocks = []
    for p in PAGES: blocks += html_blocks(p)
    for p in JS_REGIONS: blocks += js_blocks(p)
    return blocks

def show(raw, kind):
    """What the editor shows for a block (HTML)."""
    if kind == 'js': return raw.replace("\\'", "'").replace('\\\\', '\\')
    if kind == 'attr': return raw
    return raw
