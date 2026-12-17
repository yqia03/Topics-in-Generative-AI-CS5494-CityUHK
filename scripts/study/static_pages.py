"""Build-time adapter for static lessons. Regeneration reads only the marked content region."""
import re
import json
from html import unescape
from pathlib import Path
from render import render, START, END, plain
from ui import Page, COURSES, public_routes


def content_of(source,key,route):
    if START in source:
        if source.count(START)!=1 or source.count(END)!=1:
            raise ValueError('Ambiguous editorial region: '+route)
        return source.split(START,1)[1].split(END,1)[0]
    if key=='cs5494' and route=='index.html':
        # Topic links, scope notes and allowlisted downloads are rendered from catalog.json.
        return '<p>每讲有完整算例和自查问题。共享的课程导读未公开联系方式页。<a href="https://canvas.cityu.edu.hk/courses/70599">Canvas 原始资料（需学校账号）</a></p>'
    raise ValueError('First mark the authored content with '+START+' and '+END+' in '+route)


def public_search(root,key,routes):
    # Legacy sections include curated aliases and excerpts. Rebuild only our additional entries.
    prefix='window.STUDY_INDEX = '
    path=root/'assets/search.js'
    script=path.read_text(encoding='utf-8') if path.is_file() else prefix+'[]'
    rows=json.loads(script.removeprefix(prefix).strip().removesuffix(';'))
    rows=[row for row in rows if not row.get('publicPage')]
    existing={row['href'] for row in rows}
    for route in routes:
        valid=route in public_routes(COURSES[key]) and route!='index.html'
        if key in ('cs5495','cs6480'):
            valid=valid and re.fullmatch(r'(Assignment|Project|Tutorials|Lecture)(/(Bird-Parts|Seaquest))?/index\.html',route)
        if not valid or 'answers' in route.lower().split('/'):
            raise ValueError('Unexpected document in the supplementary index: '+route)
        source=content_of((root/route).read_text(encoding='utf-8'),key,route)
        # Do not index navigation, inline configuration, or scripts from archival files.
        source=re.sub(r'<!--study:guide-->.*?<!--/study:guide-->|<(script|style|nav)\b.*?</\1>','',source,flags=re.S)
        headings=list(re.finditer(r'<h([123])\b([^>]*)>(.*?)</h\1>',source,re.S))
        if not headings:
            raise ValueError('Missing public headings: '+route)
        context=plain(headings[0][3])
        for i,heading in enumerate(headings):
            anchor=re.search(r'\bid="([^"]+)"',heading[2])
            if i and not anchor:
                continue
            href=route+('#'+anchor[1] if i else '')
            if href in existing:
                continue
            end=next((h.start() for h in headings[i+1:] if 'id="' in h[2]),len(source))
            rows.append(dict(publicPage=True,title=plain(heading[3]),href=href,chapter=context,
                             text=plain(source[heading.end():end])))
    return prefix+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\n'


def compile_static(root,key,check=False):
    root=Path(root)
    changed=[]
    for route in public_routes(COURSES[key]):
        directory=route.split('/')[0]
        path=root/route
        if not path.resolve().is_relative_to(root.resolve()) or path.is_symlink():
            raise ValueError('Invalid public page: '+route)
        source=path.read_text(encoding='utf-8')
        title=unescape(re.search(r'<title>(.*?)</title>',source,re.S)[1])
        content=content_of(source,key,route)
        if (key=='cs5495' and directory=='chapters') or (key=='cs5494' and directory=='Lecture'):
            # A long MathML expression needs its own scroll container. Keep the MathML intact.
            content=re.sub(r'(?<!class="site-inline-math">)(?<!class="math-inline">)(?<!class="math-inline-scroll">)(<math\b[^>]* display="inline"[^>]*>.*?</math>)',
                           r'<span class="site-inline-math">\1</span>',content,flags=re.S)
        page=Page(key,route)
        css=['textbook.css'] if page.lesson and key=='cs5494' else []
        if (key!='cs5494' or page.lesson) and (root/'assets/site.css').is_file():
            css.append('site.css')
        styles=''.join(f'<link rel="stylesheet" href="{page.url("assets/"+sheet)}">' for sheet in css)
        html=render(key,route,title,content,styles=styles)
        if html!=source:
            changed.append(route)
            if not check:
                path.write_text(html,encoding='utf-8')
    return changed
